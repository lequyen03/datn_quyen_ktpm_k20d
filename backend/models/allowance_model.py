import database
import traceback
from decimal import Decimal

async def get_all_allowance_types(search: str | None = None):
    try:
        async with database.data_pool.acquire() as conn:
            sql = "SELECT * FROM allowance_types WHERE 1=1"
            params = []
            if search:
                sql += " AND name ILIKE $1"
                params.append(f"%{search}%")
            
            sql += " ORDER BY id ASC"
            rows = await conn.fetch(sql, *params)
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        return []

async def add_allowance_type(name: str, description: str | None = None, is_taxable: bool = True):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                INSERT INTO allowance_types (name, description, is_taxable) 
                VALUES ($1, $2, $3) RETURNING id
            """
            new_id = await conn.fetchval(sql, name, description, is_taxable)
            return new_id
    except Exception as e:
        traceback.print_exc()
        return None

async def update_allowance_type(at_id: int, name: str, description: str | None, is_taxable: bool):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                UPDATE allowance_types 
                SET name = $1, description = $2, is_taxable = $3 
                WHERE id = $4
            """
            status = await conn.execute(sql, name, description, is_taxable, at_id)
            return status == "UPDATE 1"
    except Exception as e:
        traceback.print_exc()
        return False

async def delete_allowance_type(at_id: int):
    try:
        async with database.data_pool.acquire() as conn:
            # Lưu ý: Cần kiểm tra xem có đang được gán cho chức vụ nào không trước khi xóa
            # Hoặc để FK tự chặn (RESTRICT)
            sql = "DELETE FROM allowance_types WHERE id = $1"
            status = await conn.execute(sql, at_id)
            return status == "DELETE 1"
    except Exception as e:
        traceback.print_exc()
        return False

# --- Logic gán phụ cấp cho chức vụ ---

async def get_position_allowances(position_id: int):
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                SELECT pa.*, at.name as allowance_name 
                FROM position_allowances pa
                JOIN allowance_types at ON pa.allowance_id = at.id
                WHERE pa.position_id = $1
            """
            rows = await conn.fetch(sql, position_id)
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        return []

async def set_position_allowances(position_id: int, allowances: list[dict]):
    """
    allowances: list of {"allowance_id": int, "amount": float}
    """
    try:
        async with database.data_pool.acquire() as conn:
            async with conn.transaction():
                # Xóa các phụ cấp cũ của chức vụ này
                await conn.execute("DELETE FROM position_allowances WHERE position_id = $1", position_id)
                
                # Thêm mới
                if allowances:
                    values = [(position_id, a['allowance_id'], Decimal(str(a['amount']))) for a in allowances]
                    await conn.executemany(
                        "INSERT INTO position_allowances (position_id, allowance_id, amount) VALUES ($1, $2, $3)",
                        values
                    )
            return True
    except Exception as e:
        traceback.print_exc()
        return False
