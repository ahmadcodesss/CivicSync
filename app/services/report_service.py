from datetime import datetime
from typing import Optional

from sqlmodel import Session, select

from app.models.coverage import Coverage
from app.models.report import Report, ReportStatus


def find_organization_id(db: Session, category_id: int, area_id: int) -> Optional[int]:
    """Return the organization that should receive a (category, area) report.

    Several organizations may cover the same pair. The one whose account was
    created first wins, i.e. the lowest organizationprofile.id.
    Returns None if no organization covers the pair.
    """
    return db.exec(
        select(Coverage.organization_id)
        .where(Coverage.category_id == category_id, Coverage.area_id == area_id)
        .order_by(Coverage.organization_id)
        .limit(1)
    ).first()


def route_report(db: Session, report: Report) -> None:
    """Set the report's organization and status from the coverage table.

    Does not commit; the caller commits.
    """
    organization_id = find_organization_id(db, report.category_id, report.area_id)
    if organization_id is None:
        report.organization_id = None
        report.status = ReportStatus.waiting_for_org
    else:
        report.organization_id = organization_id
        report.status = ReportStatus.assigned


def backfill_waiting_reports(db: Session, category_id: int, area_id: int) -> int:
    """Assign waiting reports for a (category, area) that now has coverage.

    Call this after a coverage row is added. Does not commit; the caller commits.
    Returns how many reports were assigned.
    """
    waiting = db.exec(
        select(Report).where(
            Report.status == ReportStatus.waiting_for_org,
            Report.category_id == category_id,
            Report.area_id == area_id,
        )
    ).all()

    assigned = 0
    for report in waiting:
        route_report(db, report)
        if report.status == ReportStatus.assigned:
            report.updated_at = datetime.utcnow()
            db.add(report)
            assigned += 1
    return assigned