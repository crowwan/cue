# Cue MVP - 기획서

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
| 프레임워크 | **React Native + Expo** (Managed → Dev Build) | Expo Config Plugin으로 HealthKit 연동 가능, 개발 속도 빠름 |
| AI API | **Gemini 2.5 Flash** | 무료 250회/일, 이미지 분석 지원, SDK `@google/genai` |
| HealthKit | **@kingstinct/react-native-healthkit** | Expo Config Plugin 지원, TypeScript 완전 지원, 활발한 유지보수 |
| 로컬 DB | **expo-sqlite** | Expo 공식 지원, SQLite 기반, 동기/비동기 API 모두 제공 |
| 상태관리 | **Zustand** | 경량, 보일러플레이트 최소, React Native 호환 우수 |
| 네비게이션 | **Expo Router** | 파일 기반 라우팅, Expo 공식 지원 |
| UI | **React Native 기본 컴포넌트 + 커스텀** | MVP는 최소 UI, 서드파티 UI 라이브러리 미도입 |

### Expo 선택 근거
- `@kingstinct/react-native-healthkit`이 Expo Config Plugin을 공식 지원
- `expo-sqlite`로 로컬 DB 간편 설정
- EAS Build로 TestFlight 배포 간편
- 단, HealthKit 사용 시 **Expo Dev Build** 필요 (Expo Go 불가)

---

## MVP 3개 기능 상세 스펙

### 기능 1: 음식 사진 분석 + 식단 코칭

**사용자 흐름**:
1. 하단 탭 "식단" 진입
2. 카메라/갤러리에서 음식 사진 선택
3. Gemini Vision API로 분석 요청
4. 결과 표시: 음식명, 추정 칼로리, 탄/단/지 비율
5. 하루 누적 영양소 요약 + 다음 식사 코칭 메시지

**Gemini API 호출 스펙**:
- 모델: `gemini-2.5-flash`
- 입력: 이미지(base64) + 구조화 프롬프트
- 출력: JSON (음식 항목 배열, 각 항목의 칼로리/영양소)
- 예상 소모: 식사당 1~2회 호출 (분석 + 코칭), 하루 최대 6~10회

**데이터 모델** (간단 형태):
```
MealRecord {
  id: string
  date: string (YYYY-MM-DD)
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  photoUri: string
  foods: FoodItem[]
  totalCalories: number
  totalCarbs: number
  totalProtein: number
  totalFat: number
  coachingMessage: string
  createdAt: timestamp
}

FoodItem {
  name: string
  estimatedCalories: number
  carbs: number
  protein: number
  fat: number
}
```

**Gemini API 일일 할당 전략**:
- 음식 분석: 최대 10회/일 (3끼 + 간식 + 재분석)
- 모닝 브리핑: 1회/일
- 스트레스 코칭: 최대 5회/일
- 여유분: ~234회/일 (충분)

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
- 최근 7일 HRV 이동 평균을 기준선으로 설정
- 기준선 대비 20% 이상 하락 시 "스트레스 높음" 판단
- 최초 7일은 일반 인구 기준 (SDNN 30~60ms = 보통)으로 대체

**HealthKit 데이터 읽기 전략**:
- 앱 포그라운드 진입 시 최근 24시간 HRV 샘플 쿼리
- Background Delivery 등록 (hourly) - 새 데이터 있을 때 로컬 DB 업데이트
- 측정 주기 2~5시간 제약 → UI에 "마지막 측정: X시간 전" 표시
- 수동 측정 유도: "더 정확한 측정을 위해 Breathe 앱을 사용해보세요" 안내

**데이터 모델**:
```
HrvRecord {
  id: string
  sdnn: number (ms)
  stressScore: number (0-100)
  measuredAt: timestamp
  source: string (Apple Watch 모델)
}

StressBaseline {
  userId: string
  movingAverage7d: number
  updatedAt: timestamp
}
```

---

### 기능 3: 모닝 브리핑

**사용자 흐름**:
1. 아침 로컬 알림 (설정한 기상 시간)
2. 알림 탭 → 모닝 브리핑 카드 표시
3. 전날 요약: 수면 시간, HRV 트렌드, 활동량(걸음수)
4. Gemini가 생성한 "오늘의 컨디션" 종합 메시지
5. 추천 활동 1~2개

**Gemini API 호출**:
- 입력: 전날 수면/HRV/활동량 데이터 (텍스트)
- 출력: 컨디션 요약 + 추천 활동 (텍스트)
- 하루 1회 호출

**HealthKit 데이터 수집** (전날 기준):
- 수면: `HKCategoryTypeIdentifier.sleepAnalysis` → 총 수면 시간
- HRV: 전날 SDNN 샘플 평균
- 활동량: `HKQuantityTypeIdentifier.stepCount` → 총 걸음수
- 활동 칼로리: `HKQuantityTypeIdentifier.activeEnergyBurned`

**데이터 모델**:
```
MorningBriefing {
  id: string
  date: string (YYYY-MM-DD)
  sleepHours: number
  avgHrv: number
  stepCount: number
  activeCalories: number
  conditionSummary: string (Gemini 생성)
  recommendations: string[] (Gemini 생성)
  createdAt: timestamp
}
```

