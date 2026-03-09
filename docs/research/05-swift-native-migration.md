# Swift 네이티브 전환 조사 결과

**조사일**: 2026-03-09
**목적**: Cue 앱을 React Native/Expo에서 Swift 네이티브 iOS로 전환하기 위한 기술 스택 조사

---

## 결론 요약

| 항목 | 권장 선택 | 이유 |
|------|----------|------|
| UI 프레임워크 | **SwiftUI** | MVP 25-40% 빠른 개발, 선언적 UI |
| 아키텍처 | **MVVM** | SwiftUI 자연스러운 연동, MVP에 적합한 단순함 |
| AI SDK | **Firebase AI Logic** | 공식 Swift SDK, API key 자동 관리 |
| DB | **GRDB.swift** | Repository 패턴 최적, 마이그레이션 지원, 고성능 |
| 이미지 피커 | **PHPicker + UIImagePickerController** | 갤러리: PHPicker, 카메라: UIImagePickerController |
| 알림 | **UNUserNotificationCenter** | 로컬 알림은 무료 Apple ID로 동작 |
| 의존성 관리 | **Swift Package Manager (SPM)** | Apple 공식, 별도 도구 불필요 |

---

## 1. SwiftUI vs UIKit

### 권장: SwiftUI (UIKit 하이브리드 가능)

| 항목 | SwiftUI | UIKit |
|------|---------|-------|
| 개발 속도 | 25-40% 빠름 | 기준 |
| 학습 곡선 | 선언적, 직관적 | 명령적, 보일러플레이트 많음 |
| 실시간 프리뷰 | Xcode Canvas 지원 | Storyboard/XIB |
| iOS 최소 버전 | iOS 15+ (충분히 성숙) | iOS 2+ |
| 커스터마이징 한계 | 일부 제약 (UIKit fallback 가능) | 완전한 제어 |
| 다크 모드 | 기본 지원 (자동) | 수동 구현 필요 |
| 2026년 추세 | 신규 프로젝트 표준 | 레거시/복잡한 앱 |

### Cue MVP에 SwiftUI가 적합한 이유

1. **3개 탭 + 카드 기반 레이아웃** - SwiftUI TabView로 즉시 구현 가능
2. **다크 모드 퍼스트** - SwiftUI는 다크/라이트 모드 자동 지원
3. **iOS only** - 크로스플랫폼 불필요, SwiftUI 최적 활용
4. **데이터 바인딩** - `@Observable`, `@State` 등으로 HealthKit/DB 데이터 자동 반영
5. **개발 속도** - MVP 검증에 가장 중요한 요소

### UIKit이 필요한 경우 (하이브리드)

- 카메라 촬영 (UIImagePickerController)
- 고도로 커스텀된 차트/애니메이션 (필요시)
- SwiftUI에서 `UIViewControllerRepresentable`로 래핑하여 사용

---

## 2. 앱 아키텍처: MVVM

### 권장: MVVM (MVP 단계)

| 패턴 | 복잡도 | 학습 곡선 | SwiftUI 적합성 | MVP 적합성 |
|------|--------|----------|---------------|-----------|
| **MVVM** | 낮음 | 낮음 | 자연스러움 (@Observable) | 최적 |
| TCA | 높음 | 높음 | 좋음 (별도 학습) | 과도함 |
| Clean Architecture | 중간 | 중간 | 좋음 | 레이어 과다 |
| MV (Model-View) | 매우 낮음 | 매우 낮음 | Apple 권장 | 확장성 부족 |

### MVVM 선택 이유

- SwiftUI의 `@Observable` 매크로가 MVVM의 ViewModel을 자연스럽게 지원
- 테스트 용이성 - ViewModel 단위 테스트로 비즈니스 로직 검증
- Repository 패턴과 조합하여 데이터 계층 분리
- TCA는 학습 곡선이 가파르고, MVP에서는 과도한 보일러플레이트

### MVVM + Repository 레이어 구조

