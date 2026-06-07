import React from 'react';
import { useAuthStore } from '@/stores/authStore';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Building2,
  CreditCard,
  Calendar,
  ShieldCheck,
  Fingerprint,
  Sparkles,
  BadgeCheck,
  Clock,
  Hash,
} from 'lucide-react';

/* ─────────────────────────────────────────────
   Helper: lấy chữ cái đầu để hiển thị avatar
───────────────────────────────────────────── */
const getInitials = (name?: string) => {
  if (!name) return 'N/A';
  return name
    .split(' ')
    .slice(-2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
};

/* ─────────────────────────────────────────────
   Helper: tính số ngày làm việc
───────────────────────────────────────────── */
const getDaysWorked = (joiningDate?: string) => {
  if (!joiningDate) return '—';
  const diff = Math.floor(
    (Date.now() - new Date(joiningDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diff < 0) return '—';
  if (diff > 365) return `${Math.floor(diff / 365)} năm ${Math.floor((diff % 365) / 30)} tháng`;
  if (diff > 30) return `${Math.floor(diff / 30)} tháng`;
  return `${diff} ngày`;
};

/* ─────────────────────────────────────────────
   Sub-component: InfoRow
───────────────────────────────────────────── */
interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  accent?: string;
}

const InfoRow: React.FC<InfoRowProps> = ({ icon, label, value, accent = 'text-slate-700 dark:text-slate-100' }) => (
  <div className="flex items-start gap-3 group/row">
    <div className="mt-0.5 w-8 h-8 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-100 dark:border-white/10 flex items-center justify-center flex-shrink-0 text-slate-400 dark:text-slate-500 shadow-sm group-hover/row:bg-blue-50 dark:group-hover/row:bg-blue-500/10 transition-colors duration-200">
      {icon}
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-[9px] font-bold uppercase text-slate-400 dark:text-slate-500 leading-none mb-1">
        {label}
      </p>
      <p className={`text-sm font-bold truncate transition-colors duration-200 ${accent} ${value === 'Chưa cập nhật' ? 'opacity-40 italic' : ''}`}>
        {value || 'Chưa cập nhật'}
      </p>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   Sub-component: BentoCard
───────────────────────────────────────────── */
interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}

const BentoCard: React.FC<BentoCardProps> = ({ children, className = '', glowColor = 'blue' }) => {
  const glowMap: Record<string, string> = {
    blue: 'hover:shadow-blue-500/10 hover:border-blue-500/30',
    purple: 'hover:shadow-purple-500/10 hover:border-purple-500/30',
    emerald: 'hover:shadow-emerald-500/10 hover:border-emerald-500/30',
    amber: 'hover:shadow-amber-500/10 hover:border-amber-500/30',
  };

  return (
    <div
      className={`
        bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl
        rounded-3xl border border-slate-200/80 dark:border-white/5
        shadow-sm hover:shadow-xl transition-all duration-300
        ${glowMap[glowColor] ?? glowMap['blue']}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
export const PersonalProfile: React.FC = () => {
  const { user } = useAuthStore();

  if (!user) return null;

  const initials = getInitials(user.full_name);
  const daysWorked = getDaysWorked(user.joining_date);
  const joiningDateStr = user.joining_date
    ? new Date(user.joining_date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : 'Chưa cập nhật';

  return (
    <div className="w-full h-full flex items-start justify-center p-4 lg:p-6 relative overflow-hidden bg-slate-50 dark:bg-slate-950">

      {/* ── Ambient background ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-blue-400/10 dark:bg-blue-600/10 rounded-full blur-[100px]" />
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-purple-400/10 dark:bg-purple-600/10 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-indigo-400/5 dark:bg-indigo-600/5 rounded-full blur-[80px]" />
      </div>

      {/* ── Main grid ── */}
      <div
        className="w-full h-full relative z-10 grid gap-4"
        style={{ gridTemplateColumns: '320px 1fr', gridTemplateRows: '1fr 1fr' }}
      >

        {/* ═══════════════════════════════
            LEFT PANEL: Avatar + Identity
        ═══════════════════════════════ */}
        <BentoCard
          glowColor="blue"
          className="row-span-2 flex flex-col items-center p-8 gap-6 h-full"
        >
          {/* Avatar ring animation */}
          <div className="relative mt-2">
            {/* Outer spinning ring */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: 'conic-gradient(from 0deg, #6366f1, #8b5cf6, #a78bfa, #c4b5fd, #818cf8, #6366f1)',
                padding: '3px',
                borderRadius: '9999px',
                animation: 'spin 6s linear infinite',
              }}
            />
            <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-indigo-500 via-blue-600 to-purple-700 flex items-center justify-center shadow-2xl ring-4 ring-white dark:ring-slate-900 z-10">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.full_name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-white select-none">
                  {initials}
                </span>
              )}
            </div>
            {/* Online badge */}
            <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-white dark:border-slate-900 z-20 shadow" />
          </div>

          {/* Name & Role */}
          <div className="text-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
              {user.full_name}
            </h2>
            <p className="mt-1 text-xs font-bold text-slate-400 dark:text-slate-500">
              {user.position_name || 'Chưa cập nhật vị trí'}
            </p>
          </div>

          {/* Department badge */}
          <div className="w-full px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/20 dark:to-purple-500/20 border border-indigo-200/50 dark:border-indigo-500/20 text-center">
            <div className="flex items-center justify-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 truncate">
                {user.department_name || 'Chưa cập nhật'}
              </span>
            </div>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-200 dark:via-white/10 to-transparent" />

          {/* Stats */}
          <div className="w-full grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200/50 dark:border-white/5">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Thâm niên</span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 text-center leading-tight">{daysWorked}</span>
            </div>
            <div className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200/50 dark:border-white/5">
              <BadgeCheck className="w-4 h-4 text-purple-500" />
              <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Vai trò</span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 text-center leading-tight">{user.role_name || '—'}</span>
            </div>
          </div>

          {/* Employee code */}
          <div className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 dark:from-blue-500/10 dark:to-purple-500/10 border border-blue-200/30 dark:border-blue-500/10">
            <div className="flex items-center gap-2">
              <Hash className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[10px] font-bold uppercase text-slate-400">Mã NV</span>
            </div>
            <span className="text-sm font-bold text-blue-600 dark:text-blue-400 font-mono">
              {user.code_user}
            </span>
          </div>

          {/* Footer sparkle */}
          <div className="mt-auto flex items-center gap-1.5 text-slate-300 dark:text-slate-700">
            <Sparkles className="w-3 h-3" />
            <span className="text-[9px] font-bold uppercase">HRM AI Secured</span>
          </div>
        </BentoCard>

        {/* ═══════════════════════════════
            TOP-RIGHT: Personal Info
        ═══════════════════════════════ */}
        <BentoCard glowColor="blue" className="p-8 h-full flex flex-col">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <User className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Thông tin cá nhân</h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Personal Information</p>
            </div>
            <div className="ml-auto px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
              <span className="text-[9px] font-bold uppercase text-blue-500">Cơ bản</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InfoRow icon={<User className="w-3.5 h-3.5" />} label="Họ và tên" value={user.full_name} accent="text-slate-800 dark:text-slate-100" />
            <InfoRow icon={<ShieldCheck className="w-3.5 h-3.5" />} label="Mã nhân viên" value={user.code_user} accent="text-blue-600 dark:text-blue-400" />
            <InfoRow icon={<Mail className="w-3.5 h-3.5" />} label="Email" value={user.email} />
            <InfoRow icon={<Phone className="w-3.5 h-3.5" />} label="Số điện thoại" value={user.phone} />
          </div>
        </BentoCard>

        {/* ═══════════════════════════════
            BOTTOM-RIGHT: 2 cards side-by-side
        ═══════════════════════════════ */}
        <div className="grid grid-cols-2 gap-4 h-full">

          {/* Work & Org */}
          <BentoCard glowColor="purple" className="p-8 h-full flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                <Briefcase className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Công việc</h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Work & Org</p>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <InfoRow icon={<Building2 className="w-3.5 h-3.5" />} label="Phòng ban" value={user.department_name} accent="text-purple-600 dark:text-purple-400" />
              <InfoRow icon={<Briefcase className="w-3.5 h-3.5" />} label="Vị trí" value={user.position_name} accent="text-purple-600 dark:text-purple-400" />
              <InfoRow icon={<Calendar className="w-3.5 h-3.5" />} label="Ngày vào làm" value={joiningDateStr} />
              <InfoRow icon={<Fingerprint className="w-3.5 h-3.5" />} label="Loại hợp đồng" value={user.contract_types} />
            </div>
          </BentoCard>

          {/* Additional Info */}
          <BentoCard glowColor="emerald" className="p-8 h-full flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <CreditCard className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Bổ sung</h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Additional Info</p>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <InfoRow icon={<MapPin className="w-3.5 h-3.5" />} label="Địa chỉ" value={user.address} />
              <InfoRow icon={<CreditCard className="w-3.5 h-3.5" />} label="CCCD / CMND" value={user.citizen_id} accent="text-emerald-600 dark:text-emerald-400" />
              <InfoRow icon={<Building2 className="w-3.5 h-3.5" />} label="Tài khoản ngân hàng" value={user.bank_account} accent="text-emerald-600 dark:text-emerald-400" />
            </div>
          </BentoCard>

        </div>
      </div>

      {/* Spin animation for avatar ring */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
