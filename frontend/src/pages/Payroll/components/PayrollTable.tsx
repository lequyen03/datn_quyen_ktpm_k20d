import React, { useMemo } from 'react';
import DataTable, { type ColumnDef } from '@/components/common/DataTable';
import { type PayrollRecord } from '@/types/payroll';

interface PayrollTableProps {
  records: PayrollRecord[];
  total: number;
  selectedIds: (string | number)[];
  onSelectionChange: (ids: (string | number)[]) => void;
  actionButtons: React.ReactNode;
  formatVND: (amount: number) => string;
}

export const PayrollTable: React.FC<PayrollTableProps> = ({
  records,
  total,
  selectedIds,
  onSelectionChange,
  actionButtons,
  formatVND
}) => {
  const columns = useMemo<ColumnDef<PayrollRecord>[]>(() => [
    {
      id: 'employeeCode',
      header: 'Mã NV',
      cell: (row) => <span className="text-xs font-bold text-slate-500">{row.employeeCode}</span>
    },
    {
      id: 'fullName',
      header: 'Họ và tên',
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-800 dark:text-slate-100 leading-none">{row.fullName}</span>
          <span className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">{row.department}</span>
        </div>
      )
    },
    {
      id: 'workDays',
      header: 'Ngày công (Thực/Chuẩn)',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="flex flex-col">
            <span className="text-sm font-bold text-slate-800 dark:text-white leading-none">
              {row.actualDays} <span className="text-slate-400 font-normal mx-0.5">/</span> {row.standardDays}
            </span>
            <div className="w-16 h-1 bg-slate-100 dark:bg-white/5 rounded-full mt-1.5 overflow-hidden">
              <div
                className="h-full bg-cyan-500 rounded-full transition-all duration-1000"
                style={{ width: `${Math.min((row.actualDays / row.standardDays) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'baseSalary',
      header: 'Lương cơ bản',
      cell: (row) => <span className="font-mono text-slate-600 dark:text-slate-400 font-bold">{formatVND(row.baseSalary)}</span>
    },
    {
      id: 'allowance',
      header: 'Phụ cấp',
      cell: (row) => (
        <div className="flex flex-col group relative">
          <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">+{formatVND(row.allowance)}</span>
          {row.allowanceDetails && Object.keys(row.allowanceDetails).length > 0 && (
            <div className="hidden group-hover:block absolute top-full left-0 z-50 min-w-[200px] bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-200 dark:border-white/10 animate-in fade-in zoom-in-95 duration-200">
              <p className="text-[10px] font-bold uppercase text-slate-400 mb-2 border-b border-slate-100 dark:border-white/5 pb-1">Chi tiết phụ cấp</p>
              <div className="space-y-1.5">
                {Object.entries(row.allowanceDetails).map(([name, amount]) => (
                  <div key={name} className="flex justify-between items-center gap-4">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{name}</span>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">{formatVND(amount as number)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )
    },
    {
      id: 'netSalary',
      header: 'Thực lĩnh',
      cell: (row) => (
        <div className="bg-blue-500/5 dark:bg-blue-500/10 px-3 py-1.5 rounded-xl border border-blue-500/20 inline-block">
          <span className="font-bold text-blue-600 dark:text-blue-400 text-sm font-mono">
            {formatVND(row.netSalary)}
          </span>
        </div>
      )
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (row) => {
        const styles = {
          draft: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-white/5 dark:text-slate-400 dark:border-white/10',
          approved: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
          paid: 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
        };
        const labels = { draft: 'Bản nháp', approved: 'NV đã xác nhận', paid: 'Đã chi lương' };

        return (
          <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-md border ${styles[row.status]}`}>
            {labels[row.status]}
          </span>
        );
      }
    }
  ], [formatVND]);

  return (
    <DataTable
      columns={columns}
      data={records}
      total={total}
      title="Bảng thanh toán lương"
      actionButtons={actionButtons}
      selectable={true}
      selectedIds={selectedIds}
      onSelectionChange={onSelectionChange}
    />
  );
};
