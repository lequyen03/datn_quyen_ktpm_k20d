import json
from schemas.performance_schema import ReviewCycleCreate, ReviewCycleResponse, PerformanceReviewResponse
import database
import traceback
from datetime import date, datetime

async def add_review_cycle(rc: ReviewCycleCreate, creator_id: int = None):
    try:
        async with database.data_pool.acquire() as conn:
            # 1. Tạo chu kỳ mới
            sql = """
                INSERT INTO review_cycles (name, start_date, end_date, type, description, status, created_by) 
                VALUES ($1, $2, $3, $4, $5, 'open', $6) RETURNING id
            """
            new_id = await conn.fetchval(sql, rc.name, rc.start_date, rc.end_date, rc.type, rc.description, creator_id)
            
            # 2. Tự động tạo phiếu đánh giá cho tất cả nhân viên đang hoạt động
            sql_init = """
                INSERT INTO performance_reviews (user_id, cycle_id, status)
                SELECT u.id, $1, 'draft' 
                FROM users u
                WHERE u.status = 'Active'
            """
            await conn.execute(sql_init, new_id)
            
            return new_id
    except Exception as e:
        traceback.print_exc()
        return None

async def get_all_review_cycles():
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                SELECT rc.*, 
                (SELECT COUNT(*) FROM performance_reviews WHERE cycle_id = rc.id) as total_count,
                (SELECT COUNT(*) FROM performance_reviews WHERE cycle_id = rc.id AND status = 'finalized') as finalized_count
                FROM review_cycles rc 
                ORDER BY start_date DESC
            """
            rows = await conn.fetch(sql)
            results = []
            
            for row in rows:
                d = dict(row)
                total = d.pop('total_count')
                finalized = d.pop('finalized_count')
                d['progress'] = int((finalized / total * 100)) if total > 0 else 0
                results.append(ReviewCycleResponse(**d))
            return results
    except Exception as e:
        traceback.print_exc()
        return []

async def get_performance_reviews(cycle_id: int, user_id: int = None, manager_id: int = None, view_all: bool = False):
    try:
        async with database.data_pool.acquire() as conn:
            # Tự động tạo phiếu nháp (draft) cho những nhân sự thuộc phạm vi được xem nhưng chưa có phiếu (chỉ nhân viên đang làm việc)
            if view_all:
                populate_sql = """
                    INSERT INTO performance_reviews (user_id, cycle_id, status)
                    SELECT p.user_id, $1, 'draft' FROM profiles p
                    JOIN users u ON p.user_id = u.id
                    WHERE LOWER(u.status) = 'active' AND NOT EXISTS (
                        SELECT 1 FROM performance_reviews pr WHERE pr.user_id = p.user_id AND pr.cycle_id = $1
                    )
                """
                await conn.execute(populate_sql, cycle_id)
            elif manager_id:
                populate_sql = """
                    INSERT INTO performance_reviews (user_id, cycle_id, status)
                    SELECT p.user_id, $1, 'draft' FROM profiles p
                    JOIN users u ON p.user_id = u.id
                    WHERE LOWER(u.status) = 'active' 
                    AND (p.user_id = $2 OR p.department_id = (SELECT department_id FROM profiles WHERE user_id = $2))
                    AND NOT EXISTS (
                        SELECT 1 FROM performance_reviews pr WHERE pr.user_id = p.user_id AND pr.cycle_id = $1
                    )
                """
                await conn.execute(populate_sql, cycle_id, manager_id)
            elif user_id:
                populate_sql = """
                    INSERT INTO performance_reviews (user_id, cycle_id, status)
                    SELECT p.user_id, $2, 'draft' FROM profiles p
                    JOIN users u ON p.user_id = u.id
                    WHERE LOWER(u.status) = 'active' AND p.user_id = $1
                    AND NOT EXISTS (
                        SELECT 1 FROM performance_reviews pr WHERE pr.user_id = $1 AND pr.cycle_id = $2
                    )
                """
                await conn.execute(populate_sql, user_id, cycle_id)

            sql = """
                SELECT pr.*, p.full_name, u.code_user as employee_code, d.name as department_name
                FROM performance_reviews pr
                JOIN profiles p ON pr.user_id = p.user_id
                JOIN users u ON pr.user_id = u.id
                LEFT JOIN departments d ON p.department_id = d.id
                WHERE pr.cycle_id = $1 AND LOWER(u.status) = 'active'
            """
            
            params = [cycle_id]
            
            if view_all:
                # Admin: Xem toàn bộ danh sách công ty (không thêm điều kiện lọc)
                pass
            elif manager_id:
                # Quản lý: Xem bản thân HOẶC những người chung phòng ban với mình
                sql += f" AND (pr.user_id = ${len(params) + 1} OR d.id = (SELECT department_id FROM profiles WHERE user_id = ${len(params) + 1}))"
                params.append(manager_id)
            else:
                # Nhân viên bình thường: Chỉ xem bản thân
                sql += f" AND pr.user_id = ${len(params) + 1}"
                params.append(user_id)
                
            # Đẩy người đang đăng nhập lên đầu danh sách
            sql += f" ORDER BY (pr.user_id = ${len(params) + 1}) DESC, p.full_name ASC"
            params.append(user_id)
            
            rows = await conn.fetch(sql, *params)
            results = []
            for row in rows:
                d = dict(row)
                if isinstance(d.get('criteria_scores'), str):
                    d['criteria_scores'] = json.loads(d['criteria_scores'])
                results.append(PerformanceReviewResponse(**d))
            return results
    except Exception as e:
        traceback.print_exc()
        return []

async def update_performance_review(review_id: int, data: dict):
    try:
        async with database.data_pool.acquire() as conn:
            # Tự động cập nhật timestamp dựa trên trạng thái
            if data.get('status') == 'submitted':
                data['submitted_at'] = datetime.now()
            elif data.get('status') == 'reviewed':
                data['reviewed_at'] = datetime.now()
                
            set_clauses = []
            params = []
            for i, (k, v) in enumerate(data.items(), start=1):
                # Xử lý đặc biệt cho JSONB
                if k == 'criteria_scores':
                    v = json.dumps(v)
                    set_clauses.append(f"{k} = ${i}::jsonb")
                else:
                    set_clauses.append(f"{k} = ${i}")
                params.append(v)
            
            params.append(review_id)
            sql = f"UPDATE performance_reviews SET {', '.join(set_clauses)} WHERE id = ${len(params)}"
            await conn.execute(sql, *params)
            return True
    except Exception as e:
        traceback.print_exc()
        return False

async def get_evaluation_stats(user_id: int, start_date: date, end_date: date):
    try:
        async with database.data_pool.acquire() as conn:
            sql_attendance = """
                SELECT 
                    COUNT(*) FILTER (WHERE status = 'Late') as late_count,
                    COALESCE(SUM(late_minutes), 0) as total_late_minutes,
                    COUNT(*) FILTER (WHERE status = 'Early Leave') as early_leave_count,
                    COUNT(*) FILTER (WHERE status LIKE '%Paid%') as paid_leave_days
                FROM attendance_logs
                WHERE user_id = $1 AND check_time::date BETWEEN $2 AND $3
            """
            att = await conn.fetchrow(sql_attendance, user_id, start_date, end_date)
            return dict(att) if att else {}
    except Exception as e:
        traceback.print_exc()
        return {'late_count': 0, 'total_late_minutes': 0, 'early_leave_count': 0, 'paid_leave_days': 0}