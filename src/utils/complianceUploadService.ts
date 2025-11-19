/**
 * Compliance Document Upload Service
 * Handles uploading compliance documents to Supabase Storage
 */

import { projectId, publicAnonKey } from './supabase/info';

const SUPABASE_URL = `https://${projectId}.supabase.co`;
const BUCKET_NAME = 'make-4ef460b2-compliance-docs';

interface UploadResult {
  url: string;
  fileName: string;
  size: number;
  type: string;
}

/**
 * Initialize the compliance documents bucket
 */
async function ensureBucketExists(): Promise<void> {
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/make-server-4ef460b2/storage/init-compliance-bucket`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.warn('Bucket initialization check:', await response.text());
    }
  } catch (error) {
    console.warn('Could not verify bucket existence:', error);
  }
}

/**
 * Upload a single compliance document to Supabase Storage
 */
export async function uploadComplianceDocument(
  file: File,
  brandId: string,
  productId?: string
): Promise<UploadResult> {
  // Ensure bucket exists (will be created if needed)
  await ensureBucketExists();

  // Generate a unique filename
  const timestamp = Date.now();
  const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const path = productId 
    ? `${brandId}/products/${productId}/${timestamp}_${sanitizedFileName}`
    : `${brandId}/${timestamp}_${sanitizedFileName}`;

  // Convert file to base64 for upload
  const base64Data = await fileToBase64(file);

  // Upload to storage via server
  const response = await fetch(`${SUPABASE_URL}/functions/v1/make-server-4ef460b2/storage/upload-compliance`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${publicAnonKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      bucket: BUCKET_NAME,
      path,
      data: base64Data,
      contentType: file.type,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Upload failed: ${error}`);
  }

  const result = await response.json();

  return {
    url: result.url,
    fileName: file.name,
    size: file.size,
    type: file.type,
  };
}

/**
 * Upload multiple compliance documents
 */
export async function uploadComplianceDocuments(
  files: File[],
  brandId: string,
  productId?: string,
  onProgress?: (current: number, total: number) => void
): Promise<UploadResult[]> {
  const results: UploadResult[] = [];

  for (let i = 0; i < files.length; i++) {
    onProgress?.(i + 1, files.length);
    const result = await uploadComplianceDocument(files[i], brandId, productId);
    results.push(result);
  }

  return results;
}

/**
 * Delete a compliance document from storage
 */
export async function deleteComplianceDocument(url: string): Promise<void> {
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/make-server-4ef460b2/storage/delete-compliance`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      console.warn('Failed to delete file from storage:', await response.text());
    }
  } catch (error) {
    console.warn('Could not delete file:', error);
  }
}

/**
 * Helper function to convert File to base64
 */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Get file extension from filename
 */
export function getFileExtension(fileName: string): string {
  const parts = fileName.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

/**
 * Get icon type for file
 */
export function getFileIcon(fileName: string): 'pdf' | 'doc' | 'image' | 'file' {
  const ext = getFileExtension(fileName);
  
  if (ext === 'pdf') return 'pdf';
  if (ext === 'doc' || ext === 'docx') return 'doc';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return 'image';
  return 'file';
}

export const complianceUploadService = {
  uploadDocument: uploadComplianceDocument,
  uploadDocuments: uploadComplianceDocuments,
  deleteDocument: deleteComplianceDocument,
  getFileExtension,
  getFileIcon,
};
