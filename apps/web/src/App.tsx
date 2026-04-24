export function App() {
  return (
    <main className="min-h-dvh bg-[var(--color-surface)] text-[var(--color-ink)]">
      <section className="mx-auto flex min-h-dvh max-w-6xl flex-col items-center justify-center gap-6 px-6 text-center">
        <p className="rounded-full bg-[var(--color-primary)]/10 px-4 py-2 font-semibold text-[var(--color-primary)] text-sm">
          Closed beta photo editor
        </p>
        <h1 className="font-black text-4xl tracking-tight md:text-6xl">
          채리 포토에디터
        </h1>
        <p className="max-w-2xl text-balance text-lg text-[var(--color-muted)]">
          기존 단일 HTML 편집기를 React, Vite, Tailwind, Cloudflare 기반
          모노레포로 이전하는 중입니다.
        </p>
      </section>
    </main>
  );
}
