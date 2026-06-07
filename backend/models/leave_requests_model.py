import asyncio
from datetime import datetime, timedelta
import json
from schemas.leave_requests_schema import LeaveRequest, LeaveTypesRequest, LeaveTypesResponse
import database
import traceback



async def add_leave_type(lt: LeaveTypesRequest):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                INSERT INTO leave_types (name, is_paid, max_days_per_year) 
                VALUES ($1, $2, $3) RETURNING id
            """
            new_id = await conn.fetchval(sql, lt.name, lt.is_paid, lt.max_days_per_year)
            print(f"Đã thêm loại nghỉ phép mới với ID: {new_id}")
            return new_id
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi thêm loại nghỉ phép: {str(e)}")
        return None
    

async def update_leave_type(lt_id: int, lt: LeaveTypesRequest):
    try:
        
        async with database.data_pool.acquire() as conn:
            sql = """
                UPDATE leave_types 
                SET name = $1, is_paid = $2, max_days_per_year = $3 
                WHERE id = $4
            """
            status = await conn.execute(sql, lt.name, lt.is_paid, lt.max_days_per_year, lt_id)
            print(f"Kết quả cập nhật: {status}")
            return True
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi cập nhật loại nghỉ phép: {str(e)}")
        return False
    
async def get_all_leave_types() -> list[LeaveTypesResponse]:
    """
    Lấy danh sách tất cả các loại nghỉ phép và trả về dưới dạng danh sách Object Pydantic.
    """
    try:
        async with database.data_pool.acquire() as conn:
            # Truy vấn lấy toàn bộ dữ liệu
            sql = "SELECT * FROM leave_types ORDER BY id ASC"
            rows = await conn.fetch(sql)
            
            # Sử dụng List Comprehension và Pydantic để tạo danh sách object nhanh chóng
            # **row chuyển đổi Record của asyncpg thành các tham số cho class
            return [LeaveTypesResponse(**dict(row)) for row in rows]

    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Lỗi khi lấy danh sách loại nghỉ phép: {str(e)}")
        return []
    

async def get_user_leave_stats(user_id: int, year: int):
    """
    Tính toán thống kê nghỉ phép của nhân viên trong năm (Số ngày tối đa, đã nghỉ, còn lại)
    """
    try:
        async with database.data_pool.acquire() as conn:
            # 1. Lấy tất cả các loại phép
            types = await conn.fetch("SELECT * FROM leave_types ORDER BY id ASC")
            
            # 2. Lấy tổng số ngày đã nghỉ theo từng loại (chỉ tính đơn Approved)
            used_days_sql = """
                SELECT type_id, SUM(total_days) as used_total
                FROM leave_requests
                WHERE user_id = $1 AND status = 'approved'
                  AND EXTRACT(YEAR FROM start_date) = $2
                GROUP BY type_id
            """
            used_rows = await conn.fetch(used_days_sql, user_id, year)
            used_map = {row['type_id']: float(row['used_total']) for row in used_rows}

            stats = []
            for t in types:
                max_days = float(t['max_days_per_year'])
                used_days = used_map.get(t['id'], 0.0)
                stats.append({
                    "id": t['id'],
                    "name": t['name'],
                    "is_paid": t['is_paid'],
                    "max_days": max_days,
                    "used_days": used_days,
                    "remaining_days": max(0, max_days - used_days)
                })
            return stats
    except Exception as e:
        traceback.print_exc()
        return []
    

#========================================================================================================

async def add_leave_request(lr: LeaveRequest):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                INSERT INTO leave_requests (
                    user_id, type_id, start_date, end_date, 
                    start_period, end_period, total_days, 
                    reason, status
                ) 
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id
            """
            new_id = await conn.fetchval(
                sql, lr.user_id, lr.type_id, lr.start_date, 
                lr.end_date, lr.start_period, lr.end_period, 
                lr.total_days, lr.reason, 'pending'
            )
            print(f"✅ Đã tạo đơn nghỉ phép mới ID: {new_id}")
            return new_id
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"❌ Lỗi khi thêm đơn nghỉ phép: {str(e)}")
        return None
    
