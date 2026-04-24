## ADDED Requirements

### Requirement: 사용자 기본 프로필 제공
시스템은 인증된 사용자의 기본 프로필 정보(이메일, 닉네임, 가입일, 마지막 로그인)를 조회·수정할 수 있어야 한다(MUST).

#### Scenario: 프로필 조회
- **WHEN** 인증된 사용자가 `GET /api/v1/me`를 호출하면
- **THEN** 시스템은 `{ id, email, nickname, createdAt, lastLoginAt, status }`를 반환한다

#### Scenario: 닉네임 변경
- **WHEN** 사용자가 `PATCH /api/v1/me`에 `{ nickname }`을 전송하면
- **THEN** 시스템은 닉네임을 갱신하고 갱신된 프로필을 반환한다

#### Scenario: 닉네임 길이 검증
- **WHEN** 닉네임이 2자 미만 또는 20자 초과이면
- **THEN** 시스템은 `400 invalid_nickname`을 반환한다

### Requirement: 이메일 변경 불가
시스템은 초기 버전에서 이메일 주소 변경을 지원하지 않아야 한다(MUST NOT 허용).

#### Scenario: 이메일 변경 시도
- **WHEN** 사용자가 프로필 수정 요청에 `email` 필드를 포함하면
- **THEN** 시스템은 해당 필드를 무시하거나 `400 email_change_not_supported`를 반환한다

### Requirement: 계정 삭제
사용자는 자신의 계정을 삭제할 수 있어야 한다(MUST).

#### Scenario: 계정 삭제
- **WHEN** 인증된 사용자가 `DELETE /api/v1/me`를 호출하면
- **THEN** 시스템은 사용자 레코드와 모든 관련 Preset·Session을 삭제하고 204를 반환한다

#### Scenario: 마지막 관리자 삭제 방지
- **WHEN** 유일한 관리자 계정이 삭제를 시도하면
- **THEN** 시스템은 `409 last_admin_cannot_delete`를 반환한다
