# Cue MVP (Swift) - 작업 체크리스트

## 상태 범례
- [ ] 시작 전
- [🔄] 진행 중
- [✅] 완료
- [❌] 차단됨

## 진행 요약
0 / 23 작업 완료 (0%)
- 플랫폼: Swift 네이티브 (React Native에서 전환)
- 재사용: 도메인 모델 설계, Gemini 프롬프트, 기능 스펙 문서

---

## 0단계: 프로젝트 초기 설정 (1일)

- [ ] Xcode 프로젝트 생성
  - 상세: SwiftUI App 템플릿, bundleIdentifier com.crowwan.cue, iOS 16+ 타겟
  - 완료 조건: 빌드 성공, 실기기 설치 확인
  - 규모: S

- [ ] SPM 의존성 추가
  - 상세: firebase-ios-sdk (FirebaseAILogic), GRDB.swift
  - 완료 조건: import 가능, 빌드 성공
  - 규모: S

- [ ] Firebase 프로젝트 설정
  - 상세: Firebase 콘솔에서 iOS 앱 등록, GoogleService-Info.plist 다운로드, Gemini API 활성화
  - 완료 조건: FirebaseApp.configure() 성공
  - 규모: M

- [ ] 폴더 구조 + 기본 TabView
  - 상세: Features/, Core/, Shared/ 폴더 생성, 3탭 TabView (식단/컨디션/브리핑)
  - 완료 조건: 3개 탭 전환 동작, 다크 모드 Theme 상수 적용
  - 규모: S

---

## 1단계: 데이터 레이어 (2일)

- [ ] 도메인 모델 정의
  - 파일: Core/Domain/Meal.swift, HRV.swift, Briefing.swift
  - 상세: MealRecord, FoodItem, HrvRecord, StressBaseline, MorningBriefing 타입
  - 완료 조건: 타입 정의 완료, Codable 준수
  - 규모: M
  - 참고: 기존 TypeScript 도메인 모델을 Swift struct로 변환

- [ ] GRDB 스키마 및 마이그레이션
  - 파일: Core/Database/AppDatabase.swift, Migrations.swift
  - 상세: meals, hrv_records, stress_baselines, daily_stress_summaries, morning_briefings 테이블
  - 완료 조건: DatabaseMigrator 실행 시 테이블 생성 확인
  - 규모: M

- [ ] Repository Protocol + GRDB 구현체
  - 파일: Core/Database/Repositories/
  - 상세: MealRepository, HRVRepository, BriefingRepository 프로토콜 + GRDB 구현
  - 완료 조건: CRUD 단위 테스트 통과
  - 규모: L

---

## 2단계: 음식 사진 분석 (3일)

- [ ] Gemini Service 기초
  - 파일: Core/AI/GeminiService.swift
  - 상세: Firebase AI Logic 래핑, 텍스트/이미지 호출, 에러 핸들링, 재시도 로직
  - 완료 조건: 텍스트 프롬프트 호출 성공
  - 규모: M

- [ ] 음식 분석 프롬프트 + 코칭 메시지
  - 파일: Core/AI/MealAnalysisService.swift, Prompts.swift
  - 상세: 이미지 → JSON 응답 파싱, 시간대별 자동 분류, 코칭 메시지 생성
  - 완료 조건: 실제 음식 사진으로 칼로리/영양소 JSON 응답 수신
  - 규모: L
  - 참고: 기존 프롬프트 텍스트 재사용 (docs/feature-spec/01-meal-analysis.md)

- [ ] 이미지 피커 (카메라/갤러리)
  - 상세: PhotosPicker (갤러리) + UIImagePickerController 래핑 (카메라)
  - 완료 조건: 이미지 선택 후 UIImage 획득
  - 규모: S

- [ ] MealViewModel
  - 파일: Features/Meal/MealViewModel.swift
  - 상세: @Observable, 사진 분석 → 결과 저장 → 일일 요약 계산
  - 완료 조건: 분석 → 저장 → 조회 플로우 동작
  - 규모: M

