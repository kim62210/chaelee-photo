export function UserGuidePage() {
  return (
    <main className="min-h-dvh bg-[var(--color-surface)] px-6 py-12 text-[var(--color-ink)]">
      <section className="mx-auto grid max-w-3xl gap-8 rounded-[2rem] bg-white p-8 shadow-sm">
        <div className="grid gap-2">
          <p className="font-semibold text-[var(--color-primary)] text-sm">
            Closed beta guide
          </p>
          <h1 className="font-black text-4xl">채리 포토에디터 사용 안내</h1>
          <p className="text-[var(--color-muted)]">
            지인 전용으로 운영되는 사진 편집 앱이에요. 계정 생성에는 초대 코드가
            필요해요.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="grid gap-2 rounded-[1.5rem] border border-pink-100 p-5">
            <h2 className="font-bold text-xl">초대 코드가 필요해요</h2>
            <p className="text-[var(--color-muted)] text-sm">
              관리자가 발급한 초대 코드를 입력하면 가입할 수 있고, 로그인 후
              편집 워크스페이스를 사용할 수 있어요.
            </p>
          </article>
          <article className="grid gap-2 rounded-[1.5rem] border border-pink-100 p-5">
            <h2 className="font-bold text-xl">
              사진 편집 · 콜라주 · 포토부스 · 스토리
            </h2>
            <p className="text-[var(--color-muted)] text-sm">
              필터, 텍스트, 스티커, 워터마크를 더하고 콜라주·포토부스·스토리
              레이아웃으로 저장할 수 있어요.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
