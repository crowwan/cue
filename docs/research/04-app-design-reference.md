# Cue MVP 참고 디자인 조사

**작성일**: 2026-03-09
**목적**: Cue MVP 3개 핵심 기능(음식 분석, HRV 모니터링, 모닝 브리핑)의 디자인 방향 수립을 위한 레퍼런스 앱 조사

---

## 1. 음식 사진 분석 앱 디자인

### 1-1. CalCam (Gemini 기반 음식 칼로리 트래커)

**앱 정보**
- Gemini 2.0 Flash 기반 AI 음식 인식
- "Snap. Count. Achieve." 슬로건
- Google AI 공식 케이스 스터디로 소개됨

**디자인 특징**
- 촬영 즉시 재료별 칼로리 + 매크로 분류(단백질/탄수화물/지방) 분리 표시
- 사용자가 결과 수정 가능 → AI 재평가 피드백 루프
- 개인화된 칼로리 포스터 생성 기능 (공유 유도)
- 식사 별점(meal rating) + 코칭 메시지 함께 표시
- Gemini 도입 후 사용자 만족도 20% 향상

**참고할 점**
- 음식 분석 후 항목별 분리 목록 + 별점/코칭 메시지 조합이 효과적
- 결과 수정 인터랙션: 사용자 신뢰 확보에 중요
- 공유 기능 연결로 소셜 동기부여 유도

