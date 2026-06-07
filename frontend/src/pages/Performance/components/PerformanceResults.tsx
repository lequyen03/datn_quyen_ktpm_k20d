import React, { useState, useEffect, useMemo } from 'react';
import { usePerformance } from '@/hooks/usePerformance';
import type { PerformanceReview } from '@/types/performance';
import { EvaluationRadarChart } from './EvaluationRadarChart';
import { EmployeeList } from './EmployeeList';
import { EvaluationModal } from './EvaluationModal';
import { useAuthStore } from '@/stores/authStore';
import {
  Edit3, User, Loader2, Calendar,
  ChevronDown, Zap, Star, Quote, BarChart3
} from 'lucide-react';

export const PerformanceResults: React.FC = () => {
  const { user } = useAuthStore();
  const { reviews, cycles, isLoading, fetchReviews, updateReview } = usePerformance();
  const [selectedReviewState, setSelectedReviewState] = useState<PerformanceReview | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [currentCycleId, setCurrentCycleId] = useState<number | null>(null);

  const [isCycleDropdownOpen, setIsCycleDropdownOpen] = useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCycleDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (cycles.length > 0 && !currentCycleId) {
      const openCycle = cycles.find(c => c.status === 'open') || cycles[0];
      setCurrentCycleId(openCycle.id);
    }
  }, [cycles, currentCycleId]);

  useEffect(() => {
    if (currentCycleId) {
      fetchReviews(currentCycleId);
    }
  }, [currentCycleId, fetchReviews]);

  // FIX: Reset selected review when user or reviews list changes to avoid stale data from previous session
  useEffect(() => {
    setSelectedReviewState(null);
  }, [user?.id, reviews]);

  const activeReview = useMemo(() => {
    if (selectedReviewState) return selectedReviewState;
    if (reviews.length === 0) return null;

    // Ưu tiên chọn phiếu của chính người đang đăng nhập nếu có trong danh sách
    const myReview = reviews.find(r => r.user_id === user?.id);
    return myReview || reviews[0];
  }, [selectedReviewState, reviews, user?.id]);

  const currentCycle = cycles.find(c => c.id === currentCycleId);

  const handleSaveReview = async (data: Partial<PerformanceReview>) => {
    if (!activeReview) return false;
    const success = await updateReview(activeReview.id, data);
    if (success) {
      await fetchReviews(currentCycleId!);
    }
    return success;
  };

  const radarData = useMemo(() => {
    if (!activeReview) return [];

    // Nếu sếp chưa chấm (đang draft hoặc submitted), managerScore sẽ bằng 0 để ẩn dataset sếp trên biểu đồ
    const isReviewed = activeReview.status === 'reviewed' || activeReview.status === 'finalized';
    const scores = activeReview.criteria_scores || {};

    return [
      { subject: 'Chuyên môn', selfScore: scores.skill || 0, managerScore: isReviewed ? (scores.skill || 0) : 0, fullMark: 10 },
      { subject: 'Kỷ luật', selfScore: scores.discipline || 0, managerScore: isReviewed ? (scores.discipline || 0) : 0, fullMark: 10 },
      { subject: 'Teamwork', selfScore: scores.teamwork || 0, managerScore: isReviewed ? (scores.teamwork || 0) : 0, fullMark: 10 },
      { subject: 'Sáng kiến', selfScore: scores.initiative || 0, managerScore: isReviewed ? (scores.initiative || 0) : 0, fullMark: 10 },
    ];
  }, [activeReview]);

  if (isLoading && reviews.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-50/50 dark:bg-slate-950/20 backdrop-blur-xl rounded-[2rem] border border-white/10">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
          <p className="text-sm font-bold text-slate-500 uppercase">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 h-full overflow-hidden animate-in fade-in duration-500">

      {/* HEADER BAR - Compact with Custom Dropdown */}
      <div className="flex items-center justify-between bg-white/40 dark:bg-slate-900/40 backdrop-blur-3xl border border-white/20 dark:border-white/5 rounded-2xl p-3 shadow-sm shrink-0 z-[101]">
        <div className="flex items-center gap-4 px-2" ref={dropdownRef}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div className="relative">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Kỳ đánh giá</span>
            <button
              onClick={() => setIsCycleDropdownOpen(!isCycleDropdownOpen)}
              className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white hover:text-cyan-500 transition-colors"
            >
              {currentCycle?.name || 'Chọn kỳ đánh giá'}
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isCycleDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Custom Dropdown Menu */}
            {isCycleDropdownOpen && (
              <div className="absolute top-full left-0 mt-3 w-64 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/20 dark:border-white/5 rounded-2xl shadow-2xl z-[100] overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-2 space-y-1">
                  {cycles.map(c => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setCurrentCycleId(c.id);
                        setIsCycleDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${currentCycleId === c.id
                          ? 'bg-cyan-500 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                    >
                      {c.name}
                      {currentCycleId === c.id && <Zap className="w-3 h-3 fill-white" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {activeReview && activeReview.status === 'draft' && activeReview.user_id === user?.id && (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl animate-pulse">
            <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase">Hoàn tất tự đánh giá ngay</span>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0 overflow-hidden">
        {/* LEFT: EMPLOYEE LIST */}
        {reviews.length > 1 && (
          <div className="w-full lg:w-[300px] shrink-0">
            <EmployeeList
              reviews={reviews}
              selectedId={activeReview?.id}
              onSelect={setSelectedReviewState}
            />
          </div>
        )}

        {/* RIGHT: MAIN CONTENT */}
        <div className="flex-1 flex flex-col gap-4 min-w-0 h-full overflow-y-auto custom-scrollbar pr-1 pb-4">
          {activeReview ? (
            <>
              {/* HERO CARD - Compact */}
              <div className="bg-white/70 dark:bg-slate-900/60 backdrop-blur-3xl border border-white/20 dark:border-white/5 rounded-[2rem] p-6 flex flex-col lg:flex-row justify-between items-center gap-6 shadow-xl shrink-0">
                <div className="flex items-center gap-6">
                  <div className="relative shrink-0">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 border-2 border-white dark:border-white/10 flex items-center justify-center shadow-lg">
                      <User size={40} className="text-slate-400 dark:text-slate-600" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white dark:bg-slate-800 rounded-lg shadow-lg flex items-center justify-center border border-slate-100 dark:border-white/10">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    </div>
                  </div>

                  <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white uppercase italic">{activeReview.full_name}</h1>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="px-3 py-1 bg-slate-800 dark:bg-white text-white dark:text-slate-900 rounded-full text-[9px] font-bold uppercase">{activeReview.employee_code}</span>
                      <span className="px-3 py-1 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 rounded-full text-[9px] font-bold uppercase">{activeReview.department_name}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 bg-slate-50/50 dark:bg-white/5 p-4 pl-6 pr-6 rounded-[1.5rem] border border-white dark:border-white/5">
                  <div className="text-center">
                    <span className="text-[9px] font-bold text-slate-400 block mb-1 uppercase">Năng lực</span>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                        {activeReview.final_score || activeReview.manager_score || 0}
                      </span>
                      <span className="text-sm font-bold text-slate-400">/ 40</span>
                    </div>
                  </div>
                  <div className="w-px h-10 bg-slate-200 dark:bg-white/10"></div>
                  <button
                    onClick={() => setShowModal(true)}
                    className="px-6 py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-2 text-xs uppercase"
                  >
                    <Edit3 size={18} />
                    {activeReview.user_id === user?.id ? 'Tự đánh giá' : 'Chấm điểm'}
                  </button>
                </div>
              </div>

              {/* GRID - Compact */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 flex-1 min-h-0">
                {/* RADAR */}
                <div className="xl:col-span-5 bg-white/50 dark:bg-slate-900/40 backdrop-blur-3xl border border-white/20 dark:border-white/5 rounded-[2rem] p-6 shadow-lg flex flex-col items-center justify-center relative min-h-[380px] overflow-hidden">
                  <div className="absolute top-6 left-6 flex items-center gap-3">
                    <BarChart3 className="w-5 h-5 text-emerald-500" />
                    <h3 className="font-bold text-slate-800 dark:text-white uppercase text-[10px]">Phân tích đa chiều</h3>
                  </div>
                  <div className="w-full flex justify-center scale-90 md:scale-100">
                    <EvaluationRadarChart data={radarData as any} />
                  </div>
                </div>

                {/* COMMENTS */}
                <div className="xl:col-span-7 flex flex-col gap-4">
                  <div className="bg-white/50 dark:bg-slate-900/40 backdrop-blur-3xl border border-white/20 dark:border-white/5 rounded-[2rem] p-6 shadow-lg flex flex-col relative">
                    <div className="absolute top-0 right-0 p-4 text-blue-500/5 pointer-events-none">
                      <Quote size={80} className="rotate-180" />
                    </div>
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-3 text-sm mb-4 uppercase">
                      <div className="w-2 h-6 bg-blue-600 rounded-full"></div> Sếp nhận xét
                    </h3>
                    <div className="p-5 bg-blue-500/5 dark:bg-blue-500/10 rounded-2xl text-slate-700 dark:text-slate-200 italic leading-relaxed text-sm border border-blue-500/10">
                      {activeReview.comments || "Chưa có nhận xét."}
                    </div>
                  </div>

                  <div className="bg-white/50 dark:bg-slate-900/40 backdrop-blur-3xl border border-white/20 dark:border-white/5 rounded-[2rem] p-6 shadow-lg flex flex-col relative">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-3 text-sm mb-4 uppercase">
                      <div className="w-2 h-6 bg-slate-400 rounded-full"></div> Ý kiến của bạn
                    </h3>
                    <div className="p-5 bg-slate-100/50 dark:bg-white/5 rounded-2xl text-slate-600 dark:text-slate-400 italic leading-relaxed text-sm border border-slate-200 dark:border-white/5">
                      {activeReview.self_comment || "Chưa có ý kiến."}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center bg-white/30 dark:bg-slate-900/20 rounded-[3rem] border-4 border-dashed border-white/10 p-10 text-center">
              <p className="text-slate-500 font-bold uppercase">Không có dữ liệu</p>
            </div>
          )}
        </div>
      </div>

      {showModal && activeReview && (
        <EvaluationModal
          review={activeReview}
          onClose={() => setShowModal(false)}
          onSave={handleSaveReview}
          isManager={activeReview.user_id !== user?.id}
        />
      )}
    </div>
  );
};