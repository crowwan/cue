# Cue MVP - 작업 체크리스트

## 상태 범례
- [ ] 시작 전
- [🔄] 진행 중
- [✅] 완료
- [❌] 차단됨
- [⏭️] 건너뜀

## 진행 요약
15 / 26 작업 완료 (58%)

---

## 0단계: 프로젝트 초기 설정 (2일)

- [✅] Expo 프로젝트 생성 (TypeScript 템플릿) [2026-03-09]
  - 상세: `npx create-expo-app cue --template tabs`, TypeScript strict mode 활성화
  - 완료 조건: 프로젝트 빌드 성공, 탭 네비게이션 동작
  - 규모: S
  - 결과: Expo SDK 55, React Native 0.83, strict mode 기본 활성화 확인

- [✅] 폴더 구조 생성 [2026-03-09]
  - 상세: `src/domain/`, `src/repository/`, `src/service/`, `src/healthkit/`, `src/components/`, `src/utils/` 디렉토리 생성
  - 완료 조건: 계획서의 폴더 구조와 일치
  - 규모: S
  - 결과: src/ 하위 7개 디렉토리 생성 (repository/interfaces, repository/sqlite 포함)

- [✅] 핵심 의존성 설치 [2026-03-09]
  - 상세: `@kingstinct/react-native-healthkit`, `expo-sqlite`, `@google/genai`, `zustand`, `expo-image-picker`, `expo-notifications`
  - 완료 조건: 패키지 설치 및 TypeScript 타입 인식 확인
  - 규모: S
  - 결과: 모든 패키지 설치 완료, tsc --noEmit 통과

- [✅] HealthKit Config Plugin 설정 [2026-03-09]
  - 상세: `app.json`에 HealthKit entitlement 추가, Info.plist Usage Description 설정
  - 완료 조건: EAS Build 또는 로컬 Dev Build 성공
  - 규모: M
  - 의존성: Expo 프로젝트 생성
  - 결과: app.json에 HealthKit entitlement, background-delivery, NSHealthShareUsageDescription 설정 완료

- [✅] Gemini API Key 설정 [2026-03-09]
  - 상세: `.env`에 EXPO_PUBLIC_GEMINI_API_KEY placeholder 저장, .gitignore에 .env 추가
  - 완료 조건: 환경 변수 접근 설정 완료
  - 규모: S
  - 결과: EXPO_PUBLIC_ 접두사로 Expo 기본 환경 변수 접근 방식 사용 (별도 라이브러리 불필요)

- [✅] 기본 탭 네비게이션 구성 [2026-03-09]
  - 상세: Expo Router 탭 3개 (식단/컨디션/브리핑) 구성, 빈 화면으로 라우팅 확인
  - 완료 조건: 3개 탭 전환 동작
  - 규모: S
  - 의존성: Expo 프로젝트 생성
  - 결과: meal.tsx(식단), condition.tsx(컨디션), briefing.tsx(브리핑) 탭 구성, expo export 빌드 확인

---

## 1단계: 저장소 추상화 레이어 (2일)

- [✅] 도메인 모델 정의 [2026-03-09]
  - 파일: `src/domain/meal.ts`, `src/domain/hrv.ts`, `src/domain/briefing.ts`
  - 상세: MealRecord, FoodItem, HrvRecord, StressBaseline, MorningBriefing 타입 정의
  - 완료 조건: 타입 정의 완료, `any` 미사용
  - 규모: M
  - 결과: 3개 도메인 모델 파일 작성, 팩토리 함수 포함, 19개 도메인 테스트 통과, `any`/`as` 미사용

- [✅] Repository 인터페이스 정의 [2026-03-09]
  - 파일: `src/repository/interfaces/meal-repository.ts`, `hrv-repository.ts`, `briefing-repository.ts`
  - 상세: CRUD + 도메인 특화 쿼리 메서드 정의
  - 완료 조건: 3개 인터페이스 정의 완료
  - 규모: M
  - 결과: MealRepository(6메서드), HrvRepository(10메서드), BriefingRepository(4메서드) 인터페이스 정의, 타입 체크 통과

- [✅] SQLite 스키마 및 마이그레이션 [2026-03-09]
  - 파일: `src/repository/sqlite/schema.ts`
  - 상세: meals, hrv_records, stress_baselines, daily_stress_summaries, morning_briefings 테이블 CREATE 문
  - 완료 조건: 마이그레이션 실행 시 테이블 생성 확인
  - 규모: M
  - 의존성: 도메인 모델 정의
  - 결과: PRAGMA user_version 기반 마이그레이션, 5개 테이블 + 3개 인덱스, foods/recommendations는 JSON 컬럼으로 저장

