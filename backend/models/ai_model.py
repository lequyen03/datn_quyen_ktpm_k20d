import database
import traceback

async def get_relevant_context(query: str, limit: int = 3) -> str:
    """
    Logic truy vấn database để lấy ngữ cảnh (Hàm thuần).
    """
    try:
        async with database.data_pool.acquire() as conn:
            sql = """
                SELECT content 
                FROM company_documents 
                WHERE is_active = TRUE 
                AND content ILIKE $1
            """
            rows = await conn.fetch(sql, f"%{query}%")
            
            if not rows:
                rows = await conn.fetch("SELECT content FROM company_documents WHERE is_active = TRUE")
            
            context = "\n---\n".join([row['content'] for row in rows])
            return context
    except Exception as e:
        print(f"Lỗi truy vấn DB trong ai_model: {e}")
        return ""
