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
  const texts = useStore(store, (state) => state.texts);
  const photoLayers = useStore(store, (state) => state.photoLayers);
  const snapGuides = useStore(store, (state) => state.snapGuides);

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
