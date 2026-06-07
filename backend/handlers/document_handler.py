import os
import shutil
import traceback
from models.document_model import extract_text_from_pdf, create_document, get_all_documents, delete_document, toggle_status
from fastapi import UploadFile, HTTPException

# Xác định đường dẫn tuyệt đối đến thư mục storage/documents
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOAD_DIR = os.path.join(BASE_DIR, "storage", "documents")
os.makedirs(UPLOAD_DIR, exist_ok=True)

async def upload_document_handler(file: UploadFile):
    try:
        if not file.filename.endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Chỉ chấp nhận file PDF")

        file_path = os.path.join(UPLOAD_DIR, file.filename)
        
        # Lưu file vật lý
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Trích xuất văn bản
        content = extract_text_from_pdf(file_path)
        
        if not content.strip():
            if os.path.exists(file_path):
                os.remove(file_path)
            raise HTTPException(status_code=400, detail="Không thể trích xuất văn bản từ PDF này (có thể là file ảnh scan)")

        # Lưu vào DB
        doc_id = await create_document(file.filename, content)
        if not doc_id:
            raise HTTPException(status_code=500, detail="Lỗi khi lưu thông tin tài liệu vào database")
        
        return {"message": "Upload và trích xuất thành công", "id": doc_id}
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

async def list_documents_handler():
    try:
        return await get_all_documents()
    except Exception as e:
        traceback.print_exc()
        return []

async def delete_document_handler(doc_id: int):
    try:
        success = await delete_document(doc_id)
        return {"success": success}
    except Exception as e:
        traceback.print_exc()
        return {"success": False, "error": str(e)}

async def toggle_document_status_handler(doc_id: int):
    try:
        new_status = await toggle_status(doc_id)
        if new_status is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy tài liệu")
        return {"is_active": new_status}
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
