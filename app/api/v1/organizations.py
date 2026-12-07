from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlmodel import Session, select

from app.core.security import get_current_user_id
from app.db.session import get_db
from app.models.area import Area
from app.models.category import Category
from app.models.coverage import Coverage
from app.models.organization import OrganizationProfile
from app.models.report import Report, ReportStatus
from app.schemas.organization import CoverageRequest, OrganizationMeResponse
from app.services.report_service import backfill_waiting_reports

router = APIRouter(prefix="/organizations", tags=["organizations"])

ORG_STATUSES = (ReportStatus.assigned, ReportStatus.in_progress, ReportStatus.resolved)


def _current_org(db: Session, current_user: dict) -> OrganizationProfile:
    if current_user["role"] != "organization":
        raise HTTPException(status_code=403, detail="Only organizations can do this")
    profile = db.exec(
        select(OrganizationProfile).where(
            OrganizationProfile.user_id == int(current_user["sub"])
        )
    ).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Organization profile not found")
    return profile


def _validate_ids(db: Session, payload: CoverageRequest) -> tuple[list[int], list[int]]:
    category_ids = sorted(set(payload.category_ids))
    area_ids = sorted(set(payload.area_ids))
    if not category_ids or not area_ids:
        raise HTTPException(status_code=400, detail="Choose at least one category and one area")

    found_categories = set(db.exec(select(Category.id).where(Category.id.in_(category_ids))).all())
    if found_categories != set(category_ids):
        raise HTTPException(status_code=404, detail="One or more categories not found")

    found_areas = set(db.exec(select(Area.id).where(Area.id.in_(area_ids))).all())
    if found_areas != set(area_ids):
        raise HTTPException(status_code=404, detail="One or more areas not found")

    return category_ids, area_ids


def _build_me(db: Session, profile: OrganizationProfile) -> OrganizationMeResponse:
    coverage = db.exec(
        select(Coverage)
        .where(Coverage.organization_id == profile.id)
        .order_by(Coverage.category_id, Coverage.area_id)
    ).all()

    counts = {s.value: 0 for s in ORG_STATUSES}
    rows = db.exec(
        select(Report.status, func.count(Report.id))
        .where(Report.organization_id == profile.id)
        .group_by(Report.status)
    ).all()
    for status, total in rows:
        key = ReportStatus(status).value
        if key in counts:
            counts[key] = total

    return OrganizationMeResponse(
        id=profile.id,
        organization_name=profile.organization_name,
        org_type=profile.org_type,
        description=profile.description,
        coverage=coverage,
        report_counts=counts,
    )


@router.get("/me", response_model=OrganizationMeResponse)
def get_my_organization(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    profile = _current_org(db, current_user)
    return _build_me(db, profile)


@router.post("/me/coverage", response_model=OrganizationMeResponse)
def add_coverage(
    payload: CoverageRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    """Cover every combination of the chosen categories and areas.

    Waiting reports for each newly covered pair are assigned automatically.
    """
    profile = _current_org(db, current_user)
    category_ids, area_ids = _validate_ids(db, payload)

    existing = set(
        db.exec(
            select(Coverage.category_id, Coverage.area_id).where(
                Coverage.organization_id == profile.id
            )
        ).all()
    )

    new_pairs = []
    for category_id in category_ids:
        for area_id in area_ids:
            if (category_id, area_id) not in existing:
                db.add(
                    Coverage(
                        organization_id=profile.id,
                        category_id=category_id,
                        area_id=area_id,
                    )
                )
                new_pairs.append((category_id, area_id))
    db.flush()  # make the new coverage rows visible to the routing queries

    for category_id, area_id in new_pairs:
        backfill_waiting_reports(db, category_id, area_id)

    db.commit()
    return _build_me(db, profile)


@router.post("/me/coverage/remove", response_model=OrganizationMeResponse)
def remove_coverage(
    payload: CoverageRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user_id),
):
    """Remove every combination of the chosen categories and areas.

    Reports already assigned to this organization stay with it.
    """
    profile = _current_org(db, current_user)
    category_ids, area_ids = _validate_ids(db, payload)

    rows = db.exec(
        select(Coverage).where(
            Coverage.organization_id == profile.id,
            Coverage.category_id.in_(category_ids),
            Coverage.area_id.in_(area_ids),
        )
    ).all()
    for row in rows:
        db.delete(row)
    db.commit()
    return _build_me(db, profile)