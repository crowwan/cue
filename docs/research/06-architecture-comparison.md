# Cue 앱 아키텍처 비교 조사

**조사일**: 2026-03-09
**목적**: 3가지 아키텍처 선택지(풀 Swift / WKWebView 하이브리드 / Capacitor) 비교 분석

---

## 결론 요약

| 평가 항목 | A. 풀 Swift | B. WKWebView 하이브리드 | C. Capacitor |
|-----------|:-----------:|:---------------------:|:------------:|
| 개발 속도 (UI) | ★★★★ | ★★★★★ | ★★★★★ |
| HealthKit 접근성 | ★★★★★ | ★★★★ | ★★☆ |
| Background Delivery | ★★★★★ | ★★★★★ | ★☆☆ |
| 성능/UX | ★★★★★ | ★★★☆ | ★★★☆ |
| 빌드 복잡도 | ★★★★★ | ★★★☆ | ★★★★ |
| 앱 크기 | ★★★★★ | ★★★☆ | ★★☆ |
| 유지보수성 | ★★★★★ | ★★☆ | ★★★☆ |
| 디버깅 용이성 | ★★★★★ | ★★☆ | ★★★☆ |
| **종합 권장** | **1순위** | 3순위 | 2순위 |

**권장사항: A안 (풀 Swift 네이티브) 유지**

---

## A안. 풀 Swift 네이티브 (SwiftUI + MVVM)

> 이미 `05-swift-native-migration.md`에서 상세 조사 완료. 핵심만 요약.

### 구성
- SwiftUI + MVVM + Repository 패턴
- Firebase AI Logic (Gemini), GRDB.swift, HealthKit 직접 접근
- SPM 의존성 관리

### 장점
- HealthKit, 카메라, Background Delivery 등 **모든 네이티브 API 직접 접근**
- 브릿지/WebView 오버헤드 제로
- SwiftUI 다크 모드 자동 지원
- Xcode 단일 프로젝트로 빌드/디버깅 완결
- 앱 크기 최소 (~10-15MB)
- Apple 생태계 최적화 (Instruments, Accessibility 등)

### 단점
- Swift/SwiftUI 학습 필요
- 웹 개발 대비 핫 리로드 제한적 (Xcode Preview로 부분 대체)
- React 경험을 직접 활용할 수 없음

---

## B안. WKWebView 하이브리드 (React UI + Swift 네이티브 기능)

### 아키텍처 개요

```
┌─────────────────────────────────────┐
│         iOS App (Swift)             │
│  ┌───────────────────────────────┐  │
│  │      WKWebView                │  │
│  │  ┌─────────────────────────┐  │  │
│  │  │  React App (번들)       │  │  │
│  │  │  HTML + CSS + JS        │  │  │
│  │  └──────────┬──────────────┘  │  │
│  └─────────────┼─────────────────┘  │
│                │ JavaScript Bridge   │
│  ┌─────────────┴─────────────────┐  │
│  │  Native Layer (Swift)         │  │
│  │  - HealthKit Manager          │  │
│  │  - Camera Controller          │  │
│  │  - SQLite (GRDB)              │  │
│  │  - Gemini API Service         │  │
│  │  - Local Notifications        │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

### 로컬 React 앱 로드 방법

WKWebView에서 앱 번들에 포함된 React 빌드 파일을 로드하는 방식:

1. **React 앱 빌드** (`npm run build`) → `build/` 폴더 생성
2. **빌드 결과물을 Xcode 프로젝트에 복사** (Copy Bundle Resources)
3. **`loadFileURL`로 로드**:

```swift
// React 빌드 결과물의 index.html을 로드
if let indexURL = Bundle.main.url(forResource: "index",
                                  withExtension: "html",
                                  subdirectory: "webapp") {
    webView.loadFileURL(indexURL,
                        allowingReadAccessTo: indexURL.deletingLastPathComponent())
}
```

**핵심**: `allowingReadAccessTo`를 `index.html`이 있는 **디렉토리**로 설정해야 CSS/JS/이미지 등 하위 리소스도 로드 가능.

### JavaScript Bridge 양방향 통신 패턴

#### JS -> Swift (WKScriptMessageHandler)

```swift
// 1. Swift: 메시지 핸들러 등록
let config = WKWebViewConfiguration()
config.userContentController.add(self, name: "healthKit")
config.userContentController.add(self, name: "camera")
config.userContentController.add(self, name: "database")
let webView = WKWebView(frame: .zero, configuration: config)

