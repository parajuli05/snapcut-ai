import { APP_CONSTANTS } from '@/constants';

export interface ValidatedImageMetadata {
  file: File;
  format: 'jpg' | 'jpeg' | 'png' | 'webp';
  width: number;
  height: number;
  sizeBytes: number;
}

export type ImageValidationErrorCode =
  | 'UNSUPPORTED_FORMAT'
  | 'INVALID_IMAGE_CONTENTS'
  | 'FILE_TOO_LARGE'
  | 'DIMENSIONS_EXCEEDED';

export class ImageValidationError extends Error {
  code: ImageValidationErrorCode;
  constructor(code: ImageValidationErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

async function readHeaderBytes(blob: Blob): Promise<Uint8Array> {
  if (typeof blob.arrayBuffer === 'function') {
    return new Uint8Array(await blob.arrayBuffer());
  }
  const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read file bytes'));
    reader.readAsArrayBuffer(blob);
  });
  return new Uint8Array(buffer);
}

/**
 * Inspect magic bytes to prevent MIME spoofing (e.g. an HTML or SVG renamed to .png).
 */
export async function detectImageFormatFromBytes(
  file: Blob,
): Promise<'jpeg' | 'png' | 'webp' | null> {
  const bytes = await readHeaderBytes(file.slice(0, 16));
  if (bytes.length < 4) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return 'png';
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpeg';
  }

  // WEBP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'webp';
  }

  return null;
}

export function readImageDimensions(file: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(objectUrl);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new ImageValidationError('INVALID_IMAGE_CONTENTS', 'The file could not be decoded as a valid image.'));
    };
    img.src = objectUrl;
  });
}

export async function validateUploadImage(file: File): Promise<ValidatedImageMetadata> {
  if (!file) {
    throw new ImageValidationError('INVALID_IMAGE_CONTENTS', 'No image file was provided.');
  }

  if (file.size <= 0) {
    throw new ImageValidationError('INVALID_IMAGE_CONTENTS', 'The selected file is empty.');
  }

  if (file.size > APP_CONSTANTS.MAX_FILE_SIZE_BYTES) {
    throw new ImageValidationError(
      'FILE_TOO_LARGE',
      'File exceeds the 10 MB limit. Please choose a smaller image.',
    );
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!APP_CONSTANTS.SUPPORTED_EXTENSIONS.includes(ext as (typeof APP_CONSTANTS.SUPPORTED_EXTENSIONS)[number])) {
    throw new ImageValidationError(
      'UNSUPPORTED_FORMAT',
      'Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.',
    );
  }

  const magicFormat = await detectImageFormatFromBytes(file);
  if (!magicFormat) {
    throw new ImageValidationError(
      'INVALID_IMAGE_CONTENTS',
      'Invalid image file contents. The file header does not match JPG, PNG, or WEBP.',
    );
  }

  const { width, height } = await readImageDimensions(file);
  if (
    width <= 0 ||
    height <= 0 ||
    width > APP_CONSTANTS.MAX_DIMENSION_PX ||
    height > APP_CONSTANTS.MAX_DIMENSION_PX
  ) {
    throw new ImageValidationError(
      'DIMENSIONS_EXCEEDED',
      `Image dimensions (${width}×${height}) exceed the maximum 5000×5000 pixel limit.`,
    );
  }

  return {
    file,
    format: ext === 'jpg' ? 'jpg' : magicFormat,
    width,
    height,
    sizeBytes: file.size,
  };
}
