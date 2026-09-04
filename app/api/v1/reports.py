from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from pydantic import BaseModel

from app.db.session import get_db
from app.models.report import Report, ReportStatus
from app.models.status_history import StatusHistory
from app.schemas.report import ReportCreate, ReportResponse
from app.core.security import get_current_user_id

router = APIRouter(prefix="/reports", tags=["reports"])


class StatusUpdate(BaseModel):
    status: ReportStatus
    note: Optional[str] = None


@router.post("/", response_model=ReportResponse)
def create_report(
    payload: ReportCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    if current_user["role"] != "citizen":
        raise HTTPException(status_code=403, detail="Only citizens can create reports")

    report = Report(
        title=payload.title,
        description=payload.description,
        category_id=payload.category_id,
        severity=payload.severity,
        latitude=payload.latitude,
        longitude=payload.longitude,
        address=payload.address,
        reporter_id=int(current_user["sub"]),
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.get("/", response_model=list[ReportResponse])
def list_reports(db: Session = Depends(get_db)):
    reports = db.exec(select(Report)).all()
    return reports


@router.get("/{report_id}", response_model=ReportResponse)
def get_report(report_id: int, db: Session = Depends(get_db)):
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report


@router.post("/{report_id}/claim", response_model=ReportResponse)
def claim_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    if current_user["role"] != "organization":
        raise HTTPException(status_code=403, detail="Only organizations can claim reports")

    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    if report.claimed_by_org_id is not None:
        raise HTTPException(status_code=400, detail="Report already claimed")

    report.claimed_by_org_id = int(current_user["sub"])
    report.status = ReportStatus.received
    db.add(report)
    db.commit()
    db.refresh(report)

    history = StatusHistory(
        report_id=report.id,
        status=ReportStatus.received,
        note="Claimed by organization",
        changed_by_id=int(current_user["sub"]),
    )
    db.add(history)
    db.commit()

    return report


@router.patch("/{report_id}/status", response_model=ReportResponse)
def update_status(
    report_id: int,
    payload: StatusUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    if report.claimed_by_org_id != int(current_user["sub"]):
        raise HTTPException(status_code=403, detail="Only the claiming organization can update status")

    report.status = payload.status
    db.add(report)
    db.commit()
    db.refresh(report)

    history = StatusHistory(
        report_id=report.id,
        status=payload.status,
        note=payload.note,
        changed_by_id=int(current_user["sub"]),
    )
    db.add(history)
    db.commit()

    return report