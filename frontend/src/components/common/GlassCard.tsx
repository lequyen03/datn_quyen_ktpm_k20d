import React from 'react';

interface Props {
  children: React.ReactNode;
  className?: string;
}

export const GlassCard = ({ children, className = '' }: Props) => {
  return (
    <div className={`
      bg-white/60 dark:bg-slate-900/40 
      backdrop-blur-xl 
      border border-slate-200 dark:border-white/5 
      rounded-2xl 
      shadow-sm dark:shadow-xl 
      p-6 transition-colors duration-300
      ${className}
    `}>
      {children}
    </div>
  );
};