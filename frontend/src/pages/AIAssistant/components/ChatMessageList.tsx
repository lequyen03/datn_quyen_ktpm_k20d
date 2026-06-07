import React, {type RefObject } from 'react';
import { Bot, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {type ChatMessage } from '@/types/chat'; // Nhớ import type này

interface Props {
  messages: ChatMessage[];
  isTyping: boolean;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  userFullName?: string;
}

export const ChatMessageList: React.FC<Props> = ({ messages, isTyping, messagesEndRef, userFullName }) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-white/30 dark:bg-slate-950/20 custom-scrollbar flex flex-col gap-6">
      
      {messages.map((msg) => (
        <div key={msg.id} className={`flex gap-3 md:gap-4 max-w-[90%] lg:max-w-[80%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
          
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm mt-1 ${
            msg.sender === 'user' 
              ? 'bg-slate-800 dark:bg-slate-700' 
              : 'bg-gradient-to-tr from-cyan-600 to-blue-600'
          }`}>
            {msg.sender === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
          </div>

          <div className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} min-w-0`}>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 px-1">
              {msg.sender === 'user' ? (userFullName || 'Admin') : 'AI Copilot'} • {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </span>
            
            <div className={`p-4 rounded-2xl text-sm md:text-base shadow-sm whitespace-pre-wrap ${
              msg.sender === 'user'
                ? 'bg-slate-800 dark:bg-slate-700 text-white rounded-tr-sm'
                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 rounded-tl-sm w-full'
            }`}>
              {msg.sender === 'ai' ? (
                 <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      table: ({node, ...props}) => <div className="overflow-x-auto my-4 rounded-xl border border-slate-200 dark:border-slate-700"><table className="w-full text-sm text-left border-collapse" {...props} /></div>,
                      thead: ({node, ...props}) => <thead className="bg-slate-50 dark:bg-slate-700/50 uppercase text-xs text-slate-500 dark:text-slate-400" {...props} />,
                      th: ({node, ...props}) => <th className="px-4 py-3 font-semibold border-b border-slate-200 dark:border-slate-700" {...props} />,
                      td: ({node, ...props}) => <td className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50 last:border-0" {...props} />,
                      p: ({node, ...props}) => <p className="mb-2 last:mb-0 leading-relaxed" {...props} />,
                      strong: ({node, ...props}) => <strong className="font-bold text-cyan-700 dark:text-cyan-400" {...props} />
                    }}
                  >
                    {msg.text}
                  </ReactMarkdown>
              ) : (
                msg.text
              )}
            </div>
          </div>
        </div>
      ))}

      {isTyping && (
        <div className="flex gap-4 max-w-[85%]">
           <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center shrink-0 shadow-sm mt-1">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-2xl rounded-tl-sm p-4 flex gap-1.5 items-center h-[52px]">
            <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};