from datetime import datetime
from pydantic import BaseModel
from app.models.report_media import MediaType


class ReportMediaResponse(BaseModel):
    id: int
    report_id: int
    file_url: str
    file_type: MediaType
    uploaded_at: datetime

    class Config:
        from_attributes = True