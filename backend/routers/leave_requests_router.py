import asyncio
import json
import time
from fastapi import APIRouter, Body, HTTPException, Depends, Query
from handlers.leave_requests_handler import (
    add_leave_type_handler, get_all_leave_types_handler, update_leave_type_handler,
    add_leave_request_handler, get_all_leave_requests_handler, get_leave_requests_by_user_handler, approve_leave_request_handler,
    get_user_leave_stats_handler
)
from schemas.leave_requests_schema import LeaveTypesResponse, LeaveTypesRequest, LeaveRequest, LeaveResponse, LeaveCreate
from utils.security import check_token, require_permission
import httpx 
from datetime import datetime
from fastapi import Depends


router = APIRouter()

@router.post(
    "/leave-types/add",
    summary="Thêm loại nghỉ phép mới",
    tags=["Quản lý Nghỉ phép"],
    description="Tạo một loại nghỉ phép mới (ví dụ: Nghỉ phép năm, Nghỉ ốm). Yêu cầu token hợp lệ."
)
async def add_leave_type_api(
    lt: LeaveTypesRequest, 
    token: str = Depends(require_permission("Đơn từ.Xem toàn bộ"))
):
    try:
        result = await add_leave_type_handler(lt)
        if result:
            return {"status": "success", "id": result}
        raise HTTPException(status_code=400, detail="Không thể thêm loại nghỉ phép")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")
    
@router.put(
    "/leave-types/update/{lt_id}",
    summary="Cập nhật loại nghỉ phép",
    tags=["Quản lý Nghỉ phép"],
    description="Chỉnh sửa thông tin loại nghỉ phép dựa trên ID. Yêu cầu token hợp lệ."
)
async def update_leave_type_api(
    lt_id: int,
    lt: LeaveTypesRequest, 
    token: str = Depends(require_permission("Đơn từ.Xem toàn bộ"))
):
    try:
        success = await update_leave_type_handler(lt_id, lt)
        if success:
            return {"status": "success", "message": "Cập nhật thành công"}
        raise HTTPException(status_code=400, detail="Cập nhật thất bại hoặc ID không tồn tại")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")
    
@router.get(
    "/leave-types/all",
    summary="Lấy danh sách tất cả loại nghỉ phép",
    tags=["Quản lý Nghỉ phép"],
    description="Trả về toàn bộ danh sách các loại nghỉ phép hiện có trong hệ thống.",
    response_model=list[LeaveTypesResponse]
)
async def get_all_leave_types_api(
    token: str = Depends(check_token)
):
    try:
        return await get_all_leave_types_handler()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.get(
    "/requests/all",
    summary="Lấy danh sách tất cả đơn từ",
    tags=["Quản lý Đơn từ"],
    description="Dành cho quản lý duyệt đơn. Yêu cầu quyền 'Đơn từ.Duyệt đơn'."
)
async def get_all_requests_api(
    status: str = Query(None),
    type_id: int = Query(None),
    from_date: str = Query(None),
    to_date: str = Query(None),
    month: int = Query(None),
    year: int = Query(None),
    token_data: dict = Depends(require_permission("Đơn từ.Duyệt đơn"))
):
    try:
        return await get_all_leave_requests_handler(status, type_id, from_date, to_date, month, year)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get(
    "/requests/me",
    summary="Lấy danh sách đơn của tôi",
    tags=["Quản lý Đơn từ"],
    description="Nhân viên xem đơn của chính mình."
)
async def get_my_requests_api(
    status: str = Query(None),
    type_id: int = Query(None),
    from_date: str = Query(None),
    to_date: str = Query(None),
    month: int = Query(None),
    year: int = Query(None),
    token_data: dict = Depends(check_token)
):
    try:
        user_id = token_data.get("id")
        return await get_leave_requests_by_user_handler(user_id, status, type_id, from_date, to_date, month, year)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get(
    "/requests/my-stats",
    summary="Lấy thống kê nghỉ phép của tôi",
    tags=["Quản lý Đơn từ"],
    description="Nhân viên xem số ngày đã nghỉ và còn lại trong năm."
)
async def get_my_leave_stats_api(
    year: int = Query(None),
    token_data: dict = Depends(check_token)
):
    try:
        user_id = token_data.get("id")
        current_year = year or datetime.now().year
        return await get_user_leave_stats_handler(user_id, current_year)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post(
    "/requests/add",
    summary="Tạo đơn từ mới",
    tags=["Quản lý Đơn từ"]
)
async def add_request_api(
    lr: LeaveCreate,
    token_data: dict = Depends(check_token)
):
    try:
        user_id = token_data.get("id")
        # Chuyển đổi từ LeaveCreate sang LeaveRequest để handler xử lý
        full_request = LeaveRequest(
            user_id=user_id,
            type_id=lr.type_id,
            start_date=lr.start_date,
            end_date=lr.end_date,
            start_period=lr.start_period,
            end_period=lr.end_period,
            total_days=lr.total_days,
            reason=lr.reason,
            status='pending',
            approved_by=None
        )
        result = await add_leave_request_handler(full_request)
        if result:
            return {"status": "success", "id": result}
        raise HTTPException(status_code=400, detail="Không thể tạo đơn")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post(
    "/requests/approve/{leave_id}",
    summary="Duyệt/Từ chối đơn từ",
    tags=["Quản lý Đơn từ"]
)
async def approve_request_api(
    leave_id: int,
    status: str = Query(..., regex="^(approved|rejected)$"),
    approval_note: str = Query(None),
    token_data: dict = Depends(require_permission("Đơn từ.Duyệt đơn"))
):
    try:
        manager_id = token_data.get("id")
        success = await approve_leave_request_handler(leave_id, status, manager_id, approval_note)
        if success:
            return {"status": "success"}
        raise HTTPException(status_code=400, detail="Thao tác thất bại")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
