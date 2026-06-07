import { useState, useEffect } from 'react';
import dayjs from 'dayjs';

export const AttendanceClock = () => {
  const [now, setNow] = useState(dayjs());

  useEffect(() => {
    const timer = setInterval(() => setNow(dayjs()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center py-4">
      <span className="text-6xl font-bold text-slate-800 dark:text-white">
        {now.format('HH:mm:ss')}
      </span>
      <span className="text-sm font-bold text-slate-400 uppercase mt-2">
        {now.format('dddd, DD [tháng] MM')}
      </span>
    </div>
  );
};