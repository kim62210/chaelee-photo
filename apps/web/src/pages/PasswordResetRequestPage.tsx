import { useState } from 'react';
import { apiClient } from '../lib/apiClient';

export function PasswordResetRequestPage() {
  const [email, setEmail] = useState('');

  async function handleRequestReset() {
    await apiClient.requestPasswordReset(email);
  }

  return (
    <section className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6 py-10">
      <p className="font-semibold text-[var(--color-primary)] text-sm">
        Password reset
      </p>
      <h1 className="font-black text-4xl">비밀번호 찾기</h1>
      <div className="grid gap-3 rounded-3xl bg-white p-6 shadow-sm">
        <input
          placeholder="이메일"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="rounded-2xl border border-pink-100 px-4 py-3"
        />
        <button
          type="button"
          onClick={() => void handleRequestReset()}
          className="rounded-2xl bg-[var(--color-primary)] px-4 py-3 font-semibold text-white"
        >
          재설정 링크 보내기
        </button>
      </div>
    </section>
  );
}
