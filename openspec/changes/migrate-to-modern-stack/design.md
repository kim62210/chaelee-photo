## Context

**현재 상태**
- `채리_포토에디터.html`: 단일 HTML 2608줄, 161KB
- JS 1905줄, 35+ 전역 변수, 127개 함수, 244개 인라인 이벤트 핸들러
- 외부 의존성: `@imgly/background-removal@1.5.5` (ESM CDN) + 32개 한국 폰트 CDN
- 인증: 하드코딩 비밀번호 `'1206'` + sessionStorage 플래그
- 데이터 영속화: localStorage 2키(`cherry_filter_presets`, `cherry_text_presets`)
- 복잡도 핵심: canvas + DOM 오버레이 이중 렌더링, WASM 비동기 초기화, 배치 상태 JSON 직렬화, 그리기 레이어 별도 캔버스

**제약 조건 (사용자 확정)**
1. 지인들만 사용 → Closed Beta
2. 로그인/회원가입 방식(백엔드 필요)
3. Chrome(데스크톱) + 모바일(iOS Safari, Android Chrome)
4. 폰트 전수 유지 (50+ 종)
5. 디자인 현행 유지 (리디자인은 후속 change)
6. Research 권고 스택 채택

**이해관계자**: 개발자(단독 작업, kim62210), 지인 사용자(미정 수, 수십 명 규모 가정), 관리자 계정 1개

## Goals / Non-Goals

**Goals**
- 단일 HTML → React/Vite/TS SPA로 전면 재구축 (기능 동등성 100%)
- 이메일/비밀번호 기반 회원가입·로그인 + 초대제 접근 제어
- react-konva 단일 씬 그래프로 캔버스 아키텍처 단순화
- 50+ 폰트 **전수 유지**하면서 LCP 개선(동적 로드)
- WASM 배경 제거 성능 극대화 (Cross-Origin Isolation으로 멀티스레드 + SIMD, 향후 WebGPU 확장 여지)
- PWA(오프라인) + 모바일 최적화
- 기존 localStorage 프리셋 자동 서버 마이그레이션

**Non-Goals**
- 디자인 리뉴얼(색상 팔레트, 컴포넌트 스타일 개편) — 후속 change
- 데스크톱 앱(Tauri/Electron) 패키징
- 관리자 콘솔 풀 기능(가입 승인 외 통계/모더레이션)
- 공개 URL 공유/소셜 기능
- SEO 최적화(서비스 성격상 불필요)
- IE/구형 Safari/Firefox/Edge Legacy 공식 지원

## Decisions

### D1. 프레임워크: React 19.2 + Vite 8 SPA
- **선택**: React 19.2 + Vite 8(Rolldown) + TypeScript 5.8
- **대안**: Next.js 16(App Router), SvelteKit, Nuxt
- **근거**: SSR/SSG 이점 없음(전적 클라이언트 처리), 이미지 에디터용 캔버스 라이브러리 React 바인딩 생태계가 가장 성숙. Vite 8 Rolldown으로 빌드 속도 최상. 단순성 = 유지보수성

### D2. 캔버스: react-konva 단일 씬 그래프
- **선택**: Konva 10 + react-konva 19
- **대안**: Fabric.js 7(React 공식 바인딩 없음), PixiJS v8 + pixi-react v8(과한 스펙)
- **근거**: 현재 "HTMLCanvas + DOM 오버레이" 구조는 좌표 변환/이벤트 중복/저장 시 역변환 로직이 복잡. Konva `Stage/Layer/Node` 선언적 모델로 텍스트·스티커·사진레이어·그리기를 단일 씬으로 통일하면 드래그/선택/스냅/export가 단순해짐
- **트레이드오프**: 기존 `drawCanvas`(모자이크/블러 픽셀 조작)는 Konva `Shape` + `sceneFunc` 커스텀 그리기로 이식 필요 → 초기 학습 비용

### D3. 상태관리: Zustand + Immer + temporal
- **선택**: Zustand + Immer 미들웨어 + `zundo`(temporal)로 undo/redo
- **대안**: Jotai(atom 단위), Redux Toolkit, Valtio
- **근거**: 단순성·번들 경량(~3KB)·실전 검증·Immer로 canvas 상태 mutate 코드 직관적. zundo로 탭별 undo 스택 통일(현재는 사진편집 탭만 undo 지원 → 전 탭 확장)
- **구조**: `editorStore`, `collageStore`, `photoboothStore`, `storyStore`, `authStore`, `presetStore`

