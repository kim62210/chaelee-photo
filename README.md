# 채리 포토에디터

지인 전용 초대제 사진 편집 앱입니다. 기존 단일 HTML 앱을 React 19, Vite 8, TypeScript, Cloudflare Workers/Hono 기반 모노레포로 마이그레이션합니다.

## 구성

- `apps/web`: Vite + React SPA, Konva 기반 편집 워크스페이스
- `apps/api`: Hono + Cloudflare Workers 스타일 API, 인증/초대 코드/프로필 엔드포인트
- `packages/shared-types`: API와 프론트가 공유하는 타입
- `openspec/changes/migrate-to-modern-stack`: 현재 마이그레이션 변경안과 작업 체크리스트

## 개발 실행

```bash
pnpm install
pnpm --filter "@chaelee/web" dev
pnpm --filter "@chaelee/api" dev
```

## 검증

```bash
pnpm lint
pnpm test
pnpm build
```

## 주요 기능

- 초대 코드 기반 회원가입, 로그인, 토큰 갱신, 비밀번호 재설정
- 사진 편집: 필터, 크롭, 텍스트, 스티커, 사진 레이어, 그리기, 워터마크, 프레임, undo/redo
- 콜라주, 포토부스, 스토리 모드 상태 기반 편집과 모바일 롱프레스 메뉴
- 50종 이상 폰트 레지스트리와 동적 폰트 로더 기반
- 배경 제거 진행률/취소 UI, 프리셋 CRUD API, ZIP 배치 export, Web Vitals 수집
- PWA manifest, 서비스 워커 캐시 전략, Cloudflare Pages 보안 헤더
- 레거시 단일 HTML 원본은 `archive/채리_포토에디터.html`에 보존

## 배포 메모

- 프론트: Cloudflare Pages 정적 배포
- API: Cloudflare Workers 배포
- 배경 제거 실제 WASM 모델, D1/Resend/Cloudflare 시크릿, Lighthouse, 실기기 QA는 배포 점검 단계에서 확인합니다.
- 프로덕션 배포 전 `pnpm lint && pnpm test && pnpm build`를 반드시 통과해야 합니다.
- 상세 QA 항목은 `docs/qa-checklist.md`를 기준으로 점검합니다.
