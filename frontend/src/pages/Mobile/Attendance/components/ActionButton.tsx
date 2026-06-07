// pages/Mobile/components/ActionButton.tsx
import { Fingerprint, Loader2 } from 'lucide-react';

interface ActionButtonProps {
  type: 'check-in' | 'check-out';
  isLoading: boolean;
  disabled: boolean;
  onClick: () => void;
}

export const ActionButton = ({ type, isLoading, disabled, onClick }: ActionButtonProps) => (
  <div className="relative py-10 flex justify-center">
    {/* Vòng quay trang trí */}
    <div className="absolute inset-0 flex items-center justify-center">
      <div className={`w-48 h-48 rounded-full border-2 border-dashed transition-colors duration-700 ${
        type === 'check-in' ? 'border-cyan-500/20' : 'border-rose-500/20'
      } animate-spin-slow`} />
    </div>

    <button
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`relative z-10 w-40 h-40 rounded-full flex flex-col items-center justify-center gap-2 transition-all active:scale-95 shadow-2xl
        ${type === 'check-in' 
          ? 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-cyan-500/40' 
          : 'bg-gradient-to-br from-rose-500 to-orange-600 shadow-rose-500/40'
        }
        ${(disabled || isLoading) ? 'opacity-50 grayscale cursor-not-allowed' : ''}
      `}
    >
      {isLoading ? (
        <Loader2 size={56} className="text-white animate-spin" />
      ) : (
        <Fingerprint size={56} className="text-white animate-pulse" />
      )}
      <span className="text-white font-bold text-[10px] uppercase text-center px-4">
        {isLoading ? 'Đang gửi dữ liệu...' : 'Chạm để quét vân tay'}
      </span>
    </button>
  </div>
);