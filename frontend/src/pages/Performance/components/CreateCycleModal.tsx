import React, { useState } from 'react';
import { Calendar, FileText, Check, MessageSquare } from 'lucide-react';
import { PortalModal } from '@/components/common/PortalModal';
import { InputField } from '@/components/common/InputField';
import { Button } from '@/components/common/Button';

interface Props {
  onClose: () => void;
  onSave: (data: any) => Promise<boolean>;
}

export const CreateCycleModal: React.FC<Props> = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    start_date: '',
    end_date: '',
    type: 'quarterly',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dateError) return;

    setIsSubmitting(true);
    const success = await onSave(formData);
    if (success) onClose();
    setIsSubmitting(false);
  };

  const dateError = formData.start_date && formData.end_date && new Date(formData.end_date) < new Date(formData.start_date)
    ? 'Ngày kết thúc không được trước ngày bắt đầu'
    : undefined;

  return (
    <PortalModal
      isOpen={true}
      onClose={onClose}
      title="Tạo Kỳ Đánh Giá Mới"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <p className="text-sm text-slate-500 font-medium -mt-2">Thiết lập chu kỳ đánh giá năng lực nhân sự định kỳ</p>

        <InputField
          label="Tên kỳ đánh giá"
          required
          icon={FileText}
          placeholder="Ví dụ: Đánh giá Năng lực Quý 1 - 2026"
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
        />

        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="Ngày bắt đầu"
            type="date"
            required
            icon={Calendar}
            value={formData.start_date}
            onChange={e => setFormData({ ...formData, start_date: e.target.value })}
          />
          <InputField
            label="Ngày kết thúc"
            type="date"
            required
            icon={Calendar}
            value={formData.end_date}
            min={formData.start_date}
            onChange={e => setFormData({ ...formData, end_date: e.target.value })}
            error={dateError}
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Loại chu kỳ</label>
          <div className="grid grid-cols-2 gap-3">
            {['quarterly', 'annual'].map(type => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData({ ...formData, type })}
                className={`py-3.5 rounded-2xl border text-sm font-bold transition-all flex items-center justify-center gap-2 ${formData.type === type
                  ? 'bg-cyan-50 dark:bg-cyan-500/10 border-cyan-500 text-cyan-600 dark:text-cyan-400 shadow-sm shadow-cyan-500/10'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-white/10 text-slate-500 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
              >
                {formData.type === type && <Check size={16} />}
                {type === 'quarterly' ? 'Hàng Quý' : 'Hàng Năm'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1 flex items-center gap-1.5">
            <MessageSquare size={14} className="text-amber-500" /> Mô tả thêm
          </label>
          <textarea
            rows={2}
            placeholder="Ghi chú về mục tiêu của kỳ đánh giá..."
            className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:text-slate-100 placeholder:text-slate-400 dark:border-white/10 rounded-2xl p-4 text-sm focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none transition-all resize-none"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div className="flex gap-3">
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
            isLoading={isSubmitting}
            disabled={!!dateError || !formData.name}
            className="flex-[2]"
            icon={Check}
          >
            Bắt đầu Kỳ Đánh giá
          </Button>
        </div>
      </form>
    </PortalModal>
  );
};
