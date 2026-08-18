from datetime import datetime
from enum import Enum
from typing import Optional
from sqlmodel import SQLModel, Field


class Severity(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class ReportStatus(str, Enum):
    submitted = "submitted"
    received = "received"
    under_review = "under_review"
    resolved = "resolved"


class Report(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=200, nullable=False)
    description: str = Field(nullable=False)
    category_id: int = Field(foreign_key="category.id", nullable=False, index=True)
    severity: Severity = Field(nullable=False)
    latitude: float = Field(nullable=False, index=True)
    longitude: float = Field(nullable=False, index=True)
    address: Optional[str] = Field(default=None, max_length=255)
    status: ReportStatus = Field(default=ReportStatus.submitted, nullable=False, index=True)
    reporter_id: int = Field(foreign_key="user.id", nullable=False, index=True)
    claimed_by_org_id: Optional[int] = Field(default=None, foreign_key="user.id", index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow, nullable=False, index=True)
    updated_at: datetime = Field(default_factory=datetime.utcnow, nullable=False)