import React from 'react';
import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import { Button } from '@/components/common/Button';
import type { LeaveRequest } from '@/types/leave';
import dayjs from 'dayjs';

interface LeavePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: LeaveRequest | null;
}

const LeavePrintModal: React.FC<LeavePrintModalProps> = ({ isOpen, onClose, data }) => {
  if (!isOpen || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 print:p-0">
      {/* Backdrop - Hỗ trợ in: ẩn khi in */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm print:hidden"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-4xl max-h-[95vh] bg-slate-100 dark:bg-slate-800 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col print:bg-white print:shadow-none print:rounded-none print:max-w-none print:h-auto print:overflow-visible">

        {/* Header - Ẩn khi in */}
        <div className="p-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-white/5 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
              <Printer size={20} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Xem trước bản in A4</h3>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose} className="!rounded-xl">Hủy bỏ</Button>
            <Button onClick={handlePrint} className="!rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-2">
              <Printer size={18} /> In ngay
            </Button>
          </div>
        </div>

        {/* Scrollable Preview Area */}
        <div className="flex-1 overflow-y-auto p-12 bg-slate-200 dark:bg-slate-950/50 flex justify-center print:bg-white print:p-0 print:overflow-visible">

          {/* THE ACTUAL A4 DOCUMENT */}
          <div id="leave-request-print" className="w-[210mm] min-h-[297mm] bg-white text-black p-[25mm] shadow-xl print:shadow-none print:w-full print:p-[15mm]">

            {/* Quốc hiệu tiêu ngữ */}
            <div className="text-center mb-10">
              <h4 className="font-bold text-[14pt] uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h4>
              <p className="font-bold text-[13pt]">Độc lập - Tự do - Hạnh phúc</p>
              <div className="mt-2 w-48 h-px bg-black mx-auto" />
            </div>

            {/* Ngày tháng */}
            <div className="text-right italic mb-10 text-[12pt]">
              Hà Nội, ngày {dayjs().format('DD')} tháng {dayjs().format('MM')} năm {dayjs().format('YYYY')}
            </div>

            {/* Tên đơn */}
            <div className="text-center mb-12">
              <h1 className="text-[22pt] font-bold uppercase">ĐƠN XIN NGHỈ PHÉP</h1>
            </div>

            {/* Nội dung đơn */}
            <div className="space-y-6 text-[13pt] leading-[1.8]">
              <p><span className="font-bold italic">Kính gửi:</span> Ban Giám đốc, Phòng Hành chính Nhân sự.</p>

              <div className="flex flex-col gap-4 mt-8">
                <p>Tôi tên là: <span className="font-bold uppercase ml-2">{data.employee_name}</span></p>
                <p>Mã nhân viên: <span className="font-bold ml-2">#{data.user_id}</span></p>
                <p>Bộ phận / Phòng ban: <span className="font-bold ml-2">Cán bộ công nhân viên</span></p>

                <p className="mt-4">Nay tôi làm đơn này xin phép được nghỉ phép với thông tin cụ thể như sau:</p>

                <div className="pl-6 space-y-2">
                  <p>- Nghỉ từ ngày: <span className="font-bold">{dayjs(data.start_date).format('DD/MM/YYYY')}</span> ({data.start_period === 'All Day' ? 'Cả ngày' : data.start_period === 'Morning' ? 'Buổi Sáng' : 'Buổi Chiều'})</p>
                  <p>- Đến hết ngày: <span className="font-bold">{dayjs(data.end_date).format('DD/MM/YYYY')}</span> ({data.end_period === 'All Day' ? 'Cả ngày' : data.end_period === 'Morning' ? 'Buổi Sáng' : 'Buổi Chiều'})</p>
                  <p>- Tổng cộng số ngày nghỉ: <span className="font-bold text-lg underline">{data.total_days} ngày</span></p>
                  <p>- Loại phép: <span className="font-bold">{data.type_name}</span></p>
                </div>

                <p className="mt-4 italic"><span className="font-bold not-italic">Lý do:</span> {data.reason}</p>

                <p className="mt-6">Tôi xin hứa sẽ bàn giao công việc đầy đủ và hoàn thành các nhiệm vụ được giao sau khi quay lại làm việc.</p>
                <p>Rất mong nhận được sự chấp thuận của Ban Giám đốc.</p>
                <p>Trân trọng cảm ơn!</p>
              </div>
            </div>

            {/* Chữ ký */}
            <div className="mt-20 grid grid-cols-3 text-center gap-4">
              <div className="flex flex-col gap-20">
                <p className="font-bold uppercase text-[11pt]">Người làm đơn</p>
                <p className="font-bold">{data.employee_name}</p>
              </div>
              <div className="flex flex-col gap-20">
                <p className="font-bold uppercase text-[11pt]">Quản lý trực tiếp</p>
                <div className="h-20" />
              </div>
              <div className="flex flex-col gap-20">
                <p className="font-bold uppercase text-[11pt]">Ban giám đốc</p>
                <div className="h-20" />
              </div>
            </div>

          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #leave-request-print, #leave-request-print * {
            visibility: visible;
          }
          #leave-request-print {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 20mm;
            box-shadow: none;
          }
          @page {
            size: A4;
            margin: 0;
          }
        }
      `}} />
    </div>,
    document.body
  );
};

export default LeavePrintModal;
