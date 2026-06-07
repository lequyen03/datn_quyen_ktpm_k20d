import React, { useState, useMemo } from 'react';
import { ListChecks, Sparkles, PieChart } from 'lucide-react';

// Import các Tab Components
import { AIFormBuilder } from './components/AIFormBuilder';
import { PerformanceResults } from './components/PerformanceResults';
import { CampaignList } from './components/CampaignList';

import { useAuthStore } from '@/stores/authStore';

type TabType = 'campaigns' | 'builder' | 'results';

const PerformancePage: React.FC = () => {
  const { user } = useAuthStore();
  const permissions = user?.permissions || [];
  const hasPermission = (p: string) => permissions.includes(p);

  // Tính toán các tab khả dụng dựa trên quyền
  const availableTabs = useMemo(() => {
    const tabs = [];
    if (hasPermission("Đánh giá.Quản lý kỳ")) tabs.push('campaigns');
    if (hasPermission("Đánh giá.Xem cá nhân")) tabs.push('results');
    if (hasPermission("Đánh giá.Quản lý kỳ")) tabs.push('builder');
    return tabs;
  }, [permissions]);

  // Mặc định tab đầu tiên có quyền truy cập
  const [activeTab, setActiveTab] = useState<TabType>(
    (availableTabs[0] as TabType) || 'results'
  );

  return (
    <div className="flex flex-col absolute inset-6 gap-4">
      
      {/* HEADER TABS - Chỉ hiện nếu có nhiều hơn 1 tab */}
      {availableTabs.length > 1 && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 rounded-2xl p-1.5 shadow-sm shrink-0 flex gap-1.5">
          {hasPermission("Đánh giá.Quản lý kỳ") && (
            <button
              onClick={() => setActiveTab('campaigns')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                activeTab === 'campaigns' 
                  ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm border border-slate-200 dark:border-white/10' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <ListChecks className="w-4 h-4" /> Thiết lập Kỳ đánh giá
            </button>
          )}
          
          {hasPermission("Đánh giá.Xem cá nhân") && (
            <button
              onClick={() => setActiveTab('results')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                activeTab === 'results' 
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200 dark:border-white/10' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <PieChart className="w-4 h-4" /> 
              {hasPermission("Đánh giá.Xem toàn công ty") || hasPermission("Đánh giá.Chấm cấp dưới") 
                ? "Danh sách & Kết quả Đánh giá" 
                : "Phiếu đánh giá của tôi"}
            </button>
          )}

          {hasPermission("Đánh giá.Quản lý kỳ") && (
            <button
              onClick={() => setActiveTab('builder')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                activeTab === 'builder' 
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-blue-500/20' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <Sparkles className="w-4 h-4" /> AI Insight & Báo cáo
            </button>
          )}
        </div>
      )}

      {/* NỘI DUNG TƯƠNG ỨNG VỚI TAB */}
      <div className="flex-1 min-h-0 relative">
        {activeTab === 'campaigns' && hasPermission("Đánh giá.Quản lý kỳ") && <CampaignList />}
        {activeTab === 'builder' && hasPermission("Đánh giá.Quản lý kỳ") && <AIFormBuilder />}
        {activeTab === 'results' && hasPermission("Đánh giá.Xem cá nhân") && <PerformanceResults />}
      </div>

    </div>
  );
};

export default PerformancePage;