## ADDED Requirements

### Requirement: 초대 코드 기반 회원가입
시스템은 **유효한 초대 코드**를 제시한 사용자에게만 회원가입을 허용해야 한다(MUST). 초대 코드는 1회용이며 만료 시간을 가진다.

#### Scenario: 유효한 초대 코드로 가입 성공
- **WHEN** 사용자가 유효하고 미사용 상태인 초대 코드, 이메일, 비밀번호, 닉네임을 제출하면
- **THEN** 시스템은 계정을 생성하고(상태 `active`), 초대 코드를 `usedBy=userId`로 마킹하며, 성공 응답과 세션 토큰을 반환한다

#### Scenario: 만료된 초대 코드
- **WHEN** 사용자가 `expiresAt < now`인 초대 코드를 제출하면
- **THEN** 시스템은 `400 invite_expired` 오류를 반환하고 계정을 생성하지 않는다

#### Scenario: 사용된 초대 코드
- **WHEN** 사용자가 이미 다른 사용자가 사용한 초대 코드를 제출하면
- **THEN** 시스템은 `400 invite_already_used` 오류를 반환한다

#### Scenario: 중복 이메일
- **WHEN** 사용자가 이미 등록된 이메일로 가입을 시도하면
- **THEN** 시스템은 `409 email_already_exists` 오류를 반환한다

#### Scenario: 약한 비밀번호
- **WHEN** 제출된 비밀번호가 8자 미만 또는 숫자/영문 혼합 아님이면
- **THEN** 시스템은 `400 weak_password` 오류를 반환한다

### Requirement: 이메일/비밀번호 로그인
시스템은 등록된 이메일과 비밀번호 조합을 검증하여 세션을 발급해야 한다(MUST). 비밀번호는 argon2 해시로 저장된다.

#### Scenario: 올바른 자격 증명
- **WHEN** 사용자가 올바른 이메일·비밀번호를 제출하면
- **THEN** 시스템은 accessToken(15분) + refreshToken(30일)을 반환하고 `lastLoginAt`을 갱신한다

#### Scenario: 잘못된 비밀번호
- **WHEN** 이메일은 존재하나 비밀번호가 일치하지 않으면
- **THEN** 시스템은 `401 invalid_credentials` 오류를 반환한다(이메일 존재 여부 노출 금지)

#### Scenario: 존재하지 않는 이메일
- **WHEN** 등록되지 않은 이메일로 로그인을 시도하면
- **THEN** 시스템은 `401 invalid_credentials` 오류를 반환한다(동일 메시지로 열거 방지)

#### Scenario: 정지된 계정
- **WHEN** 사용자 `status`가 `suspended`이면
- **THEN** 시스템은 `403 account_suspended` 오류를 반환한다

### Requirement: 세션 갱신 및 로그아웃
시스템은 refreshToken으로 accessToken을 갱신할 수 있어야 하고(MUST), 로그아웃 시 서버 세션을 무효화해야 한다(MUST).

#### Scenario: 토큰 갱신 성공
- **WHEN** 클라이언트가 유효한 refreshToken을 `/auth/refresh`에 제출하면
- **THEN** 시스템은 새 accessToken을 반환한다

#### Scenario: 만료된 refreshToken
- **WHEN** 제출된 refreshToken이 만료됐으면
- **THEN** 시스템은 `401 refresh_token_expired` 오류를 반환하고 클라이언트는 재로그인을 유도한다

#### Scenario: 로그아웃
- **WHEN** 인증된 사용자가 `/auth/logout`을 호출하면
- **THEN** 시스템은 해당 Session 레코드를 삭제하고 204를 반환한다

### Requirement: 비밀번호 재설정
시스템은 이메일로 비밀번호 재설정 토큰을 발송하고 토큰 검증 후 비밀번호를 변경할 수 있어야 한다(MUST).

#### Scenario: 재설정 요청
- **WHEN** 사용자가 `/auth/password/reset`에 이메일을 제출하면
- **THEN** 시스템은 등록 여부와 무관하게 동일한 202 응답을 반환하고, 등록된 이메일인 경우에만 1시간 유효한 재설정 링크를 발송한다

#### Scenario: 재설정 확인
- **WHEN** 사용자가 `/auth/password/confirm`에 유효한 토큰과 새 비밀번호를 제출하면
- **THEN** 시스템은 비밀번호를 갱신하고 기존 모든 Session을 무효화한다

### Requirement: Rate Limiting
시스템은 로그인·회원가입·초대 코드 검증에 IP 기반 rate limit을 적용해야 한다(MUST).

#### Scenario: 과도한 로그인 시도
- **WHEN** 동일 IP에서 1분 내 10회 이상 로그인 실패가 발생하면
- **THEN** 시스템은 이후 요청을 15분간 `429 too_many_attempts`로 거절한다

#### Scenario: 초대 코드 brute force
- **WHEN** 동일 IP가 1시간 내 5회 이상 잘못된 초대 코드를 제출하면
- **THEN** 시스템은 1시간 block하고 관리자에게 알림을 로깅한다

### Requirement: 관리자 초대 코드 발급
관리자 권한 사용자는 새 초대 코드를 발급하고 기존 코드 목록을 조회할 수 있어야 한다(MUST).

#### Scenario: 발급
- **WHEN** 관리자가 `/admin/invites`에 `expiresInDays=7`로 POST하면
- **THEN** 시스템은 12자 무작위 코드(영숫자 + 구분자)를 생성·저장하고 반환한다

#### Scenario: 비관리자 접근 차단
- **WHEN** 일반 사용자가 `/admin/invites`를 호출하면
- **THEN** 시스템은 `403 forbidden`을 반환한다
