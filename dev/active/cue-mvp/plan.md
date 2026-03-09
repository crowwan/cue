# Cue MVP - 기획서 (Swift 네이티브)

## 문제 정의

### AS-IS
- 기존 건강 앱(Apple Health, Samsung Health)은 **데이터를 수집하고 보여주기만** 함
- 사용자가 스스로 수치를 해석하고 행동을 결정해야 함
- HRV 수치를 봐도 "그래서 뭘 해야 하지?"라는 질문에 답이 없음
- 음식 칼로리 추적은 수동 입력이 번거로워 이탈률이 높음

### TO-BE
- AI가 건강 데이터를 **종합 분석**하고 **적절한 타이밍에 행동을 제안**
- 사진 한 장으로 식단 분석 완료 (수동 입력 제거)
- 아침에 전날 데이터 요약과 오늘의 추천을 받음
- 스트레스가 높으면 휴식 방법을 제안받음

---

## 기술 스택

| 영역 | 선택 | 이유 |
|------|------|------|
| UI | **SwiftUI** | 선언적 UI, 다크 모드 자동 지원, MVP 개발 속도 |
| 아키텍처 | **MVVM + Repository** | SwiftUI @Observable 자연 연동, 테스트 용이 |
| AI API | **Firebase AI Logic (Gemini)** | 공식 Swift SDK, API key 자동 관리 |
| HealthKit | **네이티브 HKHealthStore** | 브릿지 없이 직접 접근, async/await 지원 |
| 로컬 DB | **GRDB.swift** | Repository 패턴 최적, SQL 직접 사용, 마이그레이션 지원 |
| 알림 | **UNUserNotificationCenter** | 로컬 알림 (무료 Apple ID 동작) |
| 이미지 | **PhotosPicker + UIImagePickerController** | 갤러리: SwiftUI 네이티브, 카메라: UIKit 래핑 |
| 의존성 | **Swift Package Manager** | Apple 공식, Xcode 내장 |

### Swift 네이티브 선택 근거
- HealthKit 직접 접근 (서드파티 라이브러리 없음)
- Xcode 버전 호환성 문제 없음 (Expo/RN의 고질적 문제 해소)
- 앱 크기 ~10-15MB (RN ~30-50MB)
- 다크 모드, Background Delivery 등 OS 기능 즉시 활용

### SPM 의존성
1. `firebase-ios-sdk` (FirebaseAILogic)
2. `GRDB.swift` (7.10+)

---

## MVP 3개 기능 상세 스펙

### 기능 1: 음식 사진 분석 + 식단 코칭

**사용자 흐름**:
1. 하단 탭 "식단" 진입
2. 카메라/갤러리에서 음식 사진 선택
3. Firebase AI Logic (Gemini) 으로 분석 요청
4. 결과 표시: 음식명, 추정 칼로리, 탄/단/지 비율
5. 하루 누적 영양소 요약 + 다음 식사 코칭 메시지

**데이터 모델**:
```swift
struct MealRecord: Codable, Identifiable {
    let id: String
    let date: String           // YYYY-MM-DD
    let mealType: MealType     // .breakfast, .lunch, .dinner, .snack
    let photoData: Data?
    let foods: [FoodItem]
    let totalCalories: Double
    let totalCarbs: Double
    let totalProtein: Double
    let totalFat: Double
    let coachingMessage: String
    let createdAt: Date
}

struct FoodItem: Codable {
    let name: String
    let estimatedCalories: Double
    let carbs: Double
    let protein: Double
    let fat: Double
}
```

---

### 기능 2: HRV 기반 스트레스 모니터링

**사용자 흐름**:
1. 하단 탭 "컨디션" 진입
2. 최근 HRV 데이터 표시 (마지막 측정값 + 시간)
3. 스트레스 지수 (0~100) 게이지 표시
4. 개인 기준선 대비 상태 메시지
5. 스트레스 높을 때 Gemini 기반 휴식 제안

**스트레스 지수 계산**:
```
HRV Score = (ln(SDNN) / 6.5) * 100   // 0~100
Stress Score = 100 - HRV Score        // 0~100, 높을수록 스트레스
```

**개인 기준선**:
- 최근 7일 HRV 이동 평균
- 기준선 대비 20% 이상 하락 시 "스트레스 높음"
- 최초 7일은 일반 인구 기준 (SDNN 30~60ms = 보통)

---

### 기능 3: 모닝 브리핑

**사용자 흐름**:
1. 아침 로컬 알림 (설정한 기상 시간)
2. 알림 탭 → 모닝 브리핑 카드 표시
3. 전날 요약: 수면 시간, HRV 트렌드, 활동량(걸음수)
4. Gemini가 생성한 "오늘의 컨디션" 종합 메시지
5. 추천 활동 1~2개

---

## 저장소 추상화 전략

### Repository 패턴 (Swift Protocol)

```
View (SwiftUI)
  ↓ @Observable
ViewModel (비즈니스 로직)
  ↓ Protocol
Repository (데이터 접근 추상화)
  ↓
DataSource (GRDB / HealthKit / Gemini API)
```

**Repository Protocol 예시**:
```swift
protocol MealRepository {
    func save(_ meal: MealRecord) throws
    func findByDate(_ date: String) throws -> [MealRecord]
    func findById(_ id: String) throws -> MealRecord?
    func getDailySummary(_ date: String) throws -> NutritionSummary
}
```

**추후 클라우드 전환 시**:
- `GRDBMealRepository` → `SupabaseMealRepository` 교체
- ViewModel 이상은 변경 없음

---

## 구현 단계