---

## 저장소 추상화 전략

### Repository 패턴 적용

```
[UI Layer]
    |
[Use Case / Service Layer]
    |
[Repository Interface]  ← 추상화 경계
    |
[SQLite Implementation]  ← MVP 구현체
```

**Repository 인터페이스 예시**:
```typescript
interface MealRepository {
  save(meal: MealRecord): Promise<void>
  findByDate(date: string): Promise<MealRecord[]>
  findById(id: string): Promise<MealRecord | null>
  getDailySummary(date: string): Promise<NutritionSummary>
}

interface HrvRepository {
  save(record: HrvRecord): Promise<void>
  findRecent(hours: number): Promise<HrvRecord[]>
  getBaseline(): Promise<StressBaseline>
  updateBaseline(baseline: StressBaseline): Promise<void>
}

interface BriefingRepository {
  save(briefing: MorningBriefing): Promise<void>
  findByDate(date: string): Promise<MorningBriefing | null>
}
```

**추후 클라우드 전환 시**:
- `SqliteMealRepository` → `SupabaseMealRepository` 교체
- Service Layer 이상은 변경 없음
- 오프라인 우선 + 동기화 전략 추가 가능

---

## 구현 단계

### 0단계: 프로젝트 초기 설정 (2일)
- Expo 프로젝트 생성 (TypeScript)
- 폴더 구조 설정
- expo-sqlite 설정
- HealthKit Config Plugin 설정
- Gemini API Key 설정
- 기본 네비게이션 (탭 3개: 식단, 컨디션, 브리핑)

### 1단계: 저장소 추상화 레이어 (2일)
- Repository 인터페이스 정의
- SQLite 스키마 설계 및 마이그레이션
- SQLite Repository 구현체
- Repository 테스트

### 2단계: 음식 사진 분석 (3일)
- 카메라/갤러리 이미지 선택
- Gemini Vision API 연동 (프롬프트 설계)
- 분석 결과 파싱 및 저장
- 하루 영양소 합산 및 코칭 메시지
- 식단 탭 UI

### 3단계: HRV 스트레스 모니터링 (3일)
- HealthKit 권한 요청 및 HRV 읽기
- 스트레스 지수 계산 로직
- 개인 기준선 (7일 이동 평균)
- 컨디션 탭 UI (게이지 + 상태 메시지)
- Background Delivery 설정

### 4단계: 모닝 브리핑 (2일)
- HealthKit 수면/활동량 데이터 읽기
- 전날 데이터 집계
- Gemini 텍스트 생성 (브리핑 프롬프트)
- 브리핑 탭 UI
- 로컬 알림 설정

### 5단계: 통합 및 마무리 (2일)
- 기능 간 데이터 연동 (식단 데이터 → 브리핑에 반영)
- 에러 핸들링 (API 실패, HealthKit 권한 거부 등)
- 로딩/빈 상태 UI
- TestFlight 배포

**총 예상: 14일 (약 3주, 여유 포함)**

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
- [ ] 저장소 추상화 (Repository 패턴) 적용
- [ ] 모든 데이터 로컬 SQLite에 저장
- [ ] Gemini API 에러 시 사용자 피드백 (재시도/대체 메시지)
- [ ] HealthKit 권한 미부여 시 안내 UI
- [ ] TypeScript strict mode, `any`/`as` 미사용

### 배포
- [ ] Expo Dev Build 성공
- [ ] 실제 iPhone + Apple Watch에서 HRV 데이터 읽기 확인
- [ ] TestFlight 배포

---

## 폴더 구조 (안)

```
cue/
├── app/                        # Expo Router 페이지
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── meal.tsx            # 식단 탭
│   │   ├── condition.tsx       # 컨디션 탭
│   │   └── briefing.tsx        # 브리핑 탭
│   └── _layout.tsx
├── src/
│   ├── domain/                 # 도메인 모델
│   │   ├── meal.ts
│   │   ├── hrv.ts
│   │   └── briefing.ts
│   ├── repository/             # 저장소 추상화
│   │   ├── interfaces/
│   │   │   ├── meal-repository.ts
│   │   │   ├── hrv-repository.ts
│   │   │   └── briefing-repository.ts
│   │   └── sqlite/
│   │       ├── meal-repository.ts
│   │       ├── hrv-repository.ts
│   │       └── briefing-repository.ts
│   ├── service/                # 비즈니스 로직
│   │   ├── gemini-service.ts
│   │   ├── meal-service.ts
│   │   ├── hrv-service.ts
│   │   └── briefing-service.ts
│   ├── healthkit/              # HealthKit 래퍼
│   │   ├── hrv-reader.ts
│   │   ├── sleep-reader.ts
│   │   └── activity-reader.ts
│   ├── components/             # 공통 컴포넌트
│   └── utils/
│       ├── stress-calculator.ts
│       └── date-utils.ts
├── assets/
├── app.json
├── tsconfig.json
└── package.json
```
