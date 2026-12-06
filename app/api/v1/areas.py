from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.db.session import get_db
from app.models.area import Area
from app.schemas.area import AreaResponse

router = APIRouter(prefix="/areas", tags=["areas"])


@router.get("/", response_model=list[AreaResponse])
def list_areas(db: Session = Depends(get_db)):
    return db.exec(select(Area).order_by(Area.city, Area.name)).all()