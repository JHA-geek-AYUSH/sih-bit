import { type FileWithLocation } from '@/components/ui/location-file-upload';

export interface UploadedFile {
  originalName: string;
  filename: string;
  url: string;
  size: number;
  type: string;
  uploadedAt: string;
}

export interface UploadResponse {
  success: boolean;
  files: UploadedFile[];
  message: string;
  error?: string;
}

export class UploadService {
  private static readonly UPLOAD_ENDPOINT = '/api/upload';
  private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private static readonly ALLOWED_TYPES = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  /**
   * Upload multiple files to the server
   */
  static async uploadFiles(files: FileWithLocation[]): Promise<UploadResponse> {
    try {
      // Validate files before upload
      const validationError = this.validateFiles(files);
      if (validationError) {
        return {
          success: false,
          files: [],
          message: '',
          error: validationError
        };
      }

      // Create FormData for upload
      const formData = new FormData();
      files.forEach(file => {
        formData.append('files', file);
      });

      // Upload to server
      const response = await fetch(this.UPLOAD_ENDPOINT, {
        method: 'POST',
        body: formData,
      });

      const result: UploadResponse = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || `Upload failed with status ${response.status}`);
      }

      console.log(`✅ Successfully uploaded ${result.files.length} files`);
      return result;

    } catch (error) {
      console.error('❌ Upload error:', error);
      return {
        success: false,
        files: [],
        message: '',
        error: error instanceof Error ? error.message : 'Unknown upload error'
      };
    }
  }

  /**
   * Upload a single file to the server
   */
  static async uploadFile(file: FileWithLocation): Promise<UploadResponse> {
    return this.uploadFiles([file]);
  }

  /**
   * Validate files before upload
   */
  private static validateFiles(files: FileWithLocation[]): string | null {
    if (!files || files.length === 0) {
      return 'No files selected for upload';
    }

    for (const file of files) {
      // Check file size
      if (file.size > this.MAX_FILE_SIZE) {
        return `File "${file.name}" exceeds the 10MB size limit`;
      }

      // Check file type
      if (!this.ALLOWED_TYPES.includes(file.type)) {
        return `File type "${file.type}" is not allowed for "${file.name}"`;
      }
    }

    return null;
  }

  /**
   * Get allowed file types for display
   */
  static getAllowedTypes(): string[] {
    return [...this.ALLOWED_TYPES];
  }

  /**
   * Get max file size in MB
   */
  static getMaxFileSizeMB(): number {
    return this.MAX_FILE_SIZE / (1024 * 1024);
  }

  /**
   * Format file size for display
   */
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Check if file type is an image
   */
  static isImageFile(file: File): boolean {
    return file.type.startsWith('image/');
  }

  /**
   * Generate a preview URL for image files
   */
  static generatePreviewUrl(file: File): string | null {
    if (this.isImageFile(file)) {
      return URL.createObjectURL(file);
    }
    return null;
  }

  /**
   * Clean up preview URLs to prevent memory leaks
   */
  static revokePreviewUrl(url: string): void {
    URL.revokeObjectURL(url);
  }
}
