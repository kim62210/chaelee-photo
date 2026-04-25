export function createLongPressHandler(
  delayMs: number,
  onLongPress: (index: number) => void,
) {
  let timer: ReturnType<typeof setTimeout> | null = null;

  return {
    start(index: number) {
      timer = setTimeout(() => onLongPress(index), delayMs);
    },
    cancel() {
      if (timer) clearTimeout(timer);
      timer = null;
    },
  };
}

export function resizeImageDimensions(
  size: { width: number; height: number },
  maxEdge = 4096,
) {
  const edge = Math.max(size.width, size.height);
  if (edge <= maxEdge) return size;
  const scale = maxEdge / edge;
  return {
    width: Math.round(size.width * scale),
    height: Math.round(size.height * scale),
  };
}
