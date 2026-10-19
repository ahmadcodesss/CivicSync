from fastapi import APIRouter, Depends, HTTPException, Response
from sqlmodel import Session, select

from app.db.session import get_db
from app.models.user import User, UserRole
from app.models.organization import OrganizationProfile
from app.schemas.user import UserRegister, UserLogin, UserResponse
from app.core.security import hash_password, verify_password, create_access_token, get_current_user_id


from fastapi import Request
from app.core.limiter import limiter

router = APIRouter(prefix="/auth", tags=["auth"])




@router.get("/me", response_model=UserResponse)
def get_me(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    user = db.get(User, int(current_user["sub"]))
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user




@router.post("/register", response_model=UserResponse)
@limiter.limit("5/minute")
def register(request: Request, payload: UserRegister, db: Session = Depends(get_db)):
    existing = db.exec(select(User).where(User.email == payload.email)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    if payload.role == UserRole.organization:
        org_profile = OrganizationProfile(
            user_id=user.id,
            organization_name=payload.organization_name or payload.name,
            org_type=payload.org_type,
        )
        db.add(org_profile)
        db.commit()

    return user


@router.post("/login")
@limiter.limit("5/minute")
def login(request: Request, payload: UserLogin, response: Response, db: Session = Depends(get_db)):
    user = db.exec(select(User).where(User.email == payload.email)).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(data={"sub": str(user.id), "role": user.role})

    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=3600,
    )
    return {"message": "Login successful", "role": user.role}




@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(key="access_token", httponly=True, samesite="lax")
    return {"message": "Logged out"}