```
View (SwiftUI)
  ↓ @Observable
ViewModel (비즈니스 로직)
  ↓ Protocol
Repository (데이터 접근 추상화)
  ↓
DataSource (GRDB / HealthKit / Gemini API)
```

### SwiftUI 탭 네비게이션 구현

SwiftUI `TabView`로 하단 탭 바를 구현한다:

- `TabView` + `.tabItem` modifier로 3개 탭 구성
- iOS 18+에서는 `Tab` 구조체 기반 새로운 API 제공
- 탭별 `NavigationStack`으로 독립적 네비게이션 스택 관리
- 커스터마이징이 필요하면 `UITabBar.appearance()`로 UIKit 레벨 조정

---

## 3. Gemini API Swift 연동

### SDK 현황 (2026년 3월 기준)

| SDK | 상태 | 비고 |
|-----|------|------|
| `generative-ai-swift` | **Deprecated** | 사용 불가 |
| **Firebase AI Logic** | **현재 공식** | firebase-ios-sdk에 포함 |
| Google GenAI SDK | Swift 미지원 | Python, JS, Go, Java만 |
| REST API 직접 호출 | 가능 | Firebase 대비 관리 부담 |

### 권장: Firebase AI Logic SDK

#### 요구사항

- Xcode 16.2+
- iOS 15+
- firebase-ios-sdk v12.5.0+

#### 설치 (SPM)

```
패키지 URL: https://github.com/firebase/firebase-ios-sdk
라이브러리 선택: FirebaseAILogic
```

#### 초기화

```swift
import FirebaseAILogic

let ai = FirebaseAI.firebaseAI(backend: .googleAI())
let model = ai.generativeModel(modelName: "gemini-3-flash-preview")
```

#### 이미지 분석 호출

```swift
// UIImage를 직접 전달 (MIME 타입 자동 감지)
let response = try await model.generateContent(image, prompt)
print(response.text ?? "No text")
```

#### 지원 이미지 포맷

- PNG, JPEG, WebP
- 요청 크기 제한: 20MB
- 해상도: 최대 3072x3072으로 자동 축소
- 요청당 최대 3,000개 이미지

### API Key 관리

| 방법 | 보안 수준 | 권장 단계 |
|------|----------|----------|
| Firebase 자동 관리 | 중 | MVP (Firebase가 키를 관리) |
| .xcconfig + .gitignore | 낮음 | 개발 전용 |
| 서버 프록시 + Keychain | 높음 | 프로덕션 |
| Firebase App Check | 높음 | 프로덕션 배포 전 필수 |

**MVP 단계**: Firebase AI Logic이 API 키를 자동 관리하므로 코드에 키를 직접 넣지 않는다. Firebase 콘솔에서 API 활성화만 하면 된다.

**프로덕션**: Firebase App Check를 설정하여 앱의 합법적 요청만 허용.

### 중요 모델 정보 (2026년 3월)

- `gemini-3-pro-preview` → 2026-03-09 만료, `gemini-3.1-pro-preview`로 업데이트 필요
- `gemini-3-flash-preview` → Cue MVP에 권장 (가성비 최적)
- Remote Config으로 모델명을 원격 변경할 수 있도록 구성 권장

---

## 4. HealthKit Swift 네이티브 접근

### React Native 대비 장점

| 항목 | React Native | Swift 네이티브 |
|------|-------------|---------------|
| 브릿지 오버헤드 | 있음 | 없음 |
| 타입 안전성 | 부분적 | 완전 |
| Background Delivery | 라이브러리 의존 | 직접 구현 (안정적) |
| 새 HealthKit API | 라이브러리 업데이트 대기 | 즉시 사용 |

### HRV(SDNN) 읽기

```swift
// 타입 정의
let hrvType = HKQuantityType(.heartRateVariabilitySDNN)

// 쿼리 (Swift Concurrency 사용)
let descriptor = HKSampleQueryDescriptor(
    predicates: [.quantitySample(type: hrvType)],
    sortDescriptors: [SortDescriptor(\.startDate, order: .reverse)],
    limit: 100
)
let samples = try await descriptor.result(for: healthStore)
```

### 수면 데이터 읽기

