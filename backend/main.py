import os
from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from database import init_db, close_db
from routers import auth_router, user_router, attendance_router, leave_requests_router, performance_router, allowance_router, payroll_router, role_router, document_router, ai_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # startup
    await init_db()
    # await get_list_products_handler()
    yield
    # shutdown (nếu cần)
    await close_db()



app = FastAPI(
    lifespan=lifespan,
    # docs_url="/api/docs",
    openapi_url="/api/openapi.json"
)

# ===== CORS =====
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # khi production nên set domain cụ thể
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== API ROUTERS =====
app.include_router(auth_router.router, prefix="/api")
app.include_router(user_router.router, prefix="/api")
app.include_router(attendance_router.router, prefix="/api")
app.include_router(leave_requests_router.router, prefix="/api")
app.include_router(performance_router.router, prefix="/api")
app.include_router(allowance_router.router, prefix="/api")
app.include_router(payroll_router.router, prefix="/api")
app.include_router(role_router.router, prefix="/api/role", tags=["Quản lý Nhóm quyền"])
app.include_router(document_router.router, prefix="/api")
app.include_router(ai_router.router, prefix="/api")
# app.include_router(invoices_router.router, prefix="/api")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)


