import asyncio
from datetime import date, datetime, timedelta
import json
from schemas.leave_requests_schema import LeaveResponse
import database
import traceback
from schemas.attendance_schema import AttendanceLogRequest, AttendanceLogResponse, EmployeeShiftResponse, LocationRequest, ShiftRequest, EmployeeShiftRequest


async def add_location(loc: LocationRequest):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                INSERT INTO location_attendance (name, address, longitude, latitude, radius_meters, is_active, created_at) 
                VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id
            """
            new_id = await conn.fetchval(
                sql, loc.name, loc.address, loc.longitude, 
                loc.latitude, loc.radius_meters, loc.is_active, datetime.now()
            )
            print(f"Đã thêm vị trí mới với ID: {new_id}")
            return new_id
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi thêm vị trí: {str(e)}")
        return None
    
async def get_all_locations(is_active: bool | None = None, search_name: str | None = None, search_id: int | None = None):
    try:
        async with database.data_pool.acquire() as conn:
            sql = "SELECT * FROM location_attendance WHERE 1=1"
            params = []
            param_index = 1
            if is_active is not None:
                sql += f" AND is_active = ${param_index}"
                params.append(is_active)
                param_index += 1
            if search_name:
                sql += f" AND name ILIKE ${param_index}"
                params.append(f"%{search_name}%")
                param_index += 1
            if search_id:
                sql += f" AND id = ${param_index}"
                params.append(search_id)
                param_index += 1
            sql += " ORDER BY id DESC"
            rows = await conn.fetch(sql, *params)
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        return []
    
async def update_location(loc_id: int, loc: LocationRequest):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                UPDATE location_attendance 
                SET name = $1, address = $2, longitude = $3, 
                    latitude = $4, radius_meters = $5, is_active = $6
                WHERE id = $7
            """
            status = await conn.execute(
                sql, loc.name, loc.address, loc.longitude, 
                loc.latitude, loc.radius_meters, loc.is_active, loc_id
            )
            return status == "UPDATE 1"
    except Exception as e:
        traceback.print_exc()
        return False
    
