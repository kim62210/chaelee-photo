export function EditorHomePage() {
  return (
    <section className="grid gap-4 rounded-[2rem] bg-white p-8 shadow-sm">
      <p className="font-semibold text-[var(--color-primary)] text-sm">
        Authenticated area
      </p>
      <h2 className="font-black text-3xl">편집 워크스페이스 준비 완료</h2>
      <p className="text-[var(--color-muted)]">
        다음 단계에서 실제 편집 탭과 인증 API 연동을 계속 붙일 거야.
      </p>
    </section>
  );
}
