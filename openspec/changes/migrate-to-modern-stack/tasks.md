## 1. 프로젝트 스캐폴딩 및 기반 설정

- [x] 1.1 pnpm workspace 모노레포 루트 초기화(`apps/web`, `apps/api`, `packages/shared-types`)
- [x] 1.2 `apps/web`: Vite 8 + React 19.2 + TypeScript 5.8 스캐폴딩 (`pnpm create vite`)
- [x] 1.3 `tsconfig.json` strict + `moduleResolution: "bundler"` 설정
- [x] 1.4 Biome v2 설치·설정(`biome.json`), 기본 룰 활성화
- [x] 1.5 Tailwind CSS 4.1 설치, `@theme` 디렉티브로 디자인 토큰(`--color-primary: #e91e8c` 등) 추출
- [x] 1.6 shadcn/ui 초기 설정 + Dialog/Slider/Select/Tabs/Toggle 컴포넌트 추가
- [x] 1.7 Husky + lint-staged 세팅(pre-commit에 Biome 포맷·린트)
- [x] 1.8 Vitest + React Testing Library 설정, 샘플 테스트 1개
- [x] 1.9 GitHub Actions: lint → type → test → build 워크플로 작성
- [x] 1.10 `.env.example` 작성 (`VITE_API_BASE_URL` 등)

## 2. 백엔드 스캐폴딩 (Cloudflare Workers + Hono + D1)

- [x] 2.1 `apps/api`: Hono + Cloudflare Workers 템플릿 초기화 (`wrangler init`)
- [x] 2.2 D1 데이터베이스 생성, `wrangler.toml` 바인딩
- [x] 2.3 Drizzle ORM 설정 + 마이그레이션 도구 연결
- [x] 2.4 스키마 정의: `users`, `sessions`, `invite_codes`, `presets` 테이블
- [x] 2.5 초기 마이그레이션 스크립트 생성·적용
- [x] 2.6 better-auth 통합 (이메일/비밀번호 provider)
- [x] 2.7 공통 에러 응답 스키마 `{ data, error: { code, detail } }` 미들웨어
- [x] 2.8 Rate limit 미들웨어 (IP 기반, Cloudflare KV 또는 D1)
- [x] 2.9 argon2 비밀번호 해시 유틸 (`@node-rs/argon2` WASM 버전)
- [x] 2.10 `packages/shared-types`에 API 요청·응답 타입 정의 및 공유

## 3. 인증 API 구현 (auth 스펙)

- [x] 3.1 `POST /api/v1/auth/signup` — 초대 코드 검증 + 이메일 unique + 비밀번호 검증 + 계정 생성
- [x] 3.2 `POST /api/v1/auth/login` — 자격 검증, accessToken(15m)/refreshToken(30d) 발급
- [x] 3.3 `POST /api/v1/auth/refresh` — refreshToken 회전(rotation) 포함
- [x] 3.4 `POST /api/v1/auth/logout` — Session 레코드 무효화
- [x] 3.5 `POST /api/v1/auth/password/reset` — 1h 유효 토큰 생성 + Resend 이메일 발송
- [x] 3.6 `POST /api/v1/auth/password/confirm` — 토큰 검증 + 기존 세션 전체 무효화
- [x] 3.7 로그인 실패·초대 코드 brute-force rate limit 적용 및 통합 테스트
- [x] 3.8 `GET /api/v1/me`, `PATCH /api/v1/me` (닉네임 변경), `DELETE /api/v1/me` 구현
- [x] 3.9 관리자 전용 미들웨어 + `POST /api/v1/admin/invites`, `GET /api/v1/admin/invites`
- [x] 3.10 관리자 계정 부트스트랩 스크립트 (`pnpm --filter api seed:admin`)
- [x] 3.11 Vitest 통합 테스트 작성 (Miniflare 또는 로컬 D1)

## 4. 프론트엔드 인증 흐름

