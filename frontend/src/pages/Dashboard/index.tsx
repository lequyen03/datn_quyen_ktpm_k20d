import React from 'react';
import { useDashboard } from '@/hooks/useDashboard';
import { StatCard } from './components/StatCard';
import { DashboardFilter } from './components/DashboardFilter';
import { AttendanceOverview } from './components/AttendanceOverview';
import { PayrollChart } from './components/PayrollChart'; // Component mới

import { Users, UserCheck, RefreshCw, CircleDollarSign, CalendarDays } from 'lucide-react';

const formatVND = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

const Dashboard: React.FC = () => {
  const { data, isLoading, timeRange, setTimeRange, refetch } = useDashboard();

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
      </div>
    );
  }

  return (
    // Dùng absolute inset lấp đầy không gian, tự sinh thanh cuộn tổng cho trang Dashboard
    <div className="absolute inset-4 md:inset-6  custom-scrollbar pr-2 flex flex-col gap-6">
      
      {/* 1. HEADER: Bộ lọc thời gian & Nút Reload */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Tổng quan Quản trị</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Góc nhìn toàn cảnh về Nhân sự & Chi phí</p>
        </div>
        <div className="flex items-center gap-3">
          <DashboardFilter value={timeRange} onChange={setTimeRange} />
          <button 
            onClick={refetch}
            className="p-2.5 text-slate-600 dark:text-slate-300 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 rounded-xl transition-all border border-slate-200 dark:border-white/10 shadow-sm"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 2. QUICK STATS: Góc nhìn của CEO (Tiền, Công, Người) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 shrink-0">
        <StatCard 
          title="Quỹ Lương Dự Trù" 
          value={formatVND(data.stats.estimatedPayroll)} 
          icon={<CircleDollarSign className="w-6 h-6" />} 
          trend={`${data.stats.payrollVariance}%`} 
          trendUp={data.stats.payrollVariance < 0} // Lương giảm thì icon màu xanh (tốt cho chi phí)
          subtitle="so với kỳ trước"
          iconBgColor="bg-blue-500/10 text-blue-600 dark:text-blue-400"
        />
        <StatCard 
          title="Tổng Công Thực Tế" 
          value={data.stats.totalManDays.toLocaleString()} 
          icon={<CalendarDays className="w-6 h-6" />} 
          subtitle={`Trong ${timeRange === 'today' ? 'hôm nay' : 'kỳ báo cáo'}`}
          iconBgColor="bg-purple-500/10 text-purple-600 dark:text-purple-400"
        />
        <StatCard 
          title="Tỷ lệ Có Mặt" 
          value={`${data.stats.attendanceRate}%`} 
          icon={<UserCheck className="w-6 h-6" />} 
          trend="2.1%" 
          trendUp={true} 
          subtitle="so với kỳ trước"
          iconBgColor="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard 
          title="Tổng Nhân Sự" 
          value={data.stats.totalEmployees} 
          icon={<Users className="w-6 h-6" />} 
          trend={`+${data.stats.newEmployees} mới`} 
          trendUp={true} 
          subtitle="Gia nhập kỳ này"
          iconBgColor="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        />
      </div>

      {/* 3. CHARTS: Phân tích sâu hơn */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1 min-h-[400px]">
        
        {/* Cột trái (Chiếm 2/3): Biểu đồ lương siêu ngầu */}
        <div className="xl:col-span-2">
          <PayrollChart data={data.payrollTrend} />
        </div>

        {/* Cột phải (Chiếm 1/3): Chấm công tóm tắt */}
        <div className="xl:col-span-1">
          <AttendanceOverview data={data.attendanceSummary} />
        </div>

      </div>
    </div>
  );
};

export default Dashboard;