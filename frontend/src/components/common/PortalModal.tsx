import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export const PortalModal: React.FC<Props> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'lg' // Mặc định là trung bình
}) => {
  // Khóa cuộn trang khi mở modal
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  const sizeClasses = {
    sm: 'max-w-md',      // Dùng cho modal confirm, alert
    md: 'max-w-xl',      // Dùng cho form ngắn (Phòng ban, Chức vụ)
    lg: 'max-w-3xl',     // Dùng cho form vừa
    xl: 'max-w-5xl',     // Dùng cho form dài (Thêm nhân sự)
    full: 'max-w-[95vw]' // Dùng cho bảng biểu lớn
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
      {/* Overlay mờ ảo */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300" />

      {/* Modal Content */}
      <div className={`relative w-full ${sizeClasses[size]} bg-white dark:bg-slate-900 border border-white/20 rounded-[2rem] overflow-hidden animate-in zoom-in-95 duration-200`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/5">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
          {children}
        </div>
      </div>
    </div>,
    document.body // "Bắn" thẳng ra body
  );
};