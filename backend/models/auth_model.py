
import asyncio
from datetime import datetime
from decimal import Decimal
import json
import database

import traceback
from schemas.auth_schema import LoginRequest




async def get_data_user(data_login: LoginRequest) -> dict | None:
    try:
        async with database.data_pool.acquire() as conn:
            # Câu lệnh SQL JOIN để lấy toàn bộ thông tin
            sql = """
            SELECT 
                u.id, u.username, u.password, u.email, u.status, u.created_at, u.code_user, u.role_id,
                r.name as role_name,
                p.full_name, p.phone, p.address, p.citizen_id, p.bank_account, p.joining_date,
                pos.name AS position_name, pos.base_salary,
                d.name AS department_name, d.id AS department_id
            FROM users u
            LEFT JOIN roles r ON u.role_id = r.id
            LEFT JOIN profiles p ON u.id = p.user_id
            LEFT JOIN positions pos ON p.position_id = pos.id
            LEFT JOIN departments d ON p.department_id = d.id
            WHERE u.username = $1 AND u.password = $2
            """
            
            user_record = await conn.fetchrow(
                sql,
                data_login.username,
                data_login.password
            )

            if not user_record:
                return {"error": "Sai tài khoản hoặc mật khẩu"}

            user_data = dict(user_record)
            # 1️⃣ Xử lý ép kiểu cho các trường đặc biệt (Date, Decimal)
            for key, value in user_data.items():
                if isinstance(value, Decimal):
                    user_data[key] = float(value)
                elif hasattr(value, 'isoformat'): 
                    user_data[key] = value.isoformat()

            # Lấy quyền gộp (Role + User)
            sql_permissions = """
            SELECT DISTINCT p_code FROM (
                SELECT p.code as p_code
                FROM public.user_permissions up
                JOIN public.permissions p ON up.permission_id = p.id
                WHERE up.user_id = $1
                UNION
                SELECT rp.permission as p_code
                FROM public.role_permissions rp
                WHERE rp.role_id = $2
            ) combined
            """

            perm_rows = await conn.fetch(sql_permissions, user_data['id'], user_data.get('role_id'))
            user_data['permissions'] = [row["p_code"] for row in perm_rows]

            return user_data

    except Exception as e:
        traceback.print_exc()
        return {"error": str(e)}
    

async def get_user_permissions(id_acc: int):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
            SELECT 
                u.id, 
                u.password,
                u.role_id,
                (
                    SELECT COALESCE(json_agg(DISTINCT p_code), '[]'::json)
                    FROM (
                        SELECT p.code as p_code
                        FROM public.user_permissions up
                        JOIN public.permissions p ON up.permission_id = p.id
                        WHERE up.user_id = u.id
                        UNION
                        SELECT rp.permission as p_code
                        FROM public.role_permissions rp
                        WHERE rp.role_id = u.role_id
                    ) combined_perms
                ) AS permissions
            FROM public.users u
            WHERE u.id = $1
            """
            
            result = await conn.fetchrow(sql, id_acc)
            if not result: return None

            user_data = dict(result)
            if isinstance(user_data.get('permissions'), str):
                user_data['permissions'] = json.loads(user_data['permissions'])
                
            return user_data

    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Lỗi khi lấy user và quyền: {str(e)}")
        return None
    
async def set_permission(user_id: int, permission_ids: list[int]):
    try:
        async with database.data_pool.acquire() as conn:
            async with conn.transaction():
                # Bước 1: Xóa toàn bộ quyền hiện tại của user này để làm mới
                await conn.execute(
                    "DELETE FROM user_permissions WHERE user_id = $1", 
                    user_id
                )
                
                # Nếu danh sách quyền mới không trống, tiến hành chèn vào
                if permission_ids:
                    # Chuẩn bị dữ liệu để chèn hàng loạt (executemany)
                    # Dữ liệu cần có dạng danh sách các tuple: [(user_id, p_id), (user_id, p_id), ...]
                    tuples_to_insert = [(user_id, p_id) for p_id in permission_ids]
                    
                    await conn.executemany(
                        """
                        INSERT INTO public.user_permissions (user_id, permission_id)
                        VALUES ($1, $2)
                        """,
                        tuples_to_insert
                    )
                    
            return True

    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi set quyền cho nhân sự: {str(e)}")
        return None
    

async def get_permission():
    try:
        async with database.data_pool.acquire() as conn:
            query = "SELECT * FROM public.permissions ORDER BY id ASC"
            rows = await conn.fetch(query)
            
            # 2. Chuyển đổi dữ liệu sang dạng Dictionary để xử lý
            raw_data = [dict(row) for row in rows]
            return raw_data
    except Exception as e:
        print(f"Lỗi lấy cây quyền: {str(e)}")
        return None









