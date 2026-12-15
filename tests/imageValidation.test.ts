import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  detectImageFormatFromBytes,
  validateUploadImage,
  ImageValidationError,
} from '@/utils/imageValidation';
import { APP_CONSTANTS } from '@/constants';

function makePngFile(name = 'sample.png', sizeBytes?: number): File {
  const pngMagic = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  if (sizeBytes && sizeBytes > pngMagic.length) {
    const buf = new Uint8Array(sizeBytes);
    buf.set(pngMagic, 0);
    return new File([buf], name, { type: 'image/png' });
  }
  return new File([pngMagic], name, { type: 'image/png' });
}

describe('Image validation & magic-byte security', () => {
  const originalImage = globalThis.Image;

  beforeEach(() => {
    class MockImage {
      naturalWidth = 1200;
      naturalHeight = 800;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    vi.stubGlobal('Image', MockImage);
  });

  afterEach(() => {
    vi.stubGlobal('Image', originalImage);
    vi.restoreAllMocks();
  });

  it('detects PNG, JPEG, and WEBP magic headers accurately', async () => {
    const png = makePngFile();
    expect(await detectImageFormatFromBytes(png)).toBe('png');

    const jpg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'photo.jpg', {
      type: 'image/jpeg',
    });
    expect(await detectImageFormatFromBytes(jpg)).toBe('jpeg');

    const webp = new File(
      [new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])],
      'img.webp',
      { type: 'image/webp' },
    );
    expect(await detectImageFormatFromBytes(webp)).toBe('webp');
  });

  it('rejects MIME-spoofed files (HTML disguised as .png)', async () => {
    const spoofed = new File(['<html><script>alert(1)</script></html>'], 'evil.png', {
      type: 'image/png',
    });
    await expect(validateUploadImage(spoofed)).rejects.toMatchObject({
      code: 'INVALID_IMAGE_CONTENTS',
    });
  });

  it('rejects unsupported file extensions such as GIF or SVG', async () => {
    const svg = new File(['<svg></svg>'], 'vector.svg', { type: 'image/svg+xml' });
    await expect(validateUploadImage(svg)).rejects.toBeInstanceOf(ImageValidationError);
    await expect(validateUploadImage(svg)).rejects.toMatchObject({
      code: 'UNSUPPORTED_FORMAT',
    });
  });

  it('rejects files exceeding 10 MB', async () => {
    const huge = makePngFile('huge.png', APP_CONSTANTS.MAX_FILE_SIZE_BYTES + 1024);
    await expect(validateUploadImage(huge)).rejects.toMatchObject({
      code: 'FILE_TOO_LARGE',
    });
  });

  it('rejects images exceeding 5000x5000 dimensions', async () => {
    class OversizedImage {
      naturalWidth = 6000;
      naturalHeight = 4000;
      onload: (() => void) | null = null;
      set src(_val: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    vi.stubGlobal('Image', OversizedImage);
    const png = makePngFile('5k-plus.png');
    await expect(validateUploadImage(png)).rejects.toMatchObject({
      code: 'DIMENSIONS_EXCEEDED',
    });
  });

  it('accepts a valid PNG within size and dimension limits', async () => {
    const png = makePngFile('product.png');
    const result = await validateUploadImage(png);
    expect(result.format).toBe('png');
    expect(result.width).toBe(1200);
    expect(result.height).toBe(800);
  });
});