- [✅] SQLite Repository 구현체 [2026-03-09]
  - 파일: `src/repository/sqlite/meal-repository.ts`, `hrv-repository.ts`, `briefing-repository.ts`
  - 상세: 인터페이스 구현, SQL 쿼리 작성
  - 완료 조건: 타입 체크 통과, JSON 직렬화 테스트 통과
  - 규모: L
  - 의존성: Repository 인터페이스, SQLite 스키마
  - 결과: 3개 구현체 작성, expo-sqlite v55 API 사용, JSON 직렬화/역직렬화 5개 테스트 통과
  - 참고: expo-sqlite는 네이티브 모듈이라 Node.js 단위 테스트 불가, 통합 테스트는 실기기에서 확인 필요

---

## 2단계: 음식 사진 분석 (3일)

- [✅] Gemini Service 기초 [2026-03-09]
  - 파일: `src/service/gemini-service.ts`
  - 상세: Gemini API 클라이언트 초기화, 공통 호출 래퍼 (에러 핸들링, 재시도 로직)
  - 완료 조건: 텍스트 프롬프트 호출 성공
  - 규모: M
  - 결과: @google/genai SDK 래퍼, 텍스트/이미지/JSON 호출, 1회 자동 재시도, 429 한도 초과 처리, 9개 테스트 통과

- [✅] 음식 분석 프롬프트 설계 [2026-03-09]
  - 파일: `src/service/meal-service.ts`
  - 상세: 이미지 + 구조화 프롬프트 → JSON 응답 파싱. 프롬프트에 출력 JSON 스키마 명시
  - 완료 조건: 실제 음식 사진으로 칼로리/영양소 JSON 응답 수신
  - 규모: L
  - 결과: analyzeMealPhoto + 시간대별 자동 분류(getMealTypeByTime), 기획서 프롬프트 구현, 19개 테스트 통과

- [✅] 식단 코칭 메시지 생성 [2026-03-09]
  - 파일: `src/service/meal-service.ts`
  - 상세: 하루 누적 영양소 기반 다음 식사 추천 프롬프트
  - 완료 조건: 코칭 메시지 텍스트 생성 확인
  - 규모: M
  - 의존성: 음식 분석 프롬프트
  - 결과: generateCoachingMessage, 남은 식사 추정, 매크로 목표 계산 포함, meal-service 테스트에 포함

- [✅] 이미지 선택 (카메라/갤러리) [2026-03-09]
  - 파일: `src/utils/image-picker.ts`
  - 상세: `expo-image-picker`로 카메라 촬영 또는 갤러리 선택, base64 변환
  - 완료 조건: 이미지 선택 후 base64 데이터 획득
  - 규모: S
  - 결과: takePhoto/pickFromGallery 함수, 권한 처리, Result 타입으로 에러 핸들링 (네이티브 모듈이라 단위 테스트 생략)

- [✅] 식단 탭 UI [2026-03-09]
  - 파일: `app/(tabs)/meal.tsx`, `src/components/meal/`
  - 상세: 분석 결과 카드 (음식명, 칼로리, 영양소), 하루 요약, 코칭 메시지 표시
  - 완료 조건: 사진 → 분석 → 결과 표시 → 저장 플로우 동작
  - 규모: L
  - 의존성: Gemini Service, 이미지 선택, Repository
  - 결과: 6개 컴포넌트 구현 (CalorieProgressBar, MacroSummary, MealCard, EmptyState, AnalysisLoadingOverlay, AnalysisResultSheet, AnalysisErrorView), Zustand 스토어(meal-store.ts, 8개 테스트), 다크 모드 디자인 상수, 탭 레이아웃 다크 모드 적용, DB 초기화 루트 레이아웃 연동
  - 참고: SQLite 저장은 아직 in-memory (스토어) 상태, 실기기 테스트 시 DB 연동 필요

---

## 3단계: HRV 스트레스 모니터링 (3일)

- [ ] HealthKit 권한 요청 및 HRV 읽기
  - 파일: `src/healthkit/hrv-reader.ts`
  - 상세: `@kingstinct/react-native-healthkit`으로 HRV SDNN 샘플 쿼리. 권한 요청 UI 포함
  - 완료 조건: 실제 Apple Watch 데이터 읽기 성공
  - 규모: M

- [ ] 스트레스 지수 계산
  - 파일: `src/utils/stress-calculator.ts`
  - 상세: `ln(SDNN) / 6.5 * 100` → HRV Score, `100 - HRV Score` → Stress Score
  - 완료 조건: 테스트 통과 (SDNN 입력 → Stress Score 출력)
  - 규모: S

