import {
  GeminiService,
  GeminiApiError,
  GeminiRateLimitError,
  GeminiTimeoutError,
  GeminiParseError,
} from '../gemini-service';

// @google/genai SDK 모킹
const mockGenerateContent = jest.fn();
jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent,
    },
  })),
}));

describe('Gemini 서비스', () => {
  let service: GeminiService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new GeminiService('test-api-key');
  });

  describe('텍스트 프롬프트 호출', () => {
    it('텍스트 프롬프트를 전송하고 응답 텍스트를 반환한다', async () => {
      mockGenerateContent.mockResolvedValue({
        text: '안녕하세요!',
      });

      const result = await service.generateText('인사해줘');

      expect(result).toBe('안녕하세요!');
      expect(mockGenerateContent).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'gemini-2.5-flash',
          contents: '인사해줘',
        })
      );
    });

    it('응답 텍스트가 없으면 에러를 던진다', async () => {
      mockGenerateContent.mockResolvedValue({
        text: undefined,
      });

      await expect(service.generateText('질문')).rejects.toThrow(GeminiApiError);
    });
  });

  describe('이미지 + 텍스트 프롬프트 호출', () => {
    it('이미지와 텍스트를 함께 전송하고 응답을 반환한다', async () => {
      mockGenerateContent.mockResolvedValue({
        text: '비빔밥입니다',
      });

      const result = await service.generateWithImage(
        'base64imagedata',
        'image/jpeg',
        '이 음식이 뭔가요?'
      );

      expect(result).toBe('비빔밥입니다');
      expect(mockGenerateContent).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'gemini-2.5-flash',
          contents: [
            {
              inlineData: {
                data: 'base64imagedata',
                mimeType: 'image/jpeg',
              },
            },
            '이 음식이 뭔가요?',
          ],
        })
      );
    });
  });

  describe('JSON 응답 파싱', () => {
    it('JSON 문자열을 파싱하여 객체로 반환한다', async () => {
      const jsonResponse = JSON.stringify({ isFood: true, foods: [] });
      mockGenerateContent.mockResolvedValue({
        text: jsonResponse,
      });

      const result = await service.generateJson<{ isFood: boolean; foods: unknown[] }>(
        '음식 분석해줘'
      );

      expect(result.isFood).toBe(true);
      expect(result.foods).toEqual([]);
    });

    it('JSON 앞뒤에 마크다운 코드블록이 있어도 파싱한다', async () => {
      mockGenerateContent.mockResolvedValue({
        text: '```json\n{"isFood": true}\n```',
      });

      const result = await service.generateJson<{ isFood: boolean }>('분석');

      expect(result.isFood).toBe(true);
    });

    it('유효하지 않은 JSON이면 파싱 에러를 던진다', async () => {
      mockGenerateContent.mockResolvedValue({
        text: '이건 JSON이 아닙니다',
      });

      await expect(service.generateJson('분석')).rejects.toThrow(GeminiParseError);
    });
  });

  describe('에러 핸들링', () => {
    it('네트워크 에러 시 1회 재시도 후 실패하면 에러를 던진다', async () => {
      mockGenerateContent
        .mockRejectedValueOnce(new Error('Network error'))
        .mockRejectedValueOnce(new Error('Network error'));

      await expect(service.generateText('질문')).rejects.toThrow(GeminiApiError);
      expect(mockGenerateContent).toHaveBeenCalledTimes(2);
    });

    it('네트워크 에러 시 1회 재시도 후 성공하면 결과를 반환한다', async () => {
      mockGenerateContent
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({ text: '성공' });

      const result = await service.generateText('질문');

      expect(result).toBe('성공');
      expect(mockGenerateContent).toHaveBeenCalledTimes(2);
    });

    it('429 에러 시 재시도 없이 한도 초과 에러를 던진다', async () => {
      const rateLimitError = new Error('429 Resource exhausted');
      Object.assign(rateLimitError, { status: 429 });

      mockGenerateContent.mockRejectedValueOnce(rateLimitError);

      await expect(service.generateText('질문')).rejects.toThrow(GeminiRateLimitError);
      // 429는 재시도하지 않음
      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    });
  });
});
