import { GoogleGenAI } from '@google/genai';

const DEFAULT_MODEL = 'gemini-4-hydrogen';

export function isAIConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY ?? '';
  return Boolean(key) && !key.includes('your-gemini-api-key');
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

  const interaction = await ai.interactions.create({
    model: DEFAULT_MODEL,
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
}
