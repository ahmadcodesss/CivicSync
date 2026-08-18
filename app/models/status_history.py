from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field
from app.models.report import ReportStatus


class StatusHistory(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    report_id: int = Field(foreign_key="report.id", nullable=False, index=True)
    status: ReportStatus = Field(nullable=False)
    note: Optional[str] = Field(default=None)
    changed_by_id: int = Field(foreign_key="user.id", nullable=False)
    timestamp: datetime = Field(default_factory=datetime.utcnow, nullable=False)