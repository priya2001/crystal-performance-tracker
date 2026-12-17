import { GoogleGenAI } from '@google/genai';

const MODEL_FALLBACK_CHAIN = [
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
];

export function isAIConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY ?? '';
  return Boolean(key) && !key.includes('your-gemini-api-key');
}

function isTransientError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const status = (err as { status?: number; statusCode?: number }).status ??
    (err as { statusCode?: number }).statusCode;
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = err instanceof Error ? err.message : '';
  return /503|429|high demand|unavailable|overloaded/i.test(msg);
}

export async function generateStructuredJSON<T>(
  systemInstruction: string,
  prompt: string,
  schema: Record<string, unknown>
): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes('your-gemini-api-key')) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add a free Google AI Studio key to .env.local.'
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  let lastError: unknown;

  for (const model of MODEL_FALLBACK_CHAIN) {
    try {
      const interaction = await ai.interactions.create({
        model,
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
      });

      const text = interaction.output_text;
      if (!text) {
        throw new Error('Gemini API returned an empty response.');
      }

      return JSON.parse(text) as T;
    } catch (err) {
      lastError = err;
      if (!isTransientError(err)) {
        throw err;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Gemini API is temporarily unavailable.');
}
