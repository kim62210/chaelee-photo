## ADDED Requirements

### Requirement: 50종 폰트 메타데이터 관리
시스템은 `src/lib/fontRegistry.ts`에 기존 HTML이 제공하던 50종 이상의 한국 폰트 메타데이터(family, weight 배열, url, source, sample 텍스트)를 유지해야 한다(MUST).

#### Scenario: 폰트 목록 조회
- **WHEN** TextPanel이 폰트 selector를 렌더링하면
- **THEN** 시스템은 fontRegistry로부터 폰트 family 목록을 반환하고 각 항목을 해당 family로 스타일된 미리보기 텍스트로 표시한다

#### Scenario: 기존 폰트 전수 유지
- **WHEN** fontRegistry 항목 수를 확인하면
- **THEN** 기존 HTML에 있던 폰트 50종 이상이 동일한 family 이름으로 존재한다

### Requirement: 동적 폰트 로드 (FontFace API)
시스템은 폰트를 초기 HEAD에 나열하지 않고 사용자가 선택·적용할 시점에 FontFace API로 동적 로드해야 한다(MUST).

#### Scenario: 폰트 첫 사용
- **WHEN** 사용자가 이전에 사용한 적 없는 폰트를 선택하면
- **THEN** 시스템은 해당 폰트 파일을 fetch하고 `document.fonts.add()`로 등록한 뒤 텍스트에 적용한다

#### Scenario: 폰트 재사용
- **WHEN** 사용자가 이미 로드된 폰트를 다시 선택하면
- **THEN** 시스템은 네트워크 요청 없이 즉시 적용한다

#### Scenario: 로드 실패
- **WHEN** 폰트 파일 fetch가 실패하면
- **THEN** 시스템은 기본 폰트로 대체하고 토스트로 실패를 알린다

### Requirement: 핵심 UI 폰트 Preload
시스템은 Pretendard 1종을 self-host + preload하여 초기 UI 렌더링 지연을 최소화해야 한다(MUST).

#### Scenario: Preload 태그 확인
- **WHEN** 빌드된 `index.html`을 검사하면
- **THEN** `<link rel="preload" as="font" crossorigin>` 태그가 Pretendard Regular/Bold에 대해 정확히 존재한다

### Requirement: font-display: swap 적용
모든 동적 로드 폰트는 `font-display: swap`으로 등록되어야 한다(MUST). 이는 FOIT 방지를 위함.

#### Scenario: FontFace 생성
- **WHEN** 시스템이 FontFace 인스턴스를 생성하면
- **THEN** `{ display: 'swap' }` 옵션을 반드시 포함한다

### Requirement: 폰트 캐시 (Service Worker)
시스템은 Service Worker를 통해 폰트 파일을 Cache-First 전략으로 1년간 캐시해야 한다(MUST).

#### Scenario: 두 번째 접속
- **WHEN** 이미 폰트를 한 번 로드한 사용자가 재방문하면
- **THEN** 시스템은 네트워크 요청 없이 Service Worker 캐시에서 폰트를 서빙한다

### Requirement: 최근 사용 폰트 추적
시스템은 사용자가 최근 사용한 폰트 상위 5종을 localStorage에 저장하고 다음 세션 시작 시 우선 preload해야 한다(SHOULD).

#### Scenario: 최근 폰트 preload
- **WHEN** 사용자가 다음 세션에서 앱에 재접속하면
- **THEN** 시스템은 최근 사용 5종을 idle 시점에 prefetch한다
