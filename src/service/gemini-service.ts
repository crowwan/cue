import { GoogleGenAI } from '@google/genai';

// Gemini API 모델 설정
const MODEL_ID = 'gemini-2.5-flash';

// 커스텀 에러 클래스
export class GeminiApiError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'GeminiApiError';
  }
}

export class GeminiRateLimitError extends GeminiApiError {
  constructor() {
    super('오늘 AI 분석 횟수를 모두 사용했어요. 내일 다시 이용해주세요.');
    this.name = 'GeminiRateLimitError';
  }
}

export class GeminiTimeoutError extends GeminiApiError {
  constructor() {
    super('응답 시간이 초과했어요. 다시 시도해주세요.');
    this.name = 'GeminiTimeoutError';
  }
}

export class GeminiParseError extends GeminiApiError {
  constructor(rawText: string) {
    super(`JSON 파싱에 실패했습니다: ${rawText.substring(0, 100)}`);
    this.name = 'GeminiParseError';
  }
}

// 429 에러인지 판별
function isRateLimitError(error: unknown): boolean {
  if (error instanceof Error) {
    const errorWithStatus = error as Error & { status?: number };
    if (errorWithStatus.status === 429) return true;
    if (error.message.includes('429')) return true;
  }
  return false;
}

// JSON 응답에서 마크다운 코드블록 제거
function stripMarkdownCodeBlock(text: string): string {
  const trimmed = text.trim();
  // ```json ... ``` 패턴 제거
  const codeBlockPattern = /^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/;
  const match = trimmed.match(codeBlockPattern);
  if (match) {
    return match[1].trim();
  }
  return trimmed;
}

export class GeminiService {
  private readonly client: GoogleGenAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenAI({ apiKey });
  }

  // 텍스트 프롬프트 호출
  async generateText(prompt: string): Promise<string> {
    const response = await this.callWithRetry({
      model: MODEL_ID,
      contents: prompt,
    });

    if (!response.text) {
      throw new GeminiApiError('Gemini API 응답에 텍스트가 없습니다.');
    }

    return response.text;
  }

  // 이미지 + 텍스트 멀티모달 호출
  async generateWithImage(
    imageBase64: string,
    mimeType: string,
    prompt: string
  ): Promise<string> {
    const response = await this.callWithRetry({
      model: MODEL_ID,
      contents: [
        {
          inlineData: {
            data: imageBase64,
            mimeType,
          },
        },
        prompt,
      ],
    });

    if (!response.text) {
      throw new GeminiApiError('Gemini API 응답에 텍스트가 없습니다.');
    }

    return response.text;
  }

  // JSON 응답 파싱 헬퍼
  async generateJson<T>(prompt: string): Promise<T> {
    const text = await this.generateText(prompt);
    return this.parseJson<T>(text);
  }

  // 이미지 + 텍스트로 JSON 응답 생성
  async generateJsonWithImage<T>(
    imageBase64: string,
    mimeType: string,
    prompt: string
  ): Promise<T> {
    const text = await this.generateWithImage(imageBase64, mimeType, prompt);
    return this.parseJson<T>(text);
  }

  // JSON 파싱
  private parseJson<T>(text: string): T {
    const cleaned = stripMarkdownCodeBlock(text);
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      throw new GeminiParseError(text);
    }
  }

  // 1회 자동 재시도 로직
  private async callWithRetry(
    params: Parameters<GoogleGenAI['models']['generateContent']>[0]
  ): Promise<Awaited<ReturnType<GoogleGenAI['models']['generateContent']>>> {
    try {
      return await this.client.models.generateContent(params);
    } catch (error: unknown) {
      // 429 한도 초과는 재시도하지 않음
      if (isRateLimitError(error)) {
        throw new GeminiRateLimitError();
      }

      // 1회 재시도
      try {
        return await this.client.models.generateContent(params);
      } catch (retryError: unknown) {
        if (isRateLimitError(retryError)) {
          throw new GeminiRateLimitError();
        }
        throw new GeminiApiError(
          '분석에 실패했어요. 다시 시도해주세요.',
          retryError
        );
      }
    }
  }
}

// 환경변수에서 API Key를 읽어 싱글톤 서비스 생성
let defaultService: GeminiService | null = null;

export function getGeminiService(): GeminiService {
  if (!defaultService) {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      throw new GeminiApiError('EXPO_PUBLIC_GEMINI_API_KEY 환경변수가 설정되지 않았습니다.');
    }
    defaultService = new GeminiService(apiKey);
  }
  return defaultService;
}
