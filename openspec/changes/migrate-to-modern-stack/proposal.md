## Why

현재 채리 포토에디터는 2608줄·161KB 단일 HTML 파일로, 35+ 전역 변수 기반의 절차형 JS에 `<head>` 안에 32개 외부 폰트 CDN을 직접 나열하는 구조다. 기능은 풍부(콜라주/사진편집/포토부스/스토리 4개 모드, 50+ 기능)하지만 유지보수·확장·성능·인증 측면에서 한계에 도달했다. 소수 지인이 쓰도록 **인증 기반 접근**을 도입하면서, 동시에 모던 프론트엔드 스택(React 19.2 + Vite 8 + Konva)으로 전면 재구축해 코드 구조·빌드·배포·PWA·성능을 근본적으로 개선한다.

## What Changes

- **BREAKING**: 단일 HTML 파일 아키텍처 폐기 → React 19.2 + Vite 8 + TypeScript 5.8 기반 SPA
- **BREAKING**: 하드코딩 비밀번호(`'1206'`) 폐기 → 이메일/비밀번호 기반 회원가입·로그인으로 대체 (백엔드 신설)
- **BREAKING**: 소수 지인 전용(Closed Beta) 정책: 초대 코드 또는 관리자 승인 기반 가입 제한
- 캔버스-DOM 이중 렌더링 구조 → **react-konva 단일 씬 그래프**로 통일
- 전역 변수 기반 상태 → **Zustand + Immer** 스토어 (+ `temporal` 미들웨어로 전 탭 undo/redo)
- `@imgly/background-removal` dynamic import + Web Worker + self-host WASM, Cross-Origin Isolation 헤더 적용
- 32개 폰트 CDN HEAD 링크 폐기 → 핵심 UI 폰트 1개(Pretendard) self-host preload + **50종 한국 폰트는 FontFace API 동적 로드**로 교체 (**기존 50+ 폰트 전수 유지**)
- 디자인은 **현행 UI 픽셀 단위 유지**(리디자인은 별도 후속 작업), Tailwind 4.1 + CSS Modules로 재구성
- **Chrome(데스크톱) + 모바일 Safari/Chrome** 타겟. 그 외는 best-effort
- **PWA 지원**: vite-plugin-pwa + Workbox 7로 오프라인 캐시, WASM·폰트 Cache-First
- **백엔드 신설**: 인증(JWT 또는 세션) + 사용자 프리셋/배경제거 잡 로깅용 API
- **배포**: 프론트 Cloudflare Pages, 백엔드 Cloudflare Workers 또는 Fly.io(선택)
- Biome v2 린트/포맷, pnpm 패키지 매니저, GitHub Actions CI

## Capabilities

### New Capabilities

- `auth`: 이메일/비밀번호 기반 회원가입·로그인, 초대 코드 검증, JWT 발급·갱신, 비밀번호 재설정, 로그아웃
- `user-profile`: 사용자 기본 프로필(닉네임, 이메일), 가입일, 마지막 접속
- `photo-editor-core`: 사진 편집 탭의 필터/보정/크롭/회전/뒤집기/텍스트/스티커/레이어/그리기/워터마크/스포이드/undo 전 기능 (기존 HTML의 사진편집 탭 포팅)
- `collage-editor`: 콜라주 탭(8 비율 × 12 레이아웃, 슬롯 내 이동·스케일·필터, 사진편집으로 전송)
- `photobooth-editor`: 포토부스 탭(4컷/8컷, 프레임 색상, 날짜 표시)
- `story-editor`: 인스타 스토리 탭(6 템플릿, 1080×1920 출력, 배경/둥글기/텍스트)
- `background-removal`: WASM 기반 배경 제거(Web Worker + Cross-Origin Isolation), 진행률 표시, self-host 모델
- `font-registry`: 50종 한국 폰트 메타데이터 + FontFace API 동적 로드 + 캐싱
- `preset-management`: 사용자별 필터·텍스트 스타일 프리셋 저장/불러오기/삭제 (로컬 + 서버 동기화)
- `export-engine`: 화면→원본 해상도 스케일 역산 후 PNG/JPEG export, 배치 저장 지원
- `pwa-offline`: Service Worker 기반 정적 자산·WASM·폰트 오프라인 캐시

### Modified Capabilities

(신규 프로젝트이므로 기존 specs가 없어 공란)

## Impact

**영향 범위**
- 코드: 단일 HTML 폐기 → 새 React 앱(`src/`)·백엔드(`server/` 또는 별도 레포) 신설
- 의존성 신규 추가: React 19, Vite 8, TypeScript 5.8, Konva 10, react-konva 19, Zustand, Immer, Tailwind 4.1, shadcn/ui, Biome, vite-plugin-pwa, `@imgly/background-removal` 또는 `@huggingface/transformers`(라이선스 결정 후)
- 인프라 신규 추가: 인증 백엔드(Cloudflare Workers + D1/R2 또는 Fly.io + Postgres), 이메일 발송(비밀번호 재설정용, Resend/Postmark)
- 배포 파이프라인: GitHub Actions → Cloudflare Pages(프론트) + Workers(백엔드) 자동 배포
- 보안: 하드코딩 비밀번호 제거, HTTPS 전용, httpOnly 쿠키 or Bearer 토큰, bcrypt/argon2 해시
- UX 유지: **픽셀 단위 현행 UI 유지**(추후 리디자인 포함한 후속 change에서 개선)
- 폰트 로딩 정책 전면 재설계: 32개 preload → 1개 preload + 49개 on-demand
- 기존 사용자 데이터: 현재는 localStorage 기반 프리셋만 존재 → 로그인 후 서버 마이그레이션 UX 제공

**예상 규모**: 단독 작업 기준 프론트 10~14일, 백엔드 3~5일, QA/배포 2~3일 = **총 15~22일**
