import React, { useState } from 'react';
import { Eye, EyeOff, X, type LucideIcon } from 'lucide-react';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: LucideIcon; // Truyền Component Icon thay vì ReactNode để dễ quản lý màu sắc
  error?: string;    // Hiển thị thông báo lỗi phía dưới
  onClear?: () => void; // Nút X để xóa nhanh nội dung
  containerClassName?: string;
}

export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, icon: Icon, required, error, onClear, containerClassName = '', className = '', type = 'text', ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    
    // Logic đảo ngược type khi bấm hiện/ẩn pass
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

    return (
      <div className={`space-y-1.5 ${containerClassName}`}>
        {/* 1. LABEL: Tự ẩn nếu không truyền, giống bản Select */}
        {label && (
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1 flex items-center gap-1.5">
            {label} {required && <span className="text-rose-500 text-sm">*</span>}
          </label>
        )}

        {/* 2. INPUT WRAPPER */}
        <div className="relative group">
          {/* Icon bên trái */}
          {Icon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-500 transition-colors">
              <Icon className="w-4 h-4" />
            </div>
          )}

          <input
            ref={ref}
            type={inputType}
            className={`
              w-full py-3 bg-white/50 dark:bg-slate-800/40 border rounded-xl text-sm 
              text-slate-800 dark:text-slate-100 placeholder:text-slate-400
              transition-all duration-200 outline-none
              ${Icon ? 'pl-11' : 'px-4'} 
              ${isPassword || onClear ? 'pr-11' : 'pr-4'}
              ${error 
                ? 'border-rose-500 ring-4 ring-rose-500/10' 
                : 'border-slate-200 dark:border-white/10 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
              ${className}
            `}
            {...props}
          />

          {/* 3. RIGHT TOOLS: Nút xóa hoặc Nút hiện mật khẩu */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {/* Nút Xóa nhanh (Chỉ hiện khi có nội dung và không phải pass) */}
            {onClear && props.value && !isPassword && (
              <button
                type="button"
                onClick={onClear}
                className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Nút Ẩn/Hiện mật khẩu */}
            {isPassword && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1.5 text-slate-400 hover:text-cyan-500 hover:bg-cyan-50 dark:hover:bg-cyan-500/10 rounded-lg transition-all"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>

        {/* 4. ERROR MESSAGE */}
        {error && (
          <p className="text-[11px] font-medium text-rose-500 ml-2 animate-in fade-in slide-in-from-top-1">
            {error}
          </p>
        )}
      </div>
    );
  }
);

// Đặt tên để React DevTools dễ nhận diện
InputField.displayName = 'InputField';