import { useState } from 'react';
import { aiApi } from '@/api/aiApi';
import type { ChatMessage } from '@/types/aiChat';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';

export const useAIChat = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Xin chào! Tôi là Trợ lý AI hỗ trợ nhân sự. Bạn cần tôi giúp gì về nội quy hay chính sách công ty không?',
      timestamp: new Date()
    }
  ]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content,
      timestamp: new Date()
    };

    const assistantMessageId = uuidv4();
    const assistantMessagePlaceholder: ChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: '', 
      timestamp: new Date()
    };

    // Cập nhật messages với tin nhắn user và placeholder của AI
    setMessages(prev => [...prev, userMessage, assistantMessagePlaceholder]);
    setIsLoading(true);

    try {
      let accumulatedContent = '';
      
      await aiApi.chatStream(
        {
          message: content,
          history: messages.map(m => ({ role: m.role, content: m.content }))
        },
        (chunk) => {
          accumulatedContent += chunk;
          // Sử dụng functional update để đảm bảo lấy được state mới nhất
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMsgIndex = newMessages.findIndex(m => m.id === assistantMessageId);
            if (lastMsgIndex !== -1) {
              newMessages[lastMsgIndex] = {
                ...newMessages[lastMsgIndex],
                content: accumulatedContent
              };
            }
            return newMessages;
          });
        }
      );
    } catch (error: any) {
      console.error("Lỗi Stream:", error);
      toast.error('Lỗi: ' + error.message);
      // Giữ lại những gì đã nhận được, hoặc báo lỗi nếu chưa có gì
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    sendMessage,
    isLoading
  };
};
