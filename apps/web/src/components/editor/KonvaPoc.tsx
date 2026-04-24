import { Layer, Rect, Stage, Text } from 'react-konva';

const width = 640;
const height = 360;

export function KonvaPoc() {
  return (
    <section className="grid gap-4 rounded-[2rem] bg-white p-8 shadow-sm">
      <div className="grid gap-1">
        <p className="font-semibold text-[var(--color-primary)] text-sm">
          Konva POC
        </p>
        <h2 className="font-black text-3xl">
          배경 이미지 + 텍스트 + 이미지 레이어 + 스냅 가이드
        </h2>
      </div>

      <div className="grid gap-2 text-[var(--color-muted)] text-sm">
        <p>배경 레이어</p>
        <p>텍스트 레이어</p>
        <p>이미지 레이어</p>
        <p>스냅 가이드</p>
      </div>

      <div className="overflow-hidden rounded-[1.5rem] border border-pink-100 bg-[var(--color-surface)] p-4">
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
            <Rect
              x={32}
              y={32}
              width={576}
              height={296}
              fill="#f8d7e6"
              cornerRadius={20}
            />
          </Layer>
          <Layer>
            <Rect
              x={84}
              y={96}
              width={180}
              height={124}
              fill="#ffffff"
              cornerRadius={18}
              shadowBlur={20}
              shadowColor="#e9b3cb"
            />
            <Text
              x={92}
              y={108}
              text="텍스트 레이어"
              fontSize={28}
              fontStyle="bold"
              fill="#24131d"
            />
          </Layer>
          <Layer>
            <Rect
              x={356}
              y={88}
              width={160}
              height={140}
              fill="#e91e8c"
              opacity={0.18}
              cornerRadius={24}
            />
            <Rect
              x={388}
              y={120}
              width={150}
              height={102}
              fill="#ffd7ea"
              cornerRadius={18}
            />
            <Text
              x={404}
              y={154}
              text="이미지 레이어"
              fontSize={22}
              fill="#7a3458"
            />
          </Layer>
          <Layer>
            <Rect x={320} y={48} width={2} height={264} fill="#e91e8c" />
            <Rect x={64} y={180} width={512} height={2} fill="#e91e8c" />
          </Layer>
        </Stage>
      </div>
    </section>
  );
}
