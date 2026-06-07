import traceback

from models.leave_requests_model import (
    add_leave_type, get_all_leave_types, update_leave_type,
    add_leave_request, get_all_leave_requests, get_leave_requests_by_user, approve_leave_request,
    get_user_leave_stats
)
from schemas.leave_requests_schema import LeaveTypesResponse, LeaveTypesRequest, LeaveRequest


async def add_leave_type_handler(lt: LeaveTypesRequest):
    """
    Handler xử lý việc thêm một loại nghỉ phép mới.
    """
    try:
        # Gọi hàm xử lý database đã viết ở bước trước
        result = await add_leave_type(lt)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"❌ Lỗi khi thêm loại nghỉ phép: {str(e)}")
        return None
    

async def update_leave_type_handler(lt_id: int, lt: LeaveTypesRequest):
    """
    Handler xử lý việc cập nhật thông tin loại nghỉ phép hiện có.
    """
    try:
        # Gọi hàm update từ tầng database
        success = await update_leave_type(lt_id, lt)
        if success:
            print(f"✅ Cập nhật thành công loại nghỉ phép ID: {lt_id}")
        return success
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"❌ Lỗi khi cập nhật loại nghỉ phép: {str(e)}")
        return False
    
async def get_all_leave_types_handler() -> list[LeaveTypesResponse]:
    """
    Handler xử lý việc truy xuất toàn bộ danh sách loại nghỉ phép.
    """
    try:
        # Gọi hàm lấy dữ liệu và trả về danh sách Pydantic objects
        leave_types = await get_all_leave_types()
        return leave_types
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"❌ Lỗi khi lấy danh sách loại nghỉ phép: {str(e)}")
        return []

async def add_leave_request_handler(lr: LeaveRequest):
    try:
        return await add_leave_request(lr)
    except Exception as e:
        traceback.print_exc()
        return None

async def get_all_leave_requests_handler(status: str = None, type_id: int = None, from_date: str = None, to_date: str = None, month: int = None, year: int = None):
    try:
        return await get_all_leave_requests(status, type_id, from_date, to_date, month, year)
    except Exception as e:
        traceback.print_exc()
        return []

async def get_leave_requests_by_user_handler(user_id: int, status: str = None, type_id: int = None, from_date: str = None, to_date: str = None, month: int = None, year: int = None):
    try:
        return await get_leave_requests_by_user(user_id, status, type_id, from_date, to_date, month, year)
    except Exception as e:
        traceback.print_exc()
        return []

async def approve_leave_request_handler(leave_id: int, status: str, approved_by: int, approval_note: str = None):
    try:
        return await approve_leave_request(leave_id, status, approved_by, approval_note)
    except Exception as e:
        traceback.print_exc()
        return False

async def get_user_leave_stats_handler(user_id: int, year: int):
    try:
        return await get_user_leave_stats(user_id, year)
    except Exception as e:
        traceback.print_exc()
        return []
