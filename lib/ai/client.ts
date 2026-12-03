import OpenAI from 'openai';

let _client: OpenAI | null = null;

export function getGeminiClient(): OpenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  if (!_client) {
    _client = new OpenAI({
      apiKey,
      baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
    });
  }
  return _client;
}

export function isAIConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE === 'true' || !isAIConfigured();
}

export const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const configuredMaxTokens = Number.parseInt(process.env.GEMINI_MAX_TOKENS || '4096', 10);
export const DEFAULT_MAX_TOKENS = Number.isFinite(configuredMaxTokens) ? configuredMaxTokens : 4096;
