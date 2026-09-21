from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from sqlmodel import Session, text

from app.db.session import engine
from app.api.v1.router import api_router
from app.core.limiter import limiter

app = FastAPI(title="CivicSync API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.include_router(api_router, prefix="/api/v1")


@app.get("/")
def root():
    return {"message": "CivicSync backend is running"}


@app.get("/db-check")
def db_check():
    with Session(engine) as session:
        session.exec(text("SELECT 1"))
    return {"database": "connected"}