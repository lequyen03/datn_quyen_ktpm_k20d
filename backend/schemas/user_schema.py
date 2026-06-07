from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel
from schemas.auth_schema import Permissions




class Position(BaseModel): # Vị trí
    id: int | None = None
    name: str
    base_salary: float # Lương cơ bản
    description: str # Miêu tả

class Departments(BaseModel):
    id: int | None = None
    name: str
    parent_id: Optional[int] = None # Cho phép null
    manager_id: Optional[int] = None # Cho phép null
    created_at: datetime | None = None

class ProfilesRequest(BaseModel):
    # user_id: int
    full_name: str
    phone: str | None = None
    address: str | None = None
    citizen_id: str | None = None # CCCD
    bank_account: str | None = None
    position_id: int
    department_id: int
    contract_types: str | None = None

class UserProfileRequest(BaseModel):
    username: str
    password: str | None = None
    email: str | None = None
    status: str | None = "active"
    code_user: str
    role_id: int | None = None
    profile: ProfilesRequest
    permission_ids: list[int]

class ProfilesResponse(BaseModel):
    user_id: int
    full_name: str
    phone: str | None = None
    address: str | None = None
    citizen_id: str | None = None # CCCD
    bank_account: str | None = None
    joining_date: datetime | None = None
    position_id: int
    position_name: str
    department_id: int
    department_name: str
    contract_types: str | None = None

class UserProfileResponse(BaseModel):
    id: int
    username: str
    password: str
    email: str | None = None
    status: str
    created_at: datetime
    code_user: str
    role_id: int | None = None
    role_name: str | None = None
    profile: ProfilesResponse
    permissions: list[Permissions]
    individual_permission_ids: list[int] = []
