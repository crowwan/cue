# Apple HealthKit HRV 데이터 조사 결과

**조사일**: 2026-03-09
**목적**: Cue 앱의 스트레스 분석용 HRV 데이터 접근 방법 검토

---

## 결론

iPhone 앱 + HealthKit만으로 HRV 데이터를 읽을 수 있다. 단, 측정 주기(2~5시간)는 제어 불가하며 실시간 모니터링은 부적합하다.

---

## 1. HRV 데이터 타입

| 항목 | 값 |
|------|------|
| Swift 식별자 | `HKQuantityTypeIdentifier.heartRateVariabilitySDNN` |
| 단위 | milliseconds (ms) |
| iOS 최소 버전 | iOS 11.0 |
| watchOS 최소 버전 | watchOS 4.0 |
| 측정 방식 | SDNN (Standard Deviation of NN intervals) |

### SDNN vs RMSSD

| 항목 | SDNN (HealthKit 제공) | RMSSD (직접 계산 필요) |
|------|----------------------|----------------------|
| 의미 | 심박 간격의 표준편차 | 연속 심박 간격 차이의 제곱근 평균 |
| 반영 | 교감/부교감 신경 모두 | 부교감 신경(미주 신경)에 민감 |
| 용도 | 장기 모니터링 | 단기 스트레스/회복 분석에 적합 |
| 접근 | HealthKit에서 바로 제공 | `HKHeartbeatSeriesSample`에서 RR interval 추출 후 계산 (iOS 13+) |

---

## 2. 측정 주기

| 조건 | 측정 빈도 |
|------|----------|
| 일반 상태 | 약 2~5시간 간격 자동 측정 |
| AFib 모니터링 활성화 | 약 1시간 간격 |
| 운동 중 | 측정 안 함 |
| 저전력 모드 | 측정 안 함 |
| 심박수 높은 상태 (스트레스) | 측정 안 함 (안정 상태에서만 기록) |
| 수면 중 | 측정 가능 (가장 깨끗한 신호) |
| 수동 측정 | Mindfulness > Breathe 앱으로 즉시 트리거 가능 |

### 핵심 제약

- Apple Watch가 **안정 상태라고 판단할 때만** HRV를 측정
- 스트레스 상태에서 HRV를 측정하고 싶어도 자동 측정이 안 되는 역설
- 측정 빈도를 앱에서 직접 제어할 수 없음

---

## 3. Background Delivery

### 구현 방식

- `HKObserverQuery` + `enableBackgroundDelivery(_:frequency:withCompletion:)` 사용
- 최소 주기: `HKUpdateFrequency.hourly`

### 실질적 제약

| 제약 | 설명 |
|------|------|
| iOS 재량 | 실제 전달 주기는 시간당 1회~하루 1회까지 변동 |
| iPhone 잠금 시 | HealthKit 스토어 접근 차단 |
| 배터리/CPU | 저전력 모드 등에 따라 전달 지연 가능 |
| 앱 wakeup 시간 | 백그라운드에서 깨어나도 짧은 시간만 활성 |

**결론**: 실시간 모니터링 불가. "주기적 배치 처리" (예: 아침에 전날 밤 데이터 요약)에 적합.

---

## 4. WatchOS 별도 앱 필요 여부

### 결론: MVP에서는 불필요

- Apple Watch가 자동으로 HRV를 측정하여 HealthKit에 저장
- iPhone 앱에서 HealthKit 권한 요청 후 데이터 읽기 가능

### watchOS 앱이 필요한 경우 (2단계)

- 더 자주 측정하고 싶을 때 (수동 트리거)
- 실시간 심박 데이터를 Watch에서 직접 처리
- Watch 자체에서 알림/피드백 제공

---

## 5. 스트레스 지수 변환

### 방법 A: SDNN 기반 (간단, MVP 권장)

```
HRV Score = (ln(SDNN) / 6.5) * 100
Stress Score = 100 - HRV Score
```

- ln(SDNN)은 대략 0~6.5 범위
- HRV가 높을수록 스트레스가 낮음 (역관계)
- Elite HRV에서 600만 건 이상 데이터로 검증

### 방법 B: RMSSD 기반 (정밀, 2단계)

```
1. HKHeartbeatSeriesSample에서 RR interval 추출
2. RMSSD = sqrt(mean(diff(RR_intervals)^2))
3. HRV Score = ln(RMSSD) * 20
4. Stress Score = 100 - HRV Score
```

- RMSSD가 부교감 신경을 더 직접적으로 반영
- RR interval 원시 데이터 접근 필요 (iOS 13+)

### 스트레스 수준 해석

| HRV Score (0-100) | 스트레스 수준 |
|-------------------|-------------|
| 80-100 | 매우 낮음 (이완/회복) |
| 60-80 | 낮음 (정상) |
| 40-60 | 보통 |
| 20-40 | 높음 |
| 0-20 | 매우 높음 |

**주의**: HRV는 나이, 성별, 체력 수준에 따라 기준선이 크게 다름. 절대값보다 **개인 기준선 대비 변화량**이 더 의미 있음.

---

## 6. React Native HealthKit 라이브러리

### 옵션 A: react-native-health

| 항목 | 내용 |
|------|------|
| 패키지 | `react-native-health` |
| HRV 지원 | `getHeartRateVariabilitySamples()` 전용 메서드 |
| Heartbeat Series | `getHeartbeatSeriesSamples()` (RMSSD 계산 가능) |
| Background | 지원 |
| Expo | 미지원 (Bare workflow만) |

### 옵션 B: @kingstinct/react-native-healthkit

| 항목 | 내용 |
|------|------|
| 패키지 | `@kingstinct/react-native-healthkit` |
| HRV 지원 | TypeScript 매핑으로 HealthKit 타입 전체 커버 |
| Background | Expo Plugin에서 지원 |
| Expo | Config Plugin 제공 |
| 추가 의존성 | `react-native-nitro-modules` 필요 |

### 비교

| 항목 | react-native-health | @kingstinct/react-native-healthkit |
|------|---------------------|-----------------------------------|
| HRV API | 전용 메서드 | 범용 쿼리 |
| TypeScript | 부분적 | 완전 지원 |
| Expo | 미지원 | 지원 |
| 커뮤니티 | 더 많은 사용자 | 더 활발한 유지보수 |

**권장**: Expo 사용 시 `@kingstinct/react-native-healthkit`, Bare RN은 `react-native-health`

---

## 권장사항

1. **MVP**: iPhone 앱에서 HealthKit SDNN 데이터 읽기로 시작
2. **스트레스 지수**: 초기에는 SDNN 기반 ln 변환, 추후 RMSSD로 정밀도 향상
3. **측정 빈도 한계 UX**: 사용자에게 Breathe 앱으로 수동 측정을 유도하는 안내 필요
4. **개인화**: 7~14일 이동 평균 대비 변화량으로 스트레스 판단 (학술적으로 유효)

---

## 참고 자료

- [heartRateVariabilitySDNN - Apple Developer](https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilitysdnn)
- [Apple Watch HRV Measurement Frequency - PeakWatch](https://doc.peakwatch.co/en/guide/frequency-of-hrv-measurement.html)
- [How do you calculate the HRV score? - Elite HRV](https://help.elitehrv.com/article/54-how-do-you-calculate-the-hrv-score)
- [react-native-health - GitHub](https://github.com/agencyenterprise/react-native-health)
- [@kingstinct/react-native-healthkit - GitHub](https://github.com/kingstinct/react-native-healthkit)
