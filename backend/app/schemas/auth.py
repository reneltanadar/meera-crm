
from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user_id: int
    name: str
    email: str
    role: str


class EmployeeCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    can_create_clients: bool = False
    can_edit_clients: bool = False
    can_delete_clients: bool = False

    can_create_leads: bool = False
    can_edit_leads: bool = False
    can_delete_leads: bool = False


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    is_active: bool

    can_create_clients: bool
    can_edit_clients: bool
    can_delete_clients: bool

    can_create_leads: bool
    can_edit_leads: bool
    can_delete_leads: bool



class EmployeePermissionsUpdate(BaseModel):
    can_create_clients: bool | None = None
    can_edit_clients: bool | None = None
    can_delete_clients: bool | None = None

    can_create_leads: bool | None = None
    can_edit_leads: bool | None = None
    can_delete_leads: bool | None = None
