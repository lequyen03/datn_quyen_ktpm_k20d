from datetime import datetime, date
from pydantic import BaseModel
from typing import Optional, Dict, Any

class PayrollPeriodSchema(BaseModel): # kỳ lương
    id: Optional[int] = None
    month: int
    year: int
    status: str = "Draft"

class PayslipSchema(BaseModel): # Phiếu lương
    id: Optional[int] = None
    user_id: int
    period_id: int
    total_work_days: float
    gross_salary: float
    net_salary: float
    allowances_deductions: Optional[Dict[str, Any]] = None # danh sách các phụ cấp, đãi ngộ thêm nếu có
    created_at: Optional[datetime] = None
    note: Optional[str] = ""

class PayrollGenerateRequest(BaseModel):
    month: int
    year: int

class PayslipStatusUpdateRequest(BaseModel):
    status: str

class PayslipBatchStatusUpdateRequest(BaseModel):
    ids: list[int]
    status: str
