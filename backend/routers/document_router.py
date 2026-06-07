from fastapi import APIRouter, Depends, UploadFile, File
from utils.security import require_permission
from handlers.document_handler import (
    upload_document_handler,
    list_documents_handler,
    delete_document_handler,
    toggle_document_status_handler
)

router = APIRouter(prefix="/documents", tags=["Quản lý Tài liệu AI"])

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    user=Depends(require_permission("Tài liệu AI.Upload"))
):
    return await upload_document_handler(file)

@router.get("")
async def list_documents(user=Depends(require_permission("Tài liệu AI.Xem"))):
    return await list_documents_handler()

@router.delete("/{doc_id}")
async def delete_document(doc_id: int, user=Depends(require_permission("Tài liệu AI.Xóa"))):
    return await delete_document_handler(doc_id)

@router.patch("/{doc_id}/toggle")
async def toggle_document_status(doc_id: int, user=Depends(require_permission("Tài liệu AI.Upload"))):
    return await toggle_document_status_handler(doc_id)