```swift
let sleepType = HKCategoryType(.sleepAnalysis)
// .inBed, .asleepCore, .asleepDeep, .asleepREM 등 카테고리 분류
```

### 활동량 읽기

```swift
let stepType = HKQuantityType(.stepCount)
let activeEnergyType = HKQuantityType(.activeEnergyBurned)
// HKStatisticsCollectionQuery로 일별 집계
```

### Background Delivery 설정

1. **Entitlement 추가**: `com.apple.developer.healthkit.background-delivery` = YES
2. **Info.plist**: `NSHealthShareUsageDescription` 추가
3. **AppDelegate에서 설정**:

```swift
// application(_:didFinishLaunchingWithOptions:)에서 호출
func setupBackgroundDelivery() {
    let hrvType = HKQuantityType(.heartRateVariabilitySDNN)

    // Observer Query 등록
    let query = HKObserverQuery(sampleType: hrvType, predicate: nil) { query, completionHandler, error in
        // 새 데이터 처리
        completionHandler()
    }
    healthStore.execute(query)

    // Background Delivery 활성화
    healthStore.enableBackgroundDelivery(for: hrvType, frequency: .hourly) { success, error in
        // 설정 완료
    }
}
```

### 제약사항 (기존 조사와 동일)

- 실제 전달 주기는 iOS 재량 (시간당 1회~하루 1회)
- iPhone 잠금 시 HealthKit 접근 차단
- HRV 측정은 Apple Watch 안정 상태에서만 (2~5시간 간격)

---

## 5. SQLite in Swift

### 옵션 비교

| 항목 | SwiftData | Core Data | GRDB.swift | SQLite.swift |
|------|-----------|-----------|------------|--------------|
| 추상화 수준 | 높음 (ORM) | 높음 (ORM) | 중간 (SQL 빌더) | 낮음 (SQL 래퍼) |
| 성능 | 느림 | 보통 | 빠름 | 빠름 |
| Repository 패턴 | 어렵 | 어려움 | **최적** | 가능 |
| 마이그레이션 | 자동 (제한적) | 수동 (복잡) | **수동 (명확)** | 수동 |
| SQL 직접 사용 | 불가 | 불가 | **가능** | 가능 |
| 멀티스레드 | 제한적 | NSManagedObjectContext | **WAL 모드** | 수동 관리 |
| 최신 버전 | Xcode 내장 | Xcode 내장 | 7.10.0 (2026-02) | 0.15.x |
| 최소 요구사항 | iOS 17+ | iOS 3+ | iOS 13+ | iOS 9+ |
| 2026년 추세 | Apple 밀고 있음 | 레거시 | 커뮤니티 인기 | 안정적 |

### 권장: GRDB.swift

#### 선택 이유

1. **Repository 패턴에 최적**: Protocol 기반 DAO 패턴을 자연스럽게 구현
2. **SQL 직접 사용 가능**: 복잡한 쿼리도 자유롭게 작성
3. **마이그레이션 체계화**: `DatabaseMigrator`로 버전별 스키마 관리
4. **WAL 모드**: 동시 읽기/쓰기로 UI 블로킹 없음
5. **데이터베이스 옵저버**: 값 변경 시 SwiftUI 자동 업데이트 가능
6. **성능**: SwiftData/Core Data보다 빠름

#### SwiftData를 선택하지 않는 이유

- iOS 17+ 필수 (Cue는 iOS 15+ 타겟 가능)
- Repository 패턴 적용이 어렵 (ORM 중심 설계)
- SQL 직접 사용 불가
- 복잡한 쿼리에서 한계
- 아직 성숙하지 않음 (버그/제한 보고 다수)

#### 참고: Point-Free의 SharingGRDB / SQLiteData

- Point-Free에서 GRDB 기반의 `SharingGRDB`와 `SQLiteData` 라이브러리를 2026년에 출시
- SwiftData의 대안으로 주목받고 있음
- GRDB 위에 SwiftUI 통합을 더 쉽게 해주는 레이어
- MVP 이후 검토 가치 있음

