from datetime import datetime, date, time
from pydantic import BaseModel


class LeaveTypesRequest(BaseModel): # bảng danh sách các đơn từ
    name: str
    is_paid: bool # Hưởng lương hay không
    max_days_per_year: int # giới hạn 1 năm được bao nhiêu đơn

class LeaveTypesResponse(BaseModel): # bảng danh sách các đơn từ
    id: int
    name: str
    is_paid: bool # Hưởng lương hay không
    max_days_per_year: int # giới hạn 1 năm được bao nhiêu đơn



class LeaveCreate(BaseModel):
    type_id: int
    start_date: date
    end_date: date
    start_period: str = "All Day"
    end_period: str = "All Day"
    total_days: float
    reason: str

class LeaveRequest(BaseModel):
    id: int | None = None
    user_id: int
    type_id: int
    start_date: date
    end_date: date
    start_period: str = "All Day"
    end_period: str = "All Day"
    total_days: float
    reason: str
    status: str = "pending"
    approved_by: int | None = None
    approval_note: str | None = None


class LeaveResponse(BaseModel):
    id: int
    user_id: int
    type_id: int # id kiểu đơnd
    name_leave: str
    start_date: datetime
    end_date: datetime
    start_period: str
    end_period: str
    total_days: float
    reason: str
    status: str # pending -> approved or rejected || cancelled hủy nếu chưa duyệt
    approved_by: int | None = None # id của người duyệt
    approval_note: str | None = None
    employee_name: str | None = None