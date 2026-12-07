from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlmodel import Session, select
from pydantic import BaseModel
import cloudinary.uploader

from app.db.session import get_db
from app.models.report import Report, ReportStatus
from app.models.category import Category
from app.models.area import Area
from app.models.organization import OrganizationProfile
from app.models.status_history import StatusHistory
from app.models.report_media import ReportMedia, MediaType
from app.schemas.report import ReportCreate, ReportResponse
from app.schemas.report_media import ReportMediaResponse
from app.schemas.status_history import StatusHistoryResponse
from app.core.security import get_current_user_id
from app.services.report_service import route_report
import app.core.cloudinary_config  # noqa: F401

router = APIRouter(prefix="/reports", tags=["reports"])


class StatusUpdate(BaseModel):
    status: ReportStatus
    note: Optional[str] = None


def _get_org_id(db: Session, user_id: int) -> Optional[int]:
    profile = db.exec(
        select(OrganizationProfile).where(OrganizationProfile.user_id == user_id)
    ).first()
    return profile.id if profile else None


def _ensure_can_view(db: Session, report: Report, current_user: dict) -> None:
    """Only the citizen who made the report, or the organization it is assigned to."""
    user_id = int(current_user["sub"])
    if current_user["role"] == "citizen":
        allowed = report.reporter_id == user_id
    elif current_user["role"] == "organization":
        org_id = _get_org_id(db, user_id)
        allowed = org_id is not None and report.organization_id == org_id
    else:
        allowed = False
    if not allowed:
        raise HTTPException(status_code=403, detail="You do not have access to this report")


@router.post("/", response_model=ReportResponse)
def create_report(
    payload: ReportCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    if current_user["role"] != "citizen":
        raise HTTPException(status_code=403, detail="Only citizens can create reports")

    if not db.get(Category, payload.category_id):
        raise HTTPException(status_code=404, detail="Category not found")
    if not db.get(Area, payload.area_id):
        raise HTTPException(status_code=404, detail="Area not found")

    report = Report(
        title=payload.title,
        description=payload.description,
        category_id=payload.category_id,
        area_id=payload.area_id,
        severity=payload.severity,
        address=payload.address,
        reporter_id=int(current_user["sub"]),
    )
    route_report(db, report)  # sets organization_id and status (assigned / waiting_for_org)
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.get("/", response_model=list[ReportResponse])
def list_reports(
    status: Optional[ReportStatus] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    """Organizations: reports assigned to them. Citizens: their own reports."""
    user_id = int(current_user["sub"])
    if current_user["role"] == "citizen":
        query = select(Report).where(Report.reporter_id == user_id)
    elif current_user["role"] == "organization":
        org_id = _get_org_id(db, user_id)
        if org_id is None:
            raise HTTPException(status_code=404, detail="Organization profile not found")
        query = select(Report).where(Report.organization_id == org_id)
    else:
        raise HTTPException(status_code=403, detail="Not allowed")

    if status is not None:
        query = query.where(Report.status == status)
    return db.exec(query.order_by(Report.created_at.desc())).all()


@router.get("/mine", response_model=list[ReportResponse])
def get_my_reports(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    if current_user["role"] != "citizen":
        raise HTTPException(status_code=403, detail="Only citizens have submitted reports")

    reports = db.exec(
        select(Report).where(Report.reporter_id == int(current_user["sub"]))
    ).all()
    return reports


@router.get("/{report_id}", response_model=ReportResponse)
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    _ensure_can_view(db, report, current_user)
    return report


@router.get("/{report_id}/history", response_model=list[StatusHistoryResponse])
def get_report_history(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    _ensure_can_view(db, report, current_user)

    history = db.exec(
        select(StatusHistory)
        .where(StatusHistory.report_id == report_id)
        .order_by(StatusHistory.timestamp)
    ).all()
    return history


@router.patch("/{report_id}/status", response_model=ReportResponse)
def update_status(
    report_id: int,
    payload: StatusUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    if current_user["role"] != "organization":
        raise HTTPException(status_code=403, detail="Only organizations can update status")

    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    org_id = _get_org_id(db, int(current_user["sub"]))
    if org_id is None or report.organization_id != org_id:
        raise HTTPException(status_code=403, detail="Only the assigned organization can update status")

    if payload.status == ReportStatus.waiting_for_org:
        raise HTTPException(
            status_code=400,
            detail="Organizations cannot set a report back to waiting_for_org",
        )

    report.status = payload.status
    report.updated_at = datetime.utcnow()
    db.add(report)
    db.add(
        StatusHistory(
            report_id=report.id,
            status=payload.status,
            note=payload.note,
            changed_by_id=int(current_user["sub"]),
        )
    )
    db.commit()  # report change and history row commit together
    db.refresh(report)

    return report


@router.post("/{report_id}/media", response_model=ReportMediaResponse)
def upload_report_media(
    report_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    if report.reporter_id != int(current_user["sub"]):
        raise HTTPException(status_code=403, detail="Only the reporter can add media to this report")

    content_type = file.content_type or ""
    if content_type.startswith("image/"):
        media_type = MediaType.photo
        resource_type = "image"
    elif content_type.startswith("video/"):
        media_type = MediaType.video
        resource_type = "video"
    elif content_type.startswith("audio/"):
        media_type = MediaType.audio
        resource_type = "video"
    else:
        raise HTTPException(status_code=400, detail="Unsupported file type")

    upload_result = cloudinary.uploader.upload(
        file.file,
        resource_type=resource_type,
        folder="civicsync_reports",
    )

    media = ReportMedia(
        report_id=report.id,
        file_url=upload_result["secure_url"],
        file_type=media_type,
    )
    db.add(media)
    db.commit()
    db.refresh(media)
    return media