// 2. Swift: 메시지 수신 처리
func userContentController(_ userContentController: WKUserContentController,
                           didReceive message: WKScriptMessage) {
    guard let body = message.body as? [String: Any],
          let action = body["action"] as? String,
          let requestId = body["requestId"] as? String else { return }

    switch message.name {
    case "healthKit":
        handleHealthKitRequest(action: action, requestId: requestId, params: body)
    case "camera":
        handleCameraRequest(action: action, requestId: requestId)
    default: break
    }
}
```

```javascript
// 3. JavaScript: Swift로 메시지 전송
window.webkit.messageHandlers.healthKit.postMessage({
    requestId: "req-001",
    action: "getHRV",
    params: { days: 7 }
});
```

#### Swift -> JS (evaluateJavaScript)

```swift
// Swift: 결과를 JavaScript 콜백으로 전달
let jsonData = try JSONSerialization.data(withJSONObject: hrvData)
let jsonString = String(data: jsonData, encoding: .utf8)!
webView.evaluateJavaScript(
    "window.nativeBridge.onResult('\(requestId)', \(jsonString))"
) { result, error in
    if let error = error { print("JS 실행 오류: \(error)") }
}
```

```javascript
// JavaScript: 콜백 핸들러
window.nativeBridge = {
    pendingRequests: {},

    // Promise 기반 요청
    request(handler, action, params) {
        return new Promise((resolve, reject) => {
            const requestId = `req-${Date.now()}-${Math.random()}`;
            this.pendingRequests[requestId] = { resolve, reject };
            window.webkit.messageHandlers[handler].postMessage({
                requestId, action, ...params
            });
        });
    },

    // Swift에서 호출하는 결과 콜백
    onResult(requestId, data) {
        const pending = this.pendingRequests[requestId];
        if (pending) {
            pending.resolve(data);
            delete this.pendingRequests[requestId];
        }
    },

    onError(requestId, error) {
        const pending = this.pendingRequests[requestId];
        if (pending) {
            pending.reject(new Error(error));
            delete this.pendingRequests[requestId];
        }
    }
};

