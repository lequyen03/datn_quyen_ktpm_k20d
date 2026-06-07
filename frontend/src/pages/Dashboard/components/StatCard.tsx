import React from 'react';
import { GlassCard } from '../../../components/common/GlassCard'; // Nhớ check đường dẫn import GlassCard của bạn

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
  subtitle?: string;
  iconBgColor?: string;
}

export const StatCard = ({ title, value, icon, trend, trendUp, subtitle, iconBgColor = 'bg-blue-500/10 text-blue-600' }: StatCardProps) => {
  return (
    <GlassCard className="p-5 flex flex-col justify-between h-full">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${iconBgColor} shrink-0`}>
          {icon}
        </div>
      </div>
      
      {(trend || subtitle) && (
        <div className="mt-auto pt-2 flex items-center text-sm">
          {trend && (
            <span className={`font-semibold mr-2 ${trendUp ? 'text-emerald-500' : 'text-rose-500'}`}>
              {trendUp ? '↑' : '↓'} {trend}
            </span>
          )}
          <span className="text-slate-400 dark:text-slate-500">{subtitle}</span>
        </div>
      )}
    </GlassCard>
  );
};