---

## 6. 이미지 피커

### 갤러리 선택: PHPickerViewController (iOS 14+)

| 항목 | 내용 |
|------|------|
| 도입 | iOS 14 |
| 권한 | **사진 라이브러리 권한 불필요** (별도 프로세스에서 실행) |
| 다중 선택 | `selectionLimit`으로 제한 가능 |
| 검색 | 내장 검색 기능 제공 |
| 필터 | `.images`, `.livePhotos`, `.videos` 등 |

### 카메라 촬영: UIImagePickerController

| 항목 | 내용 |
|------|------|
| 이유 | PHPicker는 카메라 캡처 **미지원** |
| 권한 | `NSCameraUsageDescription` Info.plist 필수 |
| 소스 | `.camera` sourceType 지정 |

### SwiftUI 통합

두 컨트롤러 모두 SwiftUI에서 `UIViewControllerRepresentable`로 래핑하여 사용:

- `PhotoPickerView`: PHPickerViewController 래핑
- `CameraView`: UIImagePickerController 래핑

### Cue 앱 적용

- 음식 사진 촬영 버튼 → `CameraView` (UIImagePickerController)
- 갤러리에서 선택 버튼 → `PhotosPicker` (SwiftUI 네이티브, iOS 16+) 또는 `PHPickerViewController`
- iOS 16+를 타겟한다면 SwiftUI의 `PhotosPicker`를 갤러리용으로 사용 가능 (UIKit 래핑 불필요)

---

## 7. 로컬 알림

### UNUserNotificationCenter

| 항목 | 내용 |
|------|------|
| 무료 Apple ID | **로컬 알림은 동작함** |
| 유료 필요 | Push Notification (원격 알림)만 유료 필요 |
| 권한 요청 | `requestAuthorization(options:)` |
| 트리거 유형 | 시간 기반, 캘린더 기반, 위치 기반 |

### Cue 앱 알림 시나리오

| 시나리오 | 트리거 | 유형 |
|---------|--------|------|
| 모닝 브리핑 | 매일 아침 7시 | `UNCalendarNotificationTrigger` |
| 스트레스 알림 | Background Delivery 콜백 | `UNTimeIntervalNotificationTrigger` |
| 식사 리마인더 | 매일 12시/18시 | `UNCalendarNotificationTrigger` |

### 제한사항

- 로컬 알림은 앱당 최대 64개 예약 가능
- 사용자가 알림 권한을 거부하면 표시 불가
- Background Delivery와 연동 시, 앱이 깨어난 짧은 시간 내에 알림 생성 필요

---

## 8. 프로젝트 구조

### 의존성 관리: Swift Package Manager (SPM)

| 항목 | SPM | CocoaPods |
|------|-----|-----------|
| Apple 공식 | 네 | 아니오 |
| 별도 도구 설치 | 불필요 | `gem install cocoapods` |
| Xcode 통합 | 내장 | 별도 workspace |
| 2026년 추세 | 표준 | 레거시 |
| Firebase 지원 | 지원 | 지원 |
| GRDB 지원 | 지원 | 지원 |

### 권장 폴더 구조

