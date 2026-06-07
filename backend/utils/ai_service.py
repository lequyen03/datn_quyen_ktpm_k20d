import os
import json
from google import genai
from google.genai import types
from typing import List, Optional, AsyncGenerator
import traceback
from dotenv import load_dotenv

# Xác định đường dẫn tuyệt đối đến file .env
base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dotenv_path = os.path.join(base_dir, '.env')
load_dotenv(dotenv_path)

async def chat_with_gemini_stream(user_query: str, context: str, history: List[dict] = None) -> AsyncGenerator[str, None]:
    """
    Giao tiếp với Gemini API ở chế độ STREAMING (Hàm thuần).
    Đã sửa lỗi KeyError và Model Name.
    """
    try:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            yield "Cấu hình AI chưa hoàn tất (thiếu API Key)."
            return

        client = genai.Client(api_key=api_key)

        system_instruction = f"""
        Bạn là một Trợ lý AI chuyên nghiệp của Công ty. 
        Nhiệm vụ của bạn là hỗ trợ nhân viên giải đáp thắc mắc dựa trên tài liệu nội bộ được cung cấp dưới đây.
        
        [TÀI LIỆU NỘI BỘ]:
        {context}

        YÊU CẦU:
        1. Chỉ trả lời dựa trên thông tin trong [TÀI LIỆU NỘI BỘ]. 
        2. Nếu thông tin không có trong tài liệu, hãy lịch sự trả lời rằng bạn không có dữ liệu về vấn đề này.
        3. Trả lời bằng tiếng Việt, giọng điệu chuyên nghiệp, thân thiện.
        4. Định dạng câu trả lời bằng Markdown.
        """

        contents = []
        if history:
            for msg in history:
                # Xử lý linh hoạt nếu msg là dict hoặc object (Pydantic model)
                if isinstance(msg, dict):
                    content_text = msg.get("content") or msg.get("text") or ""
                    role = "user" if msg.get("role") == "user" else "model"
                else:
                    content_text = getattr(msg, "content", "") or getattr(msg, "text", "") or ""
                    role = "user" if getattr(msg, "role", "user") == "user" else "model"
                
                if content_text:
                    contents.append(types.Content(role=role, parts=[types.Part(text=content_text)]))
        
        contents.append(types.Content(role="user", parts=[types.Part(text=user_query)]))


        async for chunk in await client.aio.models.generate_content_stream(
            model='gemini-flash-latest',
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=0.7,
                top_p=0.95,
                max_output_tokens=2048,
            )
        ):
            if chunk.text:
                payload = json.dumps({"text": chunk.text}, ensure_ascii=False)
                yield f"data: {payload}\n\n"
        
        yield "data: [DONE]\n\n"

    except Exception as e:
        error_msg = str(e)
        friendly_msg = "\n\n*[Hệ thống AI đang quá tải, vui lòng thử lại sau giây lát]*" if "503" in error_msg else f"\n\n*[Lỗi AI: {error_msg}]*"
        print(f"Lỗi Gemini Stream: {error_msg}")
        payload = json.dumps({"text": friendly_msg}, ensure_ascii=False)
        yield f"data: {payload}\n\n"
        yield "data: [DONE]\n\n"

async def chat_with_gemini(prompt: str, system_instruction: str) -> str:
    """
    Giao tiếp với Gemini API ở chế độ NON-STREAMING.
    Dùng cho các tác vụ cần kết quả trọn vẹn (Phân tích, tóm tắt).
    """
    try:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            return "Cấu hình AI chưa hoàn tất."

        client = genai.Client(api_key=api_key)
        
        response = await client.aio.models.generate_content(
            model='gemini-flash-latest',
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=0.7,
                max_output_tokens=2048,
            )
        )
        return response.text
    except Exception as e:
        print(f"Lỗi Gemini: {e}")
        return f"[Lỗi AI: {str(e)}]"
