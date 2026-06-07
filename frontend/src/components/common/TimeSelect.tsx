import { useState, useRef, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface TimeSelectProps {
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  icon?: any;
}

export const TimeSelect: React.FC<TimeSelectProps> = ({ label, value, onChange, icon: Icon = Clock }) => {
  const [showHours, setShowHours] = useState(false);
  const [showMinutes, setShowMinutes] = useState(false);
  const [hour, minute] = value.split(':');

  const hourRef = useRef<HTMLDivElement>(null);
  const minuteRef = useRef<HTMLDivElement>(null);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (hourRef.current && !hourRef.current.contains(event.target as Node)) setShowHours(false);
      if (minuteRef.current && !minuteRef.current.contains(event.target as Node)) setShowMinutes(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Hàm xử lý khi gõ trực tiếp
  const handleType = (type: 'h' | 'm', val: string) => {
    // Chỉ cho nhập số
    const cleanVal = val.replace(/\D/g, '');
    if (type === 'h') {
      const h = Number(cleanVal) > 23 ? '23' : cleanVal;
      onChange(`${h}:${minute}`);
    } else {
      const m = Number(cleanVal) > 59 ? '59' : cleanVal;
      onChange(`${hour}:${m}`);
    }
  };

  // Tự động format thêm số 0 khi rời khỏi input (VD: "8" -> "08")
  const handleBlur = (type: 'h' | 'm') => {
    if (type === 'h') onChange(`${hour.padStart(2, '0')}:${minute}`);
    else onChange(`${hour}:${minute.padStart(2, '0')}`);
  };

  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  return (
    <div className="space-y-1.5 flex-1">
      <label className="text-xs font-bold text-slate-400 uppercase ml-2">{label}</label>
      
      <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-2xl shadow-sm relative focus-within:ring-2 focus-within:ring-cyan-500/20 transition-all">
        <div className="pl-2 text-slate-400">
          <Icon size={14} />
        </div>

        <div className="flex items-center flex-1 justify-center gap-0.5 font-mono py-1">
          {/* CỘT GIỜ */}
          <div className="relative" ref={hourRef}>
            <input 
              type="text"
              value={hour}
              maxLength={2}
              onFocus={() => { setShowHours(true); setShowMinutes(false); }}
              onChange={(e) => handleType('h', e.target.value)}
              onBlur={() => handleBlur('h')}
              className="w-7 bg-transparent border-none p-0 text-center text-sm font-bold text-slate-700 dark:text-slate-200 focus:ring-0 placeholder-slate-300"
            />
            {showHours && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-16 max-h-48 overflow-y-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl z-[1001] custom-scrollbar animate-in zoom-in-95 duration-200">
                {hours.map(h => (
                  <div 
                    key={h} 
                    onClick={() => { onChange(`${h}:${minute}`); setShowHours(false); }}
                    className={`px-3 py-2 text-center text-xs font-bold cursor-pointer hover:bg-cyan-500 hover:text-white transition-colors ${h === hour ? 'bg-cyan-500/10 text-cyan-500' : 'text-slate-600 dark:text-slate-400'}`}
                  >
                    {h}
                  </div>
                ))}
              </div>
            )}
          </div>

          <span className="text-slate-300 font-bold">:</span>

          {/* CỘT PHÚT */}
          <div className="relative" ref={minuteRef}>
            <input 
              type="text"
              value={minute}
              maxLength={2}
              onFocus={() => { setShowMinutes(true); setShowHours(false); }}
              onChange={(e) => handleType('m', e.target.value)}
              onBlur={() => handleBlur('m')}
              className="w-7 bg-transparent border-none p-0 text-center text-sm font-bold text-slate-700 dark:text-slate-200 focus:ring-0 placeholder-slate-300"
            />
            {showMinutes && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-16 max-h-48 overflow-y-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl z-[1001] custom-scrollbar animate-in zoom-in-95 duration-200">
                {minutes.map(m => (
                  <div 
                    key={m} 
                    onClick={() => { onChange(`${hour}:${m}`); setShowMinutes(false); }}
                    className={`px-3 py-2 text-center text-xs font-bold cursor-pointer hover:bg-cyan-500 hover:text-white transition-colors ${m === minute ? 'bg-cyan-500/10 text-cyan-500' : 'text-slate-600 dark:text-slate-400'}`}
                  >
                    {m}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};