# Cue MVP - 컨텍스트 & 결정사항

## 상태
- 단계: Swift 네이티브 전환 결정, 구현 시작 전
- 진행률: 0 / 23 작업 완료
- 최종 수정: 2026-03-09

---

## 프로젝트 배경

Cue는 기존 건강 앱들이 데이터를 수집만 하고 행동 제안을 하지 않는 문제를 해결하려는 앱이다. AI(Gemini)가 건강 데이터를 종합 분석하고, 적절한 타이밍에 구체적인 행동을 제안한다.

개인 프로젝트로 시작하며, MVP는 3개 기능(음식 분석, HRV 스트레스, 모닝 브리핑)을 간단한 형태로 구현한다.

---

## React Native → Swift 전환 이유 (2026-03-09)

### 문제
React Native (Expo SDK 55) + Xcode 16.3 (Swift 6.2)에서 빌드 불가.
- `expo-modules-core`: Swift 6.2 strict concurrency 에러 22개
- `expo-router`: iOS 26.0 API 참조 에러 8개
- Swift 5 모드로 전환하면 `@MainActor` conformance 문법 에러
- 즉, Swift 6이면 concurrency 에러, Swift 5이면 문법 에러 → 막다른 길

### 시도한 것들 (시간순)
1. Expo Go → SDK 55 미지원
2. QR 코드 → AP isolation으로 연결 불가
3. USB + Developer Mode → 코드 서명 문제
4. Personal Team 서명 → Push Notifications capability 에러
5. expo-notifications 제거 → expo-modules-core Swift 6.2 에러
6. SWIFT_STRICT_CONCURRENCY=minimal → 여전히 에러
7. SWIFT_VERSION=5.0 → @MainActor 문법 에러
8. @MainActor 패치 → expo-router iOS 26 API 에러

### 결론
Xcode 16.3과 Expo SDK 55의 호환성 문제가 근본 원인. iOS 전용 앱에서 React Native의 오버헤드가 이점을 상회함.

---

## 주요 파일

**리서치**:
- `docs/research/01-gemini-api.md` - Gemini API 무료 티어
- `docs/research/02-healthkit-hrv.md` - HRV SDNN, 측정 주기 제약
- `docs/research/03-feature-ideas.md` - 기능 아이디어 로드맵
- `docs/research/04-app-design-reference.md` - 디자인 레퍼런스
- `docs/research/05-swift-native-migration.md` - Swift 전환 기술 조사

**기획**:
- `dev/active/cue-mvp/plan.md` - MVP 기획서 (Swift 버전)
- `dev/active/cue-mvp/context.md` - 이 파일
- `dev/active/cue-mvp/tasks.md` - 작업 체크리스트 (23개)

**기능 스펙** (플랫폼 무관, 그대로 유지):
- `docs/feature-spec/01-meal-analysis.md` - 식단 분석 상세 기획
- `docs/feature-spec/02-hrv-stress.md` - HRV 스트레스 상세 기획
- `docs/feature-spec/03-morning-briefing.md` - 모닝 브리핑 상세 기획

---

## 주요 결정

### 1. SwiftUI + MVVM (2026-03-09)
- **근거**: MVP 개발 속도, 다크 모드 자동 지원, @Observable 매크로
- **대안**: UIKit (완전 제어, 레거시), TCA (학습 곡선 가파름)

### 2. Firebase AI Logic (Gemini) (2026-03-09)
- **근거**: 공식 Swift SDK, API key 자동 관리
- **대안**: REST API 직접 호출 (Firebase 의존성 없지만 관리 부담)
- **주의**: generative-ai-swift는 Deprecated

### 3. GRDB.swift (2026-03-09)
- **근거**: Repository 패턴 최적, SQL 직접 사용, DatabaseMigrator
- **대안**: SwiftData (iOS 17+ 필수, 미성숙), Core Data (복잡)

### 4. SDNN 기반 스트레스 지수 (유지)
- **공식**: Stress Score = 100 - (ln(SDNN) / 6.5 * 100)

### 5. 다크 모드 퍼스트 디자인 (유지)
- 배경 #111214, 브랜드 #6366F1, 신호등 Green/Yellow/Red

---

## 재사용 가능한 자산 (React Native → Swift)

### 직접 재사용
- Gemini 프롬프트 텍스트 (음식 분석, 코칭, 브리핑)
- 도메인 모델 설계 (타입 → Swift struct 변환)
- 비즈니스 규칙 (매크로 비율 50/30/20, 스트레스 공식, 기준선 알고리즘)
- 디자인 상수 (색상, 폰트, 간격)
- DB 스키마 설계 (테이블 구조)

### 코드 변환 필요
- TypeScript 도메인 모델 → Swift struct (1:1 변환)
- Repository 인터페이스 → Swift Protocol (1:1 변환)
- Zustand store → @Observable ViewModel

### 새로 작성
- SwiftUI View 전체
- GRDB Repository 구현체
- HealthKit 네이티브 연동
- Firebase AI Logic 서비스
- 이미지 피커 (PhotosPicker + UIImagePickerController)

---

## 제약사항

### Apple Developer Program 미가입
- 무료 Apple ID로 실기기 테스트 가능
- 로컬 알림 가능, Push 알림 불가
- App Store 배포 불가 (Xcode 직접 빌드만)

### HealthKit 측정 주기
- Apple Watch HRV 자동 측정: 2~5시간 간격
- 대응: UI에 "마지막 측정 시간" 표시

### Gemini 무료 티어 한도
- 하루 250회, 분당 10회
- MVP 사용량 ~22회/일, 여유 충분

---

## 인수 노트 (다음 세션용)

### 즉시 할 일
1. 새 Xcode 프로젝트 생성 (SwiftUI App, com.crowwan.cue)
2. SPM으로 firebase-ios-sdk, GRDB.swift 추가
3. Firebase 콘솔에서 iOS 앱 등록
4. 기본 TabView + 다크 모드 Theme 구성
5. 실기기 빌드 확인

### 기존 RN 프로젝트 처리
- 별도 브랜치로 보관하거나 삭제
- docs/ 폴더는 유지 (기능 스펙, 리서치 문서)
