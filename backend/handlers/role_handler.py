
import traceback
from models.role_model import add_role, delete_role, get_all_roles, update_role
from schemas.auth_schema import RoleCreateSchema

async def get_roles_handler():
    try:
        return await get_all_roles()
    except Exception as e:
        traceback.print_exc()
        return []

async def add_role_handler(role: RoleCreateSchema):
    try:
        return await add_role(role)
    except Exception as e:
        traceback.print_exc()
        return None

async def update_role_handler(role_id: int, role: RoleCreateSchema):
    try:
        return await update_role(role_id, role)
    except Exception as e:
        traceback.print_exc()
        return False

async def delete_role_handler(role_id: int):
    try:
        return await delete_role(role_id)
    except Exception as e:
        traceback.print_exc()
        return False
