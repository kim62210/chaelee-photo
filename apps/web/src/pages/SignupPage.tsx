import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { apiClient } from '../lib/apiClient';
import { authStore } from '../stores/authStore';

export function SignupPage() {
  const navigate = useNavigate();
  const [inviteCode, setInviteCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');

  async function handleSignup() {
    const response = await apiClient.signup({
      inviteCode,
      email,
      password,
      nickname,
    });
    if (!response.data) {
      return;
    }

    authStore.setSession(response.data);
    await navigate('/app/editor');
  }

  return (
    <section className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6 py-10">
      <p className="font-semibold text-[var(--color-primary)] text-sm">
        Invite only
      </p>
      <h1 className="font-black text-4xl">회원가입</h1>
      <p className="text-[var(--color-muted)]">
        초대 코드, 이메일, 비밀번호, 닉네임을 입력해 계정을 만들어요.
      </p>
      <div className="grid gap-3 rounded-3xl bg-white p-6 shadow-sm">
        <input
          placeholder="초대 코드"
          value={inviteCode}
          onChange={(event) => setInviteCode(event.target.value)}
          className="rounded-2xl border border-pink-100 px-4 py-3"
        />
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
        <input
          placeholder="닉네임"
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          className="rounded-2xl border border-pink-100 px-4 py-3"
        />
        <button
          type="button"
          onClick={() => void handleSignup()}
          className="rounded-2xl bg-[var(--color-primary)] px-4 py-3 font-semibold text-white"
        >
          가입하기
        </button>
      </div>
      <Link to="/login" className="text-sm text-[var(--color-muted)]">
        이미 계정이 있나요? 로그인
      </Link>
    </section>
  );
}