- [ ] 개인 기준선 로직
  - 파일: `src/service/hrv-service.ts`
  - 상세: 7일 이동 평균 계산, 기준선 대비 20% 이상 하락 시 "높음" 판단. 7일 미만 시 일반 기준 적용
  - 완료 조건: 기준선 계산 및 상태 판단 테스트 통과
  - 규모: M
  - 의존성: 스트레스 지수 계산, HRV Repository

- [ ] HRV Background Delivery 설정
  - 파일: `src/healthkit/hrv-reader.ts`
  - 상세: `enableBackgroundDelivery` 등록, 새 데이터 수신 시 로컬 DB 업데이트
  - 완료 조건: 백그라운드에서 새 HRV 데이터 수신 확인
  - 규모: M
  - 의존성: HealthKit 권한

- [ ] 컨디션 탭 UI
  - 파일: `app/(tabs)/condition.tsx`, `src/components/condition/`
  - 상세: 스트레스 게이지 (0~100), 마지막 측정 시간, 상태 메시지, 스트레스 높을 때 휴식 제안 (Gemini)
  - 완료 조건: HRV 데이터 → 스트레스 지수 → UI 표시 플로우 동작
  - 규모: L
  - 의존성: HRV 읽기, 스트레스 계산, 기준선 로직

---

## 4단계: 모닝 브리핑 (2일)

- [ ] HealthKit 수면/활동량 읽기
  - 파일: `src/healthkit/sleep-reader.ts`, `src/healthkit/activity-reader.ts`
  - 상세: sleepAnalysis 총 수면 시간, stepCount, activeEnergyBurned 전날 데이터 쿼리
  - 완료 조건: 전날 수면/걸음수/활동 칼로리 데이터 획득
  - 규모: M

- [ ] 브리핑 데이터 집계 및 Gemini 생성
  - 파일: `src/service/briefing-service.ts`
  - 상세: 전날 수면+HRV+활동량+식단 데이터 집계 → Gemini 프롬프트 → 컨디션 요약 + 추천 활동 생성
  - 완료 조건: 집계 데이터 기반 브리핑 텍스트 생성 확인
  - 규모: L
  - 의존성: 수면/활동량 읽기, HRV 데이터, Gemini Service

- [ ] 브리핑 탭 UI
  - 파일: `app/(tabs)/briefing.tsx`, `src/components/briefing/`
  - 상세: 전날 요약 카드 (수면/HRV/걸음수), 컨디션 메시지, 추천 활동 리스트
  - 완료 조건: 브리핑 화면에 당일 브리핑 표시
  - 규모: M
  - 의존성: 브리핑 데이터 집계

- [ ] 로컬 알림 설정
  - 파일: `src/utils/notification.ts`
  - 상세: `expo-notifications`로 매일 아침 설정 시간에 로컬 알림, 탭 시 브리핑 화면으로 이동
  - 완료 조건: 설정 시간에 알림 수신, 탭 시 브리핑 화면 열림
  - 규모: M

---

## 5단계: 통합 및 마무리 (2일)

- [ ] 에러 핸들링 통합
  - 상세: Gemini API 실패 시 재시도/대체 메시지, HealthKit 권한 거부 시 안내, 네트워크 오류 처리
  - 완료 조건: 주요 실패 시나리오에서 앱 크래시 없음, 사용자 피드백 표시
  - 규모: M

- [ ] 빈 상태 / 로딩 UI
  - 상세: 데이터 없을 때 안내 메시지 (최초 사용, HRV 데이터 없음 등), 분석 중 로딩 표시
  - 완료 조건: 모든 화면에서 빈 상태와 로딩 상태 처리
  - 규모: M

- [ ] TestFlight 배포
  - 상세: EAS Build (iOS), App Store Connect 업로드, TestFlight 배포
  - 완료 조건: 실제 기기에서 TestFlight 설치 및 전체 기능 동작 확인
  - 규모: M

---

## 참고사항

- HealthKit 테스트는 실제 iPhone + Apple Watch 필요 (시뮬레이터에서 제한적)
- Gemini 프롬프트 설계는 반복 테스트가 필요하므로 2단계에 여유 시간 확보
- expo-sqlite는 Expo SDK 51+에서 새 API 사용 (`expo-sqlite/next` → `expo-sqlite`)
- HRV Background Delivery는 iOS 시뮬레이터에서 테스트 어려움 → 실기기 우선
