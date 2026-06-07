
import asyncio
from datetime import datetime
import json
import database
import traceback
from schemas.user_schema import Position, Departments, UserProfileRequest, UserProfileResponse


# 1. Hàm Thêm vị trí mới
async def add_position(pos: Position):
    try:
        async with database.data_pool.acquire() as conn:
            # Câu lệnh SQL thêm dữ liệu và trả về ID vừa tạo
            sql = """
                INSERT INTO positions (name, base_salary, description) 
                VALUES ($1, $2, $3) RETURNING id
            """
            new_id = await conn.fetchval(sql, pos.name, pos.base_salary, pos.description)
            print(f"Đã thêm vị trí mới với ID: {new_id}")
            return new_id
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi thêm vị trí: {str(e)}")
        return None

# 2. Hàm Lấy danh sách vị trí
async def get_positions():
    try:
        async with database.data_pool.acquire() as conn:
            sql = "SELECT * FROM positions ORDER BY id ASC"
            rows = await conn.fetch(sql)
            # Chuyển đổi kết quả từ Record sang List các Dictionary
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi lấy danh sách vị trí: {str(e)}")
        return []

# 3. Hàm Cập nhật vị trí
async def update_position(pos: Position):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                UPDATE positions 
                SET name = $1, base_salary = $2, description = $3 
                WHERE id = $4
            """
            result = await conn.execute(sql, pos.name, pos.base_salary, pos.description, pos.id)
            return result # Trả về số dòng bị ảnh hưởng (vd: "UPDATE 1")
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi cập nhật vị trí: {str(e)}")
        return None

# 4. Hàm Xóa vị trí
async def delete_position(pos_id: int):
    try:
        async with database.data_pool.acquire() as conn:
            # Bước 1: Kiểm tra xem có nhân viên nào đang sử dụng position_id này không
            check_sql = "SELECT COUNT(*) FROM profiles WHERE position_id = $1"
            count = await conn.fetchval(check_sql, pos_id)

            if count > 0:
                print(f"Không thể xóa: Đang có {count} nhân viên thuộc vị trí này.")
                return False  # Hoặc bạn có thể raise một Exception tùy chỉnh

            # Bước 2: Nếu không có nhân viên nào, tiến hành xóa
            delete_sql = "DELETE FROM positions WHERE id = $1"
            await conn.execute(delete_sql, pos_id)
            
            print(f"Xóa vị trí ID {pos_id} thành công.")
            return True
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi xóa vị trí: {str(e)}")
        return False
    

# ==========================================================================================================================================

# 1. Hàm Thêm phòng ban
async def add_department(dept: Departments):
    try:
        async with database.data_pool.acquire() as conn:
            # Sử dụng CURRENT_TIMESTAMP nếu created_at không được truyền vào

            sql = """
                INSERT INTO departments (name, parent_id, manager_id, created_at) 
                VALUES ($1, $2, $3, COALESCE($4, CURRENT_TIMESTAMP)) 
                RETURNING id
            """
            new_id = await conn.fetchval(sql, dept.name, dept.parent_id, dept.manager_id, datetime.now())
            print(f"Đã tạo phòng ban: {dept.name} (ID: {new_id})")
            return new_id
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi thêm phòng ban: {str(e)}")
        return None

# 2. Hàm Lấy danh sách phòng ban
async def get_departments():
    try:
        async with database.data_pool.acquire() as conn:
            # Lấy danh sách, có thể JOIN thêm bảng nhân viên để lấy tên trưởng phòng nếu cần
            sql = "SELECT * FROM departments ORDER BY parent_id ASC, id ASC"
            rows = await conn.fetch(sql)
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi lấy danh sách phòng ban: {str(e)}")
        return []

# 3. Hàm Cập nhật thông tin phòng ban
async def update_department(dept: Departments):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                UPDATE departments 
                SET name = $1, parent_id = $2, manager_id = $3 
                WHERE id = $4
            """
            result = await conn.execute(sql, dept.name, dept.parent_id, dept.manager_id, dept.id)
            return result
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi cập nhật phòng ban ID {dept.id}: {str(e)}")
        return None

# 4. Hàm Xóa phòng ban
async def delete_department(dept_id: int):
    try:
        async with database.data_pool.acquire() as conn:
            # Bước 1: Kiểm tra xem có nhân viên nào đang sử dụng position_id này không
            check_sql = "SELECT COUNT(*) FROM profiles WHERE department_id = $1"
            count = await conn.fetchval(check_sql, dept_id)

            if count > 0:
                print(f"Không thể xóa: Đang có {count} nhân viên thuộc phòng ban này.")
                return False

            check_manager = "SELECT COUNT(*) FROM departments WHERE manager_id = $1"
            count = await conn.fetchval(check_manager, dept_id)

            if count > 0:
                print(f"Không thể xóa: Đang có {count} phòng con của phòng cha này.")
                return False

            # Bước 2: Nếu không có nhân viên nào, tiến hành xóa
            sql = "DELETE FROM departments WHERE id = $1"
            await conn.execute(sql, dept_id)
            return True
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi khi xóa phòng ban ID {dept_id}: {str(e)}")
        return False
    

