// src/pages/AIAssistant/index.tsx
import React from 'react';
import { useChat } from '@/hooks/useChat';
import { useAuthStore } from '@/stores/authStore';
import { ChatHeader } from './components/ChatHeader';
import { ChatMessageList } from './components/ChatMessageList';
import { ChatInput } from './components/ChatInput';

const AIChatbotPage: React.FC = () => {
  const { messages, inputText, setInputText, isTyping, handleSendMessage, messagesEndRef } = useChat();
  const user = useAuthStore((state: any) => state.user);

  return (
    // Vẫn giữ absolute inset-4 để chiếm trọn màn hình và không gây lỗi scroll
    <div className="absolute inset-4 md:inset-6 flex flex-col bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/5 rounded-3xl shadow-sm overflow-hidden">
      
      <ChatHeader />

      <ChatMessageList 
        messages={messages} 
        isTyping={isTyping} 
        messagesEndRef={messagesEndRef}
        userFullName={user?.fullName}
      />

      <ChatInput 
        inputText={inputText}
        setInputText={setInputText}
        isTyping={isTyping}
        showSuggestions={messages.length === 1} // Chỉ hiện gợi ý khi mới có 1 tin nhắn chào hỏi
        onSendMessage={handleSendMessage}
      />
      
    </div>
  );
};

export default AIChatbotPage;