from datetime import datetime
from enum import Enum
from typing import Optional
from sqlmodel import SQLModel, Field


class Severity(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class ReportStatus(str, Enum):
    waiting_for_org = "waiting_for_org"
    assigned = "assigned"
    in_progress = "in_progress"
    resolved = "resolved"


class Report(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=200, nullable=False)
    description: str = Field(nullable=False)
    category_id: int = Field(foreign_key="category.id", nullable=False, index=True)
    area_id: int = Field(foreign_key="area.id", nullable=False, index=True)
    severity: Severity = Field(nullable=False)
    address: Optional[str] = Field(default=None, max_length=255)
    status: ReportStatus = Field(default=ReportStatus.waiting_for_org, nullable=False, index=True)
    reporter_id: int = Field(foreign_key="user.id", nullable=False, index=True)
    organization_id: Optional[int] = Field(
        default=None, foreign_key="organizationprofile.id", index=True
    )
    created_at: datetime = Field(default_factory=datetime.utcnow, nullable=False, index=True)
    updated_at: datetime = Field(default_factory=datetime.utcnow, nullable=False)