# ==========================================================================================================================================

# 1. Hàm Thêm hồ sơ mới (Thường gọi sau khi tạo xong tài khoản login)
async def add_user_and_profile(data: UserProfileRequest):
    try:
        async with database.data_pool.acquire() as conn:
            # Sử dụng Transaction để đảm bảo tính toàn vẹn dữ liệu
            async with conn.transaction():
                # 1. Tạo tài khoản trong bảng users (giả định tên bảng là users)
                user_sql = """
                    INSERT INTO users (username, password, email, status, created_at, code_user, role_id) 
                    VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id
                """
                user_id = await conn.fetchval(
                    user_sql, data.username, data.password, data.email, data.status or 'active', datetime.now(), data.code_user, data.role_id
                )

                # 2. Tạo hồ sơ trong bảng profiles sử dụng user_id vừa tạo
                profile_sql = """
                    INSERT INTO profiles (
                        user_id, full_name, phone, address, citizen_id, 
                        bank_account, position_id, department_id, contract_types, joining_date
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                """
                p = data.profile
                await conn.execute(
                    profile_sql, 
                    user_id, p.full_name, p.phone, p.address, 
                    p.citizen_id, p.bank_account, p.position_id, 
                    p.department_id, p.contract_types, datetime.now()
                )
                # 3. Tạo quyền cho user
                permission_ids = data.permission_ids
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

                
                print(f"✅ Đã tạo thành công User và Profile cho: {data.username}")
                return user_id
    except Exception as e:
        traceback.print_exc()
        return None
    
# 3. Hàm Cập nhật hồ sơ và tài khoản
async def update_user_and_profile(user_id: int, data: UserProfileRequest):
    try:
        async with database.data_pool.acquire() as conn:
            # Bắt đầu một giao dịch (Transaction)
            async with conn.transaction():
                
                # 1. Cập nhật bảng tài khoản (accounts)
                # Chỉ cập nhật password nếu có giá trị mới (không None và không rỗng)
                account_sql = """
                    UPDATE users 
                    SET username = $1, password = $2, email = $3, code_user = $4, status = $5, role_id = $6
                    WHERE id = $7
                """
                await conn.execute(
                    account_sql, 
                    data.username, 
                    data.password, 
                    data.email, 
                    data.code_user, 
                    data.status,
                    data.role_id,
                    user_id
                )

                # 2. Cập nhật bảng hồ sơ (profiles)
                # Lấy đối tượng profile từ trong data
                p = data.profile
                profile_sql = """
                    UPDATE profiles 
                    SET full_name = $1, phone = $2, address = $3, 
                        citizen_id = $4, bank_account = $5, 
                        position_id = $6, department_id = $7, 
                        contract_types = $8
                    WHERE user_id = $9
                """
                result = await conn.execute(
                    profile_sql, 
                    p.full_name, 
                    p.phone, 
                    p.address, 
                    p.citizen_id, 
                    p.bank_account, 
                    p.position_id, 
                    p.department_id, 
                    p.contract_types, 
                    user_id
                )



                await conn.execute(
                    "DELETE FROM user_permissions WHERE user_id = $1", 
                    user_id
                )
                permission_ids = data.permission_ids
                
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
                
                print(f"✅ Đã cập nhật thành công toàn bộ thông tin cho User ID: {user_id}")
                return True
    except Exception as e:
        traceback.print_exc()
        return False