// 사용 예시
const hrvData = await window.nativeBridge.request('healthKit', 'getHRV', { days: 7 });
```

### 이미지 데이터 전달 방법

| 방법 | 설명 | 성능 |
|------|------|------|
| Base64 인코딩 | `UIImage` -> Base64 문자열 -> JS `data:image/jpeg;base64,...` | 느림 (크기 33% 증가) |
| 로컬 파일 URL | 이미지를 임시 디렉토리에 저장 -> file URL 전달 | 중간 |
| WKURLSchemeHandler | 커스텀 URL 스킴 등록 -> `<img src="cue://photo/123">` | 빠름 (iOS 11+) |

**음식 사진 분석 시나리오**:
1. Swift에서 카메라로 촬영
2. 이미지를 temp 디렉토리에 저장
3. file path를 JS로 전달 (또는 직접 Swift에서 Gemini API 호출 후 결과만 전달)

### 실제 사례

- **Ionic/Cordova 기반 앱**: 본질적으로 이 패턴 (WebView + 네이티브 플러그인)
- **SAP Hybrid Application Toolkit**: WKWebView 기반 기업용 하이브리드 앱
- **금융/핀테크 앱**: 결제 UI를 WebView로 로드하고 네이티브 인증과 연동
- **WebRTC 앱**: 로직은 WKWebView, 비디오 렌더링은 네이티브 (Ericsson OpenWebRTC)
- 주의: **Capacitor/Ionic이 사실상 이 패턴의 프레임워크화**. 수동으로 구현하면 Capacitor가 해주는 것을 직접 만드는 셈.

### 장점
- React 경험 직접 활용 가능 (CSS, 컴포넌트 등)
- UI 핫 리로드로 빠른 개발 반복
- UI 코드를 웹앱으로도 재사용 가능
- HealthKit, 카메라 등은 네이티브로 완전 제어 가능

### 단점
- **이중 기술 스택 관리**: Swift + React/TypeScript 두 코드베이스
- **디버깅 복잡**: WebView 내부 디버깅은 Safari Web Inspector 필요, 네이티브는 Xcode
- **빌드 파이프라인 복잡**: React 빌드 -> Xcode 번들 복사 -> 앱 빌드 (자동화 스크립트 필요)
- **Bridge 유지보수 부담**: 모든 네이티브 기능마다 Bridge 인터페이스 설계/구현 필요
- **UX 이질감**: WebView UI는 iOS 네이티브 컴포넌트와 룩앤필이 다름 (스크롤 관성, 키보드 동작, 제스처 등)
- **메모리 오버헤드**: WKWebView 자체가 별도 프로세스 → 메모리 사용량 증가
- **앱 크기 증가**: React 빌드 번들 (1-5MB) 추가
- **Capacitor가 이미 존재**: 이 패턴을 직접 구현하는 것은 "바퀴의 재발명"

### 핵심 판단

> **B안을 직접 구현하는 것은 사실상 Capacitor를 수동으로 만드는 것과 같다.**
>
> WKWebView + JavaScript Bridge + 네이티브 기능 래핑 = Capacitor/Cordova가 하는 일.
> 직접 구현하면 Bridge 프로토콜 설계, 에러 처리, 메모리 관리, 스레드 안전성을 모두 직접 해결해야 한다.
> 이 방식을 선택하려면 C안(Capacitor)을 쓰는 것이 합리적이다.

---

## C안. Capacitor (React + 네이티브 쉘)

### 아키텍처 개요

```
┌─────────────────────────────────────┐
│     Capacitor Native Shell          │
│  ┌───────────────────────────────┐  │
│  │  WebView (자동 관리)           │  │
│  │  ┌─────────────────────────┐  │  │
│  │  │  React App              │  │  │
│  │  │  (Vite/CRA 빌드)       │  │  │
│  │  └──────────┬──────────────┘  │  │
│  └─────────────┼─────────────────┘  │
│                │ Capacitor Bridge    │
│  ┌─────────────┴─────────────────┐  │
│  │  Capacitor Plugins             │  │
│  │  - @perfood/capacitor-healthkit│  │
│  │  - @capacitor/camera           │  │
│  │  - @capacitor-community/sqlite │  │
│  │  - @capacitor/local-notifications│ │
│  │  + Custom Swift Plugin (Gemini)│  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

### 플러그인 생태계 (Cue MVP 기능별)

| 기능 | 플러그인 | 상태 | 비고 |
|------|---------|------|------|
| 카메라 | `@capacitor/camera` | 공식, 안정 | 촬영 + 갤러리 선택 |
| SQLite | `@capacitor-community/sqlite` | 커뮤니티, 활발 | 마이그레이션 지원 |
| 로컬 알림 | `@capacitor/local-notifications` | 공식, 안정 | 스케줄 알림 |
| HealthKit | `@perfood/capacitor-healthkit` | 커뮤니티 | **제한적** (아래 상세) |
| Gemini AI | 없음 | - | **커스텀 플러그인 필요** |
| Background Task | `@capgo/capacitor-background-runner` | 커뮤니티 | 제한적 |

### HealthKit 플러그인 상세 분석 (핵심 리스크)

#### @perfood/capacitor-healthkit (v1.3.2, 2025-02)

**지원 데이터 타입**:
- calories, stairs, activity, steps, distance, duration, weight
- 수면 데이터: `SleepData` 인터페이스 존재하나 상세 미문서화
- **HRV (heartRateVariabilitySDNN): 명시적 지원 없음**

