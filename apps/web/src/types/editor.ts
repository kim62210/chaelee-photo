export type FilterPresetKey =
  | 'none'
  | 'foodie'
  | 'dazz'
  | 'vsco'
  | 'kontrast'
  | 'milky'
  | 'cinematic'
  | 'dreamy'
  | 'y2k'
  | 'oldmoney'
  | 'bw';

export type FilterState = {
  bright: number;
  contrast: number;
  saturate: number;
  temp: number;
  tint: number;
  preset: FilterPresetKey;
  sharp: number;
  vignette: number;
  highlight: number;
  shadow: number;
  smooth: number;
};

export type CropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type BaseLayer = {
  x: number;
  y: number;
  rotate: number;
};

export type TextLayer = BaseLayer & {
  text: string;
  font: string;
  size: number;
  color: string;
  bold: boolean;
  italic: boolean;
  shadow: boolean;
  outline: boolean;
  glow: boolean;
  glowColor: string;
  glowSize: number;
  bg: boolean;
  bgColor: string;
  bgOpacity: number;
  bgRound: number;
  bgPad: number;
  strokeColor: string;
  strokeWidth: number;
  textAlign: 'left' | 'center' | 'right';
};

export type StickerLayer = BaseLayer & {
  type: string;
  char: string;
  size: number;
  opacity: number;
  isImage?: boolean;
  imgSrc?: string;
};

export type PhotoLayer = BaseLayer & {
  w: number;
  h: number;
  opacity: number;
  src: string;
};
