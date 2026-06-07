import React, { useState, useMemo } from 'react';
import { Target, CheckCircle2, Clock, Send, Users, Search } from 'lucide-react';
import type { PerformanceReview } from '@/types/performance';

interface Props {
  reviews: PerformanceReview[];
  selectedId?: number;
  onSelect: (review: PerformanceReview) => void;
}

export const EmployeeList: React.FC<Props> = ({ reviews, selectedId, onSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'finalized':
        return { icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />, label: 'Hoàn thành', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' };
      case 'reviewed':
        return { icon: <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />, label: 'Đã chấm', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' };
      case 'submitted':
        return { icon: <Send className="w-3.5 h-3.5 text-cyan-500" />, label: 'Đã nộp', color: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20' };
      default:
        return { icon: <Clock className="w-3.5 h-3.5 text-amber-500" />, label: 'Đang chấm', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' };
    }
  };

  const departments = useMemo(() => {
    const deps = new Set(reviews.map(r => r.department_name).filter(Boolean));
    return Array.from(deps);
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter(review => {
      // Lọc theo từ khóa tìm kiếm
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = review.full_name.toLowerCase().includes(searchLower) || 
                            review.employee_code.toLowerCase().includes(searchLower);
      
      // Lọc theo trạng thái
      const matchesStatus = statusFilter === 'all' || review.status === statusFilter;
      
      // Lọc theo phòng ban
      const matchesDept = departmentFilter === 'all' || review.department_name === departmentFilter;

      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [reviews, searchTerm, statusFilter, departmentFilter]);

  return (
    <div className="w-full flex flex-col gap-4 h-full">
      <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-white/5 rounded-[2.5rem] p-6 shadow-xl flex flex-col h-full overflow-hidden">
        
        <div className="flex items-center justify-between mb-4 shrink-0">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-4 italic uppercase">
            <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 shadow-lg">
              <Users size={20} />
            </div>
            Nhân sự
          </h2>
          <span className="px-3 py-1 bg-slate-100 dark:bg-white/10 rounded-full text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            {filteredReviews.length}/{reviews.length}
          </span>
        </div>

        {/* BỘ LỌC TÌM KIẾM */}
        <div className="flex flex-col gap-3 mb-4 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Tìm theo tên, mã NV..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
          </div>
          <div className="flex gap-2">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-2 py-2 text-[11px] text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <option value="all">Tất cả TT</option>
              <option value="draft">Đang chấm</option>
              <option value="submitted">Đã nộp</option>
              <option value="reviewed">Đã chấm</option>
              <option value="finalized">Hoàn thành</option>
            </select>
            <select 
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-2 py-2 text-[11px] text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <option value="all">Tất cả PB</option>
              {departments.map((dep, idx) => (
                <option key={idx} value={dep as string}>{dep}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-2 pb-4">
          {filteredReviews.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
              <Target size={40} className="mb-4" />
              <p className="text-xs font-bold uppercase">Không có dữ liệu phù hợp</p>
            </div>
          )}
          {filteredReviews.map((review) => {
            const statusInfo = getStatusInfo(review.status);
            const isActive = selectedId === review.id;
            return (
              <div
                key={review.id}
                onClick={() => onSelect(review)}
                className={`group p-5 rounded-[2rem] border transition-all duration-500 cursor-pointer relative overflow-hidden ${isActive
                    ? 'bg-white dark:bg-slate-800 border-cyan-500/50 shadow-2xl shadow-cyan-500/10 scale-[1.02] z-10'
                    : 'bg-white/50 dark:bg-white/5 border-white dark:border-white/5 hover:border-cyan-500/30'
                  }`}
              >
                {isActive && (
                  <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/10 blur-2xl rounded-full -mr-8 -mt-8"></div>
                )}

                <div className="flex justify-between items-center mb-3">
                  <span className={`font-bold text-sm uppercase transition-colors ${isActive ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-700 dark:text-slate-200'}`}>
                    {review.full_name}
                  </span>
                  <div className={`p-1.5 rounded-lg transition-transform duration-500 ${isActive ? 'scale-110 bg-cyan-500/10' : 'bg-slate-100 dark:bg-white/5'}`}>
                    {statusInfo.icon}
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">#{review.employee_code}</span>
                  <div className="w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full"></div>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase truncate max-w-[120px]">{review.department_name}</span>
                </div>

                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold uppercase border transition-all ${statusInfo.color}`}>
                  {statusInfo.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};