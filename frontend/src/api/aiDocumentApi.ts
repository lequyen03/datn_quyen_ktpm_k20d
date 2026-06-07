import axiosClient from './axiosClient';
import type { AIDocument, UploadDocumentResponse, ToggleStatusResponse } from '@/types/aiDocument';

export const aiDocumentApi = {
  getDocuments: async (): Promise<AIDocument[]> => {
    const response = await axiosClient.get("/documents");
    return response.data;
  },

  uploadDocument: async (file: File): Promise<UploadDocumentResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axiosClient.post("/documents/upload", formData, {
      headers: { 
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  deleteDocument: async (id: number): Promise<{ success: boolean }> => {
    const response = await axiosClient.delete(`/documents/${id}`);
    return response.data;
  },

  toggleStatus: async (id: number): Promise<ToggleStatusResponse> => {
    const response = await axiosClient.patch(`/documents/${id}/toggle`);
    return response.data;
  }
};