**미지원/불확실**:
- HRV 데이터 읽기: 문서에 명시 없음
- Background Delivery (`enableBackgroundDelivery`): **미지원**
- Observer Query: **미지원**
- 권한 거부 감지: 불가 ("no way of knowing")

#### @capgo/capacitor-health

- `heartRateVariability` 데이터 타입 지원 표기
- Background Delivery: 문서에 미언급
- 주간 다운로드 ~1,400 (작은 규모)

#### 판단

> **Cue의 핵심 기능인 HRV 모니터링 + Background Delivery를 Capacitor 플러그인으로 구현하기 어렵다.**
>
> - HRV 지원이 불확실하거나 제한적
> - Background Delivery (Observer Query + enableBackgroundDelivery)는 어떤 플러그인도 지원하지 않음
> - 커스텀 Capacitor 플러그인을 Swift로 작성해야 함 → 결국 Swift 코드 필요
> - 플러그인 유지보수/업데이트를 커뮤니티에 의존

### 빌드/배포

```bash
# Capacitor 프로젝트 구조
npm create vite@latest cue-app -- --template react-ts
cd cue-app
npm install @capacitor/core @capacitor/cli
npx cap init
npx cap add ios

# 빌드 & 동기화
npm run build
npx cap sync ios
npx cap open ios  # Xcode 열기
```

- **무료 Apple ID**: Capacitor 앱도 Xcode에서 동일하게 무료 프로비저닝 가능
- **제한**: 프로비저닝 프로파일 7일 유효, 기기 3대 제한 (Swift 네이티브와 동일)

### 앱 크기

| 항목 | 크기 |
|------|------|
| Capacitor 쉘 + WebView | ~5-10MB 추가 |
| React 앱 번들 | ~1-5MB |
| 네이티브 플러그인 | ~1-3MB |
| **예상 총 크기** | **~20-40MB** |
| 참고: 풀 Swift | ~10-15MB |

### 성능

- WebView 초기 로드: 네이티브 대비 100-300ms 느림 (Capacitor 6에서 30% 개선)
- 스크롤/애니메이션: 대부분 충분하나 복잡한 제스처에서 차이 체감
- JavaScript 실행: Nitro 엔진으로 빠르지만 네이티브 Swift보다 느림
- 메모리: WebView 별도 프로세스로 추가 메모리 사용

### 장점
- React 경험 즉시 활용
- 학습 곡선 거의 없음 (웹 개발자 기준)
- CLI 도구로 빌드 자동화 편리
- 웹/iOS/Android 코드 공유 가능
- 풍부한 공식/커뮤니티 플러그인

### 단점
- **HealthKit HRV + Background Delivery 지원 부족** (Cue 핵심 기능)
- Gemini API용 커스텀 플러그인 Swift로 작성 필요
- WebView 성능 오버헤드
- 앱 크기 2-3배 (네이티브 대비)
- iOS 네이티브 UX와 이질감 (스크롤, 키보드, 제스처)
- 플러그인 의존성 (업데이트 지연, 호환성 깨짐 리스크)
- Xcode 16.3 / Swift 6.2 최신 기능 활용 제한

---

## 상세 비교표

### 1. 개발 경험/속도

| 항목 | A. 풀 Swift | B. WKWebView 하이브리드 | C. Capacitor |
|------|------------|----------------------|-------------|
| UI 개발 속도 | SwiftUI 선언적 (빠름) | React (매우 빠름) | React (매우 빠름) |
| 핫 리로드 | Xcode Preview (부분적) | Vite HMR (완전) | Vite HMR (완전) |
| 디버깅 | Xcode 통합 (우수) | Xcode + Safari (분산) | Chrome DevTools + Xcode (분산) |
| 기존 경험 활용 | Swift 학습 필요 | React 활용 | React 활용 |

### 2. 네이티브 기능 접근성

