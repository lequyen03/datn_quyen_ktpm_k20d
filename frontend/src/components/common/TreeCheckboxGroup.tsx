import React, { useState } from "react";
import {
  PlusSquare,
  MinusSquare,
  CheckSquare,
  Square,
  type LucideIcon,
  ChevronDown,
  ChevronRight,
  Settings,
} from "lucide-react";

export interface TreeNodeData {
  id: string | number;
  label: string;
  children?: TreeNodeData[];
}

interface TreeCheckboxGroupProps {
  data: TreeNodeData[];
  selectedIds: (string | number)[];
  disabledIds?: (string | number)[]; // Thêm prop mới
  onChange: (selectedIds: (string | number)[]) => void;
  maxHeight?: string;
}

// Hàm lấy ID của tất cả con cháu họ hàng
const getAllDescendantIds = (nodes: TreeNodeData[] = []): (string | number)[] => {
  let ids: (string | number)[] = [];
  for (const node of nodes) {
    ids.push(node.id);
    if (node.children) {
      ids = [...ids, ...getAllDescendantIds(node.children)];
    }
  }
  return ids;
};

interface TreeNodeProps {
  node: TreeNodeData;
  depth: number;
  selectedIds: (string | number)[];
  disabledIds: (string | number)[];
  onToggle: (node: TreeNodeData, isChecking: boolean) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({
  node,
  depth,
  selectedIds,
  disabledIds,
  onToggle,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = node.children && node.children.length > 0;
  
  // Trạng thái của node hiện tại
  const isChecked = selectedIds.includes(node.id);
  const isDisabled = disabledIds.includes(node.id);

  // Trạng thái của các con (để tính cho cha)
  const descendantIds = hasChildren ? getAllDescendantIds(node.children) : [];
  const selectedDescendants = descendantIds.filter(id => selectedIds.includes(id));
  
  const isAllChildrenChecked = hasChildren && selectedDescendants.length === descendantIds.length;
  const isSomeChildrenChecked = hasChildren && selectedDescendants.length > 0 && !isAllChildrenChecked;

  // Render icon dựa trên trạng thái
  const renderIcon = () => {
    if (isChecked || isAllChildrenChecked) return <CheckSquare className="w-4 h-4" />;
    if (isSomeChildrenChecked) return <MinusSquare className="w-4 h-4" />;
    return <Square className="w-4 h-4" />;
  };

  const activeColor = (isChecked || isAllChildrenChecked || isSomeChildrenChecked);

  return (
    <div className="flex flex-col">
      <div
        className="flex items-center justify-between py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-lg transition-colors pr-2"
        style={{ paddingLeft: `${depth * 16 + 4}px` }}
      >
        <label className={`flex items-center gap-2 flex-1 ${isDisabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer group'}`}>
          <input
            type="checkbox"
            className="hidden"
            checked={isChecked}
            disabled={isDisabled}
            onChange={(e) => !isDisabled && onToggle(node, e.target.checked)}
          />
          <div
            className={`transition-colors ${
              activeColor
                ? isDisabled ? "text-cyan-400" : "text-cyan-500"
                : "text-slate-300 dark:text-slate-600 group-hover:text-cyan-400"
            }`}
          >
            {renderIcon()}
          </div>
          <span
            className={`text-sm transition-colors ${
              isChecked
                ? "text-cyan-600 dark:text-cyan-400 font-medium"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {node.label}
          </span>
        </label>

        {hasChildren && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="w-6 h-6 flex items-center justify-center shrink-0 text-slate-400 hover:text-cyan-500 transition-colors ml-2"
          >
            {isExpanded ? (
              <MinusSquare className="w-4 h-4" />
            ) : (
              <PlusSquare className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {isExpanded && hasChildren && (
        <div className="mt-1 animate-in slide-in-from-top-2 duration-200">
          {node.children!.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedIds={selectedIds}
              disabledIds={disabledIds}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const TreeCheckboxGroup: React.FC<TreeCheckboxGroupProps> = ({
  data,
  selectedIds,
  disabledIds = [],
  onChange,
  maxHeight = "250px",
}) => {
  // Trong TreeCheckboxGroup.tsx
const handleToggleNode = (node: TreeNodeData, isChecking: boolean) => {
  const descendantIds = getAllDescendantIds(node.children);
  const affectedIds = [node.id, ...descendantIds];
  
  let newSelectedSet = new Set(selectedIds);

  if (isChecking) {
    affectedIds.forEach((id) => {
      if (!disabledIds.includes(id)) newSelectedSet.add(id);
    });
  } else {
    affectedIds.forEach((id) => {
      if (!disabledIds.includes(id)) newSelectedSet.delete(id);
    });
  }

  // Logic này của bác đã khá ổn để check ngược lên cha
  const evaluateTreeUpward = (nodes: TreeNodeData[]) => {
    for (const n of nodes) {
      if (n.children && n.children.length > 0) {
        evaluateTreeUpward(n.children);
        const allChildrenSelected = n.children.every((child) =>
          newSelectedSet.has(child.id)
        );
        
        if (allChildrenSelected) {
          newSelectedSet.add(n.id);
        } else {
          // Chỉ xóa cha nếu chính người dùng đang thao tác bỏ chọn (isChecking = false)
          // hoặc nếu logic yêu cầu cha phải luôn phản ánh đúng trạng thái con
          newSelectedSet.delete(n.id);
        }
      }
    }
  };

  evaluateTreeUpward(data);
  onChange(Array.from(newSelectedSet));
};

  if (!data || data.length === 0) {
    return (
      <div className="text-sm text-slate-500 italic p-2 border border-dashed border-slate-200 dark:border-white/10 rounded-xl">
        Không có dữ liệu
      </div>
    );
  }

  return (
    <div
      className="overflow-y-auto custom-scrollbar p-1 bg-white/30 dark:bg-slate-900/30 border border-slate-200 dark:border-white/5 rounded-xl"
      style={{ maxHeight }}
    >
      {data.map((rootNode) => (
        <TreeNode
          key={rootNode.id}
          node={rootNode}
          depth={0}
          selectedIds={selectedIds}
          disabledIds={disabledIds}
          onToggle={handleToggleNode}
        />
      ))}
    </div>
  );
};

interface FilterAccordionProps {
  label: string; // Đổi thành string cho sạch
  icon?: LucideIcon; // Thêm prop icon riêng biệt
  isOpenDefault?: boolean;
  onManageClick?: () => void;
  children: React.ReactNode;
}

export const FilterAccordion: React.FC<FilterAccordionProps> = ({
  label,
  icon: Icon, // Lấy icon ra dùng
  isOpenDefault = true,
  onManageClick,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(isOpenDefault);

  return (
    <div className=" border border-slate-200 dark:border-white/5 rounded-xl bg-white/30 dark:bg-slate-900/20 overflow-hidden transition-all">
      <div
        className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase flex items-center gap-2 flex-1">
          {Icon && <Icon className="w-3.5 h-3.5" />}

          {label}
        </div>
        <div className="flex gap-2">
          {onManageClick && (
          <button
            onClick={(e) => {
              e.stopPropagation(); // Chặn sự kiện click để không làm mở/đóng accordion
              onManageClick();
            }}
            // Ẩn mờ đi, chỉ hiện rõ khi rê chuột vào hoặc hover vào cả dòng Header
            className=" text-blue-500 bg-blue-50/50 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 rounded-md transition-all opacity-70 hover:opacity-100"
            title="Quản lý danh mục"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        )}

        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-cyan-500" />
        ) : (
          <ChevronRight className="w-4 h-4 text-slate-400" />
        )}
        </div>
      </div>

      {/* Vùng mở rộng: Hiển thị khi isOpen = true */}
      {isOpen && (
        <div className="p-3 pt-2 border-t border-slate-100 dark:border-white/5 animate-in slide-in-from-top-2 fade-in duration-200">
          {/* Thanh công cụ Quản lý */}

          <div className="bg-transparent border-none p-0">{children}</div>
        </div>
      )}
    </div>
  );
};
