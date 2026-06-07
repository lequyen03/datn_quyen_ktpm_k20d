import React from 'react';
import {  Loader2, type LucideIcon } from 'lucide-react';

// Định nghĩa các "biến thể" của nút
type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: LucideIcon;
  rightIcon?: LucideIcon;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon: Icon,
  rightIcon: RightIcon,
  className = '',
  disabled,
  ...props
}) => {
  
  // 1. Định nghĩa Style cho từng Variant
  const variants = {
    primary: 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg shadow-blue-500/20 border-none',
    secondary: 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10',
    danger: 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20 border-none',
    outline: 'bg-transparent border border-cyan-500/50 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/10',
    ghost: 'bg-transparent hover:bg-slate-100 dark:hover:bg-white/5 text-slate-600 dark:text-slate-400 border-none'
  };

  // 2. Định nghĩa Style cho Size
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-8 py-3.5 text-base rounded-2xl gap-3'
  };

  return (
    <button
      disabled={isLoading || disabled}
      className={`
        inline-flex items-center justify-center font-bold transition-all duration-300
        active:scale-95 disabled:opacity-50 disabled:pointer-events-none disabled:grayscale
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
      {...props}
    >
      {/* Icon xoay khi đang loading */}
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          {Icon && <Icon className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />}
          {children}
          {RightIcon && <RightIcon className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />}
        </>
      )}
    </button>
  );
};