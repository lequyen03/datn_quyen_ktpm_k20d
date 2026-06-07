import asyncio
from datetime import date
import json
import time
from fastapi import APIRouter, Body, HTTPException, Depends, Query
from handlers.attendance_handler import add_attendance_log_handler, add_employee_shift_handler, add_location_handler, add_shift_handler, delete_employee_shift_handler, get_employee_shifts_handler, get_locations_handler, get_shifts_handler, update_employee_shift_handler, update_location_handler, update_shift_handler
from schemas.attendance_schema import AttendanceLogRequest, EmployeeShiftRequest, LocationRequest, ShiftRequest
from utils.security import check_token, require_permission
import httpx 
from fastapi import Depends


router = APIRouter()


@router.post(
    "/location/add",
    summary="Thêm vị trí chấm công mới",
    tags=["Quản lý Vị trí Chấm công"],
    description="Tạo một điểm chấm công mới (tọa độ, bán kính). Yêu cầu token hợp lệ."
)
async def add_location_api(
    loc: LocationRequest, 
    token: str = Depends(require_permission("Chấm công.Quản lý"))
):
    try:
        return await add_location_handler(loc)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.get(
    "/location/list",
    summary="Lấy danh sách vị trí chấm công",
    tags=["Quản lý Vị trí Chấm công"]
)
async def get_locations_api(
    is_active: bool | None = Query(None, description="Lọc theo trạng thái hoạt động"),
    search_name: str | None = Query(None, description="Tìm kiếm theo tên vị trí"),
    token: str = Depends(require_permission("Chấm công.Xem toàn bộ"))
):
    try:
        return await get_locations_handler(is_active, search_name)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.put(
    "/location/update/{loc_id}",
    summary="Cập nhật vị trí chấm công",
    tags=["Quản lý Vị trí Chấm công"]
)
async def update_location_api(
    loc_id: int,
    loc: LocationRequest,
    token: str = Depends(require_permission("Chấm công.Quản lý"))
):
    try:
        success = await update_location_handler(loc_id, loc)
        if not success:
            raise HTTPException(status_code=404, detail="Không tìm thấy vị trí hoặc cập nhật thất bại")
        return {"message": "Cập nhật thành công"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")
    


#===============================================================================================


@router.post(
    "/shift/add",
    summary="Thêm ca làm việc mới",
    tags=["Quản lý Ca làm việc"],
    description="Tạo cấu hình ca làm việc (giờ check-in/out). Yêu cầu token hợp lệ."
)
async def add_shift_api(
    shift: ShiftRequest,
    token: str = Depends(require_permission("Chấm công.Quản lý"))
):
    try:
        return await add_shift_handler(shift)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.get(
    "/shift/list",
    summary="Lấy danh sách ca làm việc",
    tags=["Quản lý Ca làm việc"]
)
async def get_shifts_api(
    is_active: bool | None = Query(None),
    search_name: str | None = Query(None),
    token: str = Depends(check_token)
):
    try:
        return await get_shifts_handler(is_active, search_name)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.put(
    "/shift/update/{shift_id}",
    summary="Cập nhật ca làm việc",
    tags=["Quản lý Ca làm việc"]
)
async def update_shift_api(
    shift_id: int,
    shift: ShiftRequest,
    token: str = Depends(require_permission("Chấm công.Quản lý"))
):
    try:
        success = await update_shift_handler(shift_id, shift)
        if not success:
            raise HTTPException(status_code=404, detail="Không tìm thấy ca làm việc")
        return {"message": "Cập nhật thành công"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

# ==========================================================================================================================================

@router.post(
    "/employee-shift/add",
    summary="Gán ca làm việc cho nhân viên",
    tags=["Quản lý Phân ca"],
    description="Tạo lịch phân ca cho nhân viên theo thứ và khoảng thời gian. Yêu cầu token hợp lệ."
)
async def add_employee_shift_api(
    item: EmployeeShiftRequest, 
    token: str = Depends(require_permission("Chấm công.Quản lý"))
):
    try:
        result = await add_employee_shift_handler(item)
        if result is None:
            raise HTTPException(status_code=400, detail="Không thể gán ca. Vui lòng kiểm tra lại dữ liệu hoặc khoảng thời gian.")
        return {"id": result, "message": "Gán ca thành công"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.post(
    "/employee-shift/list",
    summary="Lấy danh sách lịch phân ca, kèm chấm công của ca đó",
    tags=["Quản lý Phân ca"],
    description="Lấy danh sách lịch phân ca, có thể lọc theo nhân viên hoặc ca làm việc. Kịch bản get ca: https://gemini.google.com/gem/coding-partner/c3220c531fc44c37"
)
async def get_employee_shifts_api(
    start_date: date, 
    end_date: date,
    search_conditions: dict | None = Body(None),
    user: dict = Depends(check_token)
) -> list:
    try:
        # Nếu không có quyền xem toàn bộ, ép buộc lọc theo chính mình
        if "Chấm công.Xem toàn bộ" not in user.get('permissions', []):
            if search_conditions is None:
                search_conditions = {}
            search_conditions['user_id'] = user['id']
            
        return await get_employee_shifts_handler(start_date, end_date, search_conditions)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.put(
    "/employee-shift/update/{es_id}",
    summary="Cập nhật lịch phân ca",
    tags=["Quản lý Phân ca"]
)
async def update_employee_shift_api(
    es_id: int,
    item: EmployeeShiftRequest,
    token: str = Depends(require_permission("Chấm công.Quản lý"))
):
    try:
        success = await update_employee_shift_handler(es_id, item)
        if not success:
            raise HTTPException(status_code=404, detail="Không tìm thấy lịch phân ca hoặc dữ liệu không hợp lệ")
        return {"message": "Cập nhật lịch phân ca thành công"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.delete(
    "/employee-shift/delete/{es_id}",
    summary="Xóa lịch phân ca",
    tags=["Quản lý Phân ca"]
)
async def delete_employee_shift_api(
    es_id: int,
    token: str = Depends(require_permission("Chấm công.Quản lý"))
):
    try:
        success = await delete_employee_shift_handler(es_id)
        if not success:
            raise HTTPException(status_code=404, detail="Không tìm thấy lịch phân ca để xóa")
        return {"message": "Đã xóa lịch phân ca thành công"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")


#==================================================================================================================
@router.post(
    "/attendance/check",
    summary="Thực hiện chấm công Check-in/Check-out",
    tags=["Máy chấm công"],
    description="Gửi dữ liệu chấm công. Tọa độ GPS được truyền riêng để xác thực vị trí."
)
async def attendance_check_api(
    data: AttendanceLogRequest, 
    current_lng: float = Body(..., description="Kinh độ hiện tại của thiết bị"),
    current_lat: float = Body(..., description="Vĩ độ hiện tại của thiết bị"), 
    token_payload: dict = Depends(check_token)
):
    try:
        # Ghi đè user_id từ token để tránh giả mạo
        data.user_id = token_payload.get("id")
        
        # Gọi handler và truyền rời các tham số tọa độ
        result = await add_attendance_log_handler(
            data, 
            current_lat, 
            current_lng
        )
        print(result)
        
        if result.get("success"):
            return result
        
        raise HTTPException(
            status_code=400, 
            detail=result.get("message", "Chấm công thất bại")
        )
        
    except HTTPException as he:
        raise he
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Lỗi Server: {str(e)}")

