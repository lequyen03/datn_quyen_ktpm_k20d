from datetime import date
import traceback
import math
from models.attendance_model import add_attendance_log, add_employee_shift, add_location, add_shift, delete_employee_shift, get_all_locations, get_weekly_employee_shifts, get_shifts, update_employee_shift, update_location, update_shift
from schemas.attendance_schema import AttendanceLogRequest, EmployeeShiftRequest, LocationRequest, ShiftRequest


async def add_location_handler(loc: LocationRequest):
    try:
        # Gọi hàm thêm vào DB đã viết ở bước trước
        result = await add_location(loc)
        if result:
            print(f"✅ Thêm vị trí thành công: {loc.name}")
        return result
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi thêm vị trí mới: {str(e)}")
        return None
    
async def update_location_handler(loc_id: int, loc: LocationRequest):
    try:
        success = await update_location(loc_id, loc)
        if success:
            print(f"✅ Cập nhật vị trí ID {loc_id} thành công.")
        else:
            print(f"⚠️ Không tìm thấy vị trí ID {loc_id} để cập nhật.")
        return success
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi cập nhật vị trí: {str(e)}")
        return False
    
async def get_locations_handler(is_active: bool | None = None, search_name: str | None = None):
    try:
        locations = await get_all_locations(is_active, search_name)
        print(f"🔍 Tìm thấy {len(locations)} vị trí phù hợp.")
        return locations
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi lấy danh sách vị trí: {str(e)}")
        return []
    
#====================================================================================================

async def add_shift_handler(shift: ShiftRequest) -> int | None:
    try:
        # Gọi hàm add_shift đã viết ở tầng Model
        new_id = await add_shift(shift)
        if new_id:
            print(f"✅ Đã thêm ca làm việc: {shift.name} (ID: {new_id})")
        return new_id
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi thêm ca làm việc mới: {str(e)}")
        return None    
    
async def update_shift_handler(shift_id: int, shift: ShiftRequest) -> bool:
    try:
        success = await update_shift(shift_id, shift)
        if success:
            print(f"✅ Cập nhật thành công ca làm việc ID: {shift_id}")
        else:
            print(f"⚠️ Không tìm thấy hoặc không có thay đổi cho ca ID: {shift_id}")
        return success
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi cập nhật ca làm việc: {str(e)}")
        return False

async def get_shifts_handler(is_active: bool | None = None, search_name: str | None = None) -> list:
    try:
        # Gọi hàm lấy danh sách có bộ lọc động từ Model
        shifts = await get_shifts(is_active, search_name)
        print(f"🔍 Tìm thấy {len(shifts)} ca làm việc phù hợp.")
        return shifts
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi lấy danh sách ca làm việc: {str(e)}")
        return []


#========================================================================================================

async def add_employee_shift_handler(item: EmployeeShiftRequest) -> int | None:
    try:
        # Logic nghiệp vụ: Kiểm tra ngày kết thúc (nếu có) phải sau ngày bắt đầu
        if item.applicable_to and item.applicable_to < item.applicable_from:
            print("⚠️ Lỗi: Ngày kết thúc không thể trước ngày bắt đầu.")
            return None

        # Gọi Model để lưu vào DB
        new_id = await add_employee_shift(item)
        
        if new_id:
            print(f"✅ Đã gán ca ID {item.shift_id} cho nhân viên ID {item.user_id} (Thứ {item.day_of_week})")
        return new_id
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi thêm lịch phân ca: {str(e)}")
        return None

async def update_employee_shift_handler(es_id: int, item: EmployeeShiftRequest) -> bool:
    try:
        # Kiểm tra tính logic của ngày tháng trước khi cập nhật
        if item.applicable_to and item.applicable_to < item.applicable_from:
            print("⚠️ Lỗi: Khoảng thời gian áp dụng không hợp lệ.")
            return False

        success = await update_employee_shift(es_id, item)
        if success:
            print(f"✅ Đã cập nhật lịch phân ca ID: {es_id}")
        else:
            print(f"⚠️ Không tìm thấy lịch phân ca ID: {es_id} để cập nhật.")
        return success
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi sửa lịch phân ca: {str(e)}")
        return False

async def get_employee_shifts_handler(start_date: date, end_date: date,search_conditions: dict | None = None) -> list:
    try:
        # Gọi Model với các tham số lọc động
        data = await get_weekly_employee_shifts(start_date, end_date, search_conditions)
        print(f"🔍 Tìm thấy {len(data)} bản ghi phân ca phù hợp.")
        return data
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi lấy danh sách phân ca: {str(e)}")
        return []
    
async def delete_employee_shift_handler(es_id: int) -> bool:
    try:
        success = await delete_employee_shift(es_id)
        if success:
            print(f"🗑️ Đã xóa lịch phân ca ID: {es_id}")
        return success
    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi xóa lịch phân ca: {str(e)}")
        return False

def is_within_radius(user_lat, user_lng, loc_lat, loc_lng, radius):
    # Bán kính Trái Đất (mét)
    R = 6371000 
    # Ép kiểu tất cả sang float để đảm bảo tính toán an toàn
    user_lat, user_lng = float(user_lat), float(user_lng)
    loc_lat, loc_lng = float(loc_lat), float(loc_lng)
    
    phi1, phi2 = math.radians(user_lat), math.radians(loc_lat)
    dphi = math.radians(loc_lat - user_lat)
    dlambda = math.radians(loc_lng - user_lng)
    
    a = math.sin(dphi / 2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    
    distance = R * c
    return distance <= radius, distance


async def add_attendance_log_handler(log: AttendanceLogRequest, current_lat: float, current_lng: float):
    try:
        # 1. Lấy danh sách địa điểm
        locations = await get_all_locations(search_id=log.location_id, is_active=True)
        
        # KIỂM TRA: Nếu danh sách rỗng (không tìm thấy địa điểm)
        if not locations:
            return {"success": False, "message": "Địa điểm chấm công không tồn tại hoặc bị khóa"}
        
        # Gán địa điểm sau khi đã xác nhận danh sách có dữ liệu
        location = locations[0] 

        # 2. Kiểm tra khoảng cách
        # Giả định hàm is_within_radius trả về (bool, float)
        valid, dist = is_within_radius(
            current_lat, current_lng, 
            float(location['latitude']), 
            float(location['longitude']), 
            location['radius_meters']
        )
        if not valid:
            return {
                "success": False, 
                "message": f"Bạn đang ở ngoài vùng quy định ({round(dist)}m). Vui lòng đến gần văn phòng hơn."
            }
        
        # 3. Gọi hàm lưu vào database (đã xử lý logic late/early ở bước trước)
        return await add_attendance_log(log)
    
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"❌ Lỗi khi thêm log chấm công: {str(e)}")
        return {
            "success": False, 
            "message": f"Hệ thống gặp sự cố: {str(e)}"
        }