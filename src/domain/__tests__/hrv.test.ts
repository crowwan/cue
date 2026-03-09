import {
  HrvRecord,
  StressBaseline,
  DailyStressSummary,
  StressLevel,
  createHrvRecord,
  createStressBaseline,
} from '../hrv';

describe('HRV 도메인 모델', () => {
  describe('HrvRecord', () => {
    it('HRV 측정 기록을 생성한다', () => {
      const record: HrvRecord = createHrvRecord({
        sdnn: 50.3,
        hrvScore: 60,
        stressScore: 40,
        stressLevel: 'moderate',
        measuredAt: '2026-03-09T10:30:00.000Z',
        source: 'Apple Watch Series 9',
      });

      expect(record.id).toBeDefined();
      expect(record.sdnn).toBe(50.3);
      expect(record.hrvScore).toBe(60);
      expect(record.stressScore).toBe(40);
      expect(record.stressLevel).toBe('moderate');
      expect(record.measuredAt).toBe('2026-03-09T10:30:00.000Z');
      expect(record.source).toBe('Apple Watch Series 9');
      expect(record.createdAt).toBeDefined();
    });

    it('생성 시 id가 자동으로 부여된다', () => {
      const record1 = createHrvRecord({
        sdnn: 50,
        hrvScore: 60,
        stressScore: 40,
        stressLevel: 'moderate',
        measuredAt: '2026-03-09T10:30:00.000Z',
        source: 'Apple Watch',
      });

      const record2 = createHrvRecord({
        sdnn: 50,
        hrvScore: 60,
        stressScore: 40,
        stressLevel: 'moderate',
        measuredAt: '2026-03-09T11:30:00.000Z',
        source: 'Apple Watch',
      });

      expect(record1.id).not.toBe(record2.id);
    });
  });

  describe('StressBaseline', () => {
    it('스트레스 기준선을 생성한다', () => {
      const baseline: StressBaseline = createStressBaseline({
        movingAverage7d: 45.2,
        dataPointCount: 7,
        isEstablished: true,
      });

      expect(baseline.id).toBeDefined();
      expect(baseline.movingAverage7d).toBe(45.2);
      expect(baseline.dataPointCount).toBe(7);
      expect(baseline.isEstablished).toBe(true);
      expect(baseline.updatedAt).toBeDefined();
    });

    it('7일 미만 데이터일 때 기준선이 미확립 상태이다', () => {
      const baseline = createStressBaseline({
        movingAverage7d: 40,
        dataPointCount: 3,
        isEstablished: false,
      });

      expect(baseline.isEstablished).toBe(false);
      expect(baseline.dataPointCount).toBe(3);
    });
  });

  describe('DailyStressSummary', () => {
    it('일일 스트레스 요약을 표현한다', () => {
      const summary: DailyStressSummary = {
        date: '2026-03-09',
        avgStressScore: 35,
        maxStressScore: 55,
        minStressScore: 20,
        measurementCount: 4,
        avgSdnn: 52.5,
      };

      expect(summary.date).toBe('2026-03-09');
      expect(summary.avgStressScore).toBe(35);
      expect(summary.maxStressScore).toBe(55);
      expect(summary.minStressScore).toBe(20);
      expect(summary.measurementCount).toBe(4);
      expect(summary.avgSdnn).toBe(52.5);
    });
  });

  describe('StressLevel', () => {
    it('스트레스 레벨이 5단계로 정의된다', () => {
      const levels: StressLevel[] = [
        'very_low',
        'low',
        'moderate',
        'high',
        'very_high',
      ];
      expect(levels).toHaveLength(5);
    });
  });
});
