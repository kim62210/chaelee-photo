export type ExportFormat = 'png' | 'jpeg';
export type ExportType = 'edit' | 'collage' | 'photobooth' | 'story';

export interface ExportPlanInput {
  displayWidth: number;
  originalWidth: number;
  format: ExportFormat;
  quality: number;
  type: ExportType;
}

export function planExport(input: ExportPlanInput) {
  return {
    scale: input.originalWidth / input.displayWidth,
    mimeType: input.format === 'png' ? 'image/png' : 'image/jpeg',
    quality: input.format === 'png' ? undefined : input.quality / 100,
    type: input.type,
    useOffscreenCanvas: typeof OffscreenCanvas !== 'undefined',
  };
}

function pad(value: number) {
  return value.toString().padStart(2, '0');
}

export function createExportFileName(
  date: Date,
  type: ExportType,
  extension: ExportFormat,
) {
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `chaelee_${stamp}_${type}.${extension}`;
}

export function revokeExportUrl(url: string) {
  URL.revokeObjectURL(url);
}

export function planModeExports(date: Date, types: ExportType[]) {
  return types.map((type) => ({
    type,
    fileName: createExportFileName(date, type, 'png'),
  }));
}

export async function createBatchZip(
  files: Array<{ name: string; blob: Blob }>,
) {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();

  for (const file of files) {
    zip.file(file.name, file.blob);
  }

  return zip.generateAsync({ type: 'blob' });
}
