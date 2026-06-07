import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Clock, MapPin, Smartphone } from "lucide-react";

interface AttendanceCellProps {
  name: string;
  checkIn?: string;
  checkOut?: string;
  status: 'present' | 'absent' | 'late' | 'not_checked';
  displayStatus?: string;
  logs?: any[];
  tooltipAlign?: 'left' | 'right';
  onClick?: () => void;
}

interface TooltipStyle {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

export const AttendanceCell = ({
  name, checkIn, checkOut, status, displayStatus, logs, onClick
}: AttendanceCellProps) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipStyle, setTooltipStyle] = useState<TooltipStyle>({});
  const [arrowStyle, setArrowStyle] = useState({ above: false, alignRight: false });
  const cellRef = useRef<HTMLDivElement>(null);

  // Khi resize hoặc scroll, ẩn tooltip tránh lệch vị trí
  useEffect(() => {
    const hide = () => setShowTooltip(false);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, []);

  const handleMouseEnter = () => {
    if (!logs || logs.length === 0) return;
    if (!cellRef.current) return;

    const rect = cellRef.current.getBoundingClientRect();
    const TOOLTIP_W = 288; // w-72
    const TOOLTIP_H = 300; // ước lượng chiều cao tooltip
    const MARGIN = 10;

    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;

    const above = rect.bottom + TOOLTIP_H + MARGIN > viewportH;
    const alignRight = rect.right + TOOLTIP_W / 2 > viewportW;

    // Vị trí tuyệt đối trên viewport (Portal render vào body)
    const style: TooltipStyle = {};
    if (above) {
      style.bottom = viewportH - rect.top + MARGIN;
    } else {
      style.top = rect.bottom + MARGIN;
    }

    if (alignRight) {
      style.right = viewportW - rect.right;
    } else {
      style.left = rect.left;
    }

    setTooltipStyle(style);
    setArrowStyle({ above, alignRight });
    setShowTooltip(true);
  };

  const styles = {
    present: "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20",
    late: "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",
    absent: "bg-slate-50 text-slate-400 border-slate-100 dark:bg-white/5 dark:text-slate-500 dark:border-white/5",
    not_checked: "bg-orange-50 text-orange-700 border-orange-100 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-500/20"
  };

  const statusLabels = {
    present: 'Đúng giờ',
    late: 'Đi muộn / Về sớm',
    absent: 'Nghỉ làm',
    not_checked: 'Chưa chấm công'
  };

  // Mũi tên
  const arrowVertical = arrowStyle.above
    ? "top-full -mt-[6px] border-b border-r"  // tooltip ở trên → mũi tên chĩa xuống
    : "-top-[6px] border-t border-l";             // tooltip ở dưới → mũi tên chĩa lên
  const arrowHorizontal = arrowStyle.alignRight ? "right-6" : "left-6";

  const tooltip = showTooltip && logs && logs.length > 0 && createPortal(
    <div
      style={{
        position: 'fixed',
        zIndex: 9999,
        width: 288,
        ...tooltipStyle,
      }}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[2rem] shadow-2xl p-5 animate-in fade-in duration-150"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* Mũi tên */}
      <div
        className={`absolute ${arrowHorizontal} w-3 h-3 bg-white dark:bg-slate-900 rotate-45 ${arrowVertical} border-slate-200 dark:border-white/10`}
      />

      <div className="relative z-10 flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-white/5 pb-3">
        <div className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
        <span className="text-[10px] font-bold uppercase text-slate-400">
          Dữ liệu chấm công thực tế
        </span>
      </div>

      <div className="space-y-5">
        {logs.map((log, idx) => (
          <div key={idx} className="relative pl-5 border-l-2 border-slate-200 dark:border-white/10">
            <div className={`absolute -left-[5px] top-1 w-2 h-2 rounded-full ${log.type === 'Check-in' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            <p className={`text-[11px] font-bold ${log.type === 'Check-in' ? 'text-emerald-500' : 'text-rose-500'}`}>
              {log.type === 'Check-in' ? 'IN • VÀO CA' : 'OUT • TAN CA'}
            </p>
            <div className="mt-2 space-y-2">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600 dark:text-slate-400">
                <Clock size={13} className="text-cyan-500" />
                <span>{new Date(log.check_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                <MapPin size={13} className="text-rose-500" />
                <span className="truncate">{log.location_name || 'Văn phòng chính'}</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 italic">
                <Smartphone size={13} />
                <span className="truncate">{log.device_info || 'Thiết bị di động'}</span>
              </div>
            </div>
            {log.late_minutes > 0 && (
              <div className="mt-3 text-[9px] font-bold text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full inline-block border border-rose-500/20">
                ⚠️ MUỘN {log.late_minutes} PHÚT
              </div>
            )}
            {log.early_leave_minutes > 0 && (
              <div className="mt-3 text-[9px] font-bold text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full inline-block border border-amber-500/20">
                ⚠️ VỀ SỚM {log.early_leave_minutes} PHÚT
              </div>
            )}
          </div>
        ))}
      </div>
    </div>,
    document.body
  );

  return (
    <div
      ref={cellRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div
        onClick={onClick}
        className={`p-2.5 mb-1.5 rounded-xl border text-[11px] transition-all hover:scale-[1.02] hover:shadow-lg cursor-pointer active:scale-95 ${styles[status]}`}
      >
        <div className="flex flex-col gap-0.5">
          <p className="font-bold leading-tight truncate mb-1">{name}</p>
          <div className="flex items-center justify-between opacity-90 font-mono font-bold">
            <span className={checkIn ? "text-cyan-600 dark:text-cyan-400" : ""}>{checkIn || "--:--"}</span>
            <span className="mx-1 opacity-30">→</span>
            <span className={checkOut ? "text-indigo-600 dark:text-indigo-400" : ""}>{checkOut || "--:--"}</span>
          </div>
          <p className="text-[9px] uppercase font-bold mt-1.5 px-1.5 py-0.5 bg-white/50 dark:bg-black/20 rounded-md inline-block w-fit">
            {displayStatus || statusLabels[status]}
          </p>
        </div>
      </div>

      {tooltip}
    </div>
  );
};