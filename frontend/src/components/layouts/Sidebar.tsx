import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CircleDollarSign,
  Target,
  Bot,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "@/stores/authStore";
import { useUIStore } from "@/stores/uiStore"; 
import { PATHS } from "@/constants/paths";
import { ConfirmModal } from "../common/ConfirmModal";

export const Sidebar = () => {
  const location = useLocation();
  const { logout, user } = useAuthStore();
  const permissions = user?.permissions || [];

  // Lấy trạng thái và hàm toggle từ Zustand
  const { isSidebarCollapsed, toggleSidebar } = useUIStore();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Định nghĩa menu dựa trên các Mã quyền tiếng Việt
  const allMenuItems = [
    {
      path: PATHS.DASHBOARD,
      icon: <LayoutDashboard className="w-5 h-5" />,
      label: "Tổng quan",
    },
    {
      path: PATHS.EMPLOYEES,
      icon: <Users className="w-5 h-5" />,
      label: "Hồ sơ Nhân sự",
      permissions: ["Nhân sự.Xem toàn bộ", "Nhân sự.Xem cá nhân"]
    },
    {
      path: PATHS.ATTENDANCE_MANAGEMENT,
      icon: <CalendarCheck className="w-5 h-5" />,
      label: "Chấm công",
      permissions: ["Chấm công.Xem toàn bộ", "Chấm công.Xem cá nhân"]
    },
    {
      path: PATHS.PAYROLL,
      icon: <CircleDollarSign className="w-5 h-5" />,
      label: "Phiếu lương",
      permissions: ["Lương.Xem toàn bộ", "Lương.Xem cá nhân"]
    },
    {
      path: PATHS.LEAVE_REQUESTS,
      icon: <ClipboardList className="w-5 h-5" />,
      label: "Đơn từ & Nghỉ phép",
      permissions: ["Đơn từ.Xem toàn bộ", "Đơn từ.Xem cá nhân"]
    },
    {
      path: PATHS.PERFORMANCE,
      icon: <Target className="w-5 h-5" />,
      label: "Đánh giá Năng lực",
      permissions: ["Đánh giá.Xem toàn bộ", "Đánh giá.Xem cá nhân"]
    },
    {
      path: PATHS.AI_ASSISTANT,
      icon: <Bot className="w-5 h-5" />,
      label: "Trợ lý AI Hỗ trợ",
    },
    {
      path: PATHS.AI_DOCUMENTS,
      icon: <FileText className="w-5 h-5" />,
      label: "Quản lý Tài liệu AI",
      permissions: ["Tài liệu AI.Xem", "Tài liệu AI.Upload"]
    },
  ];

  // Lọc menu: Nếu có yêu cầu quyền thì check, không thì hiện mặc định
  const menuItems = allMenuItems.filter(item => 
    !item.permissions || item.permissions.some(p => permissions.includes(p))
  );

  const handleLogout = () => {
    setIsLogoutModalOpen(true);
  };

  const confirmLogout = () => {
    logout();
    toast.success("Đã đăng xuất khỏi hệ thống!");
    setIsLogoutModalOpen(false);
  };

  return (
    <aside
      className={`
        ${isSidebarCollapsed ? "w-20" : "w-64"} 
        bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl 
        border-r border-slate-200 dark:border-white/5 
        flex flex-col z-20 transition-all duration-300 ease-in-out shrink-0
      `}
    >
      {/* Logo & Toggle Button */}
      <div className="h-20 flex items-center justify-between px-6 border-b border-slate-200 dark:border-white/5 overflow-hidden relative">
        <h2
          className={`
          text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-400 dark:to-blue-500 bg-clip-text text-transparent
          transition-opacity duration-300 ${
            isSidebarCollapsed ? "opacity-0 hidden" : "opacity-100"
          }
        `}
        >
          HRM AI
        </h2>

        <button
          onClick={toggleSidebar}
          className={`
            p-1.5 rounded-lg bg-slate-200/50 hover:bg-slate-300/50 dark:bg-slate-800/50 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-400 transition-all
            ${isSidebarCollapsed ? "mx-auto" : "absolute right-4"}
          `}
        >
          {isSidebarCollapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Menu Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-6 px-4 space-y-2 shadow-inner custom-scrollbar">
        {menuItems.map((item) => {
          const isActive =
            item.path === PATHS.DASHBOARD
              ? location.pathname === item.path // Nếu là trang chủ, phải khớp tuyệt đối
              : location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              title={isSidebarCollapsed ? item.label : ""}
              className={`flex items-center gap-3 py-3.5 rounded-xl transition-all duration-300 whitespace-nowrap ${
                isSidebarCollapsed ? "justify-center px-0" : "px-4"
              } ${
                isActive
                  ? "bg-gradient-to-r from-cyan-500/10 to-blue-500/10 dark:from-cyan-500/20 dark:to-blue-500/20 text-cyan-700 dark:text-cyan-400 border border-cyan-500/20 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-white/5 hover:text-cyan-600 dark:hover:text-slate-200"
              }`}
            >
              <div className="shrink-0">{item.icon}</div>
              {!isSidebarCollapsed && (
                <span className="font-medium animate-in fade-in duration-300 text-sm">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Nút Đăng xuất */}
      <div className="p-4 border-t border-slate-200 dark:border-white/5">
        <button
          onClick={handleLogout}
          className={`
            flex items-center gap-3 py-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-all duration-300 group
            ${isSidebarCollapsed ? "justify-center px-0 w-full" : "px-4 w-full"}
          `}
        >
          <LogOut
            className={`w-5 h-5 shrink-0 ${
              !isSidebarCollapsed &&
              "group-hover:-translate-x-1 transition-transform"
            }`}
          />
          {!isSidebarCollapsed && (
            <span className="font-medium whitespace-nowrap text-sm">
              Đăng xuất
            </span>
          )}
        </button>
      </div>

      <ConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={confirmLogout}
        title="Xác nhận đăng xuất"
        message="Bạn có chắc chắn muốn thoát khỏi hệ thống không?"
        confirmLabel="Đăng xuất ngay"
        variant="danger"
      />
    </aside>
  );
};