**참고 URL**
- [Google Developers Blog - CalCam](https://developers.googleblog.com/en/calcam-transforming-food-tracking-with-the-gemini-api/)
- [Google AI Showcase](https://ai.google.dev/showcase/calcam)
- [App Store](https://apps.apple.com/us/app/calcam-ai-diet-health/id6657976476)

---

### 1-2. Cal AI (Calorie Tracker)

**앱 정보**
- AI 기반 사진 칼로리 추적 앱 (2025년 MyFitnessPal이 인수)
- App Store / Google Play 모두 출시

**디자인 특징**
- 다크 테마 기반 인터페이스 (gray-900 계열 배경)
- 메인 대시보드: 일일 남은 칼로리를 가장 크게 표시, 매크로는 부차적 위치
- 온보딩 25단계 — 정밀 개인화 강조
- 음식 로깅 멀티모달: 사진 스캔 / 바코드 스캔 / DB 검색
- AI 분석 후 자동 일지 기록

**참고할 점**
- 남은 칼로리(잔량) 중심 대시보드 — 목표 지향적 UX
- 다크 테마 + 깔끔한 타이포그래피 조합
- 복수 입력 방식 제공으로 사용성 확보

**참고 URL**
- [App Store - Cal AI](https://apps.apple.com/us/app/cal-ai-calorie-tracker/id6480417616)
- [Behance UI UX Design](https://www.behance.net/gallery/224008331/Cal-AI-Calorie-Counter-Mobile-App-UI-UX-Design)
- [Screens Design Showcase](https://screensdesign.com/showcase/cal-ai-calorie-tracker)

---

### 1-3. MyFitnessPal

**앱 정보**
- 전통적인 식단 트래킹 앱의 대명사
- 2000만+ 식품 DB, Meal Scan 기능 (AI 사진 인식)

**디자인 특징**
- Meal Scan: iOS 16+, Android 9+ 지원
- 97% 인식 정확도 (University of Sydney 연구)
- 인터페이스가 "클러터드(clutter)" 하다는 비판 존재 → 2025년 리디자인 테스트 중
- 칼로리 링/원형 게이지로 일일 섭취량 표시
- 색상 기반 매크로 구분 (탄수화물/단백질/지방 각각 다른 색)

**참고할 점**
- 매크로별 색상 구분 시스템은 학습된 패턴으로 사용자에게 친숙
- 클러터 문제 → Cue는 반대로 극단적 미니멀로 차별화 가능
- Meal Scan 플로우 (촬영 → 확인 → 수정 → 저장) 표준 참고

**참고 URL**
- [App Store](https://apps.apple.com/us/app/myfitnesspal-calorie-counter/id341232718)
- [MyFitnessPal 공식](https://www.myfitnesspal.com/)

---

### 1-4. Yazio

**앱 정보**
- 1억 명+ 사용자, 4.7성 평균
- AI 칼로리 트래커 + 간헐적 단식 앱

**디자인 특징**
- AI 사진 분석: 재료 감지 → 초기 영양 추정 → 사용자 조정
- Smart Adding: 자주 먹는 음식 조합을 단일 식사로 저장 제안
- 깔끔하고 현대적 인터페이스, 부드러운 애니메이션
- iOS 최적화 설계

**참고할 점**
- Smart Adding과 유사한 "즐겨찾기 식사" 패턴 — 반복 사용자 마찰 감소
- 부드러운 전환 애니메이션 → 앱 고급감 향상

**참고 URL**
- [App Store](https://apps.apple.com/us/app/ai-calorie-tracker-by-yazio/id946099227)
- [Yazio 공식](https://www.yazio.com/en)

---

### 1-5. AI 음식 분석 UI 디자인 트렌드 (Behance/Dribbble 2025)

**공통 패턴**
- 분석 결과 화면: 음식 이미지 상단 + 영양 정보 카드 하단 슬라이드업 (bottom sheet)
- 칼로리 수치는 대형 타이포그래피로 강조
- 매크로 비율은 원형/도넛 차트 또는 가로 막대 바 사용
- 코칭 메시지는 별도 카드 또는 상단 배너에 배치
- 다크/라이트 모드 양쪽 지원 증가 추세

**참고 URL**
- [Behance - AI Nutrition App](https://www.behance.net/gallery/224079641/AI-Nutrition-Calorie-Tracking-App-UI-UX-Design)
- [Dribbble - AI Food Calorie Tracker](https://dribbble.com/shots/25657416-AI-Food-Calorie-Tracker-App-I-UI-UX-Design)
- [Behance - AI Based Food Calorie Tracker](https://www.behance.net/gallery/215925739/AI-Based-Food-Calorie-Tracker-App)

---

## 2. 스트레스/HRV 모니터링 앱 디자인

### 2-1. Welltory

**앱 정보**
- 2025년 Product Hunt #1 헬스 앱
- HRV 기반 스트레스/에너지/컨디션 분석

**디자인 특징**
- 3개 핵심 지표: Health(건강), Energy(에너지), Stress(스트레스)
- HRV Statistics 차트: 최근 일/주/월 단위 점수 변화 트렌드
- Fuel Tank + Histogram + Frequency Analysis를 단일 통합 리포트로 합침 (2025 업데이트)
- 측정 노트 기능: 현재 컨디션 메모 → 맥락 데이터 추가
- 차트 전체 리뉴얼: 더 부드럽고 읽기 쉬운 시각화

**참고할 점**
- 복잡한 HRV 데이터를 3개 단순 점수로 압축 → Cue에 그대로 적용 가능
- 일/주/월 트렌드 뷰 전환 패턴은 HRV 탭 필수 요소
- 측정 메모 기능은 MVP 이후 단계에서 고려

**참고 URL**
- [Welltory 공식](https://welltory.com/)
- [Stress Management App](https://welltory.com/devices/stress-management-app/)
- [App Store](https://apps.apple.com/us/app/welltory-health-heart-rate/id1074367771)

---

### 2-2. Elite HRV

**앱 정보**
- HRV 기반 컨디션 모니터링 전문 앱

**디자인 특징**
- 핵심 시각 요소 3종: HRV Score 수치 + Readiness Color Indicator (Green/Yellow/Red) + Autonomic Balance Gauge (자율신경계 균형 게이지)
- Morning Readiness Score: 매일 아침 즉시 컨디션 파악
- Live HRV Biofeedback: 실시간 HRV 차트 + 오디오 호흡 페이서
- 다크 배경 기반 인터페이스

**Green/Yellow/Red 시스템**
| 색상 | 의미 |
|------|------|
| Green | 컨디션 양호, 높은 강도 활동 가능 |
| Yellow | 보통 컨디션, 중간 강도 권장 |
| Red | 회복 필요, 휴식 권장 |

**참고할 점**
- 3색 신호등 시스템 — 직관적 스트레스 레벨 표현의 정석
- Autonomic Balance Gauge (좌우 수평 게이지) — HRV 분포 시각화
- Morning Readiness 개념은 Cue 모닝 브리핑과 완전 일치

**참고 URL**
- [Elite HRV 공식](https://elitehrv.com/)
- [App Store](https://apps.apple.com/ca/app/elite-hrv-wellness-fitness/id868829970)

---

### 2-3. WHOOP

**앱 정보**
- 웨어러블 기반 스트레인(Strain)/회복(Recovery) 점수 플랫폼

**디자인 특징**
- 핵심 색상 팔레트: Cod Gray (#0B0B0B) + White (#FFFFFF) + Red (#FF0100)
- 극단적 미니멀리즘 — 다크 캔버스에 데이터만 강조
- Recovery 점수: 0-100% 원형 게이지, 색상 코딩
  - Green (67-100%): 회복 완료
  - Yellow (34-66%): 보통
  - Red (0-33%): 휴식 필요
- 새 홈 화면 (2025): Sleep / Recovery / Strain 3개 "다이얼" 전면 배치
- Strain은 별도 청색 계열 색상 사용 (회복과 구분)

**참고할 점**
- 극단적 다크 미니멀 + 빨강/초록 강조색 조합 — 임팩트 강함
- 원형 게이지 + 퍼센트 숫자 조합이 회복/스트레스 표현에 최적
- HRV만 따로 표시하지 않고 "Recovery %" 로 번역하는 방식 참고

**참고 URL**
- [WHOOP 공식](https://www.whoop.com/us/en/how-it-works/)
- [WHOOP Brand Color - Mobbin](https://mobbin.com/colors/brand/whoop)
- [App Store](https://apps.apple.com/us/app/whoop/id933944389)

---

## 3. 모닝 브리핑/데일리 요약 디자인

### 3-1. Oura Ring 앱 (2025 리디자인)

**앱 정보**
- 2025년 10월 대규모 리디자인 발표
- 5개 탭 → 3개 탭(Today / Vitals / My Health) 구조 단순화

**디자인 특징**

**Today 탭 (모닝 브리핑 핵심)**
- "One Big Thing" 개념: 오늘 가장 중요한 지표 하나를 전면에 크게 표시
- Readiness / Sleep / Activity 점수를 원형 아이콘으로 상단 배치
- 색상으로 신체 상태 즉각 신호화 (biometric 기반 adaptive 색상)
- 아침에 앱 열면 전날 데이터가 이미 대기 중 (수동 입력 불필요)

**Vitals 탭**
- 수면/스트레스/심혈관 지표를 일/주/월 단위로 분리
- 색상 코딩 카드: 주의 필요 영역 즉시 파악

**My Health 탭**
- 장기 트렌드 + Oura Advisor (AI 인사이트)

**Cumulative Stress 기능**
- 누적 스트레스 시각화 — 단순 일일 스냅샷 너머 장기 패턴 제공

**참고할 점**
- "One Big Thing" 원칙 — Cue 모닝 브리핑에 그대로 적용
- 아침 자동 로딩 UX — 능동적 탐색 없이 요약 제공
- 3개 탭 구조 — Cue의 3개 탭과 동일 수준

**참고 URL**
- [Oura 앱 리디자인 공식 블로그](https://ouraring.com/blog/new-app-design/)
- [TechCrunch - Oura 리디자인](https://techcrunch.com/2025/10/20/oura-launches-redesigned-app-and-cumulative-stress-feature/)
- [9to5Google 리뷰](https://9to5google.com/2025/10/20/oura-app-redesign/)

---

### 3-2. WHOOP 모닝 어세스먼트

**디자인 특징**
- 매일 아침 Recovery % + 권장 운동 강도 레벨 즉시 제공
- 홈 화면 상단: Sleep / Recovery / Strain 3개 다이얼 한눈에
- 텍스트 코칭: "Your body is signaling it can handle a strenuous day" 식의 1-2문장 요약
- 색상(Green/Yellow/Red)이 텍스트보다 먼저 상태 전달

**참고할 점**
- 점수 + 1-2문장 코칭 메시지 패턴 — Cue 모닝 브리핑 기본 구조
- 색상이 언어 장벽 없이 즉각 정보 전달

**참고 URL**
- [WHOOP Recovery](https://support.whoop.com/s/article/WHOOP-Recovery)
- [WHOOP 2025 Launches](https://www.whoop.com/us/en/thelocker/everything-whoop-launched-in-2025/)

---

### 3-3. Rise (수면 부채 트래커)

**앱 정보**
- 수면 부채(Sleep Debt) + 에너지 레벨 최적화 앱

**디자인 특징**
- 메인 지표: 수면 부채 시각화 (얼마나 부족한지)
- 에너지 곡선: 파도(wavy line) 형태로 하루 에너지 흐름 예측
  - 기상 직후 그로기 → 에너지 피크 → 오후 저하 시각화
- 탭 구성: Home(수면 부채) / Sleep(수면 그래프) / Energy(피크 타임) / Tools / Guidance
- 깔끔한 시각화, 직관적 네비게이션

**참고할 점**
- 에너지 곡선(파도 형태) — HRV 탭의 시간대별 스트레스 변화 표현에 응용 가능
- 수면 부채라는 개념적 지표화 → Cue도 복잡한 HRV를 단순 지표로 번역 필요

**참고 URL**
- [Rise 공식](https://www.risescience.com/)
- [App Store](https://apps.apple.com/us/app/rise-sleep-tracker/id1453884781)

---

### 3-4. Gentler Streak (운동 추천 앱)

**앱 정보**
- 2025년 3월 대규모 리디자인 (iOS 26 Liquid Glass 언어 적용)

**디자인 특징**
- 색상 팔레트: 소프트 블루 + 그린 (차분하고 안정적인 분위기)
- "For You" 섹션: 아침에는 웰빙/수면/사이클 인사이트 우선 표시
- Activity Path: 일별/10일/30일 뷰 전환 피커 (Liquid Glass 효과)
- "Go Gentler" 추천: 오늘의 단일 운동 추천 카드 (과도한 운동 방지)
- 큰 굵은 숫자로 주요 수치 강조 + 보조 정보는 작게

**참고할 점**
- "오늘의 추천 하나" 카드 패턴 — Cue 모닝 브리핑 CTA에 적용 가능
- 소프트 블루/그린 컬러 → 스트레스 모니터링 앱과 잘 어울림
- Liquid Glass 효과는 iOS 26 이후 고려

**참고 URL**
- [Gentler Streak 공식](https://gentler.app/)
- [Sketch Blog - Gentler Streak 디자인 철학](https://www.sketch.com/blog/gentler-streak/)
- [Pixso UX 분석](https://pixso.net/articles/gentler/)

---

## 4. 전반적인 건강 앱 디자인 트렌드 (2025-2026)

### 4-1. 색상 팔레트 트렌드

**라이트 모드**
- Elevated Neutrals: 순백 지양 → 소프트 그레이, 웜 샌드, 오트밀 베이지, 스톤 피니시
- 젤 인스파이어드 컬러: 뮤트 사파이어, 더스티 젬스톤, 소프트 프러시안 블루

**다크 모드**
- 2026년 다크 모드는 처음부터 라이트와 함께 설계 (after-thought 아님)
- 헬스 앱 다크 테마: 딥 그레이 (#0F0F0F ~ #1C1C1E 계열) + 강조색
- 배경이 완전한 검정보다 약간 밝은 그레이를 선호하는 추세

**헬스 앱 대표 강조색**
| 앱 | 주요 강조색 |
|------|------------|
| WHOOP | Red (#FF0100) |
| Oura | Gold/Amber |
| Welltory | Teal/Cyan |
| Gentler Streak | Soft Blue + Green |
| Elite HRV | Green / Yellow / Red |

**Adaptive Color System**
- 2026년 핵심 트렌드: 맥락 기반 색상 적응 (밝은 환경 → 대비 강화, 저녁 → 소프트 팔레트)

### 4-2. 타이포그래피

- 핵심 지표: 대형 볼드 숫자 (72~96pt) — 즉각적 인지
- 보조 정보: 소형 레귤러 (12~14pt)
- 한국어 앱: SF Pro / Noto Sans KR 조합 권장
- Variable Font 사용 증가 — 디바이스/환경에 따른 가변 타이포

### 4-3. 카드 기반 레이아웃

- 정보를 소화 가능한 청크로 분리 → 아침 요약에 최적
- 스와이프 가능한 카드 캐러셀 (수평 스크롤)
- 카드 간 명확한 여백 (padding 16~24px, corner radius 16~20px)
- 카드 배경: 배경보다 약간 밝은 (또는 어두운) 톤 구분

### 4-4. 하단 탭 네비게이션

- 3~5개 탭이 표준 (헬스 앱은 3~4개 권장)
- iOS 기준 탭바 높이 49pt
- SF Symbols 또는 미니멀 선형 아이콘
- 선택된 탭은 fill 아이콘 + 강조색, 비선택은 outline + 회색
- 어댑티브 네비게이션: 자주 쓰는 기능이 중앙으로 이동하는 추세

### 4-5. AI 대화형 vs 대시보드형 UI

**2025-2026 트렌드**: 두 가지를 블렌딩
- 대시보드가 현황 파악 (숫자, 차트, 게이지)
- 대화형 AI가 해석 + 코칭 (1-2문장 자연어 인사이트)
- "텍스트 기반 대시보드는 동기부여 안 됨 — 대화가 됨" (industry insight)
- Oura Advisor, WHOOP Coach 등 AI 코치 탭을 별도로 두는 방식

**헬스케어 UI 2026 핵심**
- 원시 데이터(raw data) 최소화 → 스마트 인사이트 최대화
- 사용자가 할 행동을 명확히 알 수 있어야 함 (actionable UX)

**참고 URL**
- [UI Design Trends 2026 - Medium](https://medium.com/@ampldm2025/ui-design-trends-you-will-see-everywhere-in-2026-1aef9a9d2736)
- [Healthcare UI Design 2026](https://www.eleken.co/blog-posts/user-interface-design-for-healthcare-applications)
- [Dark Mode Best Practices 2026](https://www.tech-rz.com/blog/dark-mode-design-best-practices-in-2026/)
- [Color Trends 2026](https://updivision.com/blog/post/ui-color-trends-to-watch-in-2026)
- [Mobile Navigation Patterns 2026](https://phone-simulator.com/blog/mobile-navigation-patterns-in-2026)

---

## 5. Cue MVP 디자인 방향 제안

### 5-1. 전체 색상 및 분위기

**테마 선택**: 다크 모드 우선 + 라이트 모드 지원
- WHOOP의 극단적 미니멀리즘과 Gentler Streak의 따뜻함을 조합

**제안 팔레트**

| 역할 | 색상 | 설명 |
|------|------|------|
| 배경 | `#111214` | 순검정이 아닌 딥 그레이 |
| 카드 배경 | `#1C1E22` | 배경 대비 약간 밝음 |
| 텍스트 주요 | `#F2F2F7` | iOS 다크 표준 |
| 텍스트 보조 | `#8E8E93` | 보조 정보 |
| 강조색 (브랜드) | `#6366F1` | 인디고/바이올렛 — AI 느낌 |
| 스트레스 낮음 | `#34C759` | iOS Green |
| 스트레스 중간 | `#FF9F0A` | iOS Orange |
| 스트레스 높음 | `#FF453A` | iOS Red |
| 음식 분석 | `#32ADE6` | 하늘색 — 신선함 |

**분위기 키워드**: 차분함, AI 신뢰감, 미래적, 깔끔함

---

### 5-2. 탭별 레이아웃 제안

**하단 탭 구성 (3개)**

```
[ 음식 🍽 ]  [ 컨디션 ❤️ ]  [ 브리핑 🌅 ]
```

---

#### 탭 1: 음식 분석 탭

**레이아웃 구조**
```
┌─────────────────────────────────┐
│  오늘의 식사 요약                │  ← 상단 요약 카드
│  칼로리: 1,240 / 2,000 kcal     │
│  ████████░░░░░░  62%            │
├─────────────────────────────────┤
│  [+ 음식 촬영]  [바코드]        │  ← 입력 버튼 (FAB 또는 카드)
├─────────────────────────────────┤
│  오늘 먹은 것                   │  ← 식사 목록
│  ┌──────────────────────┐       │
│  │ 점심  12:30          │       │
│  │ 비빔밥  580 kcal     │       │
│  │ 🟢 단백질 충분       │       │  ← AI 코칭 배지
│  └──────────────────────┘       │
└─────────────────────────────────┘
```

**음식 분석 결과 화면 (Bottom Sheet)**
```
┌─────────────────────────────────┐
│  [음식 사진]                    │  ← 촬영 이미지
│─────────────────────────────────│
│  비빔밥                         │  ← AI 인식 결과
│  580 kcal                       │  ← 대형 볼드 숫자
│                                 │
│  탄수화물  단백질  지방         │
│  78g       22g     12g         │  ← 가로 막대 바
│  ████████  ████   ███          │
│                                 │
│  💬 단백질이 오늘 목표의 44%!  │  ← AI 코칭 메시지
│  저녁에 단백질 위주 식사 추천  │
│                                 │
│  [식사 저장]  [수정]           │  ← 액션 버튼
└─────────────────────────────────┘
```

---

#### 탭 2: 컨디션(HRV) 탭

**레이아웃 구조**
```
┌─────────────────────────────────┐
│  지금 컨디션                    │  ← 섹션 제목
│                                 │
│        [ 72 ]                   │  ← 대형 점수 (0-100)
│      ●●●●●●●○○○               │  ← 게이지 또는 원형
│      🟡 보통 — 적당한 활동 OK  │  ← 상태 색상 + 메시지
│                                 │
├─────────────────────────────────┤
│  7일 HRV 트렌드                 │
│  ┌─────────────────────────┐    │
│  │  ∧   ∧                 │    │  ← 미니 라인 차트
│  │ / \ / \    /∧          │    │
│  │/   V   \  / \          │    │
│  └─────────────────────────┘    │
├─────────────────────────────────┤
│  💬 AI 코칭                     │
│  "오늘은 업무 집중에 좋은 날.  │  ← 1-2문장 자연어 인사이트
│   오후 3시 이후 짧은 산책 추천" │
└─────────────────────────────────┘
```

---

#### 탭 3: 모닝 브리핑 탭

**레이아웃 구조**
```
┌─────────────────────────────────┐
│  안녕하세요, 진완님 🌅          │  ← 인사 헤더
│  3월 9일 월요일                 │
├─────────────────────────────────┤
│  어젯밤 요약                    │  ← 섹션 제목
│  ┌──────┐ ┌──────┐ ┌──────┐  │
│  │ 수면 │ │ HRV  │ │ 활동 │  │  ← 3개 미니 카드
│  │ 7h2m │ │  68  │ │ 8.2k │  │
│  │ 🟢좋음│ │🟡보통│ │🟢달성│  │
│  └──────┘ └──────┘ └──────┘  │
├─────────────────────────────────┤
│  오늘의 Cue                     │  ← AI 브리핑 메인 카드
│  ┌────────────────────────────┐ │
│  │ "어젯밤 수면이 충분했어요. │ │
│  │  HRV는 평소보다 약간 낮지만│ │
│  │  오전 집중업무는 문제없어요.│ │
│  │  오늘 단백질 섭취를         │ │
│  │  신경써보세요 💪"           │ │
│  └────────────────────────────┘ │
├─────────────────────────────────┤
│  이번 주 트렌드 (미니 차트)     │  ← 선택적 섹션
└─────────────────────────────────┘
```

---

### 5-3. 참고할 디자인 패턴 Top 5

**1위: "One Big Thing" 원칙 (Oura)**
- 화면당 핵심 정보 하나를 가장 크게
- 나머지는 보조적 위치
- 적용: 모닝 브리핑 탭의 AI 코칭 메시지를 전면에

**2위: 3색 신호등 시스템 (Elite HRV, WHOOP)**
- Green / Yellow / Red 직관적 상태 표시
- 언어 장벽 없이 즉각 정보 전달
- 적용: HRV 탭의 컨디션 상태 배지

**3위: 대형 볼드 숫자 + Bottom Sheet (Cal AI, WHOOP)**
- 핵심 수치는 72~96pt 볼드로 즉각 인지
- 상세 정보는 Bottom Sheet로 분리
- 적용: 음식 분석 결과, HRV 점수

**4위: 텍스트 코칭 + 데이터 대시보드 블렌딩 (WHOOP, Oura)**
- 원시 데이터를 1-2문장 자연어로 번역
- 차트/게이지는 보조적 역할
- 적용: 모든 탭의 AI 인사이트 섹션

**5위: 미니 3격자 카드 + 라인 트렌드 (Oura Today 탭, Rise)**
- 3개 핵심 지표를 소형 카드로 병렬 배치
- 7일/30일 트렌드 라인 차트 (소형)
- 적용: 모닝 브리핑의 어젯밤 요약 섹션

---

### 5-4. 참고하지 말아야 할 것

- **MyFitnessPal의 클러터** — 너무 많은 정보를 한 화면에
- **과도한 데이터 시각화** — 수치보다 인사이트 우선
- **복잡한 온보딩** (Cal AI의 25단계) — Cue는 HealthKit 자동 연동으로 최소화

---

## 6. 핵심 참고 URL 모음

### 음식 분석 앱
- [CalCam Google Blog](https://developers.googleblog.com/en/calcam-transforming-food-tracking-with-the-gemini-api/)
- [CalCam Google AI Showcase](https://ai.google.dev/showcase/calcam)
- [Cal AI App Store](https://apps.apple.com/us/app/cal-ai-calorie-tracker/id6480417616)
- [Behance - AI Nutrition App UI UX](https://www.behance.net/gallery/224079641/AI-Nutrition-Calorie-Tracking-App-UI-UX-Design)
- [Dribbble - AI Food Calorie Tracker](https://dribbble.com/shots/25657416-AI-Food-Calorie-Tracker-App-I-UI-UX-Design)

### HRV/스트레스 앱
- [Welltory 공식](https://welltory.com/)
- [WHOOP Brand Colors - Mobbin](https://mobbin.com/colors/brand/whoop)
- [Elite HRV 공식](https://elitehrv.com/)
- [WHOOP Developer Docs](https://developer.whoop.com/docs/whoop-101/)

### 모닝 브리핑 앱
- [Oura 새 앱 디자인 블로그](https://ouraring.com/blog/new-app-design/)
- [TechCrunch - Oura Redesign](https://techcrunch.com/2025/10/20/oura-launches-redesigned-app-and-cumulative-stress-feature/)
- [Gentler Streak 공식](https://gentler.app/)
- [Gentler Streak - Apple Developer 인터뷰](https://developer.apple.com/news/?id=3m0ht22s)
- [Rise Science 공식](https://www.risescience.com/)

### 디자인 트렌드
- [Healthcare UI Design 2026 - Eleken](https://www.eleken.co/blog-posts/user-interface-design-for-healthcare-applications)
- [UI Color Trends 2026 - Updivision](https://updivision.com/blog/post/ui-color-trends-to-watch-in-2026)
- [Dark Mode Best Practices 2026](https://www.tech-rz.com/blog/dark-mode-design-best-practices-in-2026/)
- [Mobile Navigation Patterns 2026](https://phone-simulator.com/blog/mobile-navigation-patterns-in-2026)
