from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from app.models.report import Severity, ReportStatus


class ReportCreate(BaseModel):
    title: str
    description: str
    category_id: int
    severity: Severity
    latitude: float
    longitude: float
    address: Optional[str] = None


class ReportResponse(BaseModel):
    id: int
    title: str
    description: str
    category_id: int
    severity: Severity
    latitude: float
    longitude: float
    address: Optional[str]
    status: ReportStatus
    reporter_id: int
    claimed_by_org_id: Optional[int]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True