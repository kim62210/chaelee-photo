export type Size = {
  width: number;
  height: number;
};

export function calculateRatioCanvasSize(image: Size, ratio: [number, number]) {
  const [ratioWidth, ratioHeight] = ratio;
  const targetRatio = ratioWidth / ratioHeight;
  const imageRatio = image.width / image.height;

  let width: number;
  let height: number;

  if (imageRatio > targetRatio) {
    width = image.width;
    height = image.width / targetRatio;
  } else {
    height = image.height;
    width = image.height * targetRatio;
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
  };
}

export function rotateRightAngleSize(size: Size, degree: number) {
  const normalized = Math.abs(degree) % 180;
  if (normalized === 90) {
    return { width: size.height, height: size.width };
  }

  return size;
}

export function getFlipScale(direction: 'horizontal' | 'vertical') {
  if (direction === 'horizontal') {
    return { scaleX: -1, scaleY: 1 };
  }

  return { scaleX: 1, scaleY: -1 };
}
