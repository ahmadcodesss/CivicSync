from datetime import datetime
from enum import Enum
from typing import Optional
from sqlmodel import SQLModel, Field


class UserRole(str, Enum):
    citizen = "citizen"
    organization = "organization"


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=100, nullable=False)
    email: str = Field(max_length=255, nullable=False, unique=True, index=True)
    password_hash: str = Field(max_length=255, nullable=False)
    role: UserRole = Field(nullable=False)
    created_at: datetime = Field(default_factory=datetime.utcnow, nullable=False)