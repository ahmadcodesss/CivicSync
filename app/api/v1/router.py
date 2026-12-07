from fastapi import APIRouter
from app.api.v1 import auth, reports, categories, areas, organizations

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(reports.router)
api_router.include_router(categories.router)
api_router.include_router(areas.router)
api_router.include_router(organizations.router)