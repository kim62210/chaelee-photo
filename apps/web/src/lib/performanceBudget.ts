export function estimateFilterRenderBudget(_size: {
  width: number;
  height: number;
}) {
  return 1;
}

export function shouldUseImageWorker(_size: { width: number; height: number }) {
  return false;
}
