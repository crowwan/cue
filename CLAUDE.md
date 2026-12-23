# Cue - AI 생활 관리 앱

## 프로젝트 개요
- **이름**: Cue (적절한 타이밍에 신호를 주는 AI 생활 비서)
- **AI 엔진**: Gemini 2.5 Flash (무료 티어)
- **건강 데이터**: Apple HealthKit (HRV, 수면, 활동량)
- **플랫폼**: Swift 네이티브 iOS 로 전환하기로 정함(2026-03-09, `dev/active/cue-mvp/context.md`). 지금 코드는 전환 전의 React Native (Expo)

## 리서치 문서
- `docs/research/01-gemini-api.md` - Gemini API 조사 결과
- `docs/research/02-healthkit-hrv.md` - HealthKit HRV 데이터 접근 방법
- `docs/research/03-feature-ideas.md` - 기능 아이디어 로드맵

## 작업 관리
- 계획/컨텍스트/작업 문서는 `dev/active/[task-name]/`에 저장
- 컨텍스트 리셋 전 `/dev-docs-update` 실행

## 커맨드
- `/dev-docs [설명]` - 전략 계획서 작성
- `/dev-docs-update` - 컨텍스트 압축 전 문서 업데이트

## 에이전트
- `planner` - 계획 수립 (dev/active/에 3파일 생성)
- `web-research-specialist` - 인터넷 조사
- `code-architecture-reviewer` - 코드 아키텍처 리뷰
- `documentation-architect` - 문서 작성
- `refactor-planner` - 리팩토링 계획

## 컨벤션
- 언어: 한국어 (코드 주석, 문서, 커밋 메시지)
- 테스트 설명(describe, it): 한국어