### D4. 인증 백엔드 아키텍처
- **선택**: **Hono + Cloudflare Workers + D1(SQLite) + better-auth** 조합
- **대안1**: FastAPI + PostgreSQL on Fly.io
- **대안2**: Supabase (turn-key but vendor lock-in)
- **대안3**: NextAuth.js + 별도 DB
- **근거**:
  - 단일 배포 타겟(Cloudflare)으로 인프라 단순화 + 무료 tier 관대
  - `better-auth`는 이메일/비밀번호, 세션, 이메일 인증, 비밀번호 재설정 전부 제공
  - D1은 SQLite 호환 → 로컬 개발 쉬움
  - Hono는 Cloudflare Workers 런타임에 최적화
- **대체 옵션**: 사용자가 원하면 Python(FastAPI) + Postgres로 전환 가능 (사용자 기존 Python 경험 활용 가능)

### D5. 초대제 접근 제어
- **선택**: **초대 코드(invite code) 방식 + 관리자 계정 승인**
  - 관리자가 대시보드 또는 CLI로 1회용 초대 코드 발급
  - 가입 시 초대 코드 필수 입력 → 검증 성공 시만 계정 생성
  - 관리자 승인 모드(추가 옵션): `pending → approved → active` 상태 전이
- **대안**: 이메일 allowlist, Magic Link 기반 초대 링크
- **근거**: 지인 수십 명 규모 가정 시 초대 코드가 UX 단순하고 관리 용이. 악용 방지 위해 1회용 + 만료 시간(7일) 설정

### D6. 폰트 로딩 전략 (50+ 전수 유지)
- **선택**: **하이브리드 전략**
  - Pretendard(주 UI 폰트): `@fontsource-variable/pretendard` self-host + `<link rel="preload">`
  - 나머지 49종: **FontFace API 동적 로드** (select 선택 시점 또는 텍스트 레이어 추가 시에만 fetch), Service Worker Cache-First
  - 폰트 메타데이터는 `src/lib/fontRegistry.ts`에 `{ family, weight, url, source }` 구조로 관리
- **근거**: 32개 `<link>` HEAD 로드는 LCP 블로킹 원인. 실제 사용자가 동시에 쓰는 폰트는 소수 → 동적 로드로 초기 요청 0건
- **트레이드오프**: 첫 폰트 선택 시 로딩 지연(200~500ms 예상) → preview에 `font-display: swap` + 스켈레톤 처리

### D7. 배경 제거 라이브러리 결정
- **선택 (기본)**: `@imgly/background-removal@latest`
  - self-host WASM 파일(`public/imgly/`), `publicPath` 명시
  - dynamic import + `preload(config)` on idle
  - Cross-Origin Isolation 헤더 필수(Cloudflare Pages `_headers`)
- **주의**: AGPL-3.0 → 지인 비공개 서비스는 "배포(distribution)" 요건 미충족 여지 있음. 만약 공개 혹은 확장 시 **`@huggingface/transformers` + RMBG-1.4(Apache-2.0)로 교체** (라이브러리 추상화 레이어 `src/lib/bgRemoval.ts`로 결합도 최소화)
- **대안**: `transformers.js` 처음부터 사용(라이선스 안전), `@mediapipe/selfie_segmentation`(인물 특화)

### D8. 스타일링: Tailwind 4.1 + CSS Modules + shadcn/ui
- **선택**:
  - Tailwind 4.1(Oxide, CSS-first) → 유틸리티 클래스
  - CSS Modules → 복잡 커스텀 스타일(캔버스 오버레이, 드래그 핸들 등)
  - shadcn/ui → Dialog, Slider, Select, Toggle, Tabs 등 표준 UI
- **근거**: 현재 HTML 인라인 `style=""` + 전역 CSS 남용 → 유틸리티 + 컴포넌트 스코프로 정리. 디자인 토큰(`#e91e8c` 등)은 `@theme` 디렉티브에 CSS 변수로 추출

