from fastapi import HTTPException
from fastapi.responses import StreamingResponse
from schemas.ai_schema import ChatRequest, PerformanceSuggestRequest, PerformanceInsightRequest
from models.ai_model import get_relevant_context
from utils.ai_service import chat_with_gemini_stream, chat_with_gemini
import json

async def ai_chat_handler(request: ChatRequest):
    if not request.message:
        raise HTTPException(status_code=400, detail="Tin nhắn không được để trống")
    
    try:
        context = await get_relevant_context(request.message)
        
        async def stream_generator():
            try:
                async for chunk in chat_with_gemini_stream(
                    user_query=request.message, 
                    context=context,
                    history=request.history
                ):
                    if chunk:
                        yield chunk
            except Exception as inner_e:
                error_payload = json.dumps({"text": f"\n\n*[Lỗi kết nối Stream: {str(inner_e)}]*"}, ensure_ascii=False)
                yield f"data: {error_payload}\n\n"
                yield "data: [DONE]\n\n"

        return StreamingResponse(
            stream_generator(), 
            media_type="text/plain",
            headers={
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no",
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def suggest_performance_review_handler(request: PerformanceSuggestRequest):
    """
    Gợi ý nhận xét đánh giá dựa trên điểm số và thống kê.
    """
    system_instruction = """
    Bạn là một chuyên gia Nhân sự cấp cao. Nhiệm vụ của bạn là soạn thảo một đoạn nhận xét 
    đánh giá năng lực nhân viên dựa trên các tiêu chí điểm số và dữ liệu chuyên cần.
    Yêu cầu:
    1. Giọng văn chuyên nghiệp, khách quan, mang tính xây dựng.
    2. Nhận xét phải khớp với điểm số (ví dụ: điểm thấp thì cần chỉ ra điểm yếu, điểm cao thì khen ngợi).
    3. Kết hợp dữ liệu chuyên cần (đi muộn, nghỉ phép) vào nhận xét nếu có.
    4. Trả lời ngắn gọn, súc tích (khoảng 3-5 câu).
    5. Ngôn ngữ: Tiếng Việt.
    """
    
    prompt = f"""
    Hãy soạn nhận xét cho nhân viên: {request.employee_name}
    Vai trò người nhận xét: {'Quản lý' if request.role == 'manager' else 'Cá nhân tự nhận xét'}
    
    [ĐIỂM SỐ TIÊU CHÍ]:
    {json.dumps(request.scores, ensure_ascii=False, indent=2)}
    
    [THỐNG KÊ CHUYÊN CẦN]:
    {json.dumps(request.attendance_stats, ensure_ascii=False, indent=2) if request.attendance_stats else 'Không có dữ liệu'}
    
    Vui lòng trả về đoạn nhận xét phù hợp.
    """
    
    result = await chat_with_gemini(prompt, system_instruction)
    return {"suggestion": result}

async def analyze_performance_insight_handler(request: PerformanceInsightRequest):
    """
    Phân tích tổng quát hiệu suất của cả kỳ đánh giá.
    """
    system_instruction = """
    Bạn là Giám đốc Nhân sự (CHRO). Bạn được cung cấp tóm tắt kết quả đánh giá của một chu kỳ.
    Hãy phân tích và đưa ra các Insight quan trọng:
    1. Tổng quan tình hình nhân sự (tích cực hay tiêu cực).
    2. Nhóm nhân viên xuất sắc (Top performers).
    3. Nhóm nhân viên cần cải thiện (Underperformers).
    4. Đề xuất hành động (Đào tạo, khen thưởng, điều chuyển).
    
    Định dạng kết quả bằng Markdown đẹp mắt, chuyên nghiệp, có bảng biểu nếu cần.
    Ngôn ngữ: Tiếng Việt.
    """
    
    prompt = f"""
    Kỳ đánh giá: {request.cycle_name}
    
    [TÓM TẮT DỮ LIỆU]:
    {json.dumps(request.reviews_summary, ensure_ascii=False, indent=2)}
    
    Hãy đưa ra báo cáo phân tích Insight chi tiết.
    """
    
    result = await chat_with_gemini(prompt, system_instruction)
    return {"insight": result}
