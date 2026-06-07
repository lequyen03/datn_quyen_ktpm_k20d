import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';

// STORES
import { useAuthStore } from './stores/authStore';
import { useThemeStore } from './stores/themeStore';

// PAGES & LAYOUTS
import LoginPage from '@/pages/LoginPage/index';
import MainLayout from './components/layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import EmployeesPage from './pages/Employees';
import AttendancePage from './pages/Attendance';
import PayrollPage from './pages/Payroll';
import PerformancePage from './pages/Performance';
import LeaveRequestsPage from './pages/LeaveRequests';
import AIChatbotPage from './pages/AIChat';
import AIDocumentsPage from './pages/AIDocuments';
import { MobileLayout } from './components/layouts/MobileLayout';
import MobileCheckIn from './pages/Mobile/Attendance';
import { useDeviceDetect } from './hooks/useDeviceDetect';
// import { Toaster } from 'react-hot-toast';

function App() {
  // Lấy access_token để check đăng nhập
  const token = useAuthStore((state) => state.access_token);
  const initTheme = useThemeStore((state) => state.initTheme);
  const { isMobile } = useDeviceDetect();

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={!token ? <LoginPage /> : <Navigate replace to="/" />}
        />

        <Route
          path="/"
          element={
            token
              ? (isMobile ? <Navigate replace to="/check-in" /> : <Navigate replace to="/dashboard" />)
              : <Navigate replace to="/login" />
          }
        />

        <Route path="/dashboard" element={token && !isMobile ? <MainLayout /> : <Navigate to="/" />}>
          <Route index element={<Dashboard />} />
          <Route path="employees" element={<EmployeesPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="payroll" element={<PayrollPage />} />
          <Route path="performance" element={<PerformancePage />} />
          <Route path="leave-requests" element={<LeaveRequestsPage />} />
          <Route path="ai-assistant" element={<AIChatbotPage />} />
          <Route path="ai-documents" element={<AIDocumentsPage />} />
        </Route>

        <Route path="/check-in" element={token && isMobile ? <MobileLayout /> : <Navigate to="/" />}>
          <Route index element={<MobileCheckIn />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;