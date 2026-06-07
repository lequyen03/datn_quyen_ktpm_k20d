import React, { useState, useCallback } from 'react';
import { usePayroll } from '@/hooks/usePayroll';
import { FilterPanel } from '@/components/common/FilterPanel';
import { PayrollFilter } from './components/PayrollFilter';
import { PayrollStats } from './components/PayrollStats';
import { PayrollTable } from './components/PayrollTable';
import { Calculator, AlertCircle, DollarSign } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { PersonalPayroll } from './components/PersonalPayroll';
import { payrollApi } from '@/api/payrollApi';
import toast from 'react-hot-toast';

const formatVND = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(amount);
};

const PayrollPage: React.FC = () => {
  const { user } = useAuthStore();
  const permissions = user?.permissions || [];
  const hasPermission = (p: string) => permissions.includes(p);

  const {
    records,
    total,
    stats,
    isLoading,
    filters,
    handleFilterChange,
    clearFilters,
    refetch,
    handleGeneratePayroll
  } = usePayroll();

  const [selectedIds, setSelectedIds] = useState<(string | number)[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleBatchUpdateStatus = useCallback(async (status: 'approved' | 'paid', targetIds?: (string | number)[]) => {
    const idsToUpdate = targetIds || selectedIds;
    if (idsToUpdate.length === 0) return;
    
    setIsUpdating(true);
    try {
      await payrollApi.updateStatusBatch(idsToUpdate.map(id => Number(id)), status);
      toast.success(`Đã cập nhật trạng thái cho ${idsToUpdate.length} nhân viên`);
      setSelectedIds([]);
      refetch();
    } catch (error) {
      toast.error("Không thể cập nhật trạng thái hàng loạt");
    } finally {
      setIsUpdating(false);
    }
  }, [selectedIds, refetch]);

  const isManager = hasPermission("Lương.Xem toàn bộ");

  if (!isManager) {
    return (
      <div className="absolute inset-0 bg-slate-50/50 dark:bg-transparent overflow-hidden">
        <PersonalPayroll
          record={records[0]}
          selectedMonth={filters.month}
          onMonthChange={(val) => handleFilterChange('month', val)}
          refetch={refetch}
        />
      </div>
    );
  }

  const payableIds = records
    .filter(r => selectedIds.includes(r.id) && r.status === 'approved')
    .map(r => r.id);

  const ActionButtons = (
    <div className="flex items-center gap-3">
      <button 
        onClick={() => handleBatchUpdateStatus('paid', payableIds)}
        disabled={isUpdating || payableIds.length === 0}
        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/30 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-900/20 transition-all"
      >
        <DollarSign size={16} />
        {isUpdating ? "Đang xử lý..." : `Chi lương (${payableIds.length})`}
      </button>

      {hasPermission("Lương.Tính lương") && (
        <button
          onClick={handleGeneratePayroll}
          disabled={isLoading || records.some(r => r.status !== 'draft')}
          className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-xl transition-all shadow-sm disabled:opacity-40 disabled:grayscale disabled:cursor-not-allowed"
        >
          <Calculator size={16} className={isLoading ? 'animate-spin' : ''} />
          {isLoading ? 'Đang tính toán...' : 'Tính lại lương'}
        </button>
      )}
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6 absolute inset-4 md:inset-6 overflow-hidden">
      <FilterPanel onClear={clearFilters}>
        <PayrollFilter filters={filters} onChange={handleFilterChange} />
      </FilterPanel>

      <div className="flex-1 flex flex-col min-w-0 gap-5 overflow-y-auto custom-scrollbar pr-1">
        <PayrollStats 
          stats={stats} 
          month={filters.month} 
          formatVND={formatVND} 
        />

        <div className="flex-1 min-h-0">
          {records.length > 0 ? (
            <PayrollTable
              records={records}
              total={total}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
              actionButtons={ActionButtons}
              formatVND={formatVND}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center">
              <div className="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4">
                <AlertCircle size={40} className="text-slate-300 dark:text-slate-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Chưa có dữ liệu lương</h3>
              <p className="text-sm text-slate-500 max-w-xs mt-2">
                Bấm nút "Tính lại lương" bên dưới để hệ thống quét dữ liệu và tính toán bảng lương cho tháng này.
              </p>
              <button
                onClick={handleGeneratePayroll}
                className="mt-6 px-6 py-3 bg-cyan-500 text-white font-bold rounded-2xl shadow-lg shadow-cyan-500/30 hover:bg-cyan-400 transition-all active:scale-95 flex items-center gap-2"
              >
                <Calculator size={18} /> Tính lương ngay
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PayrollPage;