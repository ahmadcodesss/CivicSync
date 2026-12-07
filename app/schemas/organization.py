from typing import Optional
from pydantic import BaseModel


class CoverageRequest(BaseModel):
    category_ids: list[int]
    area_ids: list[int]


class CoverageItem(BaseModel):
    id: int
    category_id: int
    area_id: int

    class Config:
        from_attributes = True


class OrganizationMeResponse(BaseModel):
    id: int
    organization_name: str
    org_type: Optional[str]
    description: Optional[str]
    coverage: list[CoverageItem]
    report_counts: dict[str, int]