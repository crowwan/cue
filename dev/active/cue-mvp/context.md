# Cue MVP - 컨텍스트 & 결정사항

## 상태
- 단계: 기획 완료, 구현 시작 전
- 진행률: 0 / 26 작업 완료
- 최종 수정: 2026-03-09

---

## 프로젝트 배경

Cue는 기존 건강 앱들이 데이터를 수집만 하고 행동 제안을 하지 않는 문제를 해결하려는 앱이다. AI(Gemini)가 건강 데이터를 종합 분석하고, 적절한 타이밍에 구체적인 행동을 제안한다.

개인 프로젝트로 시작하며, MVP는 3개 기능(음식 분석, HRV 스트레스, 모닝 브리핑)을 간단한 형태로 구현한다.

---

## 주요 파일

**리서치**:
- `docs/research/01-gemini-api.md` - Gemini API 무료 티어, 음식 분석 검증 사례
- `docs/research/02-healthkit-hrv.md` - HRV SDNN, 측정 주기 제약, RN 라이브러리 비교
- `docs/research/03-feature-ideas.md` - 기능 아이디어 로드맵

**기획**:
- `dev/active/cue-mvp/plan.md` - MVP 기획서
- `dev/active/cue-mvp/context.md` - 이 파일
- `dev/active/cue-mvp/tasks.md` - 작업 체크리스트

---

## 주요 결정

### 1. React Native + Expo 선택 (2026-03-09)
- **근거**: Swift 대비 개발 속도 빠름, `@kingstinct/react-native-healthkit`이 Expo Config Plugin 공식 지원
- **대안**: Swift (네이티브 성능, HealthKit 직접 접근) - 개발 속도에서 열위
- **트레이드오프**: Expo Dev Build 필요 (Expo Go 사용 불가), 네이티브 모듈 디버깅 복잡도 증가

### 2. @kingstinct/react-native-healthkit 선택 (2026-03-09)
- **근거**: Expo Config Plugin 지원, TypeScript 완전 지원, 활발한 유지보수
- **대안**: react-native-health - 더 많은 사용자 기반이나 Expo 미지원
- **트레이드오프**: `react-native-nitro-modules` 추가 의존성 필요

### 3. expo-sqlite 선택 (2026-03-09)
- **근거**: Expo 공식 지원, 추가 설정 없이 사용, 로컬 우선 아키텍처에 적합
- **대안**: WatermelonDB (오프라인 우선 + 동기화), Realm (성능) - MVP에 과도
- **트레이드오프**: ORM 기능 없음 (직접 SQL 작성), 동기화 기능 없음 (추후 별도 구현)

### 4. Gemini 2.5 Flash 무료 티어 (2026-03-09)
- **근거**: 하루 250회 무료, 음식 이미지 분석 검증 사례 다수, 유료 전환 시에도 저렴
- **대안**: GPT-4 Vision (더 정확할 수 있으나 무료 티어 없음), Claude Vision (무료 티어 제한적)
- **트레이드오프**: 분당 10회 제한, 음식 칼로리는 근사치

### 5. SDNN 기반 스트레스 지수 (MVP) (2026-03-09)
- **근거**: HealthKit에서 바로 제공, 추가 계산 없음, Elite HRV 600만 건 데이터로 검증된 공식
- **대안**: RMSSD 기반 (부교감 신경 더 직접 반영) - HKHeartbeatSeriesSample에서 RR interval 추출 필요, 복잡도 높음
- **트레이드오프**: SDNN은 교감/부교감 모두 반영하여 단기 스트레스 민감도가 RMSSD보다 낮음

### 6. 저장소 추상화 (Repository 패턴) (2026-03-09)
- **근거**: 추후 클라우드(Supabase 등) 전환 시 Service Layer 변경 없이 구현체만 교체
- **대안**: 직접 SQLite 호출 (MVP에 더 빠를 수 있음)
- **트레이드오프**: 초기 코드량 증가, 인터페이스 설계 시간 필요

---

## 제약사항

### HealthKit 측정 주기
- Apple Watch HRV 자동 측정: 2~5시간 간격
- 스트레스 상태에서는 자동 측정 안 됨 (안정 상태에서만)
- **대응**: UI에 "마지막 측정 시간" 표시, Breathe 앱 수동 측정 유도

### Gemini 무료 티어 한도
- 하루 250회, 분당 10회
- **대응**: MVP 사용량 추정 최대 16회/일 (음식 10 + 브리핑 1 + 스트레스 5), 여유 충분

### Expo Dev Build
- HealthKit 네이티브 모듈 사용으로 Expo Go 불가
- **대응**: EAS Build 또는 로컬 Dev Build 사용, TestFlight로 테스트

### iOS Only
- HealthKit은 Apple 전용
- **대응**: MVP는 iOS만 지원, Android는 추후 Google Health Connect로 확장 가능

---

## 알려진 이슈

- HRV 개인 기준선 설정에 최소 7일 데이터 필요 → 초기 사용 시 일반 기준 사용
- Gemini 음식 칼로리 추정은 근사치 → UI에 "추정값" 명시 필요
- Background Delivery 실제 전달 주기는 iOS 재량 → 모닝 브리핑은 앱 열 때 생성하는 것이 안정적
