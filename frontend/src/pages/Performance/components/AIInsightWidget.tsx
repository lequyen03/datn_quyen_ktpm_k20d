import React from 'react';
import { Bot } from 'lucide-react';

interface Props {
  summary?: string;
}

export const AIInsightWidget: React.FC<Props> = ({ summary }) => {
  if (!summary) return null;

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 border border-indigo-100 dark:border-indigo-500/20 rounded-2xl p-6 shadow-sm relative overflow-hidden shrink-0">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Bot className="w-24 h-24" />
      </div>
      <div className="relative z-10">
        <h3 className="font-bold text-indigo-900 dark:text-indigo-300 mb-3 flex items-center gap-2">
          <Bot className="w-5 h-5" /> Trợ lý AI Phân tích
        </h3>
        <p className="text-sm text-indigo-800/80 dark:text-indigo-200/80 leading-relaxed mb-4">
          {summary}
        </p>
        <button className="text-xs font-semibold bg-indigo-600 text-white px-4 py-2 rounded-xl shadow-md hover:bg-indigo-700 transition-colors">
          Tạo kế hoạch phát triển (PDP) tự động
        </button>
      </div>
    </div>
  );
};