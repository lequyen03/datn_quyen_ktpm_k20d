from datetime import datetime, date, time

from pydantic import BaseModel


class ReviewCyclesRequest(BaseModel): # kỳ đánh giá
    # id: int
    name: str
    start_date: date
    end_date: date

class ReviewCyclesResponse(BaseModel): # kỳ đánh giá
    id: int
    name: str
    start_date: date
    end_date: date


class PerformanceReview(BaseModel): # bảng đánh giá nhân viên
    id: int
    auth_id: int # người được đánh giá
    cycle_id: int # liên kết với bảng kỳ đánh giá bên trên
    reviewer_id: int # người đánh giá
    self_score: int # điểm tự đánh giá
    manager_score: int # điểm người đánh giá chấm
    final_score: int # điểm cuối cùng
    comments: str
    created_at: datetime


# 2. Luồng hoạt động (Workflow)
# Hãy hình dung quy trình lập trình và dữ liệu sẽ chạy như sau:

# Khởi tạo kỳ đánh giá: Admin tạo một dòng trong ReviewCycles (ví dụ: ID: 10, Tên: "Xét lương 2024").

# Tạo phiếu đánh giá: Hệ thống tự động tạo các bản ghi trong PerformanceReview cho từng nhân viên, gán cycle_id = 10.

# Thực hiện đánh giá:

# Nhân viên cập nhật self_score vào bản ghi của mình.

# Quản lý (người có ID trùng với reviewer_id) vào cập nhật manager_score.

# Hoàn tất: Điểm cuối cùng được tính toán hoặc nhập thủ công vào final_score và lưu lại thời điểm hoàn thành tại created_at.