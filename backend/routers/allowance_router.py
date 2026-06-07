from fastapi import APIRouter, HTTPException, Depends, Query
from handlers import allowance_handler
from schemas.allowance_schema import AllowanceTypeRequest, AllowanceTypeResponse, PositionAllowanceResponse, SetPositionAllowancesRequest
from utils.security import check_token, require_permission

router = APIRouter()

@router.get("/allowances/types", response_model=list[AllowanceTypeResponse], tags=["Quản lý Phụ cấp"])
async def get_allowance_types(search: str | None = Query(None), token: dict = Depends(require_permission("Lương.Tính lương"))):
    return await allowance_handler.get_all_allowance_types_handler(search)

@router.post("/allowances/types/add", tags=["Quản lý Phụ cấp"])
async def add_allowance_type(data: AllowanceTypeRequest, token: dict = Depends(require_permission("Lương.Tính lương"))):
    new_id = await allowance_handler.add_allowance_type_handler(data)
    if new_id:
        return {"id": new_id, "message": "Thêm loại phụ cấp thành công"}
    raise HTTPException(status_code=400, detail="Không thể thêm loại phụ cấp")

@router.put("/allowances/types/update/{at_id}", tags=["Quản lý Phụ cấp"])
async def update_allowance_type(at_id: int, data: AllowanceTypeRequest, token: dict = Depends(require_permission("Lương.Tính lương"))):
    success = await allowance_handler.update_allowance_type_handler(at_id, data)
    if success:
        return {"message": "Cập nhật thành công"}
    raise HTTPException(status_code=400, detail="Cập nhật thất bại")

@router.delete("/allowances/types/delete/{at_id}", tags=["Quản lý Phụ cấp"])
async def delete_allowance_type(at_id: int, token: dict = Depends(require_permission("Lương.Tính lương"))):
    success = await allowance_handler.delete_allowance_type_handler(at_id)
    if success:
        return {"message": "Xóa thành công"}
    raise HTTPException(status_code=400, detail="Xóa thất bại (có thể đang được sử dụng)")

@router.get("/allowances/position/{position_id}", response_model=list[PositionAllowanceResponse], tags=["Quản lý Phụ cấp"])
async def get_position_allowances(position_id: int, token: dict = Depends(require_permission("Lương.Tính lương"))):
    return await allowance_handler.get_position_allowances_handler(position_id)

@router.post("/allowances/position/{position_id}/set", tags=["Quản lý Phụ cấp"])
async def set_position_allowances(position_id: int, data: SetPositionAllowancesRequest, token: dict = Depends(require_permission("Lương.Tính lương"))):
    success = await allowance_handler.set_position_allowances_handler(position_id, data)
    if success:
        return {"message": "Cấu hình phụ cấp cho chức vụ thành công"}
    raise HTTPException(status_code=400, detail="Cấu hình thất bại")
