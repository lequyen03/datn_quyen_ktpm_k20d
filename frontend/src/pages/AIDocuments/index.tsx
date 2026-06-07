import React, { useState } from 'react';
import { useAIDocuments } from '@/hooks/useAIDocuments';
import {
  FileText,
  Upload,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Search,
  Plus,
  AlertCircle,
  X
} from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const AIDocumentsPage: React.FC = () => {
  const {
    documents,
    isLoading,
    uploadDocument,
    deleteDocument,
    toggleStatus
  } = useAIDocuments();

  const [searchTerm, setSearchTerm] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleUpload = async () => {
    if (!selectedFile) return;
    try {
      await uploadDocument(selectedFile);
      setShowUploadModal(false);
      setSelectedFile(null);
    } catch (error) {
      // Error handled in hook mutation
    }
  };

  const filteredDocs = documents.filter(doc =>
    doc.file_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Actions - Chỉ giữ lại nút thêm vì tiêu đề đã có ở Header Layout */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-cyan-500/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus size={20} />
          Thêm Tài liệu mới
        </button>
      </div>

      {/* Stats & Search */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Tìm kiếm tài liệu..."
            className="w-full pl-12 pr-4 py-4 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/5 rounded-2xl outline-none focus:ring-2 focus:ring-cyan-500 transition-all text-slate-700 dark:text-slate-200"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/5 p-4 rounded-2xl flex items-center justify-between">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Tổng số tài liệu:</span>
          <span className="text-2xl font-bold text-cyan-600">{documents.length}</span>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/5 rounded-[2rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-white/5 border-b border-slate-100 dark:border-white/5">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Tên tài liệu</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Ngày tải lên</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Trạng thái AI</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-slate-500 font-medium">Đang tải danh sách tài liệu...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-2 opacity-40">
                      <FileText size={48} />
                      <span className="text-lg font-bold">Chưa có tài liệu nào</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-lg">
                          <FileText size={20} />
                        </div>
                        <span className="font-bold text-slate-700 dark:text-slate-200">{doc.file_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-slate-500 text-sm">
                      {format(new Date(doc.uploaded_at), 'dd/MM/yyyy HH:mm', { locale: vi })}
                    </td>
                    <td className="px-6 py-5">
                      <button
                        onClick={() => toggleStatus(doc.id)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${doc.is_active
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600'
                            : 'bg-slate-100 dark:bg-white/5 text-slate-400'
                          }`}
                      >
                        {doc.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                        {doc.is_active ? 'Đang sử dụng' : 'Đã tắt'}
                      </button>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button
                        onClick={() => {
                          if (window.confirm('Bạn có chắc muốn xóa tài liệu này? Chatbot sẽ không thể tra cứu dữ liệu này nữa.')) {
                            deleteDocument(doc.id);
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowUploadModal(false)}></div>
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden relative border border-white/20 animate-in zoom-in-95 duration-300">
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white uppercase">Upload tài liệu</h2>
                <button onClick={() => setShowUploadModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition-colors">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <div className="space-y-4">
                <div
                  className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer group ${selectedFile
                      ? 'border-cyan-500 bg-cyan-500/5 dark:bg-cyan-500/10'
                      : 'border-slate-200 dark:border-white/10 hover:border-cyan-500/50 hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  onClick={() => document.getElementById('file-input')?.click()}
                >
                  <input
                    id="file-input"
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  />
                  {selectedFile ? (
                    <>
                      <div className="w-16 h-16 bg-cyan-500/20 text-cyan-600 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/10 group-hover:scale-110 transition-transform">
                        <FileText size={32} />
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-slate-800 dark:text-white truncate max-w-[200px]">{selectedFile.name}</p>
                        <p className="text-xs text-slate-400">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-slate-100 dark:bg-white/5 text-slate-400 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:text-cyan-500 transition-all">
                        <Upload size={32} />
                      </div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 text-center">Click để chọn file PDF <br /> hoặc kéo thả vào đây</p>
                    </>
                  )}
                </div>

                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex gap-3">
                  <AlertCircle className="text-amber-500 shrink-0" size={20} />
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 leading-relaxed">
                    Hệ thống sẽ tự động trích xuất nội dung văn bản từ PDF. <br /> Vui lòng đảm bảo file không bị khóa mật khẩu.
                  </p>
                </div>
              </div>

              <button
                onClick={handleUpload}
                disabled={!selectedFile || isLoading}
                className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-cyan-500/25 disabled:opacity-50 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Đang xử lý PDF...
                  </>
                ) : (
                  <>
                    <Upload size={20} />
                    Bắt đầu Upload
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIDocumentsPage;