### D9. 배포 인프라
- **선택**:
  - **프론트**: Cloudflare Pages (SPA 정적 배포)
  - **백엔드**: Cloudflare Workers (Hono) + D1 + R2(사용자 업로드 파일 — MVP 이후)
  - **도메인**: 사용자 소유 도메인 또는 `chaelee-photo.pages.dev` 서브도메인
  - **이메일**: Resend (비밀번호 재설정·가입 확인)
- **보안 헤더**: Cloudflare Pages `_headers` 파일에
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Cross-Origin-Embedder-Policy: require-corp`
  - `Content-Security-Policy: ...`
  - `X-Frame-Options: DENY`

### D10. 모바일 최적화
- 뷰포트: `width=device-width, initial-scale=1` (기존 유지)
- 터치 이벤트: react-konva 네이티브 터치 지원 활용. 롱프레스는 `use-long-press` 훅
- 반응형 브레이크포인트: Tailwind 기본 (`sm` 640, `md` 768, `lg` 1024)
- 사이드바/메인 레이아웃: 모바일 `flex-direction: column`, `bottom sheet` 패턴으로 도구 패널 전환 고려
- iOS Safari: `100vh` 대신 `100dvh` 사용(주소바 높이 반영), `touch-action: none` 캔버스에 설정
- **예상 목표**: Lighthouse Mobile 80+ / 데스크톱 95+

### D11. PWA
- vite-plugin-pwa + Workbox 7
- 전략:
  - 앱 셸(HTML/CSS/JS): `NetworkFirst`
  - 폰트: `CacheFirst` (1년 immutable)
  - WASM 모델 파일: `CacheFirst` (30일)
  - 사용자 업로드 이미지: 캐시 안 함(메모리 유지)
- `injectManifest` 전략으로 WASM 캐시 제어
- 오프라인 시: 편집은 가능, 로그인/프리셋 동기화는 온라인 복귀 시 재시도

### D12. 데이터 모델 (서버)
```
User {
  id: uuid
  email: string (unique)
  passwordHash: string (argon2)
  nickname: string
  status: 'pending' | 'active' | 'suspended'
  createdAt, updatedAt, lastLoginAt
}

InviteCode {
  code: string (unique, 12자)
  issuedBy: userId (admin)
  usedBy: userId | null
  expiresAt: datetime
  createdAt: datetime
}

Preset {
  id: uuid
  userId: uuid
  type: 'filter' | 'text'
  name: string
  data: json
  createdAt, updatedAt
}

Session {
  id: uuid
  userId: uuid
  tokenHash: string
  expiresAt: datetime
  userAgent, ip
}
```

### D13. API 설계 (요약)
```
POST   /api/v1/auth/signup          { email, password, nickname, inviteCode }
POST   /api/v1/auth/login           { email, password } → { accessToken, refreshToken }
POST   /api/v1/auth/refresh         { refreshToken }
POST   /api/v1/auth/logout
POST   /api/v1/auth/password/reset  { email }
POST   /api/v1/auth/password/confirm { token, newPassword }
GET    /api/v1/me
GET    /api/v1/presets?type=filter|text
POST   /api/v1/presets
PATCH  /api/v1/presets/:id
DELETE /api/v1/presets/:id