async def update_leave_request(leave_id: int, lr: LeaveRequest):
    try:
        if lr.id is None:
            return False
            
        async with database.data_pool.acquire() as conn:
            sql = """
                UPDATE leave_requests 
                SET type_id = $1, start_date = $2, end_date = $3, 
                    reason = $4, status = $5, approved_by = $6
                WHERE id = $7
            """
            await conn.execute(
                sql, lr.type_id, lr.start_date, lr.end_date, 
                lr.reason, lr.status, lr.approved_by, leave_id
            )
            return True
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"❌ Lỗi khi cập nhật đơn nghỉ phép: {str(e)}")
        return False
    
async def get_all_leave_requests(status: str = None, type_id: int = None, from_date: str = None, to_date: str = None, month: int = None, year: int = None):
    try:
        async with database.data_pool.acquire() as conn:
            query = """
                SELECT lr.*, p.full_name as employee_name, lt.name as type_name, 
                       u.code_user as employee_code, d.name as department_name,
                       pos.name as position_name
                FROM leave_requests lr
                LEFT JOIN profiles p ON lr.user_id = p.user_id
                LEFT JOIN users u ON lr.user_id = u.id
                LEFT JOIN departments d ON p.department_id = d.id
                LEFT JOIN positions pos ON p.position_id = pos.id
                LEFT JOIN leave_types lt ON lr.type_id = lt.id
                WHERE 1=1
            """
            params = []
            
            if status and status != 'all':
                query += f" AND lr.status = ${len(params) + 1}"
                params.append(status)
            if type_id and type_id != 0:
                query += f" AND lr.type_id = ${len(params) + 1}"
                params.append(type_id)
            if from_date:
                query += f" AND lr.start_date >= ${len(params) + 1}"
                params.append(datetime.strptime(from_date, '%Y-%m-%d').date())
            if to_date:
                query += f" AND lr.end_date <= ${len(params) + 1}"
                params.append(datetime.strptime(to_date, '%Y-%m-%d').date())
            if month and month != 0:
                query += f" AND EXTRACT(MONTH FROM lr.start_date) = ${len(params) + 1}"
                params.append(month)
            if year and year != 0:
                query += f" AND EXTRACT(YEAR FROM lr.start_date) = ${len(params) + 1}"
                params.append(year)
                
            query += " ORDER BY lr.created_at DESC"
            
            rows = await conn.fetch(query, *params)
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        return []

async def get_leave_requests_by_user(user_id: int, status: str = None, type_id: int = None, from_date: str = None, to_date: str = None, month: int = None, year: int = None):
    try:
        async with database.data_pool.acquire() as conn:
            query = """
                SELECT lr.*, lt.name as type_name, u.code_user as employee_code, 
                       d.name as department_name, p.full_name as employee_name,
                       pos.name as position_name
                FROM leave_requests lr
                JOIN leave_types lt ON lr.type_id = lt.id
                JOIN users u ON lr.user_id = u.id
                LEFT JOIN profiles p ON lr.user_id = p.user_id
                LEFT JOIN departments d ON p.department_id = d.id
                LEFT JOIN positions pos ON p.position_id = pos.id
                WHERE lr.user_id = $1
            """
            params = [user_id]
            
            if status and status != 'all':
                query += f" AND lr.status = ${len(params) + 1}"
                params.append(status)
            if type_id and type_id != 0:
                query += f" AND lr.type_id = ${len(params) + 1}"
                params.append(type_id)
            if from_date:
                query += f" AND lr.start_date >= ${len(params) + 1}"
                params.append(datetime.strptime(from_date, '%Y-%m-%d').date())
            if to_date:
                query += f" AND lr.end_date <= ${len(params) + 1}"
                params.append(datetime.strptime(to_date, '%Y-%m-%d').date())
            if month and month != 0:
                query += f" AND EXTRACT(MONTH FROM lr.start_date) = ${len(params) + 1}"
                params.append(month)
            if year and year != 0:
                query += f" AND EXTRACT(YEAR FROM lr.start_date) = ${len(params) + 1}"
                params.append(year)

            query += " ORDER BY lr.created_at DESC"
            
            rows = await conn.fetch(query, *params)
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        return []

