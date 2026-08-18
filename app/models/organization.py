from typing import Optional
from sqlmodel import SQLModel, Field


class OrganizationProfile(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", nullable=False, unique=True, index=True)
    organization_name: str = Field(max_length=150, nullable=False)
    org_type: Optional[str] = Field(default=None, max_length=50)
    description: Optional[str] = Field(default=None)