- [ ] 식단 탭 UI
  - 파일: Features/Meal/Views/
  - 상세: MealTabView, AnalysisSheet, MealCardView, CalorieProgressBar, MacroSummary
  - 완료 조건: 사진 → 분석 → 결과 표시 → 저장 플로우 동작
  - 규모: L
  - 참고: 다크 모드 디자인 (bg #111214, brand #6366F1)

---

## 3단계: HRV 스트레스 모니터링 (3일)

- [ ] HealthKit 권한 요청 + HRV 읽기
  - 파일: Core/HealthKit/HealthKitManager.swift, HRVReader.swift
  - 상세: HKHealthStore, HRV SDNN 쿼리 (HKSampleQueryDescriptor + async/await)
  - 완료 조건: 실기기에서 HRV 데이터 읽기 성공
  - 규모: M

- [ ] 스트레스 지수 계산
  - 상세: ln(SDNN) / 6.5 * 100 → HRV Score, 100 - HRV Score → Stress Score
  - 완료 조건: 단위 테스트 통과
  - 규모: S

- [ ] 개인 기준선 로직
  - 상세: 7일 이동 평균, 기준선 대비 20% 이상 하락 시 "높음"
  - 완료 조건: 기준선 계산 및 상태 판단 테스트 통과
  - 규모: M

- [ ] ConditionViewModel + 컨디션 탭 UI
  - 파일: Features/Condition/
  - 상세: 스트레스 게이지 (0~100), 마지막 측정 시간, 상태 메시지
  - 완료 조건: HRV 데이터 → 스트레스 지수 → UI 표시 동작
  - 규모: L

- [ ] Background Delivery 설정
  - 파일: App/AppDelegate.swift
  - 상세: enableBackgroundDelivery, Observer Query, Entitlement 설정
  - 완료 조건: 백그라운드에서 새 HRV 데이터 수신 확인
  - 규모: M

---

## 4단계: 모닝 브리핑 (2일)

- [ ] HealthKit 수면/활동량 읽기
  - 파일: Core/HealthKit/SleepReader.swift, ActivityReader.swift
  - 상세: sleepAnalysis 총 수면 시간, stepCount, activeEnergyBurned
  - 완료 조건: 전날 수면/걸음수/활동 칼로리 데이터 획득
  - 규모: M

- [ ] 브리핑 데이터 집계 + Gemini 생성
  - 파일: Features/Briefing/BriefingViewModel.swift
  - 상세: 전날 데이터 집계 → Gemini 프롬프트 → 컨디션 요약 + 추천 활동
  - 완료 조건: 집계 데이터 기반 브리핑 텍스트 생성
  - 규모: L

- [ ] 브리핑 탭 UI
  - 파일: Features/Briefing/Views/
  - 상세: 전날 요약 카드, 컨디션 메시지, 추천 활동 리스트
  - 완료 조건: 브리핑 화면에 당일 브리핑 표시
  - 규모: M

- [ ] 로컬 알림 설정
  - 파일: Core/Notification/NotificationManager.swift
  - 상세: UNUserNotificationCenter, 매일 아침 UNCalendarNotificationTrigger
  - 완료 조건: 설정 시간에 알림 수신, 탭 시 브리핑 화면 열림
  - 규모: M

---

## 5단계: 통합 및 마무리 (2일)

- [ ] 에러 핸들링 통합
  - 상세: Gemini API 실패 시 재시도/대체 메시지, HealthKit 권한 거부 시 안내
  - 완료 조건: 주요 실패 시나리오에서 앱 크래시 없음
  - 규모: M

- [ ] 빈 상태 / 로딩 UI
  - 상세: 데이터 없을 때 안내 메시지, 분석 중 로딩 표시
  - 완료 조건: 모든 화면에서 빈 상태와 로딩 상태 처리
  - 규모: M

---

## 참고사항

- HealthKit 테스트는 실제 iPhone + Apple Watch 필요 (시뮬레이터 제한적)
- Firebase AI Logic 사용 시 Firebase 프로젝트 설정 필수
- 무료 Apple ID로 실기기 테스트 가능 (로컬 알림 포함)
- 기존 React Native 코드의 Gemini 프롬프트, 디자인 상수, 비즈니스 규칙 재사용
- GRDB는 in-memory DB로 단위 테스트 가능 (expo-sqlite와 달리)
