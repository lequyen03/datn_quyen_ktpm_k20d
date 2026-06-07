import traceback

from schemas.performance_reviews_schema import ReviewCyclesRequest
from models.performance_model import add_review_cycle, get_all_review_cycles, update_review_cycle


async def add_review_cycle_handler(rc: ReviewCyclesRequest):
    try:
        return await add_review_cycle(rc)
    except Exception as e:
        print(f"❌ Lỗi Handler thêm chu kỳ: {str(e)}")
        return None

async def update_review_cycle_handler(rc_id: int, rc: ReviewCyclesRequest):
    try:
        return await update_review_cycle(rc_id, rc)
    except Exception as e:
        print(f"❌ Lỗi Handler cập nhật chu kỳ: {str(e)}")
        return False

async def get_all_review_cycles_handler():
    try:
        return await get_all_review_cycles()
    except Exception as e:
        print(f"❌ Lỗi Handler lấy danh sách chu kỳ: {str(e)}")
        return []