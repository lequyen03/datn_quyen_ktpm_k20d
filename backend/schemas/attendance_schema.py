from datetime import datetime, date, time

from pydantic import BaseModel
from schemas.leave_requests_schema import LeaveResponse

class ShiftRequest(BaseModel): # ca làm việc
    # id: int
    name: str
    start_time: time
    end_time: time
    min_checkin_before: time # Số phút tối thiểu được phép check-in trước khi ca bắt đầu.
    max_checkout_after: time # Số phút tối đa được phép check-out sau khi ca kết thúc.
    is_active: bool
    work_coefficient: float = 1.0

class LocationRequest(BaseModel): # lưu vị trí chấm công
    # id: int
    name: str
    address: str
    longitude: float # kinh độ
    latitude: float # vĩ độ
    radius_meters: int # bán kính
    is_active: bool
    # created_at: datetime

class EmployeeShiftRequest(BaseModel): # bảng lưu trữ lịch làm việc của nhân viên
    # id: int
    user_id: int
    shift_id: int
    day_of_week: int # Chạy từ 0-6 tương ứng với thứ 2 đến chủ nhật, mỗi người làm 6 ngày/ tuần thì tương ứng với 6 bản ghi từ thứ 2 đến thứ 7
    applicable_from: date # ngày bắt đầu áp dụng
    applicable_to: date # ngày kết thúc áp dụng


class AttendanceLogRequest(BaseModel): # log chấm công
    # id: int
    user_id: int
    # check_time: datetime
    type: str
    device_info: str
    shift_id: int
    # late_minutes: int # muộn số phút nếu có
    # early_leave_minutes: int # sớm số phút nếu có
    # total_work_hours: float
    # status: str
    location_id: int

class AttendanceLogResponse(BaseModel): # log chấm công
    id: int
    user_id: int
    check_time: datetime
    type: str
    device_info: str | None = None
    shift_id: int
    late_minutes: int | None = 0
    early_leave_minutes: int | None = 0
    total_work_hours: float | None = 0.0
    status: str | None = None
    location_id: int | None = None
    location_name: str | None = None

class EmployeeShiftResponse(BaseModel): # bảng lưu trữ lịch làm việc của nhân viên
    id: int
    user_id: int
    code_user: str
    full_name: str
    shift_id: int
    name: str
    start_time: time
    end_time: time
    min_checkin_before: time # Số phút tối thiểu được phép check-in trước khi ca bắt đầu.
    max_checkout_after: time # Số phút tối đa được phép check-out sau khi ca kết thúc.
    target_date: date
    day_of_week: int # Chạy từ 0-6 tương ứng với thứ 2 đến chủ nhật, mỗi người làm 6 ngày/ tuần thì tương ứng với 6 bản ghi từ thứ 2 đến thứ 7
    applicable_from: date # ngày bắt đầu áp dụng
    applicable_to: date | None = None # ngày kết thúc áp dụng
    is_active: bool = True
    attendance_log: list[AttendanceLogResponse] = []
    leave: LeaveResponse | None = None

    # --- Trường bổ trợ cho UI (Tính toán sẵn ở Backend) ---
    is_absent: bool = False # Vắng mặt
    is_leave: bool = False  # Đang nghỉ phép
    display_status: str = "" # "Chưa chấm công", "Nghỉ có phép", v.v.