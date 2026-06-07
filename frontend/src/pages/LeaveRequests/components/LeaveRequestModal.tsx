import React, { useState, useEffect } from 'react';
import { Calendar, MessageSquare, Info } from 'lucide-react';
import type { LeaveType, LeaveRequest } from '@/types/leave';
import { PortalModal } from '@/components/common/PortalModal';
import { InputField } from '@/components/common/InputField';
import { SelectField } from '@/components/common/SelectField';
import { Button } from '@/components/common/Button';

interface LeaveRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<LeaveRequest>) => Promise<boolean>;
  leaveTypes: LeaveType[];
  fetchMyStats: (year?: number) => Promise<any[]>;
}

const PERIOD_OPTIONS = [
  { id: 'All Day', name: 'Cả ngày' },
  { id: 'Morning', name: 'Sáng' },
  { id: 'Afternoon', name: 'Chiều' },
];

const LeaveRequestModal: React.FC<LeaveRequestModalProps> = ({ isOpen, onClose, onSubmit, leaveTypes, fetchMyStats }) => {
  const [formData, setFormData] = useState<Partial<LeaveRequest>>({
    type_id: undefined,
    start_date: '',
    end_date: '',
    start_period: 'All Day',
    end_period: 'All Day',
    total_days: 1,
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [myStats, setMyStats] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen) {
      const today = new Date().toISOString().split('T')[0];
      setFormData({
        type_id: leaveTypes[0]?.id,
        start_date: today,
        end_date: today,
        start_period: 'All Day',
        end_period: 'All Day',
        total_days: 1,
        reason: '',
      });
      fetchMyStats().then(stats => setMyStats(stats));
    }
  }, [isOpen, leaveTypes, fetchMyStats]);

  useEffect(() => {
    if (formData.start_date && formData.end_date) {
      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);

      if (end >= start) {
        const diffTime = end.getTime() - start.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        let total = diffDays;

        if (formData.start_period === 'Afternoon') total -= 0.5;
        if (formData.end_period === 'Morning') total -= 0.5;
        if (total < 0) total = 0;

        setFormData(prev => ({ ...prev, total_days: total }));
      } else {
        setFormData(prev => ({ ...prev, total_days: 0 }));
      }
    }
  }, [formData.start_date, formData.end_date, formData.start_period, formData.end_period]);

  const dateError = formData.start_date && formData.end_date && new Date(formData.end_date) < new Date(formData.start_date)
    ? 'Ngày kết thúc không được trước ngày bắt đầu'
    : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const success = await onSubmit(formData);
    setLoading(false);
    if (success) onClose();
  };

  const isOverLimit = (() => {
    const currentTypeStat = myStats.find(s => s.id === formData.type_id);
    return currentTypeStat && (formData.total_days || 0) > currentTypeStat.remaining_days;
  })();

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo đơn mới"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Loại đơn */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1 flex items-center gap-1.5">
            <Info size={14} className="text-blue-500" /> Loại đơn từ <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {leaveTypes.map((type) => {
              const stat = myStats.find(s => s.id === type.id);
              const remaining = stat ? stat.remaining_days : type.max_days_per_year;
              const isSelected = formData.type_id === type.id;

              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, type_id: type.id })}
                  className={`p-4 rounded-2xl border text-sm transition-all flex flex-col items-center gap-1.5
                    ${isSelected
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 shadow-lg shadow-blue-500/10'
                      : 'border-slate-200 dark:border-white/10 text-slate-500 hover:border-blue-200 dark:hover:border-blue-500/30 bg-white dark:bg-slate-800/40'}`}
                >
                  <span className="font-bold">{type.name}</span>
                  <span className={`text-[10px] font-medium ${remaining <= 0 ? 'text-rose-500' : 'opacity-60'}`}>
                    Còn lại: {remaining}/{stat?.max_days || type.max_days_per_year} ngày
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Thời gian */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-4">
            <InputField
              label="Từ ngày"
              type="date"
              icon={Calendar}
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              required
            />
            <SelectField
              id="start-period"
              label="Buổi bắt đầu"
              options={PERIOD_OPTIONS}
              value={formData.start_period || 'All Day'}
              onChange={(val) => setFormData({ ...formData, start_period: val as any })}
              isSearchable={false}
              required
            />
          </div>
          <div className="space-y-4">
            <InputField
              label="Đến ngày"
              type="date"
              icon={Calendar}
              value={formData.end_date}
              min={formData.start_date}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              error={dateError}
              required
            />
            <SelectField
              id="end-period"
              label="Buổi kết thúc"
              options={PERIOD_OPTIONS}
              value={formData.end_period || 'All Day'}
              onChange={(val) => setFormData({ ...formData, end_period: val as any })}
              isSearchable={false}
              required
            />
          </div>
        </div>

        {/* Hiển thị tổng kết số ngày */}
        <div className={`p-4 rounded-2xl border flex items-center justify-between transition-all
          ${isOverLimit || dateError
            ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30'
            : 'bg-blue-50 dark:bg-blue-500/5 border-blue-100 dark:border-blue-500/20'}`}
        >
          <div className="flex flex-col">
            <span className={`text-sm font-bold ${isOverLimit || dateError ? 'text-rose-600 dark:text-rose-400' : 'text-blue-600 dark:text-blue-400'}`}>
              Tổng số ngày đăng ký:
            </span>
            {isOverLimit && (
              <span className="text-[10px] text-rose-500 font-bold animate-pulse">Vượt quá số ngày còn lại!</span>
            )}
            {dateError && (
              <span className="text-[10px] text-rose-500 font-bold">Ngày chọn không hợp lệ!</span>
            )}
          </div>
          <span className={`text-2xl font-bold ${isOverLimit || dateError ? 'text-rose-700 dark:text-rose-300' : 'text-blue-700 dark:text-blue-300'}`}>
            {formData.total_days} ngày
          </span>
        </div>

        {/* Lý do */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1 flex items-center gap-1.5">
            <MessageSquare size={14} className="text-amber-500" /> Lý do nghỉ <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            placeholder="Nhập lý do chi tiết để quản lý dễ phê duyệt..."
            className="w-full p-4 bg-white/50 dark:bg-slate-800/40 border border-slate-200 dark:border-white/10 rounded-2xl text-sm h-28 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none resize-none"
            required
          />
        </div>

        {/* Footer Actions */}
        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="flex-1"
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            isLoading={loading}
            disabled={isOverLimit || !!dateError || formData.total_days === 0}
            className="flex-[2]"
          >
            Gửi đơn yêu cầu
          </Button>
        </div>
      </form>
    </PortalModal>
  );
};

export default LeaveRequestModal;
