import { useState } from 'react';
import { apiClient } from '../lib/apiClient';

export function PasswordResetConfirmPage() {
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');

  async function handleConfirm() {
    await apiClient.confirmPasswordReset(token, newPassword);
  }

  return (
    <section className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6 py-10">
      <p className="font-semibold text-[var(--color-primary)] text-sm">
        Set new password
      </p>
      <h1 className="font-black text-4xl">새 비밀번호 설정</h1>
      <div className="grid gap-3 rounded-3xl bg-white p-6 shadow-sm">
        <input
          placeholder="재설정 토큰"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          className="rounded-2xl border border-pink-100 px-4 py-3"
        />
        <input
          placeholder="새 비밀번호"
          type="password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          className="rounded-2xl border border-pink-100 px-4 py-3"
        />
        <button
          type="button"
          onClick={() => void handleConfirm()}
          className="rounded-2xl bg-[var(--color-primary)] px-4 py-3 font-semibold text-white"
        >
          비밀번호 변경
        </button>
      </div>
    </section>
  );
}
