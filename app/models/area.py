from typing import Optional
from sqlalchemy import UniqueConstraint
from sqlmodel import SQLModel, Field


class Area(SQLModel, table=True):
    __table_args__ = (UniqueConstraint("name", "city", name="uq_area_name_city"),)

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=100, nullable=False)
    city: str = Field(max_length=100, nullable=False, index=True)