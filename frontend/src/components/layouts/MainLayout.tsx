import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./Header"; // Nhớ check lại path import
import { Sidebar } from "./Sidebar";
import { usePermissions } from "@/hooks/usePermissions";
import { useEffect } from "react";
import type { PermissionGroup } from "@/types/permission";

import { useAuthStore } from "@/stores/authStore";

const MainLayout = () => {
  const location = useLocation();
  const { hasPermission } = useAuthStore();
  const { permissionTree, isLoadingTree } = usePermissions();

  useEffect(() => {
    if (permissionTree && permissionTree.length > 0) {
      console.log(
        "%c=== DANH SÁCH QUYỀN HỆ THỐNG HRM ===",
        "color: #00cfd5; font-weight: bold; font-size: 14px;"
      );

      const flatPermissions = (permissionTree as PermissionGroup[]).flatMap(
        (group) =>
          group.permissions.map((p) => ({
            Nhóm: group.group_name,
            ID: p.id,
            "Mã Quyền (Code)": p.code,
            "Tên Nghiệp Vụ": p.name,
          }))
      );

      console.table(flatPermissions);
    }
  }, [permissionTree]);

  const getPageInfo = (path: string) => {
    const isEmpManager = hasPermission("Nhân sự.Xem toàn bộ");
    const isAttManager = hasPermission("Chấm công.Quản lý");
    const isPayManager = hasPermission("Lương.Xem toàn bộ");

    if (path === "/dashboard") {
      return {
        title: "Dashboard Tổng quan",
        description: "Theo dõi biến động nhân sự và cảnh báo từ hệ thống AI.",
      };
    }

    if (path.startsWith("/dashboard/employees")) {
      return {
        title: isEmpManager ? "Quản lý Hồ sơ Nhân sự" : "Hồ sơ cá nhân",
        description: isEmpManager 
          ? "Lưu trữ và quản lý toàn bộ vòng đời của nhân viên trong tổ chức."
          : "Thông tin chi tiết về hợp đồng, vị trí và hồ sơ nhân sự của bạn.",
      };
    }

    if (path.startsWith("/dashboard/attendance")) {
      return {
        title: isAttManager ? "Quản lý Chấm công" : "Bảng chấm công cá nhân",
        description: isAttManager 
          ? "Rà soát dữ liệu ra vào, đi muộn, về sớm và nghỉ phép."
          : "Theo dõi dữ liệu chấm công, giờ vào/ra và tình trạng đi muộn về sớm của bạn.",
      };
    }

    if (path.startsWith("/dashboard/payroll")) {
      return {
        title: isPayManager ? "Quản lý Tính lương" : "Phiếu lương cá nhân",
        description: isPayManager 
          ? "Tự động hóa công thức tính lương, phụ cấp và khấu trừ hàng tháng."
          : "Chi tiết thu nhập, phụ cấp và các khoản khấu trừ trong kỳ lương hiện tại.",
      };
    }

    if (path.startsWith("/dashboard/performance")) {
      const isPerfManager = hasPermission("Đánh giá.Xem toàn bộ");
      return {
        title: isPerfManager ? "Đánh giá Năng lực" : "Kết quả đánh giá cá nhân",
        description: isPerfManager 
          ? "Theo dõi KPI và kết quả các bài trắc nghiệm chuyên môn định kỳ."
          : "Xem điểm KPI và nhận xét đánh giá từ quản lý trực tiếp.",
      };
    }

    if (path.startsWith("/dashboard/ai-assistant")) {
      return {
        title: "Trợ lý ảo AI",
        description: "Kênh hỗ trợ thông minh 24/7 giải đáp quy định, chính sách nội bộ.",
      };
    }

    if (path.startsWith("/dashboard/ai-documents")) {
      return {
        title: "Quản lý Tài liệu AI",
        description: "Huấn luyện chatbot bằng cách cung cấp các tài liệu quy chế nội bộ (PDF).",
      };
    }

    return { title: "Hệ thống Quản lý Nhân sự HRM" };
  };

  const pageInfo = getPageInfo(location.pathname);

  if (isLoadingTree) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium">Đang khởi tạo quyền hạn...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans transition-colors duration-300">
      <Sidebar />

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Header title={pageInfo.title} description={pageInfo.description} />

        <div className="flex-1 overflow-y-auto p-8 z-0 relative">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-600/5 dark:bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none transition-colors duration-300"></div>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
