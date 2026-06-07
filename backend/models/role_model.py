
import database
import traceback
from schemas.auth_schema import RoleSchema, RoleCreateSchema

async def get_all_roles():
    try:
        async with database.data_pool.acquire() as conn:
            # Lấy danh sách Role kèm mảng quyền
            sql = """
                SELECT 
                    r.id, r.name, r.description,
                    COALESCE(json_agg(rp.permission) FILTER (WHERE rp.permission IS NOT NULL), '[]'::json) as permissions
                FROM roles r
                LEFT JOIN role_permissions rp ON r.id = rp.role_id
                GROUP BY r.id
                ORDER BY r.id ASC
            """
            rows = await conn.fetch(sql)
            result = []
            for row in rows:
                item = dict(row)
                # Nếu permissions là string (do Postgres/asyncpg), chuyển về list
                if isinstance(item['permissions'], str):
                    import json
                    item['permissions'] = json.loads(item['permissions'])
                result.append(item)
            return result
    except Exception as e:
        traceback.print_exc()
        return []

async def add_role(role: RoleCreateSchema):
    try:
        async with database.data_pool.acquire() as conn:
            async with conn.transaction():
                # 1. Thêm bảng roles
                role_id = await conn.fetchval(
                    "INSERT INTO roles (name, description) VALUES ($1, $2) RETURNING id",
                    role.name, role.description
                )
                
                # 2. Thêm quyền vào role_permissions
                if role.permissions:
                    tuples = [(role_id, p) for p in role.permissions]
                    await conn.executemany(
                        "INSERT INTO role_permissions (role_id, permission) VALUES ($1, $2)",
                        tuples
                    )
                return role_id
    except Exception as e:
        traceback.print_exc()
        return None

async def update_role(role_id: int, role: RoleCreateSchema):
    try:
        async with database.data_pool.acquire() as conn:
            async with conn.transaction():
                # 1. Cập nhật thông tin cơ bản
                await conn.execute(
                    "UPDATE roles SET name = $1, description = $2 WHERE id = $3",
                    role.name, role.description, role_id
                )
                
                # 2. Làm mới danh sách quyền
                await conn.execute("DELETE FROM role_permissions WHERE role_id = $1", role_id)
                if role.permissions:
                    tuples = [(role_id, p) for p in role.permissions]
                    await conn.executemany(
                        "INSERT INTO role_permissions (role_id, permission) VALUES ($1, $2)",
                        tuples
                    )
                return True
    except Exception as e:
        traceback.print_exc()
        return False

async def delete_role(role_id: int):
    try:
        async with database.data_pool.acquire() as conn:
            # Do có ON DELETE CASCADE nên role_permissions tự bị xóa
            # Role_id trong users sẽ về NULL do ON DELETE SET NULL
            status = await conn.execute("DELETE FROM roles WHERE id = $1", role_id)
            return status == "DELETE 1"
    except Exception as e:
        traceback.print_exc()
        return False
