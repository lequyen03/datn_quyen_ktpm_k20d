import React, { useState, useRef, useEffect, memo } from 'react';
import { Send, Bot, User, Loader2, Command } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useAIChat } from '@/hooks/useAIChat';

// CSS chuyên dụng cho Markdown Premium & Custom Scrollbar
const markdownStyles = `
  .markdown-content {
    line-height: 1.7;
    letter-spacing: 0.01em;
    font-size: 0.9375rem;
  }
  .markdown-content p {
    margin-bottom: 1rem;
  }
  .markdown-content ul, .markdown-content ol {
    margin-bottom: 1.25rem;
    padding-left: 1.75rem;
  }
  .markdown-content ul {
    list-style-type: disc;
  }
  .markdown-content li {
    margin-bottom: 0.5rem;
  }
  .markdown-content h1, .markdown-content h2, .markdown-content h3 {
    margin-top: 1.5rem;
    margin-bottom: 0.75rem;
    font-weight: 700;
  }
  .markdown-content strong {
    font-weight: 700;
    color: #3b82f6;
  }
  .dark .markdown-content strong {
    color: #60a5fa;
  }

  /* Tùy chỉnh thanh cuộn siêu mảnh cho khung chat */
  .chat-scrollbar::-webkit-scrollbar {
    width: 5px;
  }
  .chat-scrollbar::-webkit-scrollbar-track {
    background: transparent;
  }
  .chat-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(155, 155, 155, 0.2);
    border-radius: 20px;
  }
  .chat-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(155, 155, 155, 0.4);
  }
`;

const MessageItem = memo(({ msg }: { msg: any }) => (
  <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500`}>
    <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-4`}>
      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${msg.role === 'user'
        ? 'bg-gradient-to-br from-blue-600 to-indigo-700 shadow-blue-500/20'
        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 shadow-slate-200/50 dark:shadow-none'
        }`}>
        {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-blue-500" />}
      </div>

      <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} gap-2`}>
        <div className={`relative px-6 py-4 rounded-[2rem] shadow-sm transition-all duration-300 ${msg.role === 'user'
          ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-none'
          : 'bg-white dark:bg-slate-800/80 backdrop-blur-sm text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-white/5 rounded-tl-none hover:shadow-md'
          }`}>
          <div className="markdown-content prose prose-slate dark:prose-invert max-w-none">
            <ReactMarkdown>
              {msg.content}
            </ReactMarkdown>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-bold uppercase px-2 opacity-70">
          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  </div>
));

const ChatInput = ({ onSend, isLoading }: { onSend: (val: string) => void, isLoading: boolean }) => {
  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (!inputValue.trim() || isLoading) return;
    onSend(inputValue);
    setInputValue('');
  };

  return (
    <div className="relative flex items-center gap-3">
      <div className="relative flex-1 group">
        <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
          <Command className="w-5 h-5" />
        </div>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Nhập câu hỏi của bạn tại đây..."
          className="w-full pl-14 pr-20 py-5 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all duration-500 shadow-2xl shadow-slate-200/50 dark:shadow-none text-slate-700 dark:text-slate-200 text-base"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <button
            onClick={handleSend}
            disabled={isLoading || !inputValue.trim()}
            className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-400 text-white rounded-2xl transition-all duration-300 shadow-xl shadow-blue-500/20 active:scale-95"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
};

const AIChat: React.FC = () => {
  const { messages, sendMessage, isLoading } = useAIChat();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  return (
    <div className="fixed inset-0 lg:ml-64 flex flex-col  overflow-hidden">
      <style>{markdownStyles}</style>

      {/* Header */}
      {/* <div className="px-10 py-5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border-b border-slate-200/60 dark:border-white/5 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-xl shadow-blue-500/20">
              <Sparkles className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-4 border-white dark:border-slate-900 rounded-full"></div>
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white leading-none">Trợ lý AI Doanh nghiệp</h2>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-[10px] font-bold text-emerald-500 uppercase bg-emerald-500/10 px-2 py-0.5 rounded-md">Trực tuyến</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase opacity-50">Hỗ trợ 24/7</span>
            </div>
          </div>
        </div>

        <button className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all duration-300 font-bold text-[10px] uppercase">
          <Trash2 className="w-4 h-4" />
          Làm mới
        </button>
      </div> */}

      {/* Messages - Scrollable Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-10 py-10 chat-scrollbar z-10 mt-20">
        <div className="max-w-6xl mx-auto w-full">
          {messages.map((msg) => (
            <MessageItem key={msg.id} msg={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start mb-8">
              <div className="flex items-center gap-4 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm px-6 py-4 rounded-3xl border border-slate-200/50 dark:border-white/5 shadow-sm">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                </div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">AI đang phân tích...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input Area - Fixed at bottom */}
      <div className="px-10 py-8 z-10 shrink-0">
        <div className="max-w-6xl mx-auto w-full">
          <ChatInput onSend={sendMessage} isLoading={isLoading} />

        </div>
      </div>
    </div>
  );
};

export default AIChat;
