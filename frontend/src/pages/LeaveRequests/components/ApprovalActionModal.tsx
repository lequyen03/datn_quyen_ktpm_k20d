import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, XCircle, MessageSquare, X } from 'lucide-react';
import { Button } from '@/components/common/Button';

interface ApprovalActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (id: number, status: 'approved' | 'rejected', note: string) => Promise<void>;
  requestId: number | null;
  status: 'approved' | 'rejected' | null;
  isLoading?: boolean;
}

const ApprovalActionModal: React.FC<ApprovalActionModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  requestId,
  status,
  isLoading = false
}) => {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      setNote('');
    }
  }, [isOpen]);

  if (!isOpen || !requestId || !status) return null;

  const isReject = status === 'rejected';
  const title = isReject ? 'Từ chối đơn' : 'Phê duyệt đơn';
  const confirmLabel = isReject ? 'Xác nhận từ chối' : 'Xác nhận phê duyệt';
  // const themeColor = isReject ? 'rose' : 'emerald';

  const handleConfirm = () => {
    if (isReject && !note.trim()) {
      alert("Vui lòng nhập lý do từ chối!");
      return;
    }
    onConfirm(requestId, status, note);
  };

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-white/20 rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">

        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div className={`p-4 rounded-2xl ${isReject ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-500' : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500'}`}>
              {isReject ? <XCircle size={32} /> : <CheckCircle size={32} />}
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full transition-colors text-slate-400">
              <X size={20} />
            </button>
          </div>

          <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{title}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
            {isReject
              ? "Vui lòng nhập lý do từ chối để nhân viên nắm rõ thông tin."
              : "Bạn có thể để lại lời nhắn hoặc ghi chú cho nhân viên (không bắt buộc)."}
          </p>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2 px-1">
              <MessageSquare size={14} /> Ghi chú phản hồi
            </label>
            <textarea
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={isReject ? "Lý do: Đã đủ nhân sự ca này, Vui lòng chọn ngày khác..." : "Lời nhắn (tùy chọn)..."}
              className="w-full p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-blue-500 transition-all outline-none resize-none"
            />
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex gap-3 p-8 pt-0">
          <Button
            variant="secondary"
            className="flex-1 !rounded-2xl py-6"
            onClick={onClose}
            disabled={isLoading}
          >
            Hủy bỏ
          </Button>
          <Button
            variant={isReject ? 'danger' : 'primary'}
            className={`flex-[1.5] !rounded-2xl py-6 shadow-lg ${isReject ? 'shadow-rose-500/20' : 'shadow-emerald-500/20'}`}
            onClick={handleConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ApprovalActionModal;