```
Cue/
├── CueApp.swift                    # @main 진입점
├── App/
│   ├── AppDelegate.swift           # Background Delivery 설정
│   └── ContentView.swift           # TabView (루트 뷰)
│
├── Features/                       # 기능별 모듈
│   ├── Food/                       # 음식 분석 기능
│   │   ├── Views/
│   │   │   ├── FoodTabView.swift
│   │   │   ├── FoodAnalysisSheet.swift
│   │   │   └── MealListView.swift
│   │   ├── ViewModels/
│   │   │   ├── FoodTabViewModel.swift
│   │   │   └── FoodAnalysisViewModel.swift
│   │   └── Models/
│   │       ├── Meal.swift
│   │       └── NutritionInfo.swift
│   │
│   ├── Condition/                  # HRV/컨디션 기능
│   │   ├── Views/
│   │   ├── ViewModels/
│   │   └── Models/
│   │
│   └── Briefing/                   # 모닝 브리핑 기능
│       ├── Views/
│       ├── ViewModels/
│       └── Models/
│
├── Core/                           # 공통 핵심 모듈
│   ├── Database/
│   │   ├── AppDatabase.swift       # GRDB DatabasePool 설정
│   │   ├── Migrations.swift        # 스키마 마이그레이션
│   │   └── Repositories/
│   │       ├── MealRepository.swift
│   │       ├── HRVRepository.swift
│   │       └── BriefingRepository.swift
│   │
│   ├── HealthKit/
│   │   ├── HealthKitManager.swift  # HKHealthStore 래핑
│   │   └── HRVService.swift        # HRV 전용 서비스
│   │
│   ├── AI/
│   │   ├── GeminiService.swift     # Firebase AI Logic 래핑
│   │   └── Prompts.swift           # 프롬프트 템플릿
│   │
│   └── Notification/
│       └── NotificationManager.swift
│
├── Shared/                         # 공유 컴포넌트
│   ├── Components/                 # 재사용 UI 컴포넌트
│   │   ├── ScoreGaugeView.swift
│   │   ├── TrendChartView.swift
│   │   └── CoachingCardView.swift
│   ├── Extensions/
│   │   ├── Color+Theme.swift
│   │   ├── Date+Formatting.swift
│   │   └── Double+HRV.swift
│   └── Constants/
│       └── Theme.swift             # 색상, 폰트 상수
│
├── Resources/
│   ├── Assets.xcassets
│   ├── GoogleService-Info.plist    # Firebase 설정
│   └── Localizable.strings
│
└── Packages/                       # 로컬 SPM 패키지 (선택)
    └── CueKit/                     # 핵심 로직 분리 (테스트 용이)
```

### 폴더 구조 설계 원칙

1. **Feature-first**: 기능별로 Views/ViewModels/Models 그룹핑
2. **Core 분리**: DB, HealthKit, AI 등 인프라는 Core/에 집중
3. **Repository 패턴**: Core/Database/Repositories/에 프로토콜 기반 구현
4. **Shared 최소화**: 3개 이상 기능에서 공유하는 것만 Shared/로
5. **테스트 대응**: ViewModel과 Repository는 Protocol로 추상화하여 Mock 테스트 가능

---

## 9. 전체 기술 스택 요약

| 영역 | 기술 | 버전/요구사항 |
|------|------|-------------|
| UI | SwiftUI | iOS 15+ |
| 아키텍처 | MVVM + Repository | - |
| AI | Firebase AI Logic (Gemini) | firebase-ios-sdk 12.5+ |
| DB | GRDB.swift | 7.10.0 / Swift 6.1+ |
| 건강 데이터 | HealthKit (네이티브) | iOS 15+ |
| 이미지 피커 | PHPicker + UIImagePickerController | iOS 14+ |
| 알림 | UNUserNotificationCenter | 로컬 알림 (무료) |
| 의존성 관리 | Swift Package Manager | Xcode 내장 |
| 차트 | Swift Charts | iOS 16+ |

### SPM 의존성 목록

```
1. firebase-ios-sdk (FirebaseAILogic, FirebaseAppCheck)
2. GRDB.swift
3. (선택) swift-dependencies - 의존성 주입
```

---

## 10. React Native 대비 Swift 네이티브 장점

| 항목 | React Native | Swift 네이티브 |
|------|-------------|---------------|
| HealthKit 접근 | 서드파티 라이브러리 의존 | 직접 접근 (안정적) |
| 성능 | JS 브릿지 오버헤드 | 네이티브 성능 |
| 다크 모드 | 수동 구현 | SwiftUI 자동 지원 |
| 앱 크기 | ~30-50MB | ~10-15MB |
| Background Delivery | 라이브러리 업데이트 대기 | 직접 구현 |
| Gemini SDK | REST API 직접 호출 | Firebase SDK 공식 지원 |
| Apple 최신 API | 라이브러리 대기 | 즉시 사용 |
| 디버깅 | React Native Debugger | Xcode Instruments |

