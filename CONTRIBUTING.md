# 기여 가이드

## 브랜치

- 기능: `feature/<name>`
- 버그 수정: `fix/<name>`
- 리팩터링: `refactor/<name>`

## 커밋

한국어 Conventional Commits 형식을 사용합니다.

```text
feat: 사진 편집 도구 패널 연결
fix: 인증 토큰 갱신 오류 수정
docs: 배포 안내 추가
```

기능/모듈 단위로 작게 나누고, 테스트 파일은 해당 구현 커밋에 함께 포함합니다.

## 검증

변경 후 아래 명령을 실행합니다.

```bash
pnpm lint
pnpm test
pnpm build
```

## 보안

- `.env`와 시크릿은 커밋하지 않습니다.
- 프로덕션 push 또는 force push 전에는 대상 브랜치를 명시하고 승인을 받습니다.
- 배포 환경 변수는 Cloudflare/CI secret 저장소에만 주입합니다.
