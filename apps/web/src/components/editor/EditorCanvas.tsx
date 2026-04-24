import { Layer, Line, Rect, Stage, Text } from 'react-konva';
import { useStore } from 'zustand';
import type { EditorStoreApi } from '../../stores/editor/editorStore';
import { editorStore } from '../../stores/editor/editorStore';

export interface EditorCanvasProps {
  store?: EditorStoreApi;
  width?: number;
  height?: number;
}

export function EditorCanvas({
  store = editorStore,
  width = 640,
  height = 360,
}: EditorCanvasProps) {
  const cropRect = useStore(store, (state) => state.cropRect);
  const drawData = useStore(store, (state) => state.drawData);
  const frame = useStore(store, (state) => state.frame);
  const photoLayers = useStore(store, (state) => state.photoLayers);
  const shapes = useStore(store, (state) => state.shapes);
  const snapGuides = useStore(store, (state) => state.snapGuides);
  const texts = useStore(store, (state) => state.texts);
  const watermark = useStore(store, (state) => state.watermark);

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-pink-100 bg-[var(--color-surface)] p-4 touch-none">
      <Stage width={width} height={height}>
        <Layer>
          <Rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill="#fff8fb"
            cornerRadius={24}
          />
        </Layer>
        <Layer>
          {photoLayers.map((photoLayer) => (
            <Rect
              key={photoLayer.id}
              name="사진 레이어"
              x={photoLayer.x}
              y={photoLayer.y}
              width={photoLayer.w}
              height={photoLayer.h}
              fill="#ffd7ea"
              cornerRadius={18}
              opacity={photoLayer.opacity}
              rotation={photoLayer.rotate}
            />
          ))}
          {texts.map((textLayer) => (
            <Text
              key={textLayer.id}
              x={textLayer.x}
              y={textLayer.y}
              text={textLayer.text}
              fontFamily={textLayer.font}
              fontSize={textLayer.size}
              fontStyle={textLayer.bold ? 'bold' : 'normal'}
              fill={textLayer.color}
              rotation={textLayer.rotate}
              align={textLayer.textAlign}
            />
          ))}
          {shapes.map((shapeLayer) => (
            <Text
              key={shapeLayer.id}
              x={shapeLayer.x}
              y={shapeLayer.y}
              text={shapeLayer.char}
              fontSize={shapeLayer.size}
              opacity={shapeLayer.opacity}
              rotation={shapeLayer.rotate}
            />
          ))}
          {drawData.map((stroke) => (
            <Line
              key={stroke.id}
              points={stroke.points}
              stroke={stroke.tool === 'blur' ? '#8b5cf6' : stroke.color}
              strokeWidth={stroke.size}
              lineCap="round"
              lineJoin="round"
            />
          ))}
          {watermark.text ? (
            <Text
              x={watermark.position.includes('right') ? width - 120 : 24}
              y={watermark.position.includes('bottom') ? height - 48 : 24}
              text={watermark.text}
              fontSize={watermark.size}
              fill={watermark.color}
              opacity={watermark.opacity}
            />
          ) : null}
          {cropRect ? (
            <Rect
              x={cropRect.x}
              y={cropRect.y}
              width={cropRect.width}
              height={cropRect.height}
              stroke="#e91e8c"
              strokeWidth={2}
              dash={[10, 6]}
            />
          ) : null}
          {frame.borderWidth > 0 || frame.polaroid ? (
            <Rect
              x={0}
              y={0}
              width={width}
              height={frame.polaroid ? height + 64 : height}
              stroke={frame.borderColor}
              strokeWidth={Math.max(frame.borderWidth, frame.polaroid ? 18 : 0)}
            />
          ) : null}
        </Layer>
        <Layer>
          {snapGuides.map((guide) => (
            <Line
              key={`${guide.orientation}-${guide.position}`}
              points={
                guide.orientation === 'vertical'
                  ? [guide.position, 0, guide.position, height]
                  : [0, guide.position, width, guide.position]
              }
              stroke="#e91e8c"
              strokeWidth={2}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
}