| 기능 | A. 풀 Swift | B. WKWebView 하이브리드 | C. Capacitor |
|------|------------|----------------------|-------------|
| HealthKit HRV | 직접 접근 | Swift로 구현 -> Bridge | 플러그인 불확실 |
| Background Delivery | 직접 구현 | Swift로 구현 (Bridge 불필요) | **미지원** |
| 카메라 | UIImagePickerController | Swift로 구현 -> Bridge | 공식 플러그인 |
| SQLite | GRDB.swift | GRDB.swift (Swift 측) | 커뮤니티 플러그인 |
| 로컬 알림 | UNUserNotificationCenter | Swift로 구현 -> Bridge | 공식 플러그인 |
| Gemini API | Firebase AI Logic SDK | Firebase SDK (Swift 측) | **커스텀 필요** |

### 3. 성능

| 항목 | A. 풀 Swift | B. WKWebView 하이브리드 | C. Capacitor |
|------|------------|----------------------|-------------|
| 앱 시작 시간 | 최소 | +100-300ms (WebView 로드) | +100-300ms |
| 애니메이션 | 60fps 네이티브 | WebView 제한 | WebView 제한 |
| 메모리 | 최소 | WebView 별도 프로세스 | WebView 별도 프로세스 |
| 스크롤 반응성 | 네이티브 | 웹 스크롤 (차이 있음) | 웹 스크롤 |

### 4. 빌드/배포

| 항목 | A. 풀 Swift | B. WKWebView 하이브리드 | C. Capacitor |
|------|------------|----------------------|-------------|
| 빌드 단계 | Xcode 빌드 1단계 | React 빌드 + Xcode 빌드 2단계 | npm build + cap sync + Xcode 3단계 |
| 무료 Apple ID | 호환 | 호환 | 호환 |
| CI/CD 복잡도 | 낮음 | 중간 | 중간 |
| 프로젝트 설정 | Xcode 단일 | Xcode + npm/webpack 이중 | Capacitor CLI + Xcode |

### 5. 앱 크기 (예상)

| 아키텍처 | 예상 크기 |
|---------|---------|
| A. 풀 Swift | 10-15MB |
| B. WKWebView 하이브리드 | 15-25MB |
| C. Capacitor | 20-40MB |

### 6. 유지보수성

| 항목 | A. 풀 Swift | B. WKWebView 하이브리드 | C. Capacitor |
|------|------------|----------------------|-------------|
| 코드베이스 | Swift 단일 | Swift + React 이중 | React + Swift 플러그인 |
| 의존성 관리 | SPM | SPM + npm | npm + SPM (Capacitor) |
| 업데이트 추적 | Apple SDK만 | Apple SDK + React 생태계 | Capacitor + 플러그인 호환성 |
| 디버깅 범위 | Xcode 통합 | 분산 (2개 도구) | 분산 (2개 도구) |

---

## Cue MVP 기능별 적합도

| MVP 기능 | A. 풀 Swift | B. WKWebView | C. Capacitor | 핵심 이유 |
|---------|:-----------:|:----------:|:----------:|---------|
| 음식 사진 분석 (Gemini) | **최적** | 가능 | 커스텀 필요 | Firebase AI Logic SDK는 Swift 전용 |
| HRV 스트레스 모니터링 | **최적** | 가능 | **리스크** | HRV + Background Delivery 플러그인 부재 |
| 모닝 브리핑 | 최적 | 가능 | 가능 | UI 중심이라 어디서든 가능 |
| 다크 모드 퍼스트 | **자동** | CSS 직접 | CSS 직접 | SwiftUI 자동 지원 |

---

## 최종 권장사항

### A안 (풀 Swift 네이티브)을 권장하는 이유

1. **HealthKit 완전 접근**: HRV + Background Delivery + Observer Query를 직접 구현 가능. Capacitor 플러그인은 이 조합을 지원하지 않음.

2. **Gemini SDK 네이티브 지원**: Firebase AI Logic은 Swift SDK만 공식 지원. B/C안에서도 결국 Swift로 Gemini 호출 코드를 작성해야 함.