# 관리자 전용
GET    /api/v1/admin/invites
POST   /api/v1/admin/invites        { expiresInDays }
```
응답 스키마: `{ data, error: { code, detail } }` 통일

### D14. 빌드·품질
- 패키지 매니저: **pnpm**(workspaces로 frontend/backend 모노레포 고려)
- 린트/포맷: **Biome v2** (ESLint+Prettier 대체)
- 테스트: **Vitest** + **React Testing Library** + **Playwright**(E2E)
- 타입체크: TS strict mode
- CI: GitHub Actions — lint → type → test → build → deploy (Cloudflare Pages/Workers)
- Pre-commit: Husky + lint-staged로 Biome 자동

### D15. 관리자 계정 부트스트랩
- 초기 관리자 계정은 **환경변수 + seed 스크립트**로 부트스트랩
  - `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD` → 최초 배포 시 1회 seed
  - 관리자 로그인 후 비밀번호 즉시 변경 강제
- 관리자 UI는 MVP에서 별도 페이지(`/admin`) 최소 구현: 초대 코드 발급·목록

## Risks / Trade-offs

| # | Risk | Mitigation |
|---|------|-----------|
| R1 | **@imgly AGPL 라이선스** — 지인 대상이어도 호스팅 시점에서 "공중에 네트워크 제공" 해석 여지 | MVP 기본: 유지. 추상화 레이어(`bgRemoval.ts`)로 분리 → 필요시 `transformers.js` 교체 ≤1일 |
| R2 | **Konva 단일 씬 통일로 예상 외 복잡도** (그리기 레이어·모자이크·블러) | Phase 2 착수 전 **작은 POC**(텍스트·스티커·모자이크 통합 데모) 1일 투자해 검증 |
| R3 | **Cross-Origin Isolation 헤더로 서드파티 리소스 차단** (예: Google Fonts) | 자체 호스팅 폰트 + `crossorigin` 속성 명시. CDN 이미지는 `img` 태그 `crossorigin="anonymous"` |
| R4 | **50+ 폰트 동적 로드 시 첫 선택 지연** | preload 리스트를 세션 최근 사용 폰트로 자동 갱신(localStorage), `font-display: swap` + 스켈레톤 |
| R5 | **WASM 모델 40~80MB 캐시로 모바일 저장소 부담** | 모델을 `small`로 기본값 설정 + 사용자 설정에서 `medium` 선택 가능 |
| R6 | **기존 localStorage 프리셋 손실** | 로그인 후 첫 접속 시 자동 감지 → 서버 업로드 동의 모달. 미로그인 시는 LocalStorage 유지 |
| R7 | **iOS Safari canvas 메모리 제한** (대용량 이미지에서 크래시) | 업로드 시 최대 변장 4096px 리사이즈 + `createImageBitmap` 활용 |
| R8 | **백엔드 신설로 인한 운영 복잡도** | Cloudflare Workers + D1로 인프라 단순화, 모니터링은 Cloudflare 기본 Analytics |
| R9 | **초대 코드 유출** | 1회용 + 만료 + rate-limit(코드 검증 5회/IP/시간), 관리자 대시보드에서 사용 이력 조회 |
| R10 | **Biome 플러그인 부족** (일부 ESLint 플러그인 대체 불가) | 필요 시 부분적으로 ESLint 병행 가능하나, 현 스코프에선 Biome 단일로 시작 |
| R11 | **TypeScript 마이그레이션 시간 소요** | `engine/` 로직만 strict, UI 컴포넌트는 점진적으로 타입 강화 |
| R12 | **Cloudflare Workers 콜드스타트 / D1 지연** | 지인 수십 명 규모라 무시 가능. 스케일 시 Hyperdrive 또는 Fly.io 전환 |

## Migration Plan

**배포 순서 (Phase 4 중 세부)**:
1. 백엔드 배포 → 도메인 연결 → 관리자 시드
2. 프론트 preview 배포 → 내부 smoke 테스트
3. 관리자가 초대 코드 N개 발급 → 지인 공유
4. 프로덕션 배포 + 모니터링 1주

**롤백**: 프론트는 Cloudflare Pages 이전 배포로 원클릭 롤백. 백엔드는 Workers 버전 롤백 + D1 마이그레이션은 설계상 backward-compat 유지

**기존 데이터 마이그레이션**:
- 현 `cherry_filter_presets`, `cherry_text_presets` localStorage 키 → 로그인 시 감지 → 서버 업로드 모달("기존 프리셋을 내 계정에 저장할까요?")
- 완료 후 localStorage에서 제거(사용자 선택에 따라)

## Open Questions

1. **백엔드 스택 최종 확정**: Cloudflare Workers + Hono vs FastAPI + Postgres — 현재 D4 선택지로 제안. 사용자 결정 필요
2. **관리자 계정 수**: 1명(본인)인지 공동 관리자가 있는지
3. **도메인**: 별도 도메인 보유 여부 (없으면 `*.pages.dev` 시작)
4. **이메일 발송 서비스**: Resend vs Postmark vs AWS SES — 비용·한도 판단 필요(초기 Resend 무료 tier 충분 예상)
5. **프리미엄/결제 계획 유무**: 지인 대상이라도 용량 제한 등 필요 여부
6. **최대 이미지 크기 정책**: 모바일 메모리 보호를 위한 업로드 제한 (제안: 20MB, 최대 변장 4096px)
7. **초대 코드 UI**: 관리자 CLI vs `/admin` 페이지 — CLI가 더 빠르나 웹 UI가 사용 편리
