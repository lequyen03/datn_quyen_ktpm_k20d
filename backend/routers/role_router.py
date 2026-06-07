
from fastapi import APIRouter, Depends, HTTPException
from schemas.auth_schema import RoleCreateSchema
from handlers.role_handler import add_role_handler, delete_role_handler, get_roles_handler, update_role_handler
from utils.security import require_permission

router = APIRouter()

@router.get("/list", tags=["Quản lý Nhóm quyền"])
async def list_roles(token: str = Depends(require_permission("Nhân sự.Quản lý"))):
    return await get_roles_handler()

@router.post("/add", tags=["Quản lý Nhóm quyền"])
async def create_role(role: RoleCreateSchema, token: str = Depends(require_permission("Nhân sự.Quản lý"))):
    role_id = await add_role_handler(role)
    if not role_id:
        raise HTTPException(status_code=400, detail="Không thể tạo nhóm quyền")
    return {"id": role_id, "message": "Tạo nhóm quyền thành công"}

@router.put("/update/{role_id}", tags=["Quản lý Nhóm quyền"])
async def update_role_api(role_id: int, role: RoleCreateSchema, token: str = Depends(require_permission("Nhân sự.Quản lý"))):
    success = await update_role_handler(role_id, role)
    if not success:
        raise HTTPException(status_code=400, detail="Cập nhật thất bại")
    return {"message": "Cập nhật thành công"}

@router.delete("/delete/{role_id}", tags=["Quản lý Nhóm quyền"])
async def delete_role_api(role_id: int, token: str = Depends(require_permission("Nhân sự.Quản lý"))):
    success = await delete_role_handler(role_id)
    if not success:
        raise HTTPException(status_code=400, detail="Xóa thất bại")
    return {"message": "Xóa thành công"}