3. **빌드 단순성**: Xcode 하나로 완결. 하이브리드 방식은 React 빌드 + 네이티브 빌드 + 동기화라는 추가 복잡성 발생.

4. **성능/UX**: 3개 MVP 기능 모두 네이티브 느낌이 중요 (카메라 전환, 건강 데이터 차트, 알림 등).

5. **유지보수**: 단일 언어/프레임워크 → 디버깅, 테스트, 의존성 관리 단순화.

### B안을 권장하지 않는 이유

- **바퀴의 재발명**: WKWebView + Bridge를 직접 구축하는 것은 Capacitor가 이미 해결한 문제를 다시 만드는 것.
- 구현은 가능하나, Bridge 프로토콜 설계/에러처리/스레드 안전성을 직접 책임져야 함.
- 이 방식을 원한다면 C안(Capacitor)이 더 합리적.

### C안이 차선인 이유

- React 경험을 활용할 수 있다는 점에서 매력적.
- 그러나 **Cue의 핵심 기능(HRV + Background Delivery)에서 플러그인 한계**가 결정적 약점.
- 커스텀 Swift 플러그인을 작성해야 하는 범위가 넓어, "React로 UI만 만들고 나머지는 Swift" 상황이 됨.

### React 경험을 살리고 싶다면

- SwiftUI의 선언적 패러다임은 React와 매우 유사 (`@State` = `useState`, `body` = `render`)
- React 개발자가 SwiftUI를 배우는 학습 곡선은 상대적으로 완만
- MVP 3개 화면 기준 SwiftUI 학습 + 구현이 Bridge 설계/구현보다 빠를 가능성 높음

---

## 참고 자료

### WKWebView / JavaScript Bridge
- [Two-way communication between iOS WKWebView and web page](https://diamantidis.github.io/2020/02/02/two-way-communication-between-ios-wkwebview-and-web-page)
- [How to Establish Two-Way Communication Bridge](https://oleksandrbandyliuk.dev/posts/2024/03/how-to-establish-two-way-communication-bridge-between-native-ios-swift-app-and-javascript-using-wkwebview/)
- [iOS WKWebView Communication Using Javascript and Swift](https://medium.com/john-lewis-software-engineering/ios-wkwebview-communication-using-javascript-and-swift-ee077e0127eb)
- [Bridging the Gap Between iOS Native and JavaScript](https://eddmann.com/posts/bridging-the-gap-between-ios-native-functionality-and-javascript-web-applications/)
- [WKWebView load local web files (Swift)](https://programmingwithswift.com/wkwebview-load-local-web-files-swift/)
- [WKWebViewJavascriptBridge (GitHub)](https://github.com/Lision/WKWebViewJavascriptBridge)
- [WebKit for SwiftUI (WWDC 2025)](https://dev.to/arshtechpro/wwdc-2025-webkit-for-swiftui-2igc)

### Capacitor
- [Capacitor vs React Native (2025)](https://nextnative.dev/blog/capacitor-vs-react-native)
- [Using Capacitor with React](https://capacitorjs.com/solution/react)
- [Building Native Applications with Capacitor and ReactJS](https://dev.to/eddiemuhoro/building-native-applications-with-capacitor-and-reactjs-26a1)
- [@perfood/capacitor-healthkit (GitHub)](https://github.com/perfood/capacitor-healthkit)
- [@capgo/capacitor-health](https://capgo.app/docs/plugins/health/)
- [@capacitor-community/sqlite (GitHub)](https://github.com/capacitor-community/sqlite)
- [Using iOS HealthKit with Capacitor](https://ionicacademy.com/healthkit-capacitor-ionic/)

### 무료 Apple ID + Capacitor
- [Deploying to a Device without Apple Developer Account (Ionic)](https://ionic.io/blog/deploying-to-a-device-without-an-apple-developer-account)

### 기존 조사 문서
- `docs/research/05-swift-native-migration.md` - A안 상세 조사
