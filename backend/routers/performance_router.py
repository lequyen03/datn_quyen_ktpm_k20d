from fastapi import APIRouter, HTTPException, Depends
from typing import List
from datetime import date
from schemas.performance_schema import ReviewCycleCreate, ReviewCycleResponse, PerformanceReviewResponse
from models import performance_model
from utils.security import require_permission, check_token

router = APIRouter(prefix="/performance", tags=["Performance"])

@router.post("/cycles", response_model=int)
async def create_cycle(rc: ReviewCycleCreate, user=Depends(require_permission("Đánh giá.Quản lý kỳ"))):
    new_id = await performance_model.add_review_cycle(rc, user['id'])
    if not new_id:
        raise HTTPException(status_code=400, detail="Could not create review cycle")
    return new_id

@router.get("/cycles", response_model=List[ReviewCycleResponse])
async def list_cycles(user=Depends(check_token)):
    return await performance_model.get_all_review_cycles()

@router.get("/cycles/{cycle_id}/reviews", response_model=List[PerformanceReviewResponse])
async def list_reviews(cycle_id: int, user=Depends(check_token)):
    current_user_id = user['id']
    manager_id = None
    view_all = False
    
    permissions = user.get('permissions', [])
    
    # 1. Nếu có quyền xem toàn công ty -> Bật cờ view_all
    if "Đánh giá.Xem toàn bộ" in permissions or "Đánh giá.Xem toàn công ty" in permissions:
        view_all = True
    # 2. Nếu có quyền chấm cấp dưới -> Gán manager_id
    elif "Đánh giá.Chấm cấp dưới" in permissions:
        manager_id = current_user_id
        
    return await performance_model.get_performance_reviews(
        cycle_id, 
        user_id=current_user_id, 
        manager_id=manager_id, 
        view_all=view_all
    )

@router.put("/reviews/{review_id}")
async def update_review(review_id: int, data: dict, user=Depends(check_token)):
    # Có thể thêm logic kiểm tra quyền sửa tại đây nếu cần
    success = await performance_model.update_performance_review(review_id, data)
    if not success:
        raise HTTPException(status_code=400, detail="Could not update performance review")
    return {"message": "Updated successfully"}

@router.get("/reviews/{user_id}/stats")
async def get_review_stats(user_id: int, start_date: date, end_date: date, user=Depends(check_token)):
    return await performance_model.get_evaluation_stats(user_id, start_date, end_date)