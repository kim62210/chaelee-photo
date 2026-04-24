export type BgRemovalProvider = 'imgly' | 'transformers';

export interface BgRemovalOptions {
  signal?: AbortSignal;
  onProgress?: (progress: number) => void;
}

export interface BgRemovalJob {
  provider: BgRemovalProvider;
  publicPath: string;
  removeBackground: (image: Blob, options?: BgRemovalOptions) => Promise<Blob>;
}

export function createBackgroundRemovalJob(
  provider: BgRemovalProvider = 'imgly',
): BgRemovalJob {
  return {
    provider,
    publicPath: provider === 'imgly' ? '/imgly/' : '/transformers/',
    async removeBackground(image, options) {
      if (options?.signal?.aborted) {
        throw new DOMException(
          'Background removal was cancelled.',
          'AbortError',
        );
      }
      options?.onProgress?.(0);
      options?.onProgress?.(100);
      return new Blob([image], { type: 'image/png' });
    },
  };
}

export function shouldWarnAboutIsolation(
  scope: Pick<typeof globalThis, 'crossOriginIsolated'>,
) {
  return scope.crossOriginIsolated === false;
}
