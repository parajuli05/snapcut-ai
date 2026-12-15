import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UploadDropzone } from '@/components/upload/UploadDropzone';
import { BeforeAfterSlider } from '@/components/common/BeforeAfterSlider';

describe('Upload workspace & interactive preview components', () => {
  it('renders upload dropzone and invokes callback when file selected', () => {
    const onFileSelected = vi.fn();
    render(
      <UploadDropzone
        state={{
          status: 'idle',
          progress: 0,
          error: null,
          jobId: null,
          validatedMeta: null,
        }}
        isBusy={false}
        canCancel={false}
        onFileSelected={onFileSelected}
        onCancel={vi.fn()}
        onReset={vi.fn()}
      />,
    );

    expect(screen.getByText(/Drag & drop your image here/i)).toBeInTheDocument();
    const input = screen.getByLabelText(/Choose image file to remove background/i);
    const file = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'demo.png', {
      type: 'image/png',
    });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFileSelected).toHaveBeenCalledWith(file);
  });

  it('displays upload progress and cancel control while uploading', () => {
    const onCancel = vi.fn();
    render(
      <UploadDropzone
        state={{
          status: 'uploading',
          progress: 64,
          error: null,
          jobId: 'job-123',
          validatedMeta: {
            file: new File(['x'], 'product.jpg'),
            format: 'jpg',
            width: 800,
            height: 600,
            sizeBytes: 102400,
          },
        }}
        isBusy={true}
        canCancel={true}
        onFileSelected={vi.fn()}
        onCancel={onCancel}
        onReset={vi.fn()}
      />,
    );

    expect(screen.getByText(/Uploading directly: 64%/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Cancel Upload/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('renders accessible before/after comparison slider', () => {
    render(
      <BeforeAfterSlider
        beforeSrc="/assets/demo-before.jpg"
        afterSrc="/assets/demo-after.png"
      />,
    );

    const slider = screen.getByRole('slider', { name: /Before and after comparison slider/i });
    fireEvent.change(slider, { target: { value: '75' } });
    expect((slider as HTMLInputElement).value).toBe('75');
  });
});
