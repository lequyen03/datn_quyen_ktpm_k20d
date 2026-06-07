import React, { useState, useEffect } from 'react';
import { Save, Send, CheckCircle2, User, Shield, Sparkles, Target, Award, BarChart3 } from 'lucide-react';
import { usePerformance } from '@/hooks/usePerformance';
import type { PerformanceReview } from '@/types/performance';
import { EvaluationRadarChart } from './EvaluationRadarChart';
import { aiApi } from '@/api/aiApi';
import toast from 'react-hot-toast';
import { PortalModal } from '@/components/common/PortalModal';
import { Button } from '@/components/common/Button';

interface Props {
  review: PerformanceReview;
  onClose: () => void;
  onSave: (data: Partial<PerformanceReview>) => Promise<boolean>;
  isManager?: boolean;
}

const CRITERIA = [
  { id: 'skill', name: 'Chuyên môn', desc: 'Kiến thức và kỹ năng nghiệp vụ' },
  { id: 'discipline', name: 'Kỷ luật', desc: 'Chấp hành nội quy, giờ giấc' },
  { id: 'teamwork', name: 'Teamwork', desc: 'Khả năng phối hợp đồng đội' },
  { id: 'initiative', name: 'Sáng kiến', desc: 'Đóng góp ý tưởng mới' }
];

