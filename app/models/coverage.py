from typing import Optional
from sqlalchemy import Index, UniqueConstraint
from sqlmodel import SQLModel, Field


class Coverage(SQLModel, table=True):
    """One row = one organization serves one category in one area.

    Several organizations may cover the same (category, area); routing picks
    the organization whose account was created first (lowest organizationprofile.id).
    """

    __table_args__ = (
        UniqueConstraint(
            "organization_id", "category_id", "area_id",
            name="uq_coverage_org_category_area",
        ),
        Index("ix_coverage_category_area", "category_id", "area_id"),
    )

    id: Optional[int] = Field(default=None, primary_key=True)
    organization_id: int = Field(foreign_key="organizationprofile.id", nullable=False, index=True)
    category_id: int = Field(foreign_key="category.id", nullable=False)
    area_id: int = Field(foreign_key="area.id", nullable=False)