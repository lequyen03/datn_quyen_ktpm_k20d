import asyncio
import json
import time
from fastapi import APIRouter, HTTPException, Depends, Query
from schemas.auth_schema import LoginRequest, PermissionUpdateSchema
from handlers.auth_handler import get_permission_tree_handler, login_handler, set_permission_handler
from utils.security import check_token
import httpx 
from fastapi.security import OAuth2PasswordRequestForm
from fastapi import Depends
router = APIRouter()


@router.post("/auth/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    try:
        
        print(f"🔐 Đang xử lý login cho user: {form_data}")
        return await login_handler(form_data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

@router.get("/me")
async def get_me(token: str = Depends(check_token)):
    try:
        # print(token)
        return token
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")
    

# @router.post("/auth/set-permissions")
# async def api_set_permissions(data: PermissionUpdateSchema, token: str = Depends(check_token)):
#     """
#     API Endpoint để thiết lập quyền cho nhân sự.
#     Dữ liệu yêu cầu: { "user_id": 1, "permission_ids": [1, 2, 3] }
#     """
    
#     # Gọi handler mà bạn đã viết
#     result = await set_permission_handler(data.user_id, data.permission_ids)
    
#     # Kiểm tra kết quả từ handler
#     if result is None:
#         # Nếu handler trả về None (do lỗi exception), báo lỗi 500
#         raise HTTPException(
#             status_code=500,
#             detail="Không thể thiết lập quyền. Vui lòng kiểm tra log hệ thống."
#         )
    
#     return {
#         "status": "success",
#         "message": f"Đã cập nhật {len(data.permission_ids)} quyền cho nhân sự ID {data.user_id}",
#         "data": result # Trả về kết quả từ DB nếu cần
#     }

@router.get("/permissions/tree")
async def api_get_permission_tree(token: str = Depends(check_token)):
    try:
        # print(token)
        return await get_permission_tree_handler()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")
