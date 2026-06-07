import asyncio
import json
import time
from fastapi import APIRouter, Body, HTTPException, Depends, Query
from utils.security import check_token, require_permission
import httpx 
from fastapi import Depends
from schemas.user_schema import Position, Departments, ProfilesRequest, UserProfileRequest
from handlers.user_handler import add_department_handler, add_position_handler, add_user_and_profile_handler, delete_department_handler, get_departments_handler, get_positions_handler, get_users, update_department_handler, update_position_handler, delete_position_handler, update_user_and_profile_handler
router = APIRouter()


@router.post(
    "/position/add",
    summary="Thêm vị trí công việc mới",
    tags=["Quản lý Vị trí"],
    description="Tạo một vị trí mới trong hệ thống. Yêu cầu quyền Admin và token hợp lệ."
)
async def add_position(
    pos: Position,
    token: str = Depends(require_permission("Nhân sự.Quản lý phòng ban"))
):
    try:
        return await add_position_handler(pos)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")


@router.get(
    "/positions",
    summary="Lấy danh sách tất cả vị trí",
    tags=["Quản lý Vị trí"],
    description="Trả về danh sách toàn bộ các vị trí công việc đang có trong cơ sở dữ liệu."
)
async def get_position(
    token: str = Depends(check_token)
):
    try:
        return await get_positions_handler()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.put(
    "/position/update",
    summary="Cập nhật thông tin vị trí",
    tags=["Quản lý Vị trí"],
    description="Thay đổi tên, lương cơ bản hoặc mô tả của một vị trí" \
    " dựa trên ID truyền vào trong body. Đồng thời update tất cả vị trí cho nhân viên liên quan"
)
async def update_position(
    pos: Position,
    token: str = Depends(require_permission("Nhân sự.Quản lý phòng ban"))
):
    try:
        return await update_position_handler(pos)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")


@router.delete(
    "/position/delete",
    summary="Xóa một vị trí",
    tags=["Quản lý Vị trí"],
    description="Xóa bỏ hoàn toàn một vị trí khỏi hệ thống thông qua ID, Trước khi xóa cần làm trống danh sách nhân viên tại vị trí đó"
)
async def delete_position(
    pos_id: int = Query(..., description="ID của vị trí cần xóa"),
    token: str = Depends(require_permission("Nhân sự.Quản lý phòng ban"))
):
    try:
        return await delete_position_handler(pos_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")



#===============================================================================================================

@router.post(
    "/department/add",
    summary="Thêm phòng ban mới",
    tags=["Quản lý Phòng ban"],
    description="Tạo một phòng ban mới trong hệ thống. Yêu cầu quyền Admin và token hợp lệ."
)
async def add_department(
    pos: Departments,
    token: str = Depends(require_permission("Nhân sự.Quản lý phòng ban"))
):
    try:
        return await add_department_handler(pos)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")


@router.get(
    "/departments",
    summary="Lấy danh sách tất cả phòng ban",
    tags=["Quản lý Phòng ban"],
    description="Trả về danh sách toàn bộ các phòng ban công việc đang có trong cơ sở dữ liệu."
)
async def get_departments(
    token: str = Depends(check_token)
):
    try:
        return await get_departments_handler()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.put(
    "/department/update",
    summary="Cập nhật thông tin phòng ban",
    tags=["Quản lý Phòng ban"],
    description="Thay đổi tên, người quản lí của một phòng ban" \
    " dựa trên ID truyền vào trong body. Đồng thời update tất cả phòng ban cho nhân viên liên quan"
)
async def update_department(
    pos: Departments,
    token: str = Depends(require_permission("Nhân sự.Quản lý phòng ban"))
):
    try:
        return await update_department_handler(pos)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")


@router.delete(
    "/department/delete",
    summary="Xóa một phòng ban",
    tags=["Quản lý Phòng ban"],
    description="Xóa bỏ hoàn toàn một phòng ban khỏi hệ thống thông qua ID, Trước khi xóa cần làm trống danh sách nhân viên tại phòng ban đó, đồng thời không cho xóa nếu có phòng ban con bên trong"
)
async def delete_department(
    dept_id: int = Query(..., description="ID của vị phòng ban xóa"),
    token: str = Depends(require_permission("Nhân sự.Quản lý phòng ban"))
):
    try:
        return await delete_department_handler(dept_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")
    


#====================================================================================================================

@router.post(
    "/user/add", 
    summary="Thêm nhân viên mới",
    description="Tạo tài khoản đăng nhập đồng thời khởi tạo hồ sơ nhân viên. Dữ liệu bao gồm thông tin account và profile lồng nhau.",
    tags=["Quản lý Nhân viên"]
)
async def add_user_profile_api(
    data: UserProfileRequest,
    token: str = Depends(require_permission("Nhân sự.Thêm mới"))
):
    try:
        result = await add_user_and_profile_handler(data)
        if not result:
            raise HTTPException(status_code=400, detail="Không thể tạo nhân viên. Vui lòng kiểm tra lại dữ liệu.")
        return {"status": "success", "user_id": result}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi hệ thống: {str(e)}")


@router.put(
    "/user/update/{user_id}", 
    summary="Cập nhật thông tin nhân viên",
    description="Cập nhật toàn diện cả tài khoản (username, email...) và hồ sơ (họ tên, phòng ban...) dựa trên User ID.",
    tags=["Quản lý Nhân viên"]
)
async def update_user_profile_api(
    user_id: int,
    data: UserProfileRequest,
    token: str = Depends(require_permission("Nhân sự.Chỉnh sửa"))
):
    try:
        success = await update_user_and_profile_handler(user_id, data)
        if not success:
            raise HTTPException(status_code=400, detail=f"Cập nhật thất bại cho User ID {user_id}")
        return {"status": "success", "message": "Thông tin nhân viên đã được cập nhật"}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi hệ thống: {str(e)}")


@router.post(
    "/users", 
    summary="Lấy thông tin nhân viên (1 hoặc nhiều)",
    description="Lấy danh sách nhân viên, 1 hoặc nhiều người, có điều kiện tìm kiếm nếu cần\n" \
    "Có 3 trường hợp: \n" \
    "1. TH1: Người có quyền xem all nhân viên (1 - EMP.VIEW_ALL trong bảng permission)\n" \
    "2. TH2: Người có chức vụ là trưởng phòng, tức có id trùng với manager_id trong bảng departments\n" \
    "3. TH3: Nhân sự, là trường hợp chỉ lấy được duy nhất thông tin của nhân sự đó",
    tags=["Quản lý Nhân viên"]
)
async def get_user_profile_api(
    search_conditions: dict | None = Body(None),
    limit: int = Body(30),
    offset: int = Body(0),
    token: str = Depends(check_token) # Giữ check_token vì trong handler sẽ phân 3 trường hợp
):
    try:
        return await get_users(token, search_conditions, limit, offset)
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi hệ thống: {str(e)}")






