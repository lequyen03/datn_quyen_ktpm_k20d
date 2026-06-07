import { Clock, Wallet, Bot, BarChart3, FileText, Users } from 'lucide-react';

export const FEATURES = [
  {
    icon: Clock,
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-400',
    title: 'Chấm công GPS',
    desc: 'Xác thực vị trí thực địa, quản lý ca linh hoạt',
  },
  {
    icon: Wallet,
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    title: 'Tính lương tự động',
    desc: 'Dựa trên ngày công thực tế, phụ cấp, khấu trừ',
  },
  {
    icon: Bot,
    bg: 'bg-violet-500/10',
    text: 'text-violet-400',
    title: 'AI Chatbot HR',
    desc: 'Trợ lý thông minh giải đáp mọi thắc mắc nội bộ',
  },
  {
    icon: BarChart3,
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    title: 'Đánh giá KPI 360°',
    desc: 'AI tạo form, phân tích hiệu suất toàn diện',
  },
  {
    icon: FileText,
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    title: 'Quản lý đơn từ',
    desc: 'Tạo, duyệt nghỉ phép online theo thời gian thực',
  },
  {
    icon: Users,
    bg: 'bg-rose-500/10',
    text: 'text-rose-400',
    title: 'Nhân sự & Phân quyền',
    desc: 'Hồ sơ tập trung, kiểm soát quyền truy cập chặt chẽ',
  },
];

export const STATS = [
  { label: 'Nhân viên đang quản lý', target: 500, suffix: '+' },
  { label: 'Tính năng chuyên biệt', target: 6, suffix: '' },
  { label: 'Uptime hệ thống', target: 99, suffix: '%' },
];

export const NOTIFICATIONS = [
  { text: '🎉 Lương tháng 5 đã được chi thành công', delay: '0s' },
  { text: '✅ Đã duyệt 3 đơn xin nghỉ phép', delay: '3s' },
  { text: '🤖 AI tạo xong 1 kỳ đánh giá KPI', delay: '6s' },
];
