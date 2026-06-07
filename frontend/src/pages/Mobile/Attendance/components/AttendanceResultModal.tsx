// pages/Mobile/components/AttendanceResultModal.tsx
import React from 'react';
import { createPortal } from 'react-dom';
import { ShieldCheck, Clock } from 'lucide-react';
import { Button } from '@/components/common/Button';

interface ResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any; // Dữ liệu trả về từ Backend
}

export const AttendanceResultModal: React.FC<ResultModalProps> = ({ isOpen, onClose, data }) => {
  if (!isOpen || !data) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose} />

      <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-white/20 rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-8 text-center">
          {/* Icon Thành Công */}
          <div className="mx-auto w-20 h-20 rounded-[2rem] bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-6 shadow-inner">
            <ShieldCheck className="w-10 h-10" />
          </div>

          <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2 uppercase">Thành Công!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-6">
            Hệ thống đã ghi nhận lịch trình của bác.
          </p>

          {/* Thông tin chi tiết */}
          <div className="bg-slate-50 dark:bg-white/5 rounded-3xl p-5 space-y-3 text-left border border-slate-100 dark:border-white/5">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Loại</span>
              <span className="text-xs font-bold text-cyan-600 uppercase">{data.type === 'check_in' ? 'Vào ca' : 'Tan ca'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Thời gian</span>
              <div className="flex items-center gap-1 text-slate-700 dark:text-slate-200 font-bold text-xs">
                <Clock size={12} />
                <span>{new Date().toLocaleTimeString('vi-VN')}</span>
              </div>
            </div>
            {data.late_minutes > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Đi muộn</span>
                <span className="text-xs font-bold text-rose-500">{data.late_minutes} phút</span>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 pt-0">
          <Button variant="primary" className="w-full rounded-2xl h-14 font-bold shadow-lg shadow-cyan-500/20" onClick={onClose}>
            ĐÃ HIỂU
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};