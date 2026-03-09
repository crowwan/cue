---
name: mermaid
description: Mermaid 다이어그램 생성기. 사용자 요구사항에 맞는 Mermaid 다이어그램 코드를 생성한다. 플로우차트, 시퀀스 다이어그램, 클래스 다이어그램, ER 다이어그램, 간트 차트 등 22종 이상의 다이어그램 타입을 지원한다.
allowed-tools: Read Write Edit
metadata:
  argument-hint: "[다이어그램 설명 또는 요구사항]"
---

# Mermaid 다이어그램 생성기

사용자 요구사항에 맞는 고품질 Mermaid 다이어그램 코드를 생성합니다.

## 작업 흐름

1. **요구사항 파악**: 사용자 설명을 분석하여 가장 적합한 다이어그램 타입 결정
2. **문서 참조**: 해당 다이어그램 타입의 구문 참조 문서 읽기
3. **코드 생성**: 명세에 따라 Mermaid 코드 생성
4. **스타일 적용**: 적절한 테마와 스타일 설정 적용

## 다이어그램 타입 참조

| 타입 | 문서 | 용도 |
| ---- | ---- | ---- |
| 플로우차트 | [flowchart.md](references/flowchart.md) | 프로세스, 결정, 단계 |
| 시퀀스 다이어그램 | [sequenceDiagram.md](references/sequenceDiagram.md) | 상호작용, 메시징, API 호출 |
| 클래스 다이어그램 | [classDiagram.md](references/classDiagram.md) | 클래스 구조, 상속, 관계 |
| 상태 다이어그램 | [stateDiagram.md](references/stateDiagram.md) | 상태 머신, 상태 전이 |
| ER 다이어그램 | [entityRelationshipDiagram.md](references/entityRelationshipDiagram.md) | DB 설계, 엔티티 관계 |
| 간트 차트 | [gantt.md](references/gantt.md) | 프로젝트 계획, 타임라인 |
| 마인드맵 | [mindmap.md](references/mindmap.md) | 계층 구조, 지식 그래프 |
| 사용자 여정 | [userJourney.md](references/userJourney.md) | UX 흐름 |
| 아키텍처 | [architecture.md](references/architecture.md) | 시스템 아키텍처 |
| C4 다이어그램 | [c4.md](references/c4.md) | C4 모델 시스템 아키텍처 |

## 출력 규격

생성된 Mermaid 코드는:
1. ```mermaid 코드 블록으로 감싸기
2. 바로 렌더링 가능한 올바른 구문
3. 적절한 줄바꿈과 들여쓰기로 명확한 구조
4. 의미 있는 노드 네이밍
5. **색상 스타일링 없음** - 깔끔하고 간결하게
6. 명확성에 초점을 맞춘 전문적 스타일

## 스타일 가이드라인

- ✅ 커스텀 색상 없음 - 기본 스타일만 사용
- ✅ 깨끗한 배경
- ✅ 최소한의 노드 - 필수 정보만
- ✅ 명확한 레이블 - 간결하고 중복 없는 텍스트
- ✅ 단순한 구조 - 복잡한 그래프보다 선형 흐름 선호

---

사용자 요구사항: $ARGUMENTS
