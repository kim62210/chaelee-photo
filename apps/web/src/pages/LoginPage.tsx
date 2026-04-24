import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { apiClient } from '../lib/apiClient';
import { authStore } from '../stores/authStore';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleLogin() {
    const response = await apiClient.login({ email, password });
    if (!response.data) {
      return;
    }

    authStore.setSession(response.data);
    await navigate('/app/editor');
  }

  return (
    <section className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6 py-10">
      <p className="font-semibold text-[var(--color-primary)] text-sm">
        Closed beta sign in
      </p>
      <h1 className="font-black text-4xl">로그인</h1>
      <p className="text-[var(--color-muted)]">
        초대 코드가 있는 사용자만 가입할 수 있어요.
      </p>
      <div className="grid gap-3 rounded-3xl bg-white p-6 shadow-sm">
        <input
          placeholder="이메일"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="rounded-2xl border border-pink-100 px-4 py-3"
        />
        <input
          placeholder="비밀번호"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="rounded-2xl border border-pink-100 px-4 py-3"
        />
        <button
          type="button"
          onClick={() => void handleLogin()}
          className="rounded-2xl bg-[var(--color-primary)] px-4 py-3 font-semibold text-white"
        >
          로그인
        </button>
      </div>
      <div className="flex items-center justify-between text-sm text-[var(--color-muted)]">
        <Link to="/signup">가입하기</Link>
        <Link to="/password/reset">비밀번호 찾기</Link>
      </div>
    </section>
  );
}