- [x] 4.1 `src/lib/apiClient.ts` — accessToken 자동 부착, 401 시 refresh 재시도 로직
- [x] 4.2 `src/stores/authStore.ts` (Zustand) — user, tokens, status
- [x] 4.3 `SignupPage` — 초대 코드·이메일·비밀번호·닉네임 폼 + validation
- [x] 4.4 `LoginPage` — 이메일·비밀번호 폼 + 비밀번호 찾기 링크
- [x] 4.5 `PasswordResetRequestPage`, `PasswordResetConfirmPage`
- [x] 4.6 `ProtectedRoute` 컴포넌트 — 미로그인 시 `/login` 리다이렉트
- [x] 4.7 `AppHeader`에 프로필 메뉴 + 로그아웃 버튼
- [x] 4.8 React Router v7 라우팅 설정 (`/login`, `/signup`, `/app/*`)
- [x] 4.9 토큰을 **메모리 + httpOnly 쿠키 하이브리드** 또는 순수 Bearer + sessionStorage 방식 결정 후 구현
- [x] 4.10 인증 상태에 따른 최상위 레이아웃 분기

## 5. Core 편집 엔진 (`src/engine/`)

- [x] 5.1 `filters.ts` — 11종 필터 프리셋 매핑 + 10종 수동 보정 적용 함수 (원본 HTML 로직 포팅)
- [x] 5.2 `imageProcessing.ts` — 회전·반전·비율 변환·크롭 함수
- [x] 5.3 `textRenderer.ts` — DOM 텍스트 → Canvas 그리기 (그림자·테두리·글로우·배경박스 포함)
- [x] 5.4 `canvasRenderer.ts` — export 전용 오프스크린 렌더러 (원본 해상도 스케일 역산)
- [x] 5.5 엔진 함수 전부에 Vitest 단위 테스트 (픽셀 비교 포함)
- [x] 5.6 `types/editor.ts` — `Layer`, `TextLayer`, `StickerLayer`, `PhotoLayer`, `FilterState`, `CropRect` 타입

## 6. Konva POC (위험 완화)

- [x] 6.1 **react-konva POC**: 배경 이미지 + 텍스트 + 이미지 레이어 + 모자이크 커스텀 Shape + 스냅 가이드 데모 구축
- [ ] 6.2 POC로 드래그 이벤트/좌표 변환/export 왕복 검증
- [ ] 6.3 결과 평가 후 본 구현 방향 확정 또는 대안(Fabric.js 등) 재선택

## 7. 에디터 컴포넌트 — 사진 편집 탭 (photo-editor-core)

- [x] 7.1 `stores/editorStore.ts` (zustand + immer + zundo) — filterState, texts, shapes, photoLayers, drawData, cropRect, selectedIndex
- [x] 7.2 `EditorCanvas` — react-konva `Stage` + Layer 구조, 이미지 · 텍스트 · 스티커 · 사진레이어 · 그리기 통합
- [x] 7.3 `FilterPanel` — 11종 필터 선택 + 10종 슬라이더 (성능: 16ms 재렌더 목표)
- [x] 7.4 `CropPanel` + 오버레이 — 자유/고정 비율, 확정 시 좌표 변환
- [x] 7.5 `TextPanel` — 폰트(FontSelector), 크기·회전·색상·정렬·굵게·기울임·그림자·테두리·글로우·배경박스
- [x] 7.6 `StickerPanel` — 32종 이모지 팔레트 + 이미지 업로드 스티커
- [x] 7.7 `LayerPanel` — 다중 사진 레이어 drag/scale/opacity
- [x] 7.8 `DrawPanel` + 그리기 로직 — 펜/모자이크/블러 (Konva 커스텀 Shape 또는 별도 Layer)
- [x] 7.9 `WatermarkPanel` — 텍스트/크기/투명도/색상/위치 7종/타일
- [x] 7.10 `EyedropperTool` — 픽셀 RGB 추출 → 텍스트 색상 적용
- [x] 7.11 `useUndoRedo` 훅 — `Ctrl/Cmd+Z`, `Cmd+Shift+Z` 바인딩, 30단계 제한
- [x] 7.12 `SnapGuides` — 드래그 중 8px 스냅 + 가이드선 표시, `requestAnimationFrame` 최적화
- [x] 7.13 회전/반전/비율 변환 버튼 구현
- [x] 7.14 테두리·폴라로이드 프레임 구현
- [x] 7.15 배치 편집 지원 (`batchPhotos` 구조 + 사진 전환 시 상태 저장·복원)

## 8. 콜라주 탭 (collage-editor)

