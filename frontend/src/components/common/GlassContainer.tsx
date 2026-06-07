// components/common/GlassContainer.tsx
import React from 'react';

interface GlassContainerProps {
  children: React.ReactNode;
  className?: string;
}

export const GlassContainer: React.FC<GlassContainerProps> = ({ 
  children, 
  className = '' 
}) => {
  return (
    <div className={`bg-white/40 backdrop-blur-xl border border-white/50 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] ${className}`}>
      {children}
    </div>
  );
};