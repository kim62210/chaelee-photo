## ADDED Requirements

### Requirement: PWA 설치 가능
시스템은 PWA manifest를 제공하여 모바일·데스크톱에서 "홈 화면에 추가"를 지원해야 한다(MUST).

#### Scenario: Manifest 제공
- **WHEN** 브라우저가 앱을 로드하면
- **THEN** `<link rel="manifest">` 태그가 존재하고 `name`, `short_name`, `icons(192/512)`, `start_url`, `display: standalone`, `theme_color`, `background_color`를 포함한다

#### Scenario: 설치 프롬프트
- **WHEN** 사용자가 지원 브라우저에서 설치 기준을 만족하면
- **THEN** 시스템은 "홈 화면에 추가" 배너를 제공하거나 기본 브라우저 프롬프트를 허용한다

### Requirement: Service Worker 캐시 전략
시스템은 vite-plugin-pwa + Workbox 7을 통해 리소스 유형별 전략을 적용해야 한다(MUST).

#### Scenario: 앱 셸 NetworkFirst
- **WHEN** HTML/CSS/JS 번들을 요청할 때
- **THEN** 시스템은 NetworkFirst로 최신 배포를 받고 실패 시 캐시로 폴백한다

#### Scenario: 폰트 CacheFirst
- **WHEN** 폰트 파일(`.woff2`)을 요청할 때
- **THEN** 시스템은 CacheFirst 전략으로 서빙하고 1년간 보관한다

#### Scenario: WASM 모델 CacheFirst
- **WHEN** 배경 제거 WASM/모델 파일을 요청할 때
- **THEN** 시스템은 CacheFirst로 30일 보관하고 버전 변경 시 자동 갱신한다

### Requirement: 오프라인 편집
네트워크가 없어도 기존에 로드된 앱·폰트·WASM을 사용해 편집이 가능해야 한다(MUST).

#### Scenario: 오프라인 진입
- **WHEN** 사용자가 오프라인 상태로 앱을 열면
- **THEN** 시스템은 캐시된 자산으로 에디터 UI를 정상 렌더링한다

#### Scenario: 오프라인 작업 제한
- **WHEN** 오프라인 상태에서 로그인/프리셋 서버 동기화가 필요하면
- **THEN** 시스템은 사용자에게 오프라인 상태를 알리고 작업을 대기 큐에 보관한다

### Requirement: 업데이트 알림
새 버전이 배포되면 Service Worker가 사용자에게 갱신을 알려야 한다(MUST).

#### Scenario: 새 버전 감지
- **WHEN** SW가 새 번들을 감지하면
- **THEN** 시스템은 "새 버전이 있어요. 새로고침" 토스트를 표시하고 사용자가 클릭 시 `skipWaiting` + 페이지 리로드를 수행한다

### Requirement: 사용자 업로드 이미지 캐시 제외
사용자가 업로드한 원본 이미지는 Service Worker 캐시에 저장하지 않아야 한다(MUST).

#### Scenario: 업로드 파일 fetch 제외
- **WHEN** `FileReader`·`createObjectURL`로 생성된 blob URL에 접근하면
- **THEN** Service Worker는 해당 요청을 가로채지 않는다
