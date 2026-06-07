import React, { useEffect, useState } from 'react';
import DataTable, { type ColumnDef } from '@/components/common/DataTable';
import { Plus, CheckCircle, XCircle, Clock, Filter, Printer } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useLeaveRequests } from '@/hooks/useLeaveRequests';
import type { LeaveRequest } from '@/types/leave';
import dayjs from 'dayjs';
import LeaveRequestModal from './components/LeaveRequestModal';
import ApprovalActionModal from './components/ApprovalActionModal';
import LeavePrintView from './components/LeavePrintView';
import { DateRangePicker } from '@/components/common/DateRangePicker';

const LeaveRequestsPage: React.FC = () => {
  const { hasPermission } = useAuthStore();
  const isManager = hasPermission("Đơn từ.Duyệt đơn");

  const { data, loading, leaveTypes, fetchData, fetchLeaveTypes, fetchMyStats, approveRequest, createRequest } = useLeaveRequests(isManager);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // State cho Modal Phê duyệt/Từ chối
  const [actionModal, setActionModal] = useState<{
    isOpen: boolean;
    id: number | null;
    status: 'approved' | 'rejected' | null;
  }>({
    isOpen: false,
    id: null,
    status: null,
  });

  // State cho dữ liệu in
  const [printData, setPrintData] = useState<LeaveRequest | null>(null);

  // State cho bộ lọc
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    from_date: dayjs().startOf('month').format('YYYY-MM-DD'),
    to_date: dayjs().endOf('month').format('YYYY-MM-DD')
  });

  useEffect(() => {
    fetchData(filters);
    fetchLeaveTypes();
  }, [fetchData, fetchLeaveTypes, filters]);

  const handleAction = (id: number, status: 'approved' | 'rejected') => {
    setActionModal({
      isOpen: true,
      id,
      status
    });
  };

  const handleConfirmAction = async (id: number, status: 'approved' | 'rejected', note: string) => {
    const success = await approveRequest(id, status, note);
    if (success) {
      setActionModal({ isOpen: false, id: null, status: null });
    }
  };

  const columns: ColumnDef<LeaveRequest>[] = [
    ...(isManager ? [{
      id: 'employee',
      header: 'Nhân viên',
      cell: (row: LeaveRequest) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">
            {row.employee_name?.charAt(0) || '?'}
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-200">{row.employee_name}</span>
        </div>
      )
    }] : []),
    {
      id: 'type',
      header: 'Loại đơn',
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 text-xs font-medium border border-slate-200 dark:border-white/5">
          {row.type_name}
        </span>
      )
    },
    {
      id: 'duration',
      header: 'Thời gian',
      cell: (row) => (
        <div className="flex flex-col gap-0.5">
          <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {dayjs(row.start_date).format('DD/MM/YYYY')}
            {row.end_date !== row.start_date && ` → ${dayjs(row.end_date).format('DD/MM/YYYY')}`}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            ({row.start_period === 'All Day' ? 'Cả ngày' : row.start_period === 'Morning' ? 'Sáng' : 'Chiều'}
            {row.end_date !== row.start_date && ` đến ${row.end_period === 'All Day' ? 'Cả ngày' : row.end_period === 'Morning' ? 'Sáng' : 'Chiều'}`})
          </div>
        </div>
      )
    },
    {
      id: 'total_days',
      header: 'Số ngày',
      cell: (row) => (
        <span className="font-bold text-blue-600 dark:text-blue-400">
          {row.total_days}
        </span>
      )
    },
    {
      id: 'reason',
      header: 'Lý do',
      cell: (row) => <span className="text-sm truncate max-w-[200px] block" title={row.reason}>{row.reason}</span>
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (row) => {
        const statusMap = {
          pending: { color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 border-amber-200/50', label: 'Chờ duyệt', icon: Clock },
          approved: { color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/50', label: 'Đã duyệt', icon: CheckCircle },
          rejected: { color: 'text-red-600 bg-red-50 dark:bg-red-500/10 border-red-200/50', label: 'Từ chối', icon: XCircle },
          cancelled: { color: 'text-slate-400 bg-slate-50 dark:bg-white/5 border-slate-200/50', label: 'Đã hủy', icon: XCircle },
        };
        const status = row.status as keyof typeof statusMap;
        const { color, label, icon: Icon } = statusMap[status] || statusMap.pending;
        return (
          <div className="flex flex-col gap-1">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${color} w-fit`}>
              <Icon size={12} /> {label}
            </span>
            {row.approval_note && (
              <span
                className="text-[11px] text-slate-500 dark:text-slate-400 italic px-1 line-clamp-2 leading-relaxed max-w-[180px]"
                title={row.approval_note}
              >
                Phản hồi: {row.approval_note}
              </span>
            )}
          </div>
        );
      }
    },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (row) => (
        <div className="flex gap-2">
          {isManager && row.status === 'pending' ? (
            <>
              <button
                onClick={() => handleAction(row.id!, 'approved')}
                className="p-2 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-colors" title="Duyệt"
              >
                <CheckCircle size={18} />
              </button>
              <button
                onClick={() => handleAction(row.id!, 'rejected')}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors" title="Từ chối"
              >
                <XCircle size={18} />
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                setPrintData(row);
                setTimeout(() => window.print(), 50);
              }}
              className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors"
              title="In đơn yêu cầu"
            >
              <Printer size={18} />
            </button>
          )}
        </div>
      )
    }
  ];

  const ActionButtons = (
    <div className="flex items-center gap-3">
      <button
        onClick={() => setIsFilterOpen(!isFilterOpen)}
        className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold transition-all ${isFilterOpen
          ? 'bg-blue-50 border-blue-500 text-blue-600 dark:bg-blue-500/10'
          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
          }`}
      >
        <Filter size={16} /> Lọc đơn
      </button>
      {hasPermission("Đơn từ.Tạo đơn") && (
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-cyan-500/30 hover:scale-105 transition-all"
        >
          <Plus size={16} /> Tạo đơn mới
        </button>
      )}
    </div>
  );

  const stats = [
    { label: isManager ? 'Tổng đơn tháng này' : 'Tổng đơn đã tạo', value: data.length.toString().padStart(2, '0'), color: 'from-blue-500 to-cyan-500' },
    { label: 'Đang chờ duyệt', value: data.filter(d => d.status === 'pending').length.toString().padStart(2, '0'), color: 'from-amber-500 to-orange-500' },
    { label: 'Đã được duyệt', value: data.filter(d => d.status === 'approved').length.toString().padStart(2, '0'), color: 'from-emerald-500 to-teal-500' },
  ];

  return (
    <div className="flex flex-col absolute inset-6 gap-6">

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 ">
        {stats.map((stat, i) => (
          <div key={i} className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/5 relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${stat.color} opacity-10 blur-2xl group-hover:opacity-20 transition-opacity`}></div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{stat.label}</p>
            <p className="text-3xl font-bold text-slate-800 dark:text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* FILTER PANEL */}
      {isFilterOpen && (
        <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-xl animate-in slide-in-from-top-4 duration-500 flex flex-wrap gap-8 items-end">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">Trạng thái</span>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-4 py-2.5 rounded-2xl text-sm font-bold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all min-w-[160px]"
            >
              <option value="all" className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200">Tất cả trạng thái</option>
              <option value="pending" className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200">Chờ phê duyệt</option>
              <option value="approved" className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200">Đã phê duyệt</option>
              <option value="rejected" className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200">Đã từ chối</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">Loại nghỉ phép</span>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-4 py-2.5 rounded-2xl text-sm font-bold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all min-w-[180px]"
            >
              <option value="all" className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200">Tất cả các loại</option>
              {leaveTypes.map(t => (
                <option key={t.id} value={t.id} className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200">{t.name}</option>
              ))}
            </select>
          </div>

          <DateRangePicker
            label="Khoảng thời gian"
            startDate={filters.from_date}
            endDate={filters.to_date}
            onChange={(start, end) => setFilters({ ...filters, from_date: start, to_date: end })}
            className="w-72"
          />

          <button
            onClick={() => setFilters({
              status: 'all',
              type: 'all',
              from_date: dayjs().startOf('month').format('YYYY-MM-DD'),
              to_date: dayjs().endOf('month').format('YYYY-MM-DD')
            })}
            className="mb-3 px-4 py-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all uppercase"
          >
            Đặt lại
          </button>
        </div>
      )}

      <DataTable
        title={isManager ? "Danh sách Đơn từ & Nghỉ phép" : "Danh sách đơn từ của tôi"}
        columns={columns}
        data={data}
        actionButtons={ActionButtons}
        isLoading={loading}
      />

      {/* MODAL TẠO ĐƠN */}
      <LeaveRequestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={createRequest}
        leaveTypes={leaveTypes}
        fetchMyStats={fetchMyStats}
      />

      <ApprovalActionModal
        isOpen={actionModal.isOpen}
        onClose={() => setActionModal({ ...actionModal, isOpen: false })}
        onConfirm={handleConfirmAction}
        requestId={actionModal.id}
        status={actionModal.status}
        isLoading={loading}
      />

      <LeavePrintView data={printData} />
    </div>
  );
};

export default LeaveRequestsPage;
