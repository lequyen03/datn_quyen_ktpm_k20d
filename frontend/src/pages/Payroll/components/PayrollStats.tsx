import React from 'react';
import { Wallet, Users, Activity } from 'lucide-react';

interface PayrollStatsProps {
  stats: {
    totalPayroll: number;
    employeeCount: number;
    averageWorkDays: string | number;
  };
  month: string;
  formatVND: (amount: number) => string;
}

const StatCard = ({ title, value, icon, subtitle }: any) => (
  <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl p-5  hover:shadow-md transition-all flex items-center gap-4">
    <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-2xl shrink-0">
      {React.cloneElement(icon, { size: 24 })}
    </div>
    <div className="min-w-0">
      <p className="text-[10px] uppercase font-bold text-slate-400 mb-1 tracking-wider">{title}</p>
      <h3 className="text-xl font-bold text-slate-800 dark:text-white leading-none truncate">{value}</h3>
      <p className="text-[11px] text-slate-500 mt-1.5 font-medium opacity-60 truncate">{subtitle}</p>
    </div>
  </div>
);

export const PayrollStats: React.FC<PayrollStatsProps> = ({ stats, month, formatVND }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
      <StatCard
        title="Tổng quỹ lương tháng"
        value={formatVND(stats.totalPayroll)}
        icon={<Wallet className="text-blue-600" />}
        subtitle={`Kỳ lương: ${month}`}
      />
      <StatCard
        title="Tổng nhân sự"
        value={`${stats.employeeCount} nhân viên`}
        icon={<Users className="text-cyan-600" />}
        subtitle="Đang hoạt động"
      />
      <StatCard
        title="Ngày công trung bình"
        value={`${stats.averageWorkDays} ngày`}
        icon={<Activity className="text-emerald-600" />}
        subtitle="Dựa trên log thực tế"
      />
    </div>
  );
};
