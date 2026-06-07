import fitz  # PyMuPDF
import database
import os
import traceback
from datetime import datetime

def extract_text_from_pdf(file_path: str) -> str:
    """Trích xuất toàn bộ nội dung văn bản từ file PDF"""
    text = ""
    try:
        doc = fitz.open(file_path)
        for page in doc:
            text += page.get_text()
        doc.close()
    except Exception as e:
        print(f"Lỗi khi trích xuất PDF: {e}")
        traceback.print_exc()
    return text

async def create_document(file_name: str, content: str):
    try:
        async with database.data_pool.acquire() as conn:
            query = """
                INSERT INTO company_documents (file_name, content, uploaded_at, is_active)
                VALUES ($1, $2, $3, $4)
                RETURNING id
            """
            doc_id = await conn.fetchval(query, file_name, content, datetime.now(), True)
            return doc_id
    except Exception as e:
        traceback.print_exc()
        return None

async def get_all_documents():
    try:
        async with database.data_pool.acquire() as conn:
            query = "SELECT id, file_name, uploaded_at, is_active FROM company_documents ORDER BY uploaded_at DESC"
            rows = await conn.fetch(query)
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        return []

async def delete_document(doc_id: int):
    try:
        async with database.data_pool.acquire() as conn:
            file_name = await conn.fetchval("SELECT file_name FROM company_documents WHERE id = $1", doc_id)
            await conn.execute("DELETE FROM company_documents WHERE id = $1", doc_id)
            
            if file_name:
                base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
                file_path = os.path.join(base_dir, "storage", "documents", file_name)
                if os.path.exists(file_path):
                    os.remove(file_path)
            return True
    except Exception as e:
        traceback.print_exc()
        return False

async def toggle_status(doc_id: int):
    try:
        async with database.data_pool.acquire() as conn:
            query = "UPDATE company_documents SET is_active = NOT is_active WHERE id = $1 RETURNING is_active"
            return await conn.fetchval(query, doc_id)
    except Exception as e:
        traceback.print_exc()
        return None