### 전환 시 유의사항

1. **Firebase 프로젝트 설정 필요**: AI Logic 사용을 위해 Firebase 프로젝트 생성
2. **Xcode 16.2+ 필요**: Firebase AI Logic 최소 요구사항
3. **iOS 15+ 타겟 권장**: GRDB, Firebase 모두 호환
4. **Apple Developer Program**: 실기기 테스트에 무료 계정 사용 가능, App Store 배포 시 유료 ($99/년)

---

## 다음 단계

- [ ] 기술 스택 최종 확정 (이 조사 결과 기반)
- [ ] Firebase 프로젝트 생성 및 Gemini API 활성화
- [ ] Xcode 프로젝트 초기 구조 설정
- [ ] GRDB 스키마 설계 (Meal, HRVRecord, Briefing 테이블)
- [ ] HealthKit 권한 요청 플로우 구현
- [ ] 음식 사진 분석 프로토타입 (Gemini + 카메라)

---

## 참고 자료

### SwiftUI / 아키텍처
- [SwiftUI vs UIKit 2026 비교](https://ripenapps.com/blog/swiftui-vs-uikit-comparison/)
- [MVVM vs Clean Architecture vs TCA 2026](https://7span.com/blog/mvvm-vs-clean-architecture-vs-tca)
- [SwiftUI TabView 가이드](https://developer.apple.com/documentation/SwiftUI/Enhancing-your-app-content-with-tab-navigation)
- [SwiftUI MVVM 패턴](https://matteomanferdini.com/swiftui-mvvm/)

### Gemini / Firebase
- [Firebase AI Logic 시작하기](https://firebase.google.com/docs/ai-logic/get-started)
- [Firebase AI Logic 이미지 분석](https://firebase.google.com/docs/ai-logic/analyze-images)
- [generative-ai-swift (Deprecated)](https://github.com/google-gemini/deprecated-generative-ai-swift)
- [Firebase AI Logic Swift 사용법](https://medium.com/@hyunjin_96369/how-to-use-firebaseai-logic-sdk-in-swift-w-gemini-api-33fbe3374c87)

### GRDB / Database
- [GRDB.swift GitHub](https://github.com/groue/GRDB.swift)
- [GRDB Repository 패턴](https://github.com/groue/GRDB.swift/issues/240)
- [SharingGRDB - SwiftData 대안](https://www.pointfree.co/blog/posts/168-sharinggrdb-a-swiftdata-alternative)
- [SwiftData 사용 전 고려사항](https://fatbobman.com/en/posts/key-considerations-before-using-swiftdata/)

### HealthKit
- [heartRateVariabilitySDNN - Apple](https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilitysdnn)
- [HealthKit Background Delivery](https://developer.apple.com/documentation/healthkit/hkhealthstore/1614175-enablebackgrounddelivery)
- [SwiftUI HealthKit 읽기](https://www.createwithswift.com/reading-data-from-healthkit-in-a-swiftui-app/)

### 이미지 피커
- [PHPickerViewController 가이드](https://ohmyswift.com/blog/2020/08/29/replacing-uiimagepickercontroller-with-phpickerviewcontroller/)

### API Key 보안
- [SwiftUI API Key 보안 가이드](https://dev.to/msiatrak/securing-api-keys-in-swiftui-a-practical-guide-intro-3f91)
- [iOS Secret Management](https://www.pullrequest.com/blog/ios-app-secret-management-best-practices-for-keeping-your-data-secure/)
- [Swift Keychain 사용법](https://oneuptime.com/blog/post/2026-02-02-swift-keychain-secure-storage/view)

### 프로젝트 구조
- [SwiftUI 프로젝트 구조](https://medium.com/@omarbasaleh2/best-project-structure-for-swiftui-ef03d68da642)
- [SPM 모듈화](https://santoshbotre01.medium.com/modular-project-structure-with-swift-package-manager-spm-c81fb62c8619)
- [iOS 프로젝트 폴더 구조](https://medium.com/@qmshahzad/xcode-ios-project-folder-structure-explained-c888c3161641)