async def approve_leave_request(leave_id: int, status: str, approved_by: int, approval_note: str = None):
    try:
        async with database.data_pool.acquire() as conn:
            async with conn.transaction():
                # 1. Cập nhật trạng thái đơn
                sql = """
                    UPDATE leave_requests 
                    SET status = $1, approved_by = $2, approval_note = $3, updated_at = CURRENT_TIMESTAMP
                    WHERE id = $4
                """
                await conn.execute(sql, status, approved_by, approval_note, leave_id)

                # 2. Nếu là Duyệt đơn, thực hiện đồng bộ sang bảng Chấm công
                if status == 'approved':
                    leave_info = await conn.fetchrow("""
                        SELECT lr.*, lt.name as type_name, lt.is_paid
                        FROM leave_requests lr
                        JOIN leave_types lt ON lr.type_id = lt.id
                        WHERE lr.id = $1
                    """, leave_id)

                    if leave_info:
                        user_id = leave_info['user_id']
                        start_date = leave_info['start_date'].date() if isinstance(leave_info['start_date'], datetime) else leave_info['start_date']
                        end_date = leave_info['end_date'].date() if isinstance(leave_info['end_date'], datetime) else leave_info['end_date']
                        
                        curr_date = start_date
                        while curr_date <= end_date:
                            day_of_week = curr_date.weekday()
                            # Tìm các ca làm việc
                            shifts = await conn.fetch("""
                                SELECT es.*, s.start_time, s.end_time, s.work_coefficient
                                FROM employee_shifts es
                                JOIN shifts s ON es.shift_id = s.id
                                WHERE es.user_id = $1 AND es.day_of_week = $2
                                  AND (es.applicable_to IS NULL OR es.applicable_to >= $3)
                                  AND es.applicable_from <= $3
                            """, user_id, day_of_week, curr_date)

                            for s in shifts:
                                # Xác định ca này thuộc buổi nào (Sáng: bắt đầu trước 12h, Chiều: bắt đầu từ 12h)
                                is_morning_shift = s['start_time'].hour < 12
                                
                                # Kiểm tra xem ca này có nằm trong phạm vi nghỉ không
                                should_add_log = False
                                
                                if curr_date == start_date and curr_date == end_date:
                                    # Nghỉ trong 1 ngày duy nhất
                                    if leave_info['start_period'] == 'All Day': should_add_log = True
                                    elif leave_info['start_period'] == 'Morning' and is_morning_shift: should_add_log = True
                                    elif leave_info['start_period'] == 'Afternoon' and not is_morning_shift: should_add_log = True
                                elif curr_date == start_date:
                                    # Ngày bắt đầu của đợt nghỉ dài
                                    if leave_info['start_period'] == 'All Day': should_add_log = True
                                    elif leave_info['start_period'] == 'Morning': should_add_log = True # Nghỉ từ sáng ngày đầu
                                    elif leave_info['start_period'] == 'Afternoon' and not is_morning_shift: should_add_log = True
                                elif curr_date == end_date:
                                    # Ngày cuối cùng của đợt nghỉ dài
                                    if leave_info['end_period'] == 'All Day': should_add_log = True
                                    elif leave_info['end_period'] == 'Morning' and is_morning_shift: should_add_log = True
                                    elif leave_info['end_period'] == 'Afternoon': should_add_log = True # Nghỉ đến hết chiều ngày cuối
                                else:
                                    # Các ngày ở giữa
                                    should_add_log = True

                                if should_add_log:
                                    exists = await conn.fetchval("""
                                        SELECT id FROM attendance_logs 
                                        WHERE user_id = $1 AND shift_id = $2 AND type = 'Leave' 
                                          AND check_time::date = $3
                                    """, user_id, s['shift_id'], curr_date)

                                    if not exists:
                                        paid_tag = "(Paid)" if leave_info['is_paid'] else "(Unpaid)"
                                        log_status = f"Approved Leave ({leave_info['type_name']}) {paid_tag}"
                                        work_hours = float(s['work_coefficient']) * 8 
                                        
                                        await conn.execute("""
                                            INSERT INTO attendance_logs (
                                                user_id, check_time, type, status, 
                                                shift_id, total_work_hours, device_info
                                            ) VALUES ($1, $2, 'Leave', $3, $4, $5, $6)
                                        """, user_id, datetime.combine(curr_date, s['start_time']), 
                                             log_status, s['shift_id'], work_hours, 
                                             f"Auto-sync from Leave Request #{leave_id}")

                            curr_date += timedelta(days=1)

                return True
    except Exception as e:
        import traceback
        traceback.print_exc()
        return False