import { afterEach, describe, expect, it, vi } from 'vitest';

const originalApiKey = process.env.GEMINI_API_KEY;
const originalDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE;
const originalModel = process.env.GEMINI_MODEL;

afterEach(() => {
  for (const [name, value] of [
    ['GEMINI_API_KEY', originalApiKey],
    ['NEXT_PUBLIC_DEMO_MODE', originalDemoMode],
    ['GEMINI_MODEL', originalModel],
  ] as const) {
    if (value === undefined) {
      delete process.env[name];
    } else {
      process.env[name] = value;
    }
  }
  vi.resetModules();
});

describe('Gemini client configuration', () => {
  it('uses demo mode when no Gemini key is configured', async () => {
    delete process.env.GEMINI_API_KEY;
    process.env.NEXT_PUBLIC_DEMO_MODE = 'false';
    vi.resetModules();

    const { isAIConfigured, isDemoMode } = await import('./client');

    expect(isAIConfigured()).toBe(false);
    expect(isDemoMode()).toBe(true);
  });

  it('creates a client for the Gemini OpenAI-compatible endpoint', async () => {
    process.env.GEMINI_API_KEY = 'test-key';
    process.env.NEXT_PUBLIC_DEMO_MODE = 'false';
    delete process.env.GEMINI_MODEL;
    vi.resetModules();

    const { DEFAULT_MODEL, getGeminiClient, isAIConfigured, isDemoMode } = await import('./client');
    const client = getGeminiClient();

    expect(isAIConfigured()).toBe(true);
    expect(isDemoMode()).toBe(false);
    expect(DEFAULT_MODEL).toBe('gemini-2.5-flash');
    expect(client.baseURL).toBe('https://generativelanguage.googleapis.com/v1beta/openai/');
  });

  it('keeps demo mode enabled when explicitly requested', async () => {
    process.env.GEMINI_API_KEY = 'test-key';
    process.env.NEXT_PUBLIC_DEMO_MODE = 'true';
    vi.resetModules();

    const { isAIConfigured, isDemoMode } = await import('./client');

    expect(isAIConfigured()).toBe(true);
    expect(isDemoMode()).toBe(true);
  });
});
