import axios from 'axios';
import { n8nHttp } from '@/services/n8n/client';
import type { JobStatusResponse } from '@/types';
import type { ValidatedImageMetadata } from '@/utils/imageValidation';

export interface UploadAuthorizationResponse {
  ok: boolean;
  job_id: string;
  upload_id: string;
  entitlement_type: 'free_daily' | 'pro_subscription' | 'purchased_credit';
  cloudinary: {
    cloud_name: string;
    api_key: string;
    timestamp: number;
    folder: string;
    public_id: string;
    type: 'authenticated';
    signature: string;
  };
}

export interface CloudinaryUploadResponse {
  public_id: string;
  version: number;
  signature: string;
  secure_url: string;
}

export async function authorizeUpload(
  meta: ValidatedImageMetadata,
  idempotencyKey: string,
): Promise<UploadAuthorizationResponse> {
  const { data } = await n8nHttp.post<UploadAuthorizationResponse>('/upload-authorize', {
    filename: meta.file.name,
    format: meta.format,
    width: meta.width,
    height: meta.height,
    fileSize: meta.sizeBytes,
    idempotencyKey,
  });
  return data;
}

export async function uploadDirectToCloudinary(
  file: File,
  cloudinary: UploadAuthorizationResponse['cloudinary'],
  onProgress: (percent: number) => void,
  signal?: AbortSignal,
): Promise<CloudinaryUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', cloudinary.api_key);
  formData.append('timestamp', String(cloudinary.timestamp));
  formData.append('folder', cloudinary.folder);
  formData.append('public_id', cloudinary.public_id);
  formData.append('type', cloudinary.type);
  formData.append('signature', cloudinary.signature);

  const { data } = await axios.post<CloudinaryUploadResponse>(
    `https://api.cloudinary.com/v1_1/${cloudinary.cloud_name}/image/upload`,
    formData,
    {
      signal,
      onUploadProgress: (evt) => {
        if (evt.total) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    },
  );
  return data;
}

export async function triggerBackgroundRemoval(payload: {
  job_id: string;
  upload_id: string;
  public_id: string;
  version: number;
  cloudinary_signature: string;
}): Promise<{ ok: boolean; job_id: string; status: string }> {
  const { data } = await n8nHttp.post('/process-image', payload);
  return data;
}

export async function fetchJobStatus(jobId: string): Promise<JobStatusResponse> {
  const { data } = await n8nHttp.get<JobStatusResponse>('/job-status', {
    params: { job_id: jobId },
  });
  return data;
}

export async function manageApiKey(payload: {
  action: 'create' | 'revoke' | 'rotate';
  name?: string;
  key_id?: string;
}): Promise<{
  ok: boolean;
  id?: string;
  name?: string;
  key_prefix?: string;
  plaintext_key?: string;
}> {
  const { data } = await n8nHttp.post('/api-keys-manage', payload);
  return data;
}