export const EvaluationModal: React.FC<Props> = ({ review, onClose, onSave, isManager }) => {
  const { fetchReviewStats, cycles } = usePerformance();
  const [scores, setScores] = useState<Record<string, number>>(review.criteria_scores || {
    skill: 5, discipline: 5, teamwork: 5, initiative: 5
  });
  const [comment, setComment] = useState(isManager ? (review.comments || '') : (review.self_comment || ''));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const cycle = cycles.find(c => c.id === review.cycle_id);
    if (cycle) {
      fetchReviewStats(review.user_id, cycle.start_date, cycle.end_date).then(setStats);
    }
  }, [review.user_id, review.cycle_id, cycles, fetchReviewStats]);

  const handleScoreChange = (id: string, val: number) => {
    setScores(prev => ({ ...prev, [id]: val }));
  };

  const handleAISuggest = async () => {
    setIsGenerating(true);
    try {
      const res = await aiApi.suggestPerformanceReview({
        employee_name: review.full_name,
        scores: scores,
        attendance_stats: stats,
        role: isManager ? 'manager' : 'self'
      });
      if (res.suggestion) {
        setComment(res.suggestion);
        toast.success("AI đã soạn xong nhận xét!");
      }
    } catch (error) {
      console.error("AI Suggestion error:", error);
      toast.error("Không thể lấy gợi ý từ AI");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAction = async (status?: string) => {
    setIsSubmitting(true);
    const data: any = {
      criteria_scores: scores,
    };

    if (isManager) {
      data.comments = comment;
      data.manager_score = Object.values(scores).reduce((a, b) => a + b, 0);
      if (status) data.status = status;
    } else {
      data.self_comment = comment;
      data.self_score = Object.values(scores).reduce((a, b) => a + b, 0);
      if (status) data.status = status;
    }

    const success = await onSave(data);
    if (success && status) onClose();
    setIsSubmitting(false);
  };

  const radarData = CRITERIA.map(c => ({
    subject: c.name,
    fullMark: 10,
    selfScore: isManager ? (review.criteria_scores?.[c.id] || 0) : scores[c.id],
    managerScore: isManager ? scores[c.id] : 0
  }));

  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);

  return (
    <PortalModal
      isOpen={true}
      onClose={onClose}
      title={isManager ? 'Chấm điểm năng lực' : 'Tự đánh giá năng lực'}
      size="xl"
    >
      <div className="space-y-8">
        {/* Header Info */}
        <div className="flex items-center gap-6 p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
          <div className="w-14 h-14 rounded-2xl bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 shadow-lg">
            {isManager ? <Shield size={28} /> : <User size={28} />}
          </div>
          <div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-white uppercase leading-none mb-2">
              {review.full_name}
            </h4>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mã NV: {review.employee_code}</span>
              <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
              <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">Kỳ đánh giá: {cycles.find(c => c.id === review.cycle_id)?.name || 'Định kỳ'}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* TIÊU CHÍ NĂNG LỰC */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-white/5 rounded-[2rem] p-8 shadow-sm space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-3 uppercase">
                  <div className="w-1.5 h-5 bg-cyan-500 rounded-full"></div> Tiêu chí đánh giá
                </h3>
              </div>

              <div className="space-y-10">
                {CRITERIA.map(c => (
                  <div key={c.id} className="group">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <span className="font-bold text-xs text-slate-700 dark:text-slate-200 uppercase transition-colors group-hover:text-cyan-500">{c.name}</span>
                        <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">{c.desc}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-cyan-600 dark:text-cyan-400">{scores[c.id]}</span>
                        <span className="text-[10px] font-bold text-slate-300 uppercase">/ 10</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0" max="10" step="1"
                      value={scores[c.id]}
                      onChange={(e) => handleScoreChange(c.id, parseInt(e.target.value))}
                      disabled={review.status === 'finalized' || (isManager && review.status === 'reviewed')}
                      className="w-full h-1.5 bg-slate-100 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-600 transition-all"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* NHẬN XÉT */}
            <div className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-white/5 rounded-[2rem] p-8 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-3 uppercase">
                  <div className="w-1.5 h-5 bg-blue-500 rounded-full"></div> Nội dung nhận xét
                </h3>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleAISuggest}
                  isLoading={isGenerating}
                  icon={Sparkles}
                >
                  AI Gợi ý
                </Button>
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ghi lại những nhận xét, góp ý hoặc thành tựu đạt được..."
                rows={5}
                className="w-full bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-2xl p-6 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all resize-none italic"
              />
            </div>
          </div>

          {/* MÔ HÌNH NĂNG LỰC & STATS */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-white/5 rounded-[2rem] p-8 shadow-sm flex flex-col items-center">
              <div className="flex items-center gap-3 self-start mb-6">
                <BarChart3 className="w-4 h-4 text-indigo-500" />
                <h3 className="text-[11px] font-bold text-slate-800 dark:text-white uppercase tracking-wider">Phân tích đa chiều</h3>
              </div>
              <div className="w-full h-[280px] flex items-center justify-center">
                {isMounted ? (
                  <EvaluationRadarChart data={radarData as any} />
                ) : (
                  <div className="w-8 h-8 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 w-full mt-6">
                <div className="p-5 bg-cyan-500/5 border border-cyan-500/10 rounded-2xl text-center">
                  <span className="text-[8px] font-bold text-cyan-600 dark:text-cyan-400 uppercase mb-1 block">Tự đánh giá</span>
                  <span className="text-2xl font-bold text-cyan-700 dark:text-cyan-400">
                    {isManager ? (review.self_score || 0) : totalScore}
                  </span>
                </div>
                <div className="p-5 bg-blue-500/5 border border-blue-500/10 rounded-2xl text-center">
                  <span className="text-[8px] font-bold text-blue-600 dark:text-blue-400 uppercase mb-1 block">Quản lý</span>
                  <span className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                    {isManager ? totalScore : (review.manager_score || 0)}
                  </span>
                </div>
              </div>
            </div>

            {/* STATS PANEL */}
            {stats && (
              <div className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] p-8 relative overflow-hidden group shadow-xl">
                <div className="absolute top-0 right-0 p-6 opacity-10 rotate-12 transition-transform duration-700">
                  <Target size={80} />
                </div>
                <h4 className="text-[9px] font-bold uppercase mb-6 flex items-center gap-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                  Dữ liệu tham chiếu AI
                </h4>
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { label: 'Đi muộn', value: `${stats.late_count ?? 0} lần`, color: 'text-rose-400' },
                    { label: 'Trễ phút', value: `${Math.round(stats.total_late_minutes ?? 0)} m`, color: 'text-amber-400' },
                    { label: 'Về sớm', value: `${stats.early_leave_count ?? 0} lần`, color: 'text-blue-400' },
                    { label: 'Nghỉ', value: `${stats.paid_leave_days ?? 0} ngày`, color: 'text-emerald-400' }
                  ].map((st, i) => (
                    <div key={i} className="flex flex-col border-l-2 border-white/10 dark:border-slate-200 pl-3 py-1">
                      <span className="text-xs font-bold opacity-60 uppercase mb-1">{st.label}</span>
                      <span className={`text-sm font-bold ${st.color}`}>{st.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-white/5">
          <div className="flex items-center gap-3 text-slate-400 dark:text-slate-500 opacity-50">
            <Award size={18} />
            <span className="text-[9px] font-bold uppercase italic tracking-widest">Performance AI v2.0</span>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-[10px] uppercase tracking-wider"
            >
              Hủy bỏ
            </Button>

            <Button
              variant="secondary"
              icon={Save}
              onClick={() => handleAction()}
              isLoading={isSubmitting && !isSubmitting} // Dummy check for non-finalized status
              className="text-[10px] uppercase tracking-wider"
            >
              Lưu nháp
            </Button>

            <Button
              variant="primary"
              icon={isManager ? CheckCircle2 : Send}
              onClick={() => handleAction(isManager ? 'reviewed' : 'submitted')}
              isLoading={isSubmitting}
              className="px-10 text-[10px] uppercase tracking-wider"
            >
              {isManager ? 'Hoàn tất' : 'Gửi đánh giá'}
            </Button>
          </div>
        </div>
      </div>
    </PortalModal>
  );
};
