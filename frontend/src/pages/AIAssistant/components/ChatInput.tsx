import React from 'react';
import { Send, Sparkles, Terminal } from 'lucide-react';

const ADMIN_SUGGESTED_PROMPTS = [
  "Thống kê nhân sự đi muộn tuần này",
  "Soạn email nhắc nhở chốt công tháng",
  "Danh sách nhân sự sắp hết hạn hợp đồng",
  "Phân tích biến động quỹ lương tháng 2"
];

interface Props {
  inputText: string;
  setInputText: (text: string) => void;
  isTyping: boolean;
  showSuggestions: boolean;
  onSendMessage: (text?: string) => void;
}

export const ChatInput: React.FC<Props> = ({ inputText, setInputText, isTyping, showSuggestions, onSendMessage }) => {
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-200 dark:border-white/5 p-4 md:p-5 shrink-0 z-10">
      
      {showSuggestions && !isTyping && (
        <div className="flex flex-wrap gap-2 mb-4">
          {ADMIN_SUGGESTED_PROMPTS.map((prompt, idx) => (
            <button 
              key={idx}
              onClick={() => onSendMessage(prompt)}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-cyan-200 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-500/10 hover:bg-cyan-100 dark:hover:bg-cyan-500/20 transition-colors"
            >
              <Terminal className="w-3.5 h-3.5" /> {prompt}
            </button>
          ))}
        </div>
      )}

      <div className="relative flex items-center">
        <Sparkles className="absolute left-4 w-5 h-5 text-cyan-600 dark:text-cyan-400 pointer-events-none" />
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Nhập lệnh hoặc yêu cầu phân tích dữ liệu tại đây..."
          disabled={isTyping}
          className="w-full pl-12 pr-14 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-slate-800 dark:text-white placeholder-slate-400 shadow-inner transition-all disabled:opacity-50"
        />
        <button
          onClick={() => onSendMessage()}
          disabled={!inputText.trim() || isTyping}
          className="absolute right-2 p-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-slate-300 disabled:to-slate-400 disabled:dark:from-slate-700 disabled:dark:to-slate-600 text-white rounded-xl transition-all shadow-md"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};