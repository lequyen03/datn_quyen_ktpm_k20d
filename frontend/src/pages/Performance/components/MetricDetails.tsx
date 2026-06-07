import React from 'react';
import type { Metric } from '@/types/performance'; // Sửa path theo file thực tế

interface Props {
  metrics: Metric[];
}

export const MetricDetails: React.FC<Props> = ({ metrics }) => {
  return (
    <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/5 rounded-2xl p-6 shadow-sm flex-1 flex flex-col min-h-0">
      <h3 className="font-bold text-slate-800 dark:text-white mb-4 shrink-0">Chi tiết tiêu chí</h3>
      
      {/* Chỉ cuộn phần danh sách tiêu chí */}
      <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-2">
        {metrics.map((metric, idx) => (
          <div key={idx} className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-white/5 last:border-0">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{metric.subject}</span>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex flex-col items-center w-16">
                <span className="text-xs text-slate-400">Tự chấm</span>
                <span className="font-semibold text-cyan-600 dark:text-cyan-400">{metric.selfScore}</span>
              </div>
              <div className="flex flex-col items-center w-16">
                <span className="text-xs text-slate-400">Sếp chấm</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">{metric.managerScore}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};