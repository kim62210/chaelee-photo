## ADDED Requirements

### Requirement: 원본 해상도 Export
시스템은 화면 표시용 스케일된 캔버스가 아닌 **원본 해상도** 기준으로 최종 이미지를 렌더링해야 한다(MUST).

#### Scenario: 단일 사진 export
- **WHEN** 사용자가 "저장"을 누르면
- **THEN** 시스템은 원본 이미지 해상도를 기준으로 모든 레이어(필터·텍스트·스티커·사진레이어·그리기·워터마크)를 재렌더링한 PNG를 다운로드한다

#### Scenario: 좌표 스케일 역산
- **WHEN** export 렌더러가 텍스트·레이어의 화면 좌표를 원본 좌표로 변환할 때
- **THEN** `sc = originalWidth / displayWidth`를 사용해 위치·크기·폰트사이즈를 스케일 업한다

### Requirement: 포맷 선택
시스템은 PNG(기본, 투명도 지원)와 JPEG(품질 슬라이더 60~100)를 선택할 수 있어야 한다(MUST).

#### Scenario: PNG 저장
- **WHEN** 사용자가 PNG를 선택하면
- **THEN** 시스템은 `canvas.toBlob('image/png')`로 투명도 포함 파일을 생성한다

#### Scenario: JPEG 품질
- **WHEN** 사용자가 JPEG 품질 85를 선택하면
- **THEN** 시스템은 `canvas.toBlob('image/jpeg', 0.85)`로 생성한다

### Requirement: 배치 Export
배치 편집 모드에서는 모든 사진에 대해 순차적으로 export하고 ZIP으로 다운로드할 수 있어야 한다(MUST).

#### Scenario: 배치 개별 저장
- **WHEN** 사용자가 배치 편집에서 "전체 저장"을 누르면
- **THEN** 시스템은 각 사진별 상태를 복원하여 렌더링하고 모든 파일을 하나의 ZIP으로 다운로드한다

#### Scenario: 중간 실패
- **WHEN** 배치 렌더링 중 특정 항목이 실패하면
- **THEN** 시스템은 해당 항목을 건너뛰고 실패 목록을 알림으로 표시한다

### Requirement: 파일명 규칙
시스템은 export 파일명을 `chaelee_YYYYMMDD_HHmmss_<type>.<ext>` 형식으로 생성해야 한다(MUST).

#### Scenario: 사진편집 저장
- **WHEN** 2026-05-10 14:30:25에 사진편집 결과를 저장하면
- **THEN** 파일명은 `chaelee_20260510_143025_edit.png` 이다

#### Scenario: 콜라주 저장
- **WHEN** 콜라주를 저장하면
- **THEN** 파일명은 `chaelee_YYYYMMDD_HHmmss_collage.png`이다

### Requirement: 메모리 관리
시스템은 export 후 생성된 Blob·ObjectURL을 즉시 해제해야 한다(MUST).

#### Scenario: URL 해제
- **WHEN** 다운로드가 트리거된 직후
- **THEN** 시스템은 `URL.revokeObjectURL(url)`을 호출한다

### Requirement: 오프스크린 렌더링
시스템은 export 렌더링을 `OffscreenCanvas`(지원 환경) 또는 표시 캔버스와 분리된 임시 캔버스에서 수행하여 편집 캔버스를 방해하지 않아야 한다(SHOULD).

#### Scenario: Export 중 편집 가능
- **WHEN** export가 진행 중일 때
- **THEN** 사용자는 편집 캔버스를 계속 조작할 수 있다
