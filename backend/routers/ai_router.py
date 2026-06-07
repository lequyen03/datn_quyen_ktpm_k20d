from fastapi import APIRouter, Depends
from handlers.ai_handler import (
    ai_chat_handler, 
    suggest_performance_review_handler, 
    analyze_performance_insight_handler
)
from schemas.ai_schema import ChatRequest, PerformanceSuggestRequest, PerformanceInsightRequest
from utils.security import require_permission

router = APIRouter(tags=["AI Assistant"])

@router.post("/ai/chat")
async def ai_chat(
    request: ChatRequest,
    user=Depends(require_permission("Nhân sự.Xem cá nhân"))
):
    return await ai_chat_handler(request)

@router.post("/ai/performance/suggest")
async def suggest_performance_review(
    request: PerformanceSuggestRequest,
    user=Depends(require_permission("Đánh giá.Xem cá nhân"))
):
    return await suggest_performance_review_handler(request)

@router.post("/ai/performance/insight")
async def analyze_performance_insight(
    request: PerformanceInsightRequest,
    user=Depends(require_permission("Đánh giá.Xem toàn bộ"))
):
    return await analyze_performance_insight_handler(request)
