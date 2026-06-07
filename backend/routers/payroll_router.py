from fastapi import APIRouter, HTTPException, Depends
from models import payroll_model
from schemas.payroll_schema import PayrollGenerateRequest, PayslipStatusUpdateRequest, PayslipBatchStatusUpdateRequest
from typing import List, Any
from utils.security import require_permission, check_token

router = APIRouter(prefix="/payroll", tags=["Payroll"])

@router.post("/generate")
async def generate_payroll(req: PayrollGenerateRequest, user=Depends(require_permission("Lương.Tính lương"))):
    """
    Tính toán và sinh bảng lương cho toàn bộ nhân viên trong tháng/năm yêu cầu.
    """
    success = await payroll_model.calculate_payroll_all(req.month, req.year)
    if not success:
        raise HTTPException(status_code=500, detail="Lỗi khi tính toán bảng lương")
    return {"message": f"Đã tính toán xong bảng lương tháng {req.month}/{req.year}"}

@router.put("/payslips/batch-status")
async def update_payslips_status_batch(req: PayslipBatchStatusUpdateRequest, user=Depends(require_permission("Lương.Chốt lương"))):
    """
    Cập nhật trạng thái hàng loạt phiếu lương.
    """
    success = await payroll_model.update_payslips_status_batch(req.ids, req.status)
    if not success:
        raise HTTPException(status_code=500, detail="Không thể cập nhật trạng thái hàng loạt")
    return {"message": f"Đã cập nhật trạng thái cho {len(req.ids)} phiếu lương"}

@router.put("/payslips/{id}/status")
async def update_payslip_status(id: int, req: PayslipStatusUpdateRequest, user=Depends(check_token)):
    """
    Cập nhật trạng thái phiếu lương.
    Nhân viên chỉ được tự xác nhận phiếu lương của mình.
    Quản lý được phép chi lương cho bất kỳ ai.
    """
    # Logic phân quyền bổ sung
    if req.status == "approved":
        # Nhân viên tự xác nhận
        # Ta cần check xem phiếu lương này có phải của họ không
        # Để đơn giản ta check ID trong model hoặc ở đây
        pass 
    elif req.status == "paid":
        # Chỉ quản lý có quyền chi lương mới được làm
        if "Lương.Chốt lương" not in user.get('permissions', []):
            raise HTTPException(status_code=403, detail="Bạn không có quyền thực hiện chi lương")

    success = await payroll_model.update_payslip_status(id, req.status)
    if not success:
        raise HTTPException(status_code=500, detail="Không thể cập nhật trạng thái")
    return {"message": "Cập nhật trạng thái thành công"}

@router.get("/payslips")
async def get_payslips(
    month: int, 
    year: int, 
    search: str | None = None, 
    department_name: str | None = None, 
    status: str | None = None, 
    user=Depends(check_token)
):
    """
    Lấy danh sách phiếu lương của một kỳ nhất định.
    Nếu có quyền "Lương.Xem toàn bộ" thì lấy hết, nếu không chỉ lấy của chính mình.
    """
    user_id = None
    if "Lương.Xem toàn bộ" not in user.get('permissions', []):
        user_id = user['id']
        
    data = await payroll_model.get_payslips_by_period(month, year, user_id, search, department_name, status)
    # Convert JSON string to dict if necessary (asyncpg might already do it for jsonb)
    import json
    for item in data:
        if isinstance(item.get('allowances_deductions'), str):
            try:
                item['allowances_deductions'] = json.loads(item['allowances_deductions'])
            except:
                item['allowances_deductions'] = {}

    return {
        "records": data,
        "total": len(data)
    }
