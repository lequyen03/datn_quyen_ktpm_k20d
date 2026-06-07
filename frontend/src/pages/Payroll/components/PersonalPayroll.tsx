import React, { useState } from 'react';
import {
  Wallet, TrendingUp,
  CheckCircle2, Building2, UserCircle, Sparkles,
  AlertTriangle, Clock, BadgeCheck,
  Landmark, Receipt, FileSearch
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAttendanceUIStore } from '@/stores/useAttendanceUIStore';
import { type PayrollRecord } from '@/types/payroll';
import toast from 'react-hot-toast';
import { payrollApi } from '@/api/payrollApi';
import { MonthPicker } from '@/components/common/MonthPicker';

interface Props {
  record?: PayrollRecord; // Làm record thành optional
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  refetch: () => void;
}

export const PersonalPayroll: React.FC<Props> = ({ record, selectedMonth, onMonthChange, refetch }) => {
  const navigate = useNavigate();
  const { setActiveTab } = useAttendanceUIStore();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const handleViewAttendanceDetails = () => {
    setActiveTab('history');
    navigate('/dashboard/attendance');
  };

  const onConfirmAction = async () => {
    if (!record) return;
    setIsConfirming(true);
    try {
      await payrollApi.updateStatus(record.id, 'approved');
      setShowConfirmModal(false);
      toast.success('Xác nhận thành công!');
      refetch();
    } catch {
      toast.error('Có lỗi xảy ra!');
    } finally {
      setIsConfirming(false);
    }
  };

  const formatVND = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount);

  const allowanceList = [
    { name: 'Phụ cấp ăn trưa', amount: 500000 },
    { name: 'Phụ cấp xăng xe', amount: 300000 },
    { name: 'Thưởng chuyên cần', amount: 200000 },
  ];

  const totalAllowances = allowanceList.reduce((s, i) => s + i.amount, 0);
  const attendancePct = record ? Math.round((record.actualDays / record.standardDays) * 100) : 0;

  return (
    <div className="w-full h-full flex flex-col p-6 lg:p-8 bg-slate-50 dark:bg-slate-950 overflow-hidden relative">

      {/* ── AMBIENT DECOR ── */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 dark:bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* ── SLIM TOP ACTIONS ── LUÔN HIỂN THỊ */}
      <div className="relative z-20 shrink-0 flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 flex items-center justify-center shadow-sm">
            <Sparkles className="w-5 h-5 text-amber-500" />
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Chi tiết kỳ lương</h2>
        </div>

        <div className="flex items-center gap-3">
          <MonthPicker value={selectedMonth} onChange={onMonthChange} className='min-w-[260px]' />
        </div>
      </div>

      {/* ── CONTENT AREA ── */}
      <div className="relative z-10 flex-1 min-h-0">
        {record ? (
          <div className="w-full h-full grid grid-cols-12 gap-6">
            {/* LEFT CARD */}
            <div className="col-span-12 lg:col-span-4 flex flex-col h-full bg-white dark:bg-slate-900 rounded-2xl p-8 overflow-hidden shadow-xl dark:shadow-2xl border border-slate-200 dark:border-white/5 relative">
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-[60px] -mr-10 -mt-10" />
              <div className="relative z-10 h-full flex flex-col">
                <div className="flex justify-between items-start mb-10">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-white/10 border border-blue-100 dark:border-white/10 flex items-center justify-center backdrop-blur-md">
                    <Wallet className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className={`px-3 py-1.5 rounded-xl text-[9px] font-bold uppercase border ${record.status === 'approved' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
                    }`}>
                    {record.status === 'approved' ? 'Đã duyệt' : 'Chờ duyệt'}
                  </span>
                </div>
                <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase mb-1">Thực nhận tháng {selectedMonth}</p>
                <div className="flex items-baseline gap-2 mb-12">
                  <h3 className="text-5xl font-bold text-slate-900 dark:text-white leading-none">{formatVND(record.netSalary).replace(' ₫', '')}</h3>
                  <span className="text-xl font-bold text-slate-400 dark:text-slate-500">₫</span>
                </div>
                <div className="space-y-5 flex-1">
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center"><UserCircle size={18} className="text-slate-500 dark:text-slate-400" /></div>
                    <div><p className="text-xs font-bold text-slate-800 dark:text-white leading-none">{record.fullName}</p><p className="text-[9px] text-slate-500 font-bold mt-1">{record.employeeCode}</p></div>
                  </div>
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center"><Building2 size={18} className="text-slate-500 dark:text-slate-400" /></div>
                    <div><p className="text-[9px] text-slate-500 font-bold uppercase mb-1">Bộ phận</p><p className="text-xs font-bold text-slate-800 dark:text-white leading-none">{record.department}</p></div>
                  </div>
                </div>
                <button onClick={() => record.status === 'draft' && setShowConfirmModal(true)} disabled={record.status !== 'draft'} className={`w-full mt-8 py-4 rounded-2xl font-bold uppercase text-[10px] transition-all flex items-center justify-center gap-3 ${record.status === 'draft' ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20" : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 cursor-default"}`}>
                  {record.status === 'draft' ? <><CheckCircle2 size={16} /> Xác nhận phiếu lương</> : <><BadgeCheck size={16} /> Đã xác nhận</>}
                </button>
              </div>
            </div>

            {/* RIGHT AREA */}
            <div className="col-span-12 lg:col-span-8 flex flex-col gap-6 h-full">
              <div className="flex-1 min-h-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm overflow-hidden flex flex-col">
                <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400"><TrendingUp size={20} /></div><h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase">Chi tiết thu nhập</h3></div>
                  <div className="flex flex-col items-end"><p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Tổng cộng (VND)</p><p className="text-xl font-bold text-slate-800 dark:text-white font-mono">{formatVND(record.baseSalary + totalAllowances)}</p></div>
                </div>
                <div className="p-6 overflow-y-auto flex-1 space-y-1">
                  <div className="flex justify-between items-center p-4 rounded-xl hover:bg-slate-50 dark:hover:bg-white/2 transition-colors"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-blue-500/5 flex items-center justify-center text-blue-500"><Landmark size={18} /></div><div><h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">Lương cơ bản</h4><p className="text-[10px] text-slate-400 font-medium">Lương cứng định kỳ</p></div></div><span className="text-base font-bold text-slate-800 dark:text-white font-mono">{formatVND(record.baseSalary)}</span></div>
                  {allowanceList.map((item, i) => (
                    <div key={i} className="flex justify-between items-center p-4 rounded-xl hover:bg-emerald-50/50 dark:hover:bg-emerald-500/5 transition-colors"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-emerald-500/5 flex items-center justify-center text-emerald-500"> <Receipt size={18} /></div><div><h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">{item.name}</h4><p className="text-[10px] text-emerald-500 font-bold uppercase">Phụ cấp +</p></div></div><span className="text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono">+{formatVND(item.amount)}</span></div>
                  ))}
                </div>
              </div>

              <div className="shrink-0 grid grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm text-center">
                  <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Công chuẩn</p>
                  <p className="text-2xl font-bold text-slate-800 dark:text-white">{record.standardDays}</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm text-center relative overflow-hidden"><div className="absolute top-0 right-0 w-full h-1 bg-emerald-500/20" /><p className="text-[9px] font-bold text-emerald-600 uppercase mb-1">Công thực</p><p className="text-2xl font-bold text-emerald-600">{record.actualDays}</p></div>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm text-center relative overflow-hidden">
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-blue-500/10 dark:bg-white/5">
                    <div className="h-full bg-blue-500 dark:bg-blue-400" style={{ width: `${attendancePct}%` }} />
                  </div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Chuyên cần</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{attendancePct}%</p>
                </div>
                <button onClick={handleViewAttendanceDetails} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col items-center justify-center gap-2 group hover:border-blue-500/50 transition-all">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 group-hover:text-blue-500"><Clock size={18} /></div>
                  <span className="text-[9px] font-bold uppercase text-slate-500 group-hover:text-blue-500 leading-tight">Xem nhật ký</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* EMPTY STATE */
          <div className="w-full h-full flex flex-col items-center justify-center">
            <div className="w-32 h-32 bg-slate-100 dark:bg-white/5 rounded-[2.5rem] flex items-center justify-center mb-6 relative">
              <FileSearch size={48} className="text-slate-300 dark:text-slate-600" />
              <div className="absolute -top-2 -right-2 w-10 h-10 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/20">
                <AlertTriangle size={20} className="text-amber-500" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white uppercase">Chưa có phiếu lương</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mt-2 text-center font-medium">
              Dữ liệu lương tháng {selectedMonth} chưa được bộ phận nhân sự phê duyệt hoặc cập nhật. Vui lòng chọn tháng khác.
            </p>
          </div>
        )}
      </div>

      {/* ── MODAL ── */}
      {showConfirmModal && record && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setShowConfirmModal(false)} />
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl border border-slate-100 dark:border-white/10 text-center flex flex-col items-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mb-6"><AlertTriangle size={32} /></div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-3 uppercase">Xác nhận phiếu lương</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed mb-8 px-2">Tôi đã kiểm tra kỹ các thông tin. Tôi đồng ý và không có ý kiến gì thêm.</p>
            <div className="flex gap-3 w-full">
              <button onClick={() => setShowConfirmModal(false)} className="flex-1 py-3 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 rounded-xl font-bold uppercase text-[9px]">Hủy</button>
              <button onClick={onConfirmAction} disabled={isConfirming} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold uppercase text-[9px] shadow-lg shadow-blue-500/30">Tôi đồng ý</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
