import React from 'react';
import { Shield, Zap } from 'lucide-react';
import { FEATURES, STATS, NOTIFICATIONS } from './constants';
import { useCounter } from './useCounter';

export const BrandingPanel: React.FC = () => {
  const c0 = useCounter(STATS[0].target, 2000, 200);
  const c1 = useCounter(STATS[1].target, 1200, 400);
  const c2 = useCounter(STATS[2].target, 1600, 600);
  const counts = [c0, c1, c2];

  return (
    <div className="hidden lg:flex lg:w-[58%] relative flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-cyan-950 to-blue-950 p-10 xl:p-14">

      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full bg-cyan-500/20 blur-[120px] animate-pulse" />
        <div
          className="absolute -bottom-24 -right-24 h-[400px] w-[400px] rounded-full bg-blue-600/20 blur-[100px]"
          style={{ animation: 'pulse 4s ease-in-out infinite 2s' }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-violet-500/10 blur-[80px]" />
      </div>

      {/* Floating notifications */}
      <div className="pointer-events-none absolute right-8 top-20 flex flex-col gap-3 xl:right-12">
        {NOTIFICATIONS.map((n, i) => (
          <div
            key={i}
            className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur-md text-xs text-white/70 font-medium shadow-xl"
            style={{
              animation: `slideInRight 0.6s ease-out both, floatY 4s ease-in-out infinite ${n.delay}`,
              animationDelay: `${0.8 + i * 0.25}s, ${n.delay}`,
            }}
          >
            <Zap className="w-3 h-3 text-cyan-400 flex-shrink-0" />
            {n.text}
          </div>
        ))}
      </div>

      {/* Logo & Tagline */}
      <div className="relative z-10" style={{ animation: 'fadeInUp 0.7s ease-out both' }}>
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/30">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-cyan-400">Hệ thống</p>
            <h1 className="text-xl font-bold text-white leading-none">HRM Portal</h1>
          </div>
        </div>

        <h2
          className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-3"
          style={{ animation: 'fadeInUp 0.7s ease-out 0.15s both' }}
        >
          Quản trị nhân sự
          <br />
          <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            thông minh & hiệu quả
          </span>
        </h2>
        <p
          className="text-sm text-slate-400 leading-relaxed max-w-sm"
          style={{ animation: 'fadeInUp 0.7s ease-out 0.25s both' }}
        >
          Nền tảng quản lý nhân sự toàn diện — tự động hoá quy trình, tiết kiệm thời gian và nâng cao hiệu suất tổ chức.
        </p>
      </div>

      {/* Feature Grid */}
      <div className="relative z-10 grid grid-cols-2 gap-3 my-6">
        {FEATURES.map((f, i) => {
          const Icon = f.icon;
          return (
            <div
              key={i}
              className="group flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3.5 backdrop-blur-sm transition-all duration-300 hover:border-white/15 hover:bg-white/[0.07] cursor-default"
              style={{ animation: `fadeInUp 0.5s ease-out ${0.35 + i * 0.07}s both` }}
            >
              <div className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl ${f.bg}`}>
                <Icon className={`w-4 h-4 ${f.text}`} />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-white leading-tight mb-0.5 truncate">{f.title}</p>
                <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">{f.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Animated Stats */}
      <div
        className="relative z-10 grid grid-cols-3 gap-4"
        style={{ animation: 'fadeInUp 0.6s ease-out 0.85s both' }}
      >
        {STATS.map((s, i) => (
          <div
            key={i}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center backdrop-blur-sm"
          >
            <p className="text-2xl font-bold text-white tabular-nums">
              {counts[i]}{s.suffix}
            </p>
            <p className="mt-1 text-[10px] font-medium text-slate-500 leading-tight">{s.label}</p>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes floatY {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
};
