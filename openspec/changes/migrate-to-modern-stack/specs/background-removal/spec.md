## ADDED Requirements

### Requirement: WASM 기반 배경 제거
시스템은 WASM 기반 라이브러리(기본 `@imgly/background-removal`, 대체 `@huggingface/transformers` + RMBG-1.4)를 사용하여 이미지에서 배경을 제거할 수 있어야 한다(MUST).

#### Scenario: 배경 제거 성공
- **WHEN** 사용자가 "배경 제거" 버튼을 누르면
- **THEN** 시스템은 WASM 모델을 초기화(지연 로드)하고 현재 편집 이미지의 배경을 투명으로 대체한 결과를 캔버스에 반영한다

#### Scenario: 진행률 표시
- **WHEN** 배경 제거가 진행 중이면
- **THEN** 시스템은 0~100% 진행 바와 취소 버튼을 모달로 표시한다

#### Scenario: 취소
- **WHEN** 사용자가 진행 중 취소를 누르면
- **THEN** 시스템은 작업을 중단하고 캔버스 상태를 롤백한다

### Requirement: 라이브러리 추상화
시스템은 배경 제거 라이브러리를 `src/lib/bgRemoval.ts` 어댑터로 추상화하여 `imgly` ↔ `transformers.js` 간 교체를 1일 이내 작업으로 유지해야 한다(MUST).

#### Scenario: 구현 교체
- **WHEN** 환경변수 `BG_REMOVAL_PROVIDER`가 `transformers`로 설정되면
- **THEN** 시스템은 `@huggingface/transformers` 구현을 사용하고 UI 동작은 동일하다

### Requirement: 모델 및 WASM self-host
시스템은 WASM 런타임과 모델 파일을 자체 도메인에서 호스팅해야 한다(MUST). 외부 CDN 의존을 피한다.

#### Scenario: 모델 경로 설정
- **WHEN** 앱이 빌드되면
- **THEN** 시스템은 모델 파일을 `public/imgly/` 또는 `public/transformers/`에서 서빙하고 라이브러리에 `publicPath`를 명시한다

### Requirement: Cross-Origin Isolation
시스템은 멀티스레드 WASM + SIMD 실행을 위해 Cross-Origin-Opener-Policy/Cross-Origin-Embedder-Policy 헤더를 전송해야 한다(MUST).

#### Scenario: 헤더 검증
- **WHEN** 배포 후 최상위 HTML 응답을 검사하면
- **THEN** `Cross-Origin-Opener-Policy: same-origin`과 `Cross-Origin-Embedder-Policy: require-corp`가 존재한다

#### Scenario: 격리되지 않은 환경
- **WHEN** 브라우저 `self.crossOriginIsolated === false`이면
- **THEN** 시스템은 사용자에게 배경 제거가 느리게 동작할 수 있다는 경고를 1회 표시한다

### Requirement: 지연 로드 및 Preload
시스템은 배경 제거 코드·모델을 초기 진입 시점에 로드하지 않고 사용자가 기능 트리거 시 또는 idle 시점에 preload해야 한다(MUST).

#### Scenario: Dynamic import
- **WHEN** 앱이 로드된 시점에는
- **THEN** 시스템은 배경 제거 라이브러리 번들을 포함하지 않는다(lazy chunk)

#### Scenario: Idle preload
- **WHEN** 앱 로드 후 `requestIdleCallback` 타이밍이 발생하면
- **THEN** 시스템은 모델 파일을 백그라운드에서 prefetch한다

### Requirement: 성능 목표
배경 제거 처리 시간은 Cross-Origin Isolation이 활성화된 최신 Chrome 데스크톱 환경에서 1920×1080 이미지 기준 5초 이내여야 한다(MUST).

#### Scenario: 성능 측정
- **WHEN** 성능 테스트로 1920×1080 이미지 처리 시간을 측정하면
- **THEN** 중앙값은 5000ms 미만이다(WebGPU 미지원 환경 기준, 지원 환경은 1000ms 미만 목표)
