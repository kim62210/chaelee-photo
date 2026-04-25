import type { ChangeEvent } from 'react';
import type { EditorStoreApi } from '../../stores/editor/editorStore';
import { editorStore } from '../../stores/editor/editorStore';
import { BgRemovePanel } from './BgRemovePanel';

export interface EditorPanelsProps {
  store?: EditorStoreApi;
  canvasWidth?: number;
  canvasHeight?: number;
}

const buttonClass =
  'min-h-11 rounded-full border border-pink-200 px-4 py-2 font-semibold text-sm transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2';

function getFourByFiveCrop(canvasWidth: number, canvasHeight: number) {
  const width = Math.round(canvasHeight * (4 / 5));
  return {
    x: Math.round((canvasWidth - width) / 2),
    y: 0,
    width,
    height: canvasHeight,
  };
}

export function EditorPanels({
  store = editorStore,
  canvasWidth = 640,
  canvasHeight = 360,
}: EditorPanelsProps) {
  const state = store.getState();

  const handleBrightnessChange = (event: ChangeEvent<HTMLInputElement>) => {
    store
      .getState()
      .updateFilterAdjustment('bright', Number(event.currentTarget.value));
  };

  const handleWatermarkChange = (event: ChangeEvent<HTMLInputElement>) => {
    store.getState().setWatermark({ text: event.currentTarget.value });
  };

  return (
    <aside className="sticky bottom-4 grid max-h-[48dvh] gap-4 overflow-auto rounded-[1.5rem] border border-pink-100 bg-pink-50/90 p-4 shadow-lg backdrop-blur md:static md:max-h-none md:overflow-visible md:bg-pink-50/60 md:shadow-none">
      <section className="grid gap-3">
        <h3 className="font-bold text-base">필터</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={buttonClass}
            onClick={() => store.getState().setFilterPreset('vsco')}
          >
            VSCO A6
          </button>
          <label className="grid gap-1 text-sm">
            밝기
            <input
              aria-label="밝기"
              type="range"
              min="0"
              max="200"
              defaultValue={state.filterState.bright}
              onChange={handleBrightnessChange}
            />
          </label>
        </div>
      </section>

      <section className="grid gap-3">
        <h3 className="font-bold text-base">도구</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={buttonClass}
            onClick={() =>
              store
                .getState()
                .setCropRect(getFourByFiveCrop(canvasWidth, canvasHeight))
            }
          >
            4:5 자르기
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() =>
              store.getState().addTextLayer({ canvasWidth, canvasHeight })
            }
          >
            텍스트 추가
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => store.getState().addSticker('🍒')}
          >
            🍒
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() =>
              store.getState().addPhotoLayer({
                src: 'sample-photo-layer',
                x: 80,
                y: 48,
                width: 240,
                height: 180,
              })
            }
          >
            사진 레이어 추가
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() =>
              store.getState().addDrawStroke({
                tool: 'pen',
                color: '#e91e8c',
                size: 8,
                points: [32, 32, 96, 96],
              })
            }
          >
            펜 스트로크
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => store.getState().setFrame({ polaroid: true })}
          >
            폴라로이드
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() =>
              store.getState().setBatchPhotos(['sample-1', 'sample-2'])
            }
          >
            배치 샘플
          </button>
        </div>
      </section>

      <BgRemovePanel image={null} />

      <section className="grid gap-2">
        <label className="grid gap-1 font-semibold text-sm">
          워터마크
          <input
            aria-label="워터마크"
            type="text"
            placeholder="chaelee"
            className="min-h-11 rounded-2xl border border-pink-200 bg-white px-4"
            onChange={handleWatermarkChange}
          />
        </label>
      </section>
    </aside>
  );
}
