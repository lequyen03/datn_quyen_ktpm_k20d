import database
import traceback
from datetime import date, datetime, timedelta
import calendar
from decimal import Decimal

async def get_or_create_period(month: int, year: int):
    try:
        async with database.data_pool.acquire() as conn:
            row = await conn.fetchrow(
                "SELECT * FROM payroll_periods WHERE month = $1 AND year = $2",
                month, year
            )
            if row:
                return dict(row)
            new_id = await conn.fetchval(
                "INSERT INTO payroll_periods (month, year, status) VALUES ($1, $2, $3) RETURNING id",
                month, year, "Draft"
            )
            return {"id": new_id, "month": month, "year": year, "status": "Draft"}
    except Exception as e:
        traceback.print_exc()
        return None

async def calculate_payroll_all(month: int, year: int):
    try:
        period = await get_or_create_period(month, year)
        if not period: return False
        
        period_id = period['id']
        last_day = calendar.monthrange(year, month)[1]
        start_date = date(year, month, 1)
        end_date = date(year, month, last_day)

        async with database.data_pool.acquire() as conn:
            users_data = await conn.fetch("""
                SELECT u.id, pos.base_salary, pos.id as position_id
                FROM users u
                JOIN profiles p ON u.id = p.user_id
                LEFT JOIN positions pos ON p.position_id = pos.id
                WHERE u.status = 'active'
            """)

            for user in users_data:
                user_id = user['id']
                base_salary = float(user['base_salary'] or 0)
                position_id = user['position_id']

                # 1. TÍNH NGÀY CHUẨN (SUM work_coefficient của lịch được xếp trong tháng)
                # Ta phải lặp qua từng ngày trong tháng để check employee_shifts
                standard_work_days = 0.0
                for d in range(1, last_day + 1):
                    current_date = date(year, month, d)
                    day_of_week = current_date.weekday() # 0=Monday
                    
                    coeff = await conn.fetchval("""
                        SELECT SUM(s.work_coefficient)
                        FROM employee_shifts es
                        JOIN shifts s ON es.shift_id = s.id
                        WHERE es.user_id = $1 
                          AND es.day_of_week = $2
                          AND es.applicable_from <= $3
                          AND (es.applicable_to IS NULL OR es.applicable_to >= $3)
                    """, user_id, day_of_week, current_date)
                    standard_work_days += float(coeff or 0)

                if standard_work_days == 0: standard_work_days = 26.0 # Tránh chia cho 0

                # 2. TÍNH NGÀY THỰC TẾ (SUM work_coefficient của ca có ĐỦ check-in & check-out)
                # Lấy danh sách các ca có check-in và check-out trong cùng 1 ngày
                actual_work_days = await conn.fetchval("""
                    SELECT SUM(s.work_coefficient)
                    FROM attendance_logs al_in
                    JOIN attendance_logs al_out ON al_in.user_id = al_out.user_id 
                         AND al_in.shift_id = al_out.shift_id 
                         AND al_in.check_time::date = al_out.check_time::date
                    JOIN shifts s ON al_in.shift_id = s.id
                    WHERE al_in.user_id = $1
                      AND al_in.type = 'Check-in'
                      AND al_out.type = 'Check-out'
                      AND al_in.check_time::date >= $2
                      AND al_in.check_time::date <= $3
                """, user_id, start_date, end_date)
                actual_work_days = float(actual_work_days or 0)

                # 3. TÍNH NGÀY NGHỈ CÓ LƯƠNG (Từ log chấm công loại Leave - Paid)
                paid_leave_days = await conn.fetchval("""
                    SELECT SUM(s.work_coefficient)
                    FROM attendance_logs al
                    JOIN shifts s ON al.shift_id = s.id
                    WHERE al.user_id = $1 
                      AND al.type = 'Leave' 
                      AND al.status LIKE '%(Paid)%'
                      AND al.check_time::date >= $2 
                      AND al.check_time::date <= $3
                """, user_id, start_date, end_date)
                paid_leave_days = float(paid_leave_days or 0)

                # 4. PHỤ CẤP
                allowances_rows = await conn.fetch("""
                    SELECT at.name, pa.amount FROM position_allowances pa
                    JOIN allowance_types at ON pa.allowance_id = at.id
                    WHERE pa.position_id = $1
                """, position_id)
                allowances_dict = {row['name']: float(row['amount']) for row in allowances_rows}
                total_allowance = sum(allowances_dict.values())

                # 5. CÔNG THỨC MỚI
                # Lương gross = (base_salary / Ngày chuẩn) * (Ngày thực tế + Nghỉ phép CL) + Phụ cấp
                salary_per_unit = base_salary / standard_work_days
                gross_salary = (salary_per_unit * (actual_work_days + paid_leave_days)) + total_allowance
                
                # Tạm tính Khấu trừ (Deduction) = 0 cho đến khi có thêm rule
                deduction = 0
                net_salary = gross_salary - deduction

                # 6. LƯU PHIẾU LƯƠNG
                import json
                allowances_json = json.dumps(allowances_dict)
                
                existing_id = await conn.fetchval("SELECT id FROM payslips WHERE user_id = $1 AND period_id = $2", user_id, period_id)
                if existing_id:
                    await conn.execute("""
                        UPDATE payslips SET total_work_days = $1, standard_working_days = $2, 
                        gross_salary = $3, net_salary = $4, allowances_deductions = $5, 
                        created_at = CURRENT_TIMESTAMP WHERE id = $6
                    """, actual_work_days, standard_work_days, gross_salary, net_salary, allowances_json, existing_id)
                else:
                    await conn.execute("""
                        INSERT INTO payslips (user_id, period_id, total_work_days, standard_working_days, 
                        gross_salary, net_salary, allowances_deductions, created_at)
                        VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
                    """, user_id, period_id, actual_work_days, standard_work_days, gross_salary, net_salary, allowances_json)

            return True
    except Exception as e:
        traceback.print_exc()
        return False

