
from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ClientCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    company_name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    type: Literal["client", "lead"]
    source: str | None = None
    status: str = "new"
    follow_up_date: date | None = None
    notes: str | None = None


class ClientUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    company_name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    type: Literal["client", "lead"] | None = None
    source: str | None = None
    status: str | None = None
    follow_up_date: date | None = None
    notes: str | None = None


class ClientResponse(BaseModel):
    id: int
    name: str
    company_name: str | None
    email: str | None
    phone: str | None
    type: str
    source: str | None
    status: str
    follow_up_date: date | None
    notes: str | None

    model_config = ConfigDict(from_attributes=True)
