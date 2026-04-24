import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UserGuidePage } from './UserGuidePage';

describe('UserGuidePage', () => {
  it('explains invite-only access and editor modes', () => {
    render(<UserGuidePage />);

    expect(
      screen.getByRole('heading', { name: '채리 포토에디터 사용 안내' }),
    ).toBeInTheDocument();
    expect(screen.getByText('초대 코드가 필요해요')).toBeInTheDocument();
    expect(
      screen.getByText('사진 편집 · 콜라주 · 포토부스 · 스토리'),
    ).toBeInTheDocument();
  });
});
