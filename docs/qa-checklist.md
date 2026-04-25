# QA 체크리스트

배포 전 기능 동등성과 회귀를 확인하기 위한 체크리스트입니다. 배포 자체는 별도 승인 후 진행합니다.

## 자동 검증

- `pnpm lint`
- `pnpm test`
- `pnpm build`

## 기능 검증

- 초대 코드 회원가입, 로그인, 토큰 갱신, 로그아웃
- 비밀번호 재설정 요청 응답 통일과 재설정 확정
- 사진 편집: 필터, 크롭, 텍스트, 스티커, 사진 레이어, 그리기, 워터마크, 프레임, undo/redo
- 콜라주/포토부스/스토리 모드 상태 변경과 export 파일명
- 프리셋 저장/조회/수정/삭제와 타입별 50개 제한
- 배경 제거 진행률, 취소, 실패 메시지
- 모바일: `100dvh`, 캔버스 `touch-action: none`, 패널 bottom sheet, 콜라주 600ms 롱프레스 메뉴

## 배포 후 수동 검증 예정

- Lighthouse Mobile/Desktop 및 PWA 감사
- iOS Safari, Android Chrome 터치 드래그/스케일
- 실제 WASM 모델 기반 배경 제거 5초 목표
- D1/Resend/Cloudflare 운영 환경 smoke 테스트
