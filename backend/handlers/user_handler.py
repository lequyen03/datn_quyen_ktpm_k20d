import traceback
from schemas.user_schema import Position, Departments, ProfilesRequest, UserProfileRequest
from models.user_model import add_position, add_user_and_profile, check_manager_department, get_positions, get_users_profile_list, update_position, delete_position, add_department, get_departments, update_department, delete_department, update_user_and_profile

# Hàm thêm vị trí mới
async def add_position_handler(pos: Position):
    try:
        return await add_position(pos)
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi thêm vị trí mới: {str(e)}")
        return []
    
# Handler Lấy danh sách vị trí
async def get_positions_handler():
    try:
        return await get_positions()
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi lấy danh sách vị trí: {str(e)}")
        return []
    
# Handler cập nhật vị trí
async def update_position_handler(pos: Position):
    try:
        return await update_position(pos)
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi cập nhật vị trí: {str(e)}")
        return []
    
# Handler xóa vị trí
async def delete_position_handler(pos_id: int):
    try:
        return await delete_position(pos_id)
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi xóa vị trí: {str(e)}")
        return []

#=========================================================================================================================

# Hàm thêm phòng ban
async def add_department_handler(dept: Departments):
    try:
        return await add_department(dept)
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi thêmphòng ban: {str(e)}")
        return []
    
# Handler Lấy danh sách phòng ban
async def get_departments_handler():
    try:
        return await get_departments()
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi lấy danh sách phòng ban: {str(e)}")
        return []
    
# Handler cập nhật phòng ban
async def update_department_handler(dept: Departments):
    try:
        return await update_department(dept)
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi cập nhật phòng ban: {str(e)}")
        return []
    
# Handler xóa phòng ban
async def delete_department_handler(dept_id: int):
    try:
        return await delete_department(dept_id)
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi xóa phòng ban: {str(e)}")
        return []
    

#============================================================================================================================

# Handler thêm nhân viên
async def add_user_and_profile_handler(data: UserProfileRequest):
    try:
        return await add_user_and_profile(data)
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi thêm nhân viên: {str(e)}")
        return []
    
# Handler sửa nhân viên
async def update_user_and_profile_handler(user_id: int, data: UserProfileRequest):
    try:
        return await update_user_and_profile(user_id, data)
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi cập nhật nhân viên: {str(e)}")
        return []
    

# Handler lấy danh sách nhân viên
async def get_users(user: dict, search_conditions: dict = None, limit: int = 30, offset: int = 0):
    try:
        # print(user)
        check_manager = await check_manager_department(user["id"])
        if "Nhân sự.Xem toàn bộ" in user.get('permissions', []):
            return await get_users_profile_list(search_conditions, limit, offset)
        elif check_manager == True:
            search_conditions["department_id"] = user["department_id"]
            return await get_users_profile_list(search_conditions, limit, offset)
        else:
            search_conditions["id"] = user["id"]
            return await get_users_profile_list(search_conditions, limit, offset)
        
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi lấy danh sáhc nhân viên: {str(e)}")
        return []

