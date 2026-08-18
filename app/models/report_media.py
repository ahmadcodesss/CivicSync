from datetime import datetime
from enum import Enum
from typing import Optional
from sqlmodel import SQLModel, Field


class MediaType(str, Enum):
    photo = "photo"
    video = "video"
    audio = "audio"


class ReportMedia(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    report_id: int = Field(foreign_key="report.id", nullable=False, index=True)
    file_url: str = Field(max_length=500, nullable=False)
    file_type: MediaType = Field(nullable=False)
    uploaded_at: datetime = Field(default_factory=datetime.utcnow, nullable=False)