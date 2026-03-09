# Gemini 2.5 API 조사 결과

**조사일**: 2026-03-09
**목적**: Cue 앱의 음식 사진 분석용 AI API 검토

---

## 결론

Gemini 2.5 Flash 무료 티어로 음식 사진 분석이 **실용적 수준**으로 가능하다.

---

## 1. 이미지 입력 지원

| 모델 | 무료 티어 이미지 입력 | 비고 |
|------|---------------------|------|
| Gemini 2.5 Pro | 지원 | 멀티모달 (text, image, video, audio) |
| Gemini 2.5 Flash | 지원 | 가성비 최적, 권장 |
| Gemini 2.5 Flash-Lite | 지원 | 경량 모델 |

- 이미지 1장당 약 **560 토큰**으로 계산
- 무료 티어에서 이미지 입력에 별도 제한 없음

---

## 2. 무료 사용 한도

| 항목 | Gemini 2.5 Pro | Gemini 2.5 Flash | Gemini 2.5 Flash-Lite |
|------|---------------|-----------------|---------------------|
| RPM (분당 요청) | 5 | 10 | 15 |
| RPD (일일 요청) | 100 | 250 | 1,000 |
| TPM (분당 토큰) | 250,000 | 250,000 | 250,000 |
| 컨텍스트 윈도우 | 1M 토큰 | 1M 토큰 | 1M 토큰 |

- 한도는 프로젝트 단위로 적용, 태평양 시간 자정 리셋
- 음식 사진 분석 용도로 하루 250건이면 개인용/소규모 서비스에 충분

---

## 3. 음식 사진 칼로리 분석 능력

### 검증 사례

- **CalCam** (Google 공식 블로그 소개): Gemini 2.0 Flash로 음식 사진에서 식재료 식별, 무게 추정, 매크로 영양소 계산 수행. 소스/양념까지 분석 가능
- Google AI Developer Competition에서 **Calorify**, **Nutritionist-Food-Recognition** 등 다수 프로젝트가 Gemini API로 구현
- 학술 논문도 존재 (Zenodo: "An AI-Based Food Calorie Estimation System Using Google Gemini API")

### 분석 워크플로우 (CalCam 사례)

1. 이미지 검증 - 음식 포함 여부 확인
2. 분석 - 음식 항목 식별, 재료 분해, 무게 추정, 매크로 영양소 계산
3. 반복 정제 - 구조화된 출력을 모델에 재전달하여 정확도 향상
4. 결과 제공 - 영양소 분류, 건강 가이드 표시

### 한계

- 칼로리 추정은 **근사치** (정확한 값 아님)
- 이미지 품질, 조명, 음식 가시성에 따라 정확도 변동
- 대략적 추정으로 이해해야 함

---

## 4. 가격 정책

### Gemini 2.5 Flash (권장)

| 항목 | 무료 | 유료 (Tier 1) |
|------|------|--------------|
| 입력 (text/image) | 무료 | $0.30 / 1M 토큰 |
| 출력 | 무료 | $2.50 / 1M 토큰 |
| RPD | 250 | 2,000+ |
| RPM | 10 | 200+ |

### Gemini 2.5 Pro

| 항목 | 무료 | 유료 (Tier 1) |
|------|------|--------------|
| 입력 (<=200K) | 무료 | $1.25 / 1M 토큰 |
| 출력 (<=200K) | 무료 | $10.00 / 1M 토큰 |
| RPD | 100 | 1,000+ |

### 비용 추정 (음식 사진 1건 기준)

이미지(560 토큰) + 프롬프트(~200 토큰) + 응답(~500 토큰):
- **무료**: 하루 250회 완전 무료
- **유료 Flash**: 1회 ~$0.0015 (1,000회 = ~$1.5)
- **유료 Pro**: 1회 ~$0.006 (1,000회 = ~$6)

---

## 5. API Key 발급

- **Google AI Studio** (`aistudio.google.com`)에서 무료 발급
- Vertex AI(GCP)와 별도 서비스, AI Studio가 더 간단
- API Key 하나로 모든 Gemini 모델 접근 가능
- REST API 또는 공식 SDK (`@google/genai`)로 호출

---

## 권장사항

1. **Gemini 2.5 Flash 무료 티어로 시작** - 하루 250회면 MVP에 충분
2. 유료 전환 시에도 비용 매우 저렴 (Flash 기준 1,000회 ~$1.5)
3. **프롬프트 설계가 핵심** - 구조화된 JSON 출력 요청 + 반복 정제 패턴 적용
4. 음식 분석 외에도 모닝 브리핑, 운동 추천 등 텍스트 생성에도 동일 API 활용 가능

---

## 참고 자료

- [Gemini API Pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [Gemini API Rate Limits](https://ai.google.dev/gemini-api/docs/rate-limits)
- [CalCam: Transforming Food Tracking with the Gemini API](https://developers.googleblog.com/calcam-transforming-food-tracking-with-the-gemini-api/)
- [Calorify: AI Calorie Scanner](https://ai.google.dev/competition/projects/calorify-ai-calorie-scanner)
