import React, { useState, useEffect } from 'react';
import { Sparkles, BarChart2, TrendingUp, AlertCircle, FileText, Loader2, Download } from 'lucide-react';
import { performanceApi } from '@/api/performanceApi';
import { aiApi } from '@/api/aiApi';
import type { ReviewCycle } from '@/types/performance';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';

export const AIFormBuilder: React.FC = () => {
  const [cycles, setCycles] = useState<ReviewCycle[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);

  useEffect(() => {
    performanceApi.getCycles().then(setCycles);
  }, []);

  const handleAnalyze = async () => {
    if (!selectedCycleId) return;

    setIsAnalyzing(true);
    setInsight(null);

    try {
      // 1. Lấy dữ liệu tất cả reviews của kỳ
      const reviews = await performanceApi.getReviews(selectedCycleId);
      const selectedCycle = cycles.find(c => c.id === selectedCycleId);

      if (reviews.length === 0) {
        toast.error("Kỳ này chưa có dữ liệu đánh giá để phân tích.");
        setIsAnalyzing(false);
        return;
      }

      // 2. Tóm tắt dữ liệu để gửi cho AI (Tránh quá tải token)
      const summary = reviews.map(r => ({
        name: r.full_name,
        department: r.department_name,
        self_score: r.self_score,
        manager_score: r.manager_score,
        status: r.status,
        final_score: r.manager_score || r.self_score
      }));

      // 3. Gọi AI phân tích
      const res = await aiApi.analyzePerformanceInsight({
        cycle_name: selectedCycle?.name || "Kỳ đánh giá",
        reviews_summary: summary
      });

      if (res.insight) {
        setInsight(res.insight);
        toast.success("Đã hoàn thành phân tích insight!");
      }
    } catch (error) {
      console.error("AI Insight error:", error);
      toast.error("Lỗi khi phân tích dữ liệu AI");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 h-full">

      {/* SELECTION BAR */}
      <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/5 rounded-2xl p-4 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-600" />
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Chọn Kỳ đánh giá:</span>
          </div>
          <select
            value={selectedCycleId || ''}
            onChange={(e) => setSelectedCycleId(Number(e.target.value))}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 min-w-[250px]"
          >
            <option value="">-- Chọn một kỳ đánh giá --</option>
            {cycles.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!selectedCycleId || isAnalyzing}
          className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/20 transition-all active:scale-95"
        >
          {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          {isAnalyzing ? 'AI đang phân tích dữ liệu...' : 'Phân tích Insight AI'}
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">

        {/* LEFT: Analysis Details */}
        <div className="lg:col-span-2 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/5 rounded-3xl p-8 shadow-sm overflow-y-auto custom-scrollbar relative">
          {!insight && !isAnalyzing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-12 text-center">
              <div className="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-6">
                <BarChart2 className="w-10 h-10 opacity-20" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Sẵn sàng phân tích</h3>
              <p className="max-w-xs text-sm">Chọn một kỳ đánh giá phía trên và bấm nút "Phân tích" để AI trích xuất các thông tin quan trọng từ kết quả đánh giá của toàn công ty.</p>
            </div>
          )}

          {isAnalyzing && (
            <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
                <Sparkles className="w-6 h-6 text-cyan-500 absolute inset-0 m-auto animate-pulse" />
              </div>
              <p className="mt-4 font-bold text-slate-800 dark:text-white animate-pulse">AI đang "đọc" kết quả đánh giá...</p>
              <p className="text-xs text-slate-500 mt-1">Quá trình này có thể mất vài giây tùy vào lượng dữ liệu</p>
            </div>
          )}

          {insight && (
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <div className="flex justify-between items-center mb-6 not-prose">
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
                  <TrendingUp className="text-emerald-500" /> Báo cáo Insight AI
                </h3>
                <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 rounded-xl text-xs font-bold transition-all">
                  <Download className="w-4 h-4" /> Xuất PDF
                </button>
              </div>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{insight}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* RIGHT: Quick Summary & Tips */}
        <div className="space-y-6 overflow-y-auto custom-scrollbar pr-2">
          <div className="bg-gradient-to-br from-cyan-600 to-blue-700 rounded-3xl p-6 text-white shadow-xl shadow-cyan-500/20">
            <h4 className="font-bold uppercase text-[10px] opacity-70 mb-4">Mẹo sử dụng AI</h4>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <p className="text-xs leading-relaxed">AI sẽ so sánh điểm tự đánh giá và điểm quản lý để tìm ra các khoảng cách về nhận thức năng lực.</p>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <p className="text-xs leading-relaxed">Phát hiện các phòng ban có điểm trung bình thấp bất thường để đề xuất kế hoạch đào tạo bổ sung.</p>
              </div>
            </div>
          </div>

          <div className="bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-3xl p-6 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Các chỉ số đề xuất</h4>
            <div className="space-y-3">
              {[
                { label: 'Chỉ số tiến bộ', val: '+12%', up: true },
                { label: 'Tỉ lệ hài lòng', val: '88%', up: true },
                { label: 'Khoảng cách điểm', val: '1.2', up: false },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-white/5 rounded-2xl">
                  <span className="text-xs text-slate-500">{item.label}</span>
                  <span className={`text-sm font-bold ${item.up ? 'text-emerald-500' : 'text-amber-500'}`}>{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};