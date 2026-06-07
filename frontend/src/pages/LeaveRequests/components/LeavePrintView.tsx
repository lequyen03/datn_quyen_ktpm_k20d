import React from 'react';
import { createPortal } from 'react-dom';
import type { LeaveRequest } from '@/types/leave';
import dayjs from 'dayjs';

interface LeavePrintViewProps {
  data: LeaveRequest | null;
}

const LeavePrintView: React.FC<LeavePrintViewProps> = ({ data }) => {
  if (!data) return null;

  // Sử dụng Portal để đẩy bản in ra ngoài #root, giúp việc ẩn trang web dễ dàng hơn
  return createPortal(
    <div id="leave-print-area" className="hidden print:block">
      <div className="bg-white text-black p-0">

        {/* Quốc hiệu tiêu ngữ - Gom cực gọn */}
        <div className="text-center mb-6">
          <h4 className="font-bold text-[13pt] uppercase m-0">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h4>
          <p className="font-bold text-[12pt] m-0">Độc lập - Tự do - Hạnh phúc</p>
          <div className="mt-1 w-40 h-px bg-black mx-auto" />
        </div>

        {/* Ngày tháng */}
        <div className="text-right italic mb-4 text-[11pt]">
          Thái Nguyên, ngày {dayjs().format('DD')} tháng {dayjs().format('MM')} năm {dayjs().format('YYYY')}
        </div>

        {/* Tên đơn */}
        <div className="text-center mb-8">
          <h1 className="text-[18pt] font-bold uppercase m-0 underline underline-offset-4">ĐƠN XIN NGHỈ PHÉP</h1>
        </div>

        {/* Nội dung đơn - Gọn gàng */}
        <div className="space-y-3 text-[11.5pt] leading-[1.6]">
          <p><span className="font-bold italic">Kính gửi:</span> Ban Giám đốc, Phòng Hành chính Nhân sự.</p>

          <div className="flex flex-col gap-1.5 mt-4">
            <p>Tôi tên là: <span className="font-bold uppercase ml-2">{data.employee_name}</span></p>
            <p>Mã nhân viên: <span className="font-bold ml-2">{data.employee_code || `#${data.user_id}`}</span></p>
            <p>Chức vụ: <span className="font-bold ml-2">{data.position_name || 'Đang cập nhật'}</span></p>
            <p>Bộ phận / Phòng ban: <span className="font-bold ml-2">{data.department_name || 'Đang cập nhật'}</span></p>

            <p className="mt-2 font-medium">Nay tôi làm đơn này xin phép được nghỉ phép với thông tin cụ thể như sau:</p>

            <div className="pl-6 space-y-1">
              <p>- Nghỉ từ ngày: <span className="font-bold">{dayjs(data.start_date).format('DD/MM/YYYY')}</span> ({data.start_period === 'All Day' ? 'Cả ngày' : data.start_period === 'Morning' ? 'Sáng' : 'Chiều'})</p>
              <p>- Đến hết ngày: <span className="font-bold">{dayjs(data.end_date).format('DD/MM/YYYY')}</span> ({data.end_period === 'All Day' ? 'Cả ngày' : data.end_period === 'Morning' ? 'Sáng' : 'Chiều'})</p>
              <p>- Tổng cộng số ngày nghỉ: <span className="font-bold underline">{data.total_days} ngày</span></p>
              <p>- Loại phép: <span className="font-bold">{data.type_name}</span></p>
            </div>

            <p className="mt-2 italic"><span className="font-bold not-italic">Lý do:</span> {data.reason}</p>

            <p className="mt-3">Tôi xin hứa sẽ bàn giao công việc đầy đủ và hoàn thành các nhiệm vụ được giao sau khi quay lại làm việc.</p>
            <p>Rất mong nhận được sự chấp thuận của Ban Giám đốc.</p>
            <p>Trân trọng cảm ơn!</p>
          </div>
        </div>

        {/* Chữ ký - Mở rộng tối đa khoảng trống */}
        <table className="w-full mt-12 border-none border-collapse">
          <tbody>
            <tr>
              <td className="w-1/3 text-center align-top p-0">
                <p className="font-bold uppercase text-[10pt] mb-1">Người làm đơn</p>
                <p className="italic text-[9pt] mb-32">(Ký và ghi rõ họ tên)</p>

              </td>
              <td className="w-1/3 text-center align-top p-0">
                <p className="font-bold uppercase text-[10pt] mb-1">Phòng HCNS</p>
                <p className="italic text-[9pt] mb-32">(Xác nhận)</p>
              </td>
              <td className="w-1/3 text-center align-top p-0">
                <p className="font-bold uppercase text-[10pt] mb-1">Giám đốc</p>
                <p className="italic text-[9pt] mb-32">(Phê duyệt)</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page {
            size: A4;
            margin: 0mm !important;
          }
          /* Ẩn sạch sành sanh ứng dụng web */
          #root {
            display: none !important;
          }
          /* Chỉ hiện cái đơn nằm ở body */
          #leave-print-area {
            display: block !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            padding: 15mm 20mm !important;
            background: white !important;
            color: black !important;
            font-family: "Times New Roman", Times, serif !important;
            z-index: 9999999 !important;
          }
        }
      `}} />
    </div>,
    document.body
  );
};

export default LeavePrintView;
