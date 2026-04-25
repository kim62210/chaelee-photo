import { useRef, useState } from 'react';
import {
  type BgRemovalOptions,
  createBackgroundRemovalJob,
} from '../../lib/bgRemoval';

export interface BgRemovePanelProps {
  image: Blob | null;
  removeBackground?: (image: Blob, options?: BgRemovalOptions) => Promise<Blob>;
  onComplete?: (image: Blob) => void;
}

export function BgRemovePanel({
  image,
  removeBackground,
  onComplete,
}: BgRemovePanelProps) {
  const abortController = useRef<AbortController | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'running' | 'done' | 'failed'>(
    'idle',
  );

  const run = async () => {
    if (!image) return;

    const controller = new AbortController();
    abortController.current = controller;
    setStatus('running');
    setProgress(0);

    try {
      const job = createBackgroundRemovalJob('imgly');
      const result = await (removeBackground ?? job.removeBackground)(image, {
        signal: controller.signal,
        onProgress: setProgress,
      });
      setStatus('done');
      onComplete?.(result);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setStatus('idle');
        return;
      }
      setStatus('failed');
    }
  };

  return (
    <section className="grid gap-3 rounded-[1.5rem] border border-pink-100 bg-white p-4">
      <h3 className="font-bold text-base">배경 제거</h3>
      <button
        type="button"
        disabled={!image || status === 'running'}
        onClick={run}
        className="min-h-11 rounded-full bg-[var(--color-primary)] px-4 py-2 font-semibold text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        배경 제거
      </button>
      {status === 'running' ? <p>배경 제거 중 {progress}%</p> : null}
      {status === 'done' ? <p>배경 제거 완료</p> : null}
      {status === 'failed' ? <p>배경 제거에 실패했어요</p> : null}
      {status === 'running' ? (
        <button
          type="button"
          onClick={() => abortController.current?.abort()}
          className="min-h-11 rounded-full border border-pink-200 px-4 py-2 font-semibold text-sm"
        >
          취소
        </button>
      ) : null}
    </section>
  );
}
