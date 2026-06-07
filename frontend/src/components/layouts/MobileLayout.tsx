import { Outlet } from 'react-router-dom';

export const MobileLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center">
      {/* Thiết lập chiều rộng tối đa là 500px để nếu admin có lỡ mở 
         trên máy tính thì nó vẫn hiện ra như một cái điện thoại 
      */}
      <div className="w-full max-w-[500px] min-h-screen bg-white dark:bg-slate-900 shadow-2xl flex flex-col relative overflow-hidden">
        {/* Nội dung trang chấm công sẽ render ở đây */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-6">
          <Outlet />
        </main>

        {/* Bác có thể thêm Bottom Navigation ở đây nếu muốn xịn như app thật */}
      </div>
    </div>
  );
};