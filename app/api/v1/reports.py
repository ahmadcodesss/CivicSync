from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.db.session import get_db
from app.models.report import Report
from app.schemas.report import ReportCreate, ReportResponse
from app.core.security import get_current_user_id

router = APIRouter(prefix="/reports", tags=["reports"])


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