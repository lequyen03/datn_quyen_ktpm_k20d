import { useState, useRef, useEffect } from "react";
import {
  Settings2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import React from "react";

export interface ColumnDef<T> {
  id: string;
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T, helpers: { isExpanded: boolean; toggleExpand: () => void }) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  title?: string;
  actionButtons?: React.ReactNode;
  renderExpandedRow?: (item: T) => React.ReactNode;
  getRowId?: (item: T) => string | number;

  // Các props cho Server-side Pagination
  total?: number;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;

  isServerSide?: boolean;
  isLoading?: boolean;

  // Hỗ trợ chọn dòng
  selectable?: boolean;
  selectedIds?: (string | number)[];
  onSelectionChange?: (ids: (string | number)[]) => void;
}

export default function DataTable<T>({
  columns,
  data,
  title = "Danh sách dữ liệu",
  actionButtons,
  renderExpandedRow,
  getRowId = (item: any) => item.id || item.code_user,
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  isServerSide,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
}: DataTableProps<T>) {
  // State Cột
  const [columnOrder, setColumnOrder] = useState<string[]>(
    columns.map((c) => c.id)
  );
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const [expandedRowId, setExpandedRowId] = useState<string | number | null>(null);

  // State Phân trang (Nội bộ dùng khi không có Server-side props)
  const [internalPage, setInternalPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(10);

  // Logic xác định dùng phân trang nào
  // Chỉ coi là Server-side nếu có total VÀ được truyền prop isServerSide={true}
  const isServerSideActual = !!(isServerSide && total !== undefined);
  const currentPage = isServerSideActual ? (page || 1) : internalPage;
  const currentPageSize = isServerSideActual ? (pageSize || 10) : internalPageSize;
  const totalItems = total !== undefined ? total : data.length;
  const totalPages = Math.ceil(totalItems / currentPageSize);

  const handlePageChange = (p: number) => {
    if (isServerSideActual && onPageChange) onPageChange(p);
    else setInternalPage(p);
  };

  const handlePageSizeChange = (ps: number) => {
    if (isServerSideActual && onPageSizeChange) onPageSizeChange(ps);
    else {
      setInternalPageSize(ps);
      setInternalPage(1);
    }
  };

  // Đóng menu settings khi click ra ngoài
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setIsSettingsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Logic Ẩn/Hiện & Đảo vị trí cột
  const toggleColumnVisibility = (colId: string) => {
    const newHidden = new Set(hiddenColumns);
    if (newHidden.has(colId)) newHidden.delete(colId);
    else newHidden.add(colId);
    setHiddenColumns(newHidden);
  };

  const moveColumn = (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === columnOrder.length - 1)
    )
      return;
    const newOrder = [...columnOrder];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    [newOrder[index], newOrder[swapIndex]] = [
      newOrder[swapIndex],
      newOrder[index],
    ];
    setColumnOrder(newOrder);
  };

  // Dữ liệu hiển thị: Chỉ giữ nguyên nếu là Server-side THỰC SỰ, còn lại phải cắt mảng (slice)
  const startIndex = isServerSideActual ? 0 : (currentPage - 1) * currentPageSize;
  const paginatedData = isServerSideActual ? data : data.slice(startIndex, startIndex + currentPageSize);

  // Logic Chọn dòng
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!onSelectionChange) return;
    if (e.target.checked) {
      const pageIds = paginatedData.map((item) => getRowId(item));
      onSelectionChange(pageIds);
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectRow = (id: string | number) => {
    if (!onSelectionChange) return;
    const newSelected = selectedIds.includes(id)
      ? selectedIds.filter((sid) => sid !== id)
      : [...selectedIds, id];
    onSelectionChange(newSelected);
  };

  // Kiểm tra xem tất cả các dòng TRÊN TRANG HIỆN TẠI có được chọn hay không
  const isAllSelected = paginatedData.length > 0 && paginatedData.every(row => selectedIds.includes(getRowId(row)));
  const isPartiallySelected = selectedIds.length > 0 && !isAllSelected;

  const visibleAndOrderedColumns = columnOrder
    .filter((id) => !hiddenColumns.has(id))
    .map((id) => columns.find((c) => c.id === id)!);

  return (
    <div className="w-full h-full flex-1 flex flex-col bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-sm dark:shadow-xl rounded-2xl overflow-hidden transition-colors duration-300 relative">
      {/* Header Toolbars */}
      <div className="flex justify-between items-center p-5 border-b border-slate-200 dark:border-white/5 shrink-0">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white">
          {title}
        </h3>

        <div className="flex items-center gap-3">
          {actionButtons}
          <div className="relative" ref={settingsRef}>
            <button
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
            >
              <Settings2 size={16} />
              Tùy chỉnh cột
            </button>

            {isSettingsOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-2xl rounded-xl z-50 p-3 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-3 pb-2 border-b border-slate-200 dark:border-white/10">
                  Hiển thị & Sắp xếp
                </div>
                <div className="flex flex-col gap-1 max-h-60 overflow-y-auto custom-scrollbar">
                  {columnOrder.map((colId, index) => {
                    const colDef = columns.find((c) => c.id === colId);
                    if (!colDef) return null;
                    const isHidden = hiddenColumns.has(colId);

                    return (
                      <div
                        key={colId}
                        className="flex items-center justify-between p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg group transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleColumnVisibility(colId)}
                            className="text-slate-400 hover:text-cyan-500 dark:text-slate-500 dark:hover:text-cyan-400 transition-colors"
                          >
                            {isHidden ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </button>
                          <span
                            className={`text-sm ${isHidden
                              ? "text-slate-400 dark:text-slate-500 line-through"
                              : "text-slate-700 dark:text-slate-200"
                              }`}
                          >
                            {colDef.header}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => moveColumn(index, "up")}
                            disabled={index === 0}
                            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white disabled:opacity-30"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            onClick={() => moveColumn(index, "down")}
                            disabled={index === columnOrder.length - 1}
                            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Vùng Bảng cuộn */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-left text-sm relative">
          <thead className="sticky top-0 z-20 bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur-md text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-white/5 shadow-sm whitespace-nowrap">
            <tr>
              {selectable && (
                <th className="px-5 py-3.5 w-10">
                  <div className="flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = isPartiallySelected;
                      }}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </div>
                </th>
              )}
              {visibleAndOrderedColumns.map((col) => (
                <th
                  key={col.id}
                  className="px-5 py-3.5 font-semibold text-xs uppercase"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-slate-700 dark:text-slate-300">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleAndOrderedColumns.length}
                  className="px-5 py-8 text-center text-slate-500 dark:text-slate-400 italic"
                >
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => {
                const rowId = getRowId(row);
                const isExpanded = expandedRowId === rowId;
                const toggleExpand = () => setExpandedRowId(isExpanded ? null : rowId);

                return (
                  <React.Fragment key={rowId || rowIndex}>
                    {/* DÒNG CHÍNH */}
                    <tr className={`hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors ${isExpanded ? 'bg-cyan-50/30 dark:bg-cyan-500/5' : ''} ${selectedIds.includes(rowId) ? 'bg-blue-500/5' : ''}`}>
                      {selectable && (
                        <td className="px-5 py-3.5 w-10">
                          <div className="flex items-center justify-center">
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(rowId)}
                              onChange={() => handleSelectRow(rowId)}
                              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                          </div>
                        </td>
                      )}
                      {visibleAndOrderedColumns.map((col) => (
                        <td key={col.id} className="px-5 py-3.5 whitespace-nowrap">
                          {col.cell
                            ? col.cell(row, { isExpanded, toggleExpand })
                            : col.accessorKey
                              ? String((row as any)[col.accessorKey] || "")
                              : ""}
                        </td>
                      ))}
                    </tr>

                    {/* DÒNG CHI TIẾT (MỞ RỘNG) */}
                    {isExpanded && renderExpandedRow && (
                      <tr>
                        <td
                          colSpan={visibleAndOrderedColumns.length + (selectable ? 1 : 0)}
                          className="p-2 bg-slate-50/50 dark:bg-white/[0.01] border-l-4 border-l-cyan-500 animate-in slide-in-from-top-2 duration-300"
                        >
                          <div className="max-w-[calc(100vw-300px)] lg:max-w-full overflow-hidden">
                            {renderExpandedRow(row)}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Phân trang */}
      <div className="flex items-center justify-between p-4 border-t border-slate-200 dark:border-white/5 shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500 dark:text-slate-400">
            Hiển thị{" "}
            <span className="font-medium text-slate-700 dark:text-white">
              {totalItems === 0 ? 0 : (currentPage - 1) * currentPageSize + 1}
            </span>
            {" - "}
            <span className="font-medium text-slate-700 dark:text-white">
              {Math.min((currentPage - 1) * currentPageSize + paginatedData.length, totalItems)}
            </span>{" "}
            của{" "}
            <span className="font-medium text-slate-700 dark:text-white">
              {totalItems}
            </span>{" "}
            dòng
          </span>
          <select
            value={currentPageSize}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            className="bg-white/50 dark:bg-slate-900/50 text-sm text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 cursor-pointer"
          >
            <option value={5}>5 dòng / trang</option>
            <option value={10}>10 dòng / trang</option>
            <option value={20}>20 dòng / trang</option>
            <option value={50}>50 dòng / trang</option>
            <option value={100}>100 dòng / trang</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
            disabled={currentPage === 1 || totalPages === 0}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <ChevronLeft size={20} />
          </button>

          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 min-w-[60px] text-center bg-slate-100 dark:bg-slate-800 py-1 px-3 rounded-lg">
            {currentPage} / {totalPages || 1}
          </span>

          <button
            onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
            disabled={currentPage === totalPages || totalPages === 0}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
