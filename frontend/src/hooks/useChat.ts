import { useState, useRef, useEffect } from 'react';
import { aiApi } from '@/api/aiApi';
import type { ChatMessage } from '@/types/chat';
import { v4 as uuidv4 } from 'uuid';

export const useChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'ai',
      text: 'Chào bạn! ⚙️ Mình là Trợ lý AI HRM. Mình đã được kết nối với dữ liệu hệ thống. Bạn cần mình hỗ trợ thông tin gì về nội quy, chính sách hay phân tích nhân sự không?',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (text: string = inputText) => {
    if (!text.trim()) return;

    // 1. Thêm tin nhắn của User
    const userMsg: ChatMessage = {
      id: uuidv4(),
      sender: 'user',
      text: text,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Chuẩn bị tin nhắn trống cho AI để cập nhật stream
    const aiMsgId = uuidv4();
    const initialAiMsg: ChatMessage = {
      id: aiMsgId,
      sender: 'ai',
      text: '',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, initialAiMsg]);

    try {
      // Chuẩn bị lịch sử chat cho AI (giới hạn 10 tin gần nhất)
      const history = messages.slice(-10).map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        content: m.text
      }));

      // 2. Gọi API Streaming
      let fullText = '';
      await aiApi.chatStream(
        { message: text, history },
        (chunk) => {
          fullText += chunk;
          setMessages(prev => 
            prev.map(m => m.id === aiMsgId ? { ...m, text: fullText } : m)
          );
        }
      );

    } catch (error) {
      console.error('Lỗi khi chat:', error);
      setMessages(prev => 
        prev.map(m => m.id === aiMsgId ? { ...m, text: '[Lỗi kết nối AI, vui lòng thử lại]' } : m)
      );
    } finally {
      setIsTyping(false);
    }
  };

  return {
    messages,
    inputText,
    setInputText,
    isTyping,
    handleSendMessage,
    messagesEndRef
  };
};