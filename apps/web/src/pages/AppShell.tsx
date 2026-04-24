import { Outlet } from 'react-router';
import { authStore, useAuthStore } from '../stores/authStore';

export function AppShell() {
  const auth = useAuthStore();

  return (
    <main className="min-h-dvh bg-[var(--color-surface)] text-[var(--color-ink)]">
      <header className="border-pink-100 border-b bg-white/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="font-semibold text-[var(--color-primary)] text-sm">
              Private workspace
            </p>
            <h1 className="font-black text-2xl">
              {auth.user?.nickname}님, 돌아왔어요
            </h1>
          </div>
          <button
            type="button"
            onClick={() => authStore.clearSession()}
            className="rounded-full border border-pink-200 px-4 py-2 font-semibold"
          >
            로그아웃
          </button>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </section>
    </main>
  );
}
