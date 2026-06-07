import React, { useState } from 'react';
import DataTable, { type ColumnDef } from '@/components/common/DataTable';
import { Plus, Edit3, Eye, PlayCircle, Lock, Loader2 } from 'lucide-react';
import { usePerformance } from '@/hooks/usePerformance';
import type { ReviewCycle } from '@/types/performance';
import { CreateCycleModal } from './CreateCycleModal';

export const CampaignList: React.FC = () => {
  const { cycles, isLoading, createCycle } = usePerformance();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const columns: ColumnDef<ReviewCycle>[] = [
    {
      id: 'name',
      header: 'Tên kỳ đánh giá',
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-800 dark:text-slate-200">{row.name}</span>
          <span className="text-[10px] text-slate-400 uppercase">{row.type === 'annual' ? 'Hàng Năm' : 'Hàng Quý'}</span>
        </div>
      )
    },
    {
      id: 'duration',
      header: 'Thời gian',
      cell: (row) => (
        <span className="text-slate-600 dark:text-slate-400 text-sm font-medium">
          {new Date(row.start_date).toLocaleDateString('vi-VN')} - {new Date(row.end_date).toLocaleDateString('vi-VN')}
        </span>
      )
    },
    {
      id: 'progress',
      header: 'Tiến độ hoàn thành',
      cell: (row) => (
        <div className="flex items-center gap-3 w-48">
          <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${row.progress === 100 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]'}`}
              style={{ width: `${row.progress}%` }}
            ></div>
          </div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400 w-10">{row.progress}%</span>
        </div>
      )
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (row) => {
        let colorClass = '';
        let label = '';
        let Icon = PlayCircle;

        switch (row.status) {
          case 'open':
            colorClass = 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400 border-cyan-200';
            label = 'Đang diễn ra';
            Icon = PlayCircle;
            break;
          case 'draft':
            colorClass = 'bg-slate-100 text-slate-700 dark:bg-slate-700/50 dark:text-slate-300 border-slate-200';
            label = 'Bản nháp';
            Icon = Edit3;
            break;
          case 'closed':
            colorClass = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border-emerald-200';
            label = 'Đã đóng';
            Icon = Lock;
            break;
        }
        return (
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold uppercase border rounded-full ${colorClass}`}>
            <Icon className="w-3 h-3" /> {label}
          </span>
        );
      }
    },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button className="p-2 bg-slate-50 dark:bg-white/5 text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 rounded-xl transition-all hover:scale-110" title="Xem chi tiết">
            <Eye size={18} />
          </button>
          {row.status !== 'closed' && (
            <button className="p-2 bg-slate-50 dark:bg-white/5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition-all hover:scale-110" title="Chỉnh sửa">
              <Edit3 size={18} />
            </button>
          )}
        </div>
      )
    }
  ];

  const ActionButtons = (
    <button
      onClick={() => setShowCreateModal(true)}
      className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-sm font-bold rounded-2xl shadow-lg shadow-cyan-500/30 transition-all active:scale-95 group"
    >
      <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" /> Tạo Kỳ Đánh giá
    </button>
  );

  return (
    <div className="h-full flex flex-col relative">
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm rounded-[2rem]">
          <Loader2 className="w-10 h-10 text-cyan-500 animate-spin" />
        </div>
      )}
      <DataTable
        columns={columns}
        data={cycles}
        title="Danh sách Đợt Đánh giá Năng lực"
        actionButtons={ActionButtons}
      />

      {showCreateModal && (
        <CreateCycleModal
          onClose={() => setShowCreateModal(false)}
          onSave={createCycle}
        />
      )}
    </div>
  );
};
