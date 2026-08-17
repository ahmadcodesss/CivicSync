from fastapi import FastAPI
from sqlmodel import Session, text
from app.db.session import engine

app = FastAPI(title="CivicSync API")


@app.get("/")
def root():
    return {"message": "CivicSync backend is running"}


@app.get("/db-check")
def db_check():
    with Session(engine) as session:
        session.exec(text("SELECT 1"))
    return {"database": "connected"}