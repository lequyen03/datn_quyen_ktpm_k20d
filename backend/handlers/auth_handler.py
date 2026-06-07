import traceback
from schemas.auth_schema import LoginRequest
from utils.security import  create_access_token
from models.auth_model import set_permission, get_permission


async def login_handler(request: LoginRequest):
    try:
        data = await create_access_token(request)
        if "error" in data:
            return data
        return data
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi hàm login - handler: {str(e)}")
        return None
    
async def set_permission_handler(user_id: int, permission_ids: list[int]):
    try:
        return await set_permission(user_id, permission_ids)
    except Exception as e:
        traceback.print_exc()
        print(f"Lỗi set quyền cho nhân sự handler: {str(e)}")
        return None

async def get_permission_tree_handler():
    try:
        tree = {}
        permissions = await get_permission()
        for row in permissions:
            # Giả sử row là một dictionary hoặc Record của asyncpg
            code = row['code']
            # Tách lấy tiền tố, ví dụ 'EMP.CREATE' -> prefix = 'EMP'
            prefix = code.split('.')[0] if '.' in code else 'OTHER'
            
            if prefix not in tree:
                tree[prefix] = {
                    "group_name": prefix,
                    "permissions": []
                }
            
            # Thêm quyền vào nhóm tương ứng
            tree[prefix]["permissions"].append({
                "id": row['id'],
                "name": row['name'],
                "code": code
            })

        # Chuyển dictionary thành list để trả về JSON đẹp hơn
        # print()
        return list(tree.values())

    except Exception as e:
        print(f"Lỗi lấy cây quyền handler: {str(e)}")
        return None