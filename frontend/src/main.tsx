import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import './index.css'

import App from './App.tsx'
import dayjs from 'dayjs'
import 'dayjs/locale/vi';
dayjs.locale('vi');

// 1. Khởi tạo Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Tránh việc quay lại tab là nó tự động gọi lại API gây tốn tài nguyên
      retry: 1, // Nếu lỗi thì thử lại 1 lần duy nhất
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <App />

    {/* Toaster để hiện thông báo Toast xịn sò */}
    <Toaster position="top-right" reverseOrder={false} />

    {/* Devtools: Chỉ hiện khi bác đang dev, giúp soi lỗi API cực nhanh */}
    {/* <ReactQueryDevtools initialIsOpen={false} /> */}
  </QueryClientProvider>
)