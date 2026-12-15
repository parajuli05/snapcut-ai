import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  authorizeUpload,
  triggerBackgroundRemoval,
  uploadDirectToCloudinary,
} from '@/services/api/backgroundRemoval';
import { validateUploadImage, type ValidatedImageMetadata } from '@/utils/imageValidation';
import type { ProcessingStatus } from '@/types';

export interface UploadPipelineState {
  status: ProcessingStatus | 'idle';
  progress: number;
  error: string | null;
  jobId: string | null;
  validatedMeta: ValidatedImageMetadata | null;
}

export function useBackgroundRemoval(onJobCompletedOrRedirect?: (jobId: string) => void) {
  const queryClient = useQueryClient();
  const abortRef = useRef<AbortController | null>(null);
  const [state, setState] = useState<UploadPipelineState>({
    status: 'idle',
    progress: 0,
    error: null,
    jobId: null,
    validatedMeta: null,
  });

  const reset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState({
      status: 'idle',
      progress: 0,
      error: null,
      jobId: null,
      validatedMeta: null,
    });
  };

  const cancelUpload = () => {
    if (state.status === 'preparing_upload' || state.status === 'uploading') {
      abortRef.current?.abort();
      setState((prev) => ({
        ...prev,
        status: 'idle',
        progress: 0,
        error: 'Upload cancelled before AI processing began.',
      }));
    }
  };

  const processFile = async (file: File) => {
    setState({
      status: 'preparing_upload',
      progress: 0,
      error: null,
      jobId: null,
      validatedMeta: null,
    });

    try {
      const meta = await validateUploadImage(file);
      setState((prev) => ({ ...prev, validatedMeta: meta, status: 'preparing_upload' }));

      const idempotencyKey = crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      const authRes = await authorizeUpload(meta, idempotencyKey);

      setState((prev) => ({
        ...prev,
        jobId: authRes.job_id,
        status: 'uploading',
      }));

      abortRef.current = new AbortController();
      const cloudRes = await uploadDirectToCloudinary(
        meta.file,
        authRes.cloudinary,
        (pct) => setState((prev) => ({ ...prev, progress: pct })),
        abortRef.current.signal,
      );

      setState((prev) => ({
        ...prev,
        progress: 100,
        status: 'detecting_subject',
      }));

      // Trigger asynchronous AI orchestration on n8n Cloud
      const triggerPromise = triggerBackgroundRemoval({
        job_id: authRes.job_id,
        upload_id: authRes.upload_id,
        public_id: cloudRes.public_id,
        version: cloudRes.version,
        cloudinary_signature: cloudRes.signature,
      });

      setState((prev) => ({ ...prev, status: 'removing_background' }));
      await triggerPromise;

      setState((prev) => ({ ...prev, status: 'finalizing' }));
      await queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      await queryClient.invalidateQueries({ queryKey: ['history'] });

      setState((prev) => ({ ...prev, status: 'completed' }));
      onJobCompletedOrRedirect?.(authRes.job_id);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to process image. Please try again.';
      if (msg.toLowerCase().includes('canceled') || msg.toLowerCase().includes('aborted')) {
        return;
      }
      setState((prev) => ({
        ...prev,
        status: 'failed',
        error: msg,
      }));
    }
  };

  return {
    state,
    processFile,
    cancelUpload,
    reset,
    canCancel: state.status === 'preparing_upload' || state.status === 'uploading',
    isBusy:
      state.status === 'preparing_upload' ||
      state.status === 'uploading' ||
      state.status === 'detecting_subject' ||
      state.status === 'removing_background' ||
      state.status === 'finalizing',
  };
}
