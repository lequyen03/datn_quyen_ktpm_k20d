from datetime import datetime, date

from pydantic import BaseModel



class LoginRequest(BaseModel):
    username: str
    password: str

class RoleSchema(BaseModel):
    id: int
    name: str
    description: str | None = None
    permissions: list[str] = []

class RoleCreateSchema(BaseModel):
    name: str
    description: str | None = None
    permissions: list[str]

class Permissions(BaseModel):
    id: int
    name: str
    code: str

class UserData(BaseModel):
    # Thông tin tài khoản (Bảng users)
    id: int
    username: str
    email: str | None = None  # Cách viết mới thay cho Optional
    status: str
    created_at: datetime
    role_id: int | None = None
    role_name: str | None = None

    # Thông tin bổ sung (Có thể null)
    code_user: str | None = None
    full_name: str | None = None
    phone: str | None = None
    address: str | None = None
    citizen_id: str | None = None
    bank_account: str | None = None
    joining_date: date | None = None
    
    # Thông tin từ các bảng JOIN
    position_name: str | None = None
    base_salary: float | None = None
    department_name: str | None = None

    permissions: list[str]

class LoginResponse(BaseModel):
    access_token: str
    data_user: UserData


class PermissionUpdateSchema(BaseModel):
    user_id: int
    permission_ids: list[int]

class RoleUpdatePermissionsSchema(BaseModel):
    role_id: int
    permission_ids: list[int]