async def get_users_profile_list(search_conditions: dict = None, limit: int = 30, offset: int = 0):
    try:
        async with database.data_pool.acquire() as conn:
            # 1️⃣ Khởi tạo tham số cơ bản
            params = []
            filter_sql = "WHERE 1=1"

            # 2️⃣ Xây dựng bộ lọc động (Dynamic Filter)
            if search_conditions:
                for key, value in search_conditions.items():
                    if value in [None, "", "all", []]:
                        continue
                    
                    current_idx = len(params) + 1

                    # Trường tìm kiếm tổng hợp (Search across multiple fields)
                    if key == "search":
                        filter_sql += f" AND (p.full_name ILIKE ${current_idx} OR a.code_user ILIKE ${current_idx} OR a.username ILIKE ${current_idx})"
                        params.append(f"%{value}%")

                    # Các trường thuộc bảng accounts (alias: a)
                    elif key in ["username", "email", "code_user"]:
                        filter_sql += f" AND a.{key} ILIKE ${current_idx}"
                        params.append(f"%{value}%")
                    
                    # Các trường thuộc bảng profiles (alias: p)
                    elif key in ["full_name", "phone", "address"]:
                        filter_sql += f" AND p.{key} ILIKE ${current_idx}"
                        params.append(f"%{value}%")
                        
                    elif key in ["department_id", "position_id"]:
                        filter_sql += f" AND p.{key} = ${current_idx}"
                        params.append(value)

                    elif key == "id":
                        filter_sql += f" AND a.{key} = ${current_idx}"
                        try:
                            params.append(int(value))
                        except:
                            params.append(0) # Tránh lỗi nếu value không phải số
                    elif key == "status":
                        filter_sql += f" AND a.{key} = ${current_idx}"
                        params.append(value)

            # Thêm limit và offset
            limit_idx = len(params) + 1
            offset_idx = len(params) + 2
            params.extend([limit, offset])

            # 3️⃣ Query lấy dữ liệu và Query lấy tổng số
            sql_query = f"""
            SELECT 
                a.*,
                r.name as role_name,
                json_build_object(
                    'user_id', p.user_id,
                    'full_name', p.full_name,
                    'phone', p.phone,
                    'address', p.address,
                    'citizen_id', p.citizen_id,
                    'bank_account', p.bank_account,
                    'joining_date', p.joining_date,
                    'position_id', p.position_id,
                    'position_name', pos.name,
                    'department_id', p.department_id,
                    'department_name', dep.name,
                    'contract_types', p.contract_types
                ) AS profile,
                (
                    SELECT COALESCE(json_agg(per.*), '[]'::json)
                    FROM (
                        SELECT DISTINCT p_id
                        FROM (
                            -- Quyền từ Role
                            SELECT p.id as p_id
                            FROM role_permissions rp
                            JOIN permissions p ON rp.permission = p.code
                            WHERE rp.role_id = a.role_id
                            UNION
                            -- Quyền riêng lẻ
                            SELECT permission_id as p_id
                            FROM user_permissions
                            WHERE user_id = a.id
                        ) sub
                    ) combined_ids
                    JOIN permissions per ON combined_ids.p_id = per.id
                ) AS permissions,
                (
                    SELECT COALESCE(json_agg(permission_id), '[]'::json)
                    FROM user_permissions
                    WHERE user_id = a.id
                ) AS individual_permission_ids
            FROM users a
            LEFT JOIN roles r ON a.role_id = r.id
            LEFT JOIN profiles p ON a.id = p.user_id
            LEFT JOIN positions pos ON p.position_id = pos.id
            LEFT JOIN departments dep ON p.department_id = dep.id
            {filter_sql}
            ORDER BY a.id DESC
            LIMIT ${limit_idx} OFFSET ${offset_idx}
            """

            sql_count = f"""
            SELECT COUNT(*) FROM users a
            LEFT JOIN profiles p ON a.id = p.user_id
            {filter_sql}
            """

            rows = await conn.fetch(sql_query, *params)
            # Lấy total (không dùng limit/offset)
            total_count = await conn.fetchval(sql_count, *params[:-2])

            # print(rows)

            # 4️⃣ Parse kết quả về UserProfileResponse
            results = []
            for row in rows:
                row_dict = dict(row)
                
                # Xử lý list_items/profile nếu driver trả về dạng string
                if isinstance(row_dict.get('profile'), str):
                    row_dict['profile'] = json.loads(row_dict['profile'])
                
                # 2. Xử lý trường 'permissions' (Đây là chỗ gây lỗi hiện tại)
                if isinstance(row_dict.get('permissions'), str):
                    row_dict['permissions'] = json.loads(row_dict['permissions'])
                # 3. Xử lý trường 'individual_permission_ids'
                if isinstance(row_dict.get('individual_permission_ids'), str):
                    row_dict['individual_permission_ids'] = json.loads(row_dict['individual_permission_ids'])
                elif row_dict.get('individual_permission_ids') is None:
                    row_dict['individual_permission_ids'] = []
                
                results.append(UserProfileResponse(**row_dict))

            return {
                "items": results,
                "total": total_count
            }

    except Exception as e:
        traceback.print_exc()
        print(f"❌ Lỗi khi lấy danh sách nhân viên: {str(e)}")
        return []


async def check_manager_department(user_id):
    try:
        async with database.data_pool.acquire() as conn:
            # Truy vấn lấy tên chức vụ của user
            sql = """
            SELECT COUNT(*)
            FROM departments 
            WHERE manager_id = $1
            """
            
            result = await conn.fetchval(sql, user_id)

            if result > 0:
                return True
                
            return False

    except Exception as e:
        traceback.print_exc()
        return False




