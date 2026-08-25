from fastapi import FastAPI
from sqlmodel import Session, text
from app.db.session import engine
from app.api.v1.router import api_router

app = FastAPI(title="CivicSync API")

app.include_router(api_router, prefix="/api/v1")


@app.get("/")
def root():
    return {"message": "CivicSync backend is running"}


@app.get("/db-check")
def db_check():
    with Session(engine) as session:
        session.exec(text("SELECT 1"))
    return {"database": "connected"}