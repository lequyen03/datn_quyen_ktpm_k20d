export const chatApi = {
  sendMessage: async (message: string): Promise<string> => {
    // Giả lập thời gian AI "truy xuất cơ sở dữ liệu"
    await new Promise(resolve => setTimeout(resolve, 1500));

    const lowerMsg = message.toLowerCase();

    // 1. NGHIỆP VỤ TRUY VẤN DỮ LIỆU CHẤM CÔNG
    if (lowerMsg.includes('đi muộn') || lowerMsg.includes('thống kê')) {
      return `Dưới đây là thống kê nhân sự đi muộn vượt mức cho phép trong tuần này (08/03 - 12/03/2026):\n\n| Mã NV | Họ và tên | Phòng ban | Số lần muộn | Tổng thời gian |\n|---|---|---|---|---|\n| NV002 | Trần Thị B | HCNS | 3 lần | 45 phút |\n| NV015 | Lê Hoàng C | Kinh doanh | 2 lần | 20 phút |\n\n💡 **Đề xuất của AI:** Hệ thống nhận thấy tần suất đi muộn của Trần Thị B tăng đột biến trong tháng này. Bạn có muốn tôi soạn sẵn một email nhắc nhở việc tuân thủ giờ giấc gửi đến nhân sự này không?`;
    }

    // 2. NGHIỆP VỤ TỰ ĐỘNG HÓA SOẠN THẢO (TASK AUTOMATION)
    if (lowerMsg.includes('soạn email') || lowerMsg.includes('nhắc nhở')) {
      return `Tuyệt vời, tôi đã dựa theo template chuẩn của công ty và nháp sẵn email cho bạn:\n\n**Tiêu đề:** [Quan trọng] Nhắc nhở hoàn thiện dữ liệu chấm công tháng 03/2026\n\n**Nội dung:**\nChào mọi người,\n\nPhòng HCNS xin thông báo kỳ chốt công tháng 3 sắp tới. Vui lòng kiểm tra lại dữ liệu trên hệ thống HRM, cập nhật các đơn từ (Nghỉ phép, OT) chậm nhất vào **17h00 ngày 02/04/2026**.\n\nSau thời gian này, hệ thống sẽ tự động khóa để tiến hành chạy Payroll.\n\nTrân trọng,\nPhòng HCNS.\n\n👉 *Bạn có muốn tôi gửi trực tiếp bản nháp này tới All-staff không?*`;
    }

    // 3. NGHIỆP VỤ PHÂN TÍCH RỦI RO & HỖ TRỢ RA QUYẾT ĐỊNH
    if (lowerMsg.includes('hợp đồng') || lowerMsg.includes('hết hạn')) {
      return `Hiện tại có **3 nhân sự** sắp hết hạn hợp đồng lao động trong 30 ngày tới:\n\n1. **Phạm Văn D** (Tech) - Hạn: 05/04/2026 - HĐ 1 năm\n2. **Hoàng Thị E** (Kế toán) - Hạn: 12/04/2026 - Thử việc\n3. **Đinh Văn F** (Sales) - Hạn: 15/04/2026 - HĐ 1 năm\n\n📊 **AI Insights:** Dựa trên điểm đánh giá năng lực (Performance) quý 1/2026, tôi đề xuất tái ký HĐ 3 năm cho **Phạm Văn D** (đạt 4.5/5.0). Riêng trường hợp thử việc của **Hoàng Thị E** (đạt 3.0/5.0), cần xem xét thêm ý kiến từ Kế toán trưởng trước khi ký chính thức.`;
    }

    // Default response dành cho Admin
    return `Chào Quản trị viên! ⚙️ Tôi là Trợ lý AI HRM. Tôi đã được liên kết với toàn bộ cơ sở dữ liệu Nhân sự, Chấm công và Đánh giá năng lực của tổ chức.\n\nTôi có thể giúp bạn:\n- 📊 Truy xuất và phân tích dữ liệu nhanh chóng bằng bảng biểu.\n- ✍️ Tự động soạn thảo email, quyết định nhân sự.\n- 🧠 Cảnh báo rủi ro (hết hạn HĐ, biến động quỹ lương).\n\nBạn cần tôi chạy tác vụ gì hôm nay?`;
  }
};