### 0단계: 프로젝트 초기 설정 (1일)
- Xcode 프로젝트 생성 (SwiftUI App)
- SPM 의존성 추가 (Firebase, GRDB)
- Firebase 프로젝트 설정
- 폴더 구조 생성
- 기본 TabView 구성 (식단, 컨디션, 브리핑)

### 1단계: 데이터 레이어 (2일)
- GRDB 스키마 설계 및 마이그레이션
- 도메인 모델 정의 (Meal, HRV, Briefing)
- Repository Protocol + GRDB 구현체
- Repository 단위 테스트

### 2단계: 음식 사진 분석 (3일)
- 이미지 피커 (카메라 + 갤러리)
- Gemini Service (Firebase AI Logic 래핑)
- 음식 분석 프롬프트 + JSON 파싱
- 식단 코칭 메시지 생성
- 식단 탭 UI (MealTabView, AnalysisSheet, MealCard)
- MealViewModel

### 3단계: HRV 스트레스 모니터링 (3일)
- HealthKit 권한 요청 + HRV(SDNN) 읽기
- 스트레스 지수 계산 로직
- 개인 기준선 (7일 이동 평균)
- 컨디션 탭 UI (게이지 + 상태 메시지)
- Background Delivery 설정

### 4단계: 모닝 브리핑 (2일)
- HealthKit 수면/활동량 데이터 읽기
- 브리핑 데이터 집계 + Gemini 생성
- 브리핑 탭 UI
- 로컬 알림 설정 (UNUserNotificationCenter)

### 5단계: 통합 및 마무리 (2일)
- 에러 핸들링 통합
- 빈 상태 / 로딩 UI
- 실기기 테스트 (iPhone + Apple Watch)

**총 예상: 13일**

---

## 완료 조건 (DoD)

### 기능 완료
- [ ] 음식 사진 촬영 → 칼로리/영양소 분석 결과 표시
- [ ] 하루 식단 요약 및 코칭 메시지 표시
- [ ] HRV 데이터 읽기 → 스트레스 지수 표시
- [ ] 개인 기준선 대비 상태 판단
- [ ] 모닝 브리핑 생성 및 표시
- [ ] 로컬 알림으로 브리핑 알림

### 기술 완료
- [ ] 저장소 추상화 (Repository Protocol) 적용
- [ ] 모든 데이터 GRDB(SQLite)에 저장
- [ ] Gemini API 에러 시 사용자 피드백
- [ ] HealthKit 권한 미부여 시 안내 UI
- [ ] Swift strict concurrency 준수

### 배포
- [ ] Xcode 로컬 빌드 → 실기기 테스트 성공
- [ ] iPhone + Apple Watch에서 HRV 데이터 읽기 확인

---

## 폴더 구조

```
Cue/
├── CueApp.swift                     # @main 진입점
├── App/
│   ├── AppDelegate.swift            # Background Delivery 설정
│   └── ContentView.swift            # TabView (루트 뷰)
│
├── Features/
│   ├── Meal/
│   │   ├── Views/
│   │   │   ├── MealTabView.swift
│   │   │   ├── AnalysisSheet.swift
│   │   │   └── MealCardView.swift
│   │   └── MealViewModel.swift
│   │
│   ├── Condition/
│   │   ├── Views/
│   │   │   ├── ConditionTabView.swift
│   │   │   └── StressGaugeView.swift
│   │   └── ConditionViewModel.swift
│   │
│   └── Briefing/
│       ├── Views/
│       │   ├── BriefingTabView.swift
│       │   └── BriefingCardView.swift
│       └── BriefingViewModel.swift
│
├── Core/
│   ├── Domain/
│   │   ├── Meal.swift
│   │   ├── HRV.swift
│   │   └── Briefing.swift
│   │
│   ├── Database/
│   │   ├── AppDatabase.swift        # GRDB DatabasePool 설정
│   │   ├── Migrations.swift         # 스키마 마이그레이션
│   │   └── Repositories/
│   │       ├── MealRepository.swift
│   │       ├── HRVRepository.swift
│   │       └── BriefingRepository.swift
│   │
│   ├── HealthKit/
│   │   ├── HealthKitManager.swift
│   │   ├── HRVReader.swift
│   │   ├── SleepReader.swift
│   │   └── ActivityReader.swift
│   │
│   ├── AI/
│   │   ├── GeminiService.swift
│   │   ├── MealAnalysisService.swift
│   │   └── Prompts.swift
│   │
│   └── Notification/
│       └── NotificationManager.swift
│
├── Shared/
│   ├── Components/
│   │   ├── CalorieProgressBar.swift
│   │   ├── MacroSummaryView.swift
│   │   └── EmptyStateView.swift
│   ├── Extensions/
│   │   └── Date+Formatting.swift
│   └── Constants/
│       └── Theme.swift              # 색상, 폰트 상수
│
└── Resources/
    ├── Assets.xcassets
    ├── GoogleService-Info.plist
    └── Info.plist
```

---

## Gemini API 일일 할당 전략

- 음식 분석: 최대 10회/일 (3끼 + 간식 + 재분석)
- 모닝 브리핑: 1회/일
- 스트레스 코칭: 최대 5회/일
- 식단 코칭: 최대 6회/일
- **합계: ~22회/일** (250회 한도 대비 여유)

---

## 디자인 가이드

- **다크 모드 퍼스트**: 배경 #111214, 브랜드 #6366F1
- **신호등 시스템**: Green(#22C55E), Yellow(#EAB308), Red(#EF4444)
- **"One Big Thing"**: Oura 스타일로 핵심 지표 하나를 크게 표시
- **카드 기반 레이아웃**: 둥근 모서리, 미묘한 그림자