async def add_shift(shift: ShiftRequest):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                INSERT INTO shifts (
                    name, start_time, end_time, 
                    min_checkin_before, max_checkout_after, is_active, work_coefficient
                ) 
                VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id
            """
            new_id = await conn.fetchval(
                sql, shift.name, shift.start_time, shift.end_time, 
                shift.min_checkin_before, shift.max_checkout_after, 
                shift.is_active, shift.work_coefficient
            )
            return new_id
    except Exception as e:
        traceback.print_exc()
        return None
    
async def update_shift(shift_id: int, shift: ShiftRequest):
    try:
        async with database.data_pool.acquire() as conn:
            async with conn.transaction():
                sql_shift = """
                    UPDATE shifts SET name = $1, start_time = $2, end_time = $3, 
                        min_checkin_before = $4, max_checkout_after = $5, 
                        is_active = $6, work_coefficient = $7
                    WHERE id = $8
                """
                status = await conn.execute(
                    sql_shift, shift.name, shift.start_time, shift.end_time, 
                    shift.min_checkin_before, shift.max_checkout_after, 
                    shift.is_active, shift.work_coefficient, shift_id
                )
                if not shift.is_active:
                    today = date.today()
                    await conn.execute("""
                        UPDATE employee_shifts SET applicable_to = $1
                        WHERE shift_id = $2 AND (applicable_to IS NULL OR applicable_to > $1)
                    """, today, shift_id)
                return status == "UPDATE 1"
    except Exception as e:
        traceback.print_exc()
        return False

async def get_shifts(is_active: bool | None = None, search_name: str | None = None):
    try:
        async with database.data_pool.acquire() as conn:
            sql = "SELECT * FROM shifts WHERE 1=1"
            params = []
            param_index = 1
            if is_active is not None:
                sql += f" AND is_active = ${param_index}"
                params.append(is_active)
                param_index += 1
            if search_name:
                sql += f" AND name ILIKE ${param_index}"
                params.append(f"%{search_name}%")
                param_index += 1
            sql += " ORDER BY id ASC"
            rows = await conn.fetch(sql, *params)
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        return []

async def add_employee_shift(item: EmployeeShiftRequest):
    try:
        async with database.data_pool.acquire() as conn:
            async with conn.transaction():
                yesterday = item.applicable_from - timedelta(days=1)
                await conn.execute("""
                    UPDATE employee_shifts SET applicable_to = $1
                    WHERE user_id = $2 AND day_of_week = $3
                      AND (applicable_to IS NULL OR applicable_to >= $4)
                """, yesterday, item.user_id, item.day_of_week, item.applicable_from)
                sql_insert = """
                    INSERT INTO employee_shifts (user_id, shift_id, day_of_week, applicable_from, applicable_to)
                    VALUES ($1, $2, $3, $4, $5) RETURNING id
                """
                new_id = await conn.fetchval(
                    sql_insert, item.user_id, item.shift_id, 
                    item.day_of_week, item.applicable_from, item.applicable_to
                )
                return new_id
    except Exception as e:
        traceback.print_exc()
        return None

async def get_weekly_employee_shifts(
    start_date: date, 
    end_date: date, 
    search_conditions: dict | None = None
) -> list[EmployeeShiftResponse]:
    try:
        search_conditions = search_conditions or {}
        
        async with database.data_pool.acquire() as conn:
            end_datetime = datetime.combine(end_date, datetime.max.time())
            
            sql_shifts = """
                SELECT 
                    es.id, es.user_id, es.shift_id, es.day_of_week, 
                    es.applicable_from, es.applicable_to,
                    u.code_user, p.full_name,
                    s.name as shift_name, s.start_time, s.end_time, 
                    s.min_checkin_before, s.max_checkout_after,
                    s.is_active
                FROM employee_shifts es
                JOIN users u ON es.user_id = u.id
                JOIN profiles p ON u.id = p.user_id
                JOIN shifts s ON es.shift_id = s.id
                WHERE (es.applicable_to IS NULL OR es.applicable_to >= $1)
                  AND es.applicable_from <= $2
            """
            params_shifts = [start_date, end_date]
            param_idx = 3
            if search_conditions.get('user_id'):
                sql_shifts += f" AND es.user_id = ${param_idx}"
                params_shifts.append(int(search_conditions['user_id']))
                param_idx += 1
            
            # Thêm logic tìm kiếm theo tên hoặc mã nhân viên
            if search_conditions.get('search'):
                sql_shifts += f" AND (p.full_name ILIKE ${param_idx} OR u.code_user ILIKE ${param_idx})"
                params_shifts.append(f"%{search_conditions['search']}%")
                param_idx += 1
                
            raw_shifts = await conn.fetch(sql_shifts, *params_shifts)

            sql_logs = """
                SELECT 
                    al.id, al.user_id, al.check_time, al.type, al.device_info, 
                    al.shift_id, al.late_minutes, al.early_leave_minutes, 
                    al.total_work_hours, al.status, al.location_id,
                    la.name as location_name
                FROM attendance_logs al
                LEFT JOIN location_attendance la ON al.location_id = la.id
                WHERE al.check_time >= $1 AND al.check_time <= $2
            """
            params_logs = [datetime.combine(start_date, datetime.min.time()), end_datetime]
            if search_conditions.get('user_id'):
                sql_logs += f" AND al.user_id = $3"
                params_logs.append(int(search_conditions['user_id']))
            sql_logs += " ORDER BY al.check_time ASC"
            raw_logs = await conn.fetch(sql_logs, *params_logs)

            logs_dict = {}
            for row in raw_logs:
                log_date = row['check_time'].date()
                key = (row['user_id'], row['shift_id'], log_date)
                if key not in logs_dict:
                    logs_dict[key] = []
                logs_dict[key].append(AttendanceLogResponse(**dict(row)))

            sql_leaves = """
                SELECT 
                    lr.id, lr.user_id, lr.type_id, lr.start_date, lr.end_date, 
                    lr.start_period, lr.end_period, lr.total_days,
                    lr.reason, lr.status, lr.approved_by,
                    lt.name as name_leave
                FROM leave_requests lr
                JOIN leave_types lt ON lr.type_id = lt.id
                WHERE lr.status = 'approved'
                  AND lr.start_date <= $2 AND lr.end_date >= $1
            """
            params_leaves = [datetime.combine(start_date, datetime.min.time()), end_datetime]
            if search_conditions.get('user_id'):
                sql_leaves += " AND lr.user_id = $3"
                params_leaves.append(int(search_conditions['user_id']))
            raw_leaves = await conn.fetch(sql_leaves, *params_leaves)
            
            leaves_map = {}
            for row in raw_leaves:
                uid = row['user_id']
                cur_d = row['start_date'].date()
                end_d = row['end_date'].date()
                while cur_d <= end_d:
                    if start_date <= cur_d <= end_date:
                        leaves_map[(uid, cur_d)] = LeaveResponse(**dict(row))
                    cur_d += timedelta(days=1)

            results: list[EmployeeShiftResponse] = []
            today = date.today()
            week_dates = [start_date + timedelta(days=i) for i in range((end_date - start_date).days + 1)]

            for shift in raw_shifts:
                user_id = shift['user_id']
                shift_id = shift['shift_id']
                day_of_week_db = shift['day_of_week']
                for target_date in week_dates:
                    if target_date.weekday() != day_of_week_db:
                        continue
                    if (shift['applicable_to'] is None or target_date <= shift['applicable_to']) and target_date >= shift['applicable_from']:
                        shift_logs = logs_dict.get((user_id, shift_id, target_date), [])
                        shift_leave = leaves_map.get((user_id, target_date))
                        response_obj = EmployeeShiftResponse(
                            id=shift['id'], user_id=user_id, code_user=shift['code_user'],
                            full_name=shift['full_name'], shift_id=shift_id,
                            name=shift['shift_name'], start_time=shift['start_time'],
                            end_time=shift['end_time'], min_checkin_before=shift['min_checkin_before'],
                            max_checkout_after=shift['max_checkout_after'], target_date=target_date,
                            day_of_week=day_of_week_db, applicable_from=shift['applicable_from'],
                            applicable_to=shift['applicable_to'], is_active=shift['is_active'],
                            attendance_log=shift_logs, leave=shift_leave
                        )
                        if shift_leave:
                            response_obj.is_leave = True
                            response_obj.display_status = f"Nghỉ có phép ({shift_leave.name_leave})"
                        elif len(shift_logs) > 0:
                            db_statuses = [log.status for log in shift_logs]
                            if "Late" in db_statuses and "Early Leave" in db_statuses:
                                response_obj.display_status = "Muộn & Về sớm"
                            elif "Late" in db_statuses:
                                response_obj.display_status = "Đi muộn"
                            elif "Early Leave" in db_statuses:
                                response_obj.display_status = "Về sớm"
                            else:
                                response_obj.display_status = "Đúng giờ"
                        else:
                            if target_date < today:
                                response_obj.is_absent = True
                                response_obj.display_status = "Nghỉ làm"
                            elif target_date == today:
                                response_obj.display_status = "Chưa chấm công"
                            else:
                                response_obj.display_status = ""
                        results.append(response_obj)
            results.sort(key=lambda x: (x.target_date, x.user_id, x.shift_id))
            return results
    except Exception as e:
        traceback.print_exc()
        return []

async def update_employee_shift(es_id: int, item: EmployeeShiftRequest):
    try:
        async with database.data_pool.acquire() as conn:
            sql = "UPDATE employee_shifts SET user_id=$1, shift_id=$2, day_of_week=$3, applicable_from=$4, applicable_to=$5 WHERE id=$6"
            status = await conn.execute(sql, item.user_id, item.shift_id, item.day_of_week, item.applicable_from, item.applicable_to, es_id)
            return status == "UPDATE 1"
    except Exception as e:
        traceback.print_exc()
        return False

async def delete_employee_shift(es_id: int):
    try:
        async with database.data_pool.acquire() as conn:
            status = await conn.execute("DELETE FROM employee_shifts WHERE id = $1", es_id)
            return status == "DELETE 1"
    except Exception as e:
        traceback.print_exc()
        return False

async def add_attendance_log(log: AttendanceLogRequest):
    try:
        async with database.data_pool.acquire() as conn:
            check_time_naive = datetime.now()
            check_time_only = check_time_naive.time()
            shift = await conn.fetchrow("SELECT start_time, end_time, min_checkin_before, max_checkout_after FROM shifts WHERE id = $1 AND is_active = true", log.shift_id)
            if not shift: return {"success": False, "message": "Ca làm việc không tồn tại hoặc đã bị khóa!"}
            type_to_db = "Check-in" if log.type.lower() == "check-in" else "Check-out"
            existing_log = await conn.fetchval("SELECT id FROM attendance_logs WHERE user_id = $1 AND shift_id = $2 AND type = $3 AND check_time::date = $4 LIMIT 1", log.user_id, log.shift_id, type_to_db, check_time_naive.date())
            if existing_log: return {"success": False, "message": f"Bạn đã thực hiện {log.type} cho ca này hôm nay rồi!"}
            late_minutes, early_leave_minutes, total_work_hours, status = 0, 0, 0, "On-time"
            if type_to_db == "Check-in":
                if shift['min_checkin_before'] and check_time_only < shift['min_checkin_before']:
                    return {"success": False, "message": f"Chưa đến thời gian cho phép check-in (Sớm nhất: {shift['min_checkin_before'].strftime('%H:%M')})"}
                if check_time_only > shift['start_time']:
                    diff = datetime.combine(datetime.min, check_time_only) - datetime.combine(datetime.min, shift['start_time'])
                    late_minutes, status = int(diff.total_seconds() / 60), "Late"
            else:
                last_checkin = await conn.fetchrow("SELECT id, check_time FROM attendance_logs WHERE user_id = $1 AND shift_id = $2 AND type = 'Check-in' AND check_time::date = $3 ORDER BY check_time DESC LIMIT 1", log.user_id, log.shift_id, check_time_naive.date())
                if not last_checkin: return {"success": False, "message": "Bạn chưa thực hiện Check-in cho ca này. Vui lòng Check-in trước!"}
                if shift['max_checkout_after'] and check_time_only > shift['max_checkout_after']:
                    return {"success": False, "message": f"Đã quá thời gian cho phép check-out (Muộn nhất: {shift['max_checkout_after'].strftime('%H:%M')})"}
                work_diff = check_time_naive - last_checkin['check_time']
                total_work_hours = work_diff.total_seconds() / 3600
                if check_time_only < shift['end_time']:
                    diff = datetime.combine(datetime.min, shift['end_time']) - datetime.combine(datetime.min, check_time_only)
                    early_leave_minutes, status = int(diff.total_seconds() / 60), "Early Leave"
            sql = "INSERT INTO attendance_logs (user_id, check_time, type, device_info, shift_id, location_id, late_minutes, early_leave_minutes, total_work_hours, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id"
            new_id = await conn.fetchval(sql, log.user_id, check_time_naive, type_to_db, log.device_info, log.shift_id, log.location_id, late_minutes, early_leave_minutes, total_work_hours, status)
            return {"success": True, "id": new_id, "message": f"Chấm công {type_to_db} thành công!", "details": {"late": late_minutes, "early": early_leave_minutes, "hours": round(total_work_hours, 2)}}
    except Exception as e:
        traceback.print_exc()
        return {"success": False, "message": f"Lỗi hệ thống: {str(e)}"}