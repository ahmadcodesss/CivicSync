from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from app.models.report import ReportStatus


class StatusHistoryResponse(BaseModel):
    id: int
    report_id: int
    status: ReportStatus
    note: Optional[str]
    changed_by_id: int
    timestamp: datetime

    class Config:
        from_attributes = True