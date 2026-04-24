import { collageStore } from '../stores/collageStore';
import { photoboothStore } from '../stores/photoboothStore';
import { storyStore } from '../stores/storyStore';

const modeButtonClass =
  'min-h-11 rounded-full border border-pink-200 px-4 py-2 font-semibold text-sm transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2';

export function CreativeModesPanel() {
  return (
    <section className="grid gap-4 rounded-[1.5rem] border border-pink-100 bg-white p-5">
      <div className="grid gap-1">
        <p className="font-semibold text-[var(--color-primary)] text-sm">
          Creative modes
        </p>
        <h3 className="font-black text-2xl">콜라주 · 포토부스 · 스토리</h3>
        <p className="text-[var(--color-muted)] text-sm">
          사진 편집으로 보낼 수 있는 보조 편집 모드를 준비했어요.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={modeButtonClass}
          onClick={() => {
            collageStore.getState().selectRatio('4:5');
            collageStore.getState().selectLayout('vertical-3');
          }}
        >
          콜라주 3분할
        </button>
        <button
          type="button"
          className={modeButtonClass}
          onClick={() => photoboothStore.getState().setMode('8-cut')}
        >
          포토부스 8컷
        </button>
        <button
          type="button"
          className={modeButtonClass}
          onClick={() => storyStore.getState().selectTemplate('vertical-2')}
        >
          스토리 2장세로
        </button>
      </div>
    </section>
  );
}
