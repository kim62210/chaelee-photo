import { EditorCanvas } from '../components/editor/EditorCanvas';
import { EditorPanels } from '../components/editor/EditorPanels';
import { CreativeModesPanel } from '../features/CreativeModesPanel';
import { editorStore } from '../stores/editor/editorStore';

export function EditorHomePage() {
  return (
    <section className="grid min-h-[100dvh] gap-6 rounded-[2rem] bg-white p-4 shadow-sm md:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="grid gap-1">
          <p className="font-semibold text-[var(--color-primary)] text-sm">
            Photo editor core
          </p>
          <h2 className="font-black text-3xl">사진 편집 워크스페이스</h2>
          <p className="text-[var(--color-muted)]">
            Konva 씬 그래프로 텍스트와 사진 레이어를 한 캔버스에서 편집해요.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            editorStore
              .getState()
              .addTextLayer({ canvasWidth: 640, canvasHeight: 360 })
          }
          className="min-h-11 rounded-full bg-[var(--color-primary)] px-5 py-2 font-semibold text-white shadow-sm transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
        >
          텍스트 추가
        </button>
      </div>
      <div className="grid gap-6 md:items-start lg:grid-cols-[minmax(0,1fr)_320px]">
        <EditorCanvas />
        <EditorPanels />
      </div>
      <CreativeModesPanel />
    </section>
  );
}
