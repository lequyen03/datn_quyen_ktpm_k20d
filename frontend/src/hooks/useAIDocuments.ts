import { useState, useEffect, useCallback } from 'react';
import { aiDocumentApi } from '@/api/aiDocumentApi';
import type { AIDocument } from '@/types/aiDocument';
import toast from 'react-hot-toast';

export const useAIDocuments = () => {
  const [documents, setDocuments] = useState<AIDocument[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchDocuments = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await aiDocumentApi.getDocuments();
      setDocuments(data);
    } catch (error: any) {
      console.error('Error fetching documents:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const uploadDocument = async (file: File) => {
    setIsLoading(true);
    try {
      await aiDocumentApi.uploadDocument(file);
      toast.success('Tải lên thành công');
      await fetchDocuments();
      return true;
    } catch (error: any) {
      console.error('Error uploading document:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteDocument = async (id: number) => {
    try {
      await aiDocumentApi.deleteDocument(id);
      toast.success('Đã xóa tài liệu');
      await fetchDocuments();
      return true;
    } catch (error: any) {
      console.error('Error deleting document:', error);
      return false;
    }
  };

  const toggleStatus = async (id: number) => {
    try {
      await aiDocumentApi.toggleStatus(id);
      await fetchDocuments();
      return true;
    } catch (error: any) {
      console.error('Error toggling status:', error);
      return false;
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  return {
    documents,
    isLoading,
    fetchDocuments,
    uploadDocument,
    deleteDocument,
    toggleStatus
  };
};
