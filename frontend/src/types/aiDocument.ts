export interface AIDocument {
  id: number;
  file_name: string;
  uploaded_at: string;
  is_active: boolean;
}

export interface UploadDocumentResponse {
  message: string;
  id: number;
}

export interface ToggleStatusResponse {
  is_active: boolean;
}