async def get_payslips_by_period(
    month: int, 
    year: int, 
    user_id: int = None,
    search: str = None,
    department_name: str = None,
    status: str = None
):
    try:
        async with database.data_pool.acquire() as conn:
            params = [month, year]
            filter_sql = ""
            
            if user_id:
                filter_sql += f" AND p.user_id = ${len(params) + 1}"
                params.append(user_id)
            
            if search:
                filter_sql += f" AND (pr.full_name ILIKE ${len(params) + 1} OR u.code_user ILIKE ${len(params) + 1})"
                params.append(f"%{search}%")
            
            if department_name:
                filter_sql += f" AND d.name = ${len(params) + 1}"
                params.append(department_name)
                
            if status:
                filter_sql += f" AND p.status = ${len(params) + 1}"
                params.append(status)

            sql = f"""
                SELECT p.*, pr.full_name, u.code_user, pos.name as position_name, 
                       pos.base_salary, d.name as department_name
                FROM payslips p
                JOIN payroll_periods pp ON p.period_id = pp.id
                JOIN users u ON p.user_id = u.id
                JOIN profiles pr ON u.id = pr.user_id
                LEFT JOIN positions pos ON pr.position_id = pos.id
                LEFT JOIN departments d ON pr.department_id = d.id
                WHERE pp.month = $1 AND pp.year = $2
                {filter_sql}
                ORDER BY u.code_user ASC
            """
            
            rows = await conn.fetch(sql, *params)
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        return []

async def update_payslip_status(payslip_id: int, status: str):
    try:
        async with database.data_pool.acquire() as conn:
            result = await conn.execute(
                "UPDATE payslips SET status = $1 WHERE id = $2",
                status, payslip_id
            )
            return result == "UPDATE 1"
    except Exception as e:
        traceback.print_exc()
        return False

async def update_payslips_status_batch(payslip_ids: list[int], status: str):
    try:
        async with database.data_pool.acquire() as conn:
            result = await conn.execute(
                "UPDATE payslips SET status = $1 WHERE id = ANY($2)",
                status, payslip_ids
            )
            return True
    except Exception as e:
        traceback.print_exc()
        return False
