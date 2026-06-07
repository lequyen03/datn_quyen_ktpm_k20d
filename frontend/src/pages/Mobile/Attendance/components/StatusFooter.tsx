// pages/Mobile/components/StatusFooter.tsx
import { ShieldCheck, MapPinOff, Loader2, MapPin } from 'lucide-react';

// Nhận thêm prop officeName
export const StatusFooter = ({ location, officeName }: any) => {
  const { loading, error, lat, lng } = location;

  return (
    <div className="space-y-2">
      <div className={`flex items-center justify-center gap-2 p-4 rounded-2xl border transition-colors ${error ? 'bg-rose-500/10 border-rose-500/20' : 'bg-emerald-500/10 border-emerald-500/20'
        }`}>
        {loading ? (
          <>
            <Loader2 size={16} className="text-cyan-500 animate-spin" />
            <span className="text-[10px] font-bold text-cyan-600 uppercase">Đang định vị GPS...</span>
          </>
        ) : error ? (
          <>
            <MapPinOff size={16} className="text-rose-500" />
            <span className="text-[10px] font-bold text-rose-600 uppercase">
              Lỗi vị trí: Vui lòng bật GPS
            </span>
          </>
        ) : (
          <>
            <ShieldCheck size={16} className="text-emerald-500" />
            <span className="text-[10px] font-bold text-emerald-600 uppercase">
              GPS: {lat.toFixed(4)}, {lng.toFixed(4)} (An toàn)
            </span>
          </>
        )}
      </div>

      {/* HIỂN THỊ TÊN VĂN PHÒNG GẦN NHẤT NẾU CÓ */}
      {!loading && !error && officeName && (
        <div className="flex items-center justify-center gap-1.5 text-slate-400">
          <MapPin size={12} />
          <span className="text-[10px] font-bold uppercase">
            Đang ở gần: {officeName}
          </span>
        </div>
      )}
    </div>
  );
};