- [x] 8.1 `stores/collageStore.ts` — layoutId, ratioId, colRatios, slotImgs, slotFilters, gap, radius, bg
- [x] 8.2 `CollageLayoutPicker` — 8 비율 × 12 레이아웃 그리드
- [x] 8.3 `CollageSlot` — 슬롯 내 이미지 드래그·스케일·슬롯별 필터·롱프레스 메뉴
- [x] 8.4 `CollageCanvas` — react-konva Group/Clip 기반 슬롯 렌더링
- [x] 8.5 전역 속성 (간격·둥글기·배경색·분할 비율 슬라이더)
- [x] 8.6 "사진편집으로 보내기" — 원본 해상도 병합 후 editorStore에 로드 + 탭 전환

## 9. 포토부스 탭 (photobooth-editor)

- [x] 9.1 `stores/photoboothStore.ts`
- [x] 9.2 `PhotoboothEditor` — 4컷/8컷 레이아웃 + 프레임 색상(프리셋 3 + 커스텀)
- [x] 9.3 사진 선택 후 슬롯 클릭 배치 + 더블클릭 제거
- [x] 9.4 날짜 표시(자동/수동)
- [x] 9.5 1200px 폭 export 보장

## 10. 인스타 스토리 탭 (story-editor)

- [x] 10.1 `stores/storyStore.ts`
- [x] 10.2 `StoryEditor` — 6 템플릿 + 드래그앤드롭 슬롯 채우기
- [x] 10.3 상단·하단 텍스트, 배경색, 둥글기
- [x] 10.4 1080×1920 고정 export

## 11. 폰트 레지스트리 (font-registry)

- [x] 11.1 `src/lib/fontRegistry.ts` — 50종 폰트 메타데이터 (기존 HTML 링크 전수 이관)
- [x] 11.2 `useFontLoader` 훅 — FontFace API로 동적 로드 + 캐시 Set
- [x] 11.3 `FontSelector` 컴포넌트 — family별 미리보기 텍스트 렌더링
- [x] 11.4 Pretendard self-host (`@fontsource-variable/pretendard`) + `<link rel="preload">`
- [x] 11.5 `font-display: swap` 전역 적용 확인
- [x] 11.6 최근 사용 폰트 5종 localStorage 저장 + idle preload

## 12. 배경 제거 (background-removal)

- [x] 12.1 `src/lib/bgRemoval.ts` 추상화 레이어 (provider enum: `imgly | transformers`)
- [ ] 12.2 `@imgly/background-removal` 설치 + WASM 모델 `public/imgly/`로 self-host
- [ ] 12.3 Vite 설정: `optimizeDeps.exclude`, `publicPath` 지정
- [x] 12.4 Cloudflare Pages `_headers` 파일 — COOP/COEP 설정
- [x] 12.5 `useBackgroundRemoval` 훅 — dynamic import + 진행률 콜백 + 취소(AbortController)
- [ ] 12.6 `BgRemovePanel` UI — 진행률 모달, 취소 버튼, 실패 시 토스트
- [ ] 12.7 Idle preload (`requestIdleCallback` + `preload(config)`)
- [x] 12.8 `self.crossOriginIsolated === false` 감지 시 경고 토스트 1회 표시
- [ ] 12.9 `transformers.js` + RMBG-1.4 대체 구현 (주석 처리된 옵션으로 준비)

## 13. 프리셋 관리 (preset-management)

- [x] 13.1 `stores/presetStore.ts` — 로컬 상태 + 서버 동기화 큐
- [ ] 13.2 프론트: `GET/POST/PATCH/DELETE /api/v1/presets` 호출 함수
- [ ] 13.3 백엔드: Preset CRUD 엔드포인트 + 타입별 50개 제한 검증
- [x] 13.4 레거시 `cherry_filter_presets`/`cherry_text_presets` 감지·마이그레이션 모달
- [x] 13.5 오프라인 시 IndexedDB 대기 큐 + 온라인 복귀 재시도
- [x] 13.6 통합 테스트 (저장 → 재로드 → 적용)

## 14. Export 엔진 (export-engine)

- [x] 14.1 `src/engine/exportRenderer.ts` — OffscreenCanvas 우선 사용, fallback 임시 canvas
- [x] 14.2 PNG/JPEG 포맷 선택 + 품질 슬라이더
- [x] 14.3 파일명 규칙 `chaelee_YYYYMMDD_HHmmss_<type>.<ext>` 유틸
- [x] 14.4 배치 export → JSZip으로 ZIP 묶음 다운로드
- [x] 14.5 `URL.revokeObjectURL` cleanup 보장
- [ ] 14.6 각 탭별 export 경로(사진/콜라주/포토부스/스토리) 통합 테스트

## 15. PWA (pwa-offline)

- [ ] 15.1 `vite-plugin-pwa` 설치 + `injectManifest` 전략 설정
- [x] 15.2 manifest 작성 (아이콘 192·512, theme/background color, start_url)
- [x] 15.3 `src/sw.ts` — Workbox routing: HTML NetworkFirst, 폰트/WASM CacheFirst
- [x] 15.4 업로드 blob URL 요청 제외 규칙
- [x] 15.5 업데이트 알림 토스트 + `skipWaiting` + 리로드
- [ ] 15.6 Lighthouse PWA 감사 통과 확인

## 16. 모바일 최적화

- [ ] 16.1 `100dvh` + `touch-action: none` 캔버스 설정
- [ ] 16.2 반응형 레이아웃 (Tailwind `md:` 기준 사이드바 bottom sheet 전환)
- [ ] 16.3 터치 드래그/스케일 react-konva 테스트 (iOS Safari, Android Chrome)
- [ ] 16.4 콜라주 롱프레스(600ms) 액션 메뉴 구현
- [ ] 16.5 큰 이미지 업로드 시 자동 리사이즈 (최대 변 4096px, `createImageBitmap` 활용)
- [ ] 16.6 실기기 QA 체크리스트 작성·수행

## 17. 보안 및 헤더

- [x] 17.1 Cloudflare Pages `_headers`:
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Cross-Origin-Embedder-Policy: require-corp`
  - `Content-Security-Policy` (script-src, style-src, img-src, connect-src, frame-ancestors 'none')
  - `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`
- [ ] 17.2 백엔드 CORS: 프론트 도메인 allowlist만 허용
- [ ] 17.3 토큰 저장 전략 확정 + 구현 (XSS/CSRF 방어)
- [ ] 17.4 이메일 enumeration 방지 응답 통일 (로그인·재설정)
- [ ] 17.5 세션 device metadata(UA, IP) 로깅 및 관리자 조회

## 18. 성능 측정 및 최적화

- [ ] 18.1 Lighthouse Mobile/Desktop 측정 — 목표 Mobile 80+, Desktop 95+
- [ ] 18.2 `web-vitals` 라이브러리로 LCP/CLS/INP 수집 (개발 빌드)
- [ ] 18.3 번들 분석 (`rollup-plugin-visualizer`) → 200KB 이상 청크 점검
- [ ] 18.4 이미지 처리 성능 테스트 (1920×1080, 4000×3000 기준 필터 재렌더 ≤ 16ms 목표)
- [ ] 18.5 배경 제거 5초 이내(비 WebGPU) 목표 검증
- [ ] 18.6 필요 시 Web Worker 분리 (필터 연산, 텍스트 측정)

## 19. 배포 파이프라인

- [ ] 19.1 Cloudflare Pages 프로젝트 연결 + 커스텀 도메인(또는 `*.pages.dev`)
- [ ] 19.2 Cloudflare Workers 배포 (`wrangler deploy`) + 환경변수 시크릿 주입
- [ ] 19.3 D1 프로덕션 마이그레이션 적용
- [ ] 19.4 Resend 도메인 인증 + 비밀번호 재설정 이메일 템플릿
- [ ] 19.5 GitHub Actions 배포 잡 — main push 시 자동 배포
- [ ] 19.6 첫 관리자 seed 실행 + 비밀번호 즉시 변경
- [ ] 19.7 초대 코드 5개 발급 후 내부 smoke 테스트

## 20. 문서 및 마무리

- [ ] 20.1 README.md — 개발 환경 구축, 실행, 배포 방법
- [ ] 20.2 `CONTRIBUTING.md` — 브랜치 규칙, 커밋 컨벤션
- [ ] 20.3 사용자 대상 간단 안내(로그인/초대 코드 설명) 페이지
- [ ] 20.4 원본 `채리_포토에디터.html`을 `archive/` 폴더로 이동 (참조용 보존)
- [ ] 20.5 최종 QA 체크리스트 전체 돌리기 (기능 동등성 확인)
- [ ] 20.6 지인 5명에게 초대 코드 배포 + 피드백 수집 기간 1주
- [ ] 20.7 피드백 반영 후 후속 change(`redesign-ui`, `admin-dashboard` 등) 제안
