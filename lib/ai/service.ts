// ============================================================
// PARALLEL YOU — AI Service Layer (SERVER ONLY)
// ============================================================
import { getGeminiClient, DEFAULT_MODEL, DEFAULT_MAX_TOKENS, isDemoMode } from './client';
import {
  SYSTEM_PROMPT_SIMULATOR,
  SYSTEM_PROMPT_ALTERNATE_SELF,
  SYSTEM_PROMPT_DIARY,
  SYSTEM_PROMPT_DECISION,
  buildSimulationPrompt,
  buildDiaryPrompt,
  buildDecisionPrompt,
} from './prompts';
import { DEMO_SIMULATIONS } from '../demo-data';
import type {
  AISimulationOutput,
  AITimelineOutput,
  GenerateAlternateLifeInput,
  Timeline,
} from '../../types';

// ─── Helper ────────────────────────────────────────────────
async function callAI(
  systemPrompt: string,
  userPrompt: string,
  options: { model?: string; maxTokens?: number; temperature?: number } = {}
): Promise<string> {
  const client = getGeminiClient();
  const response = await client.chat.completions.create({
    model: options.model || DEFAULT_MODEL,
    max_tokens: options.maxTokens || DEFAULT_MAX_TOKENS,
    temperature: options.temperature ?? 0.9,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });
  return response.choices[0]?.message?.content || '';
}

async function callAIJSON<T>(
  systemPrompt: string,
  userPrompt: string,
  options: { model?: string; maxTokens?: number; temperature?: number } = {}
): Promise<T> {
  const client = getGeminiClient();
  const response = await client.chat.completions.create({
    model: options.model || DEFAULT_MODEL,
    max_tokens: options.maxTokens || DEFAULT_MAX_TOKENS,
    temperature: options.temperature ?? 0.9,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt + '\n\nAlways respond with valid JSON.' },
      { role: 'user', content: userPrompt },
    ],
  });

  const content = response.choices[0]?.message?.content || '{}';
  try {
    return JSON.parse(content) as T;
  } catch {
    throw new Error('AI returned invalid JSON: ' + content.slice(0, 200));
  }
}

// ─── Main AI Functions ──────────────────────────────────────

/**
 * Generate multiple alternate life timelines for a given question.
 */
export async function generateAlternateLives(
  input: GenerateAlternateLifeInput
): Promise<AISimulationOutput> {
  if (isDemoMode()) {
    // Return demo data that matches the question loosely
    const demo = DEMO_SIMULATIONS[0];
    await new Promise((r) => setTimeout(r, 1500)); // Simulate latency
    return {
      timelines: demo.timelines.slice(0, input.numTimelines).map((timeline): AITimelineOutput => ({
        title: timeline.title,
        tagline: timeline.tagline || '',
        alternateName: timeline.alternateName || timeline.identity?.name || timeline.title,
        career: timeline.career || 'Exploring a different path',
        location: timeline.location || 'Somewhere new',
        lifestyle: timeline.lifestyle || '',
        achievements: timeline.achievements,
        challenges: timeline.challenges,
        skills: timeline.skills,
        relationships: timeline.relationships || [],
        financialPath: timeline.financialPath || {
          startSalary: 0,
          peakSalary: 0,
          netWorthEstimate: 0,
          currency: 'USD',
          disclaimer: 'Illustrative assumptions only; not financial advice or a prediction.',
          yearlyData: [],
        },
        colorScheme: timeline.colorScheme,
        summaryNarrative: timeline.summaryNarrative || '',
        events: timeline.events.map(({ id: _id, ...event }) => event),
        identity: {
          name: timeline.identity?.name || timeline.alternateName || timeline.title,
          title: timeline.identity?.title || timeline.career || 'Alternate self',
          bio: timeline.identity?.bio || '',
          personality: timeline.identity?.personality || 'Thoughtful and curious',
          values: timeline.identity?.values || [],
          quirks: timeline.identity?.quirks,
          speakingStyle: timeline.identity?.speakingStyle || 'Warm and reflective',
        },
      })),
    };
  }

  const userPrompt = buildSimulationPrompt(input);
  const result = await callAIJSON<AISimulationOutput>(
    SYSTEM_PROMPT_SIMULATOR,
    userPrompt,
    { temperature: 0.9, maxTokens: 8000 }
  );

  if (!result.timelines || !Array.isArray(result.timelines)) {
    throw new Error('Invalid simulation output: missing timelines array');
  }

  return result;
}

/**
 * Generate a response from an alternate self in conversation.
 */
export async function generateAlternateSelfResponse(input: {
  timeline: Timeline;
  conversationHistory: Array<{ role: string; content: string }>;
  newMessage: string;
}): Promise<string> {
  if (isDemoMode()) {
    await new Promise((r) => setTimeout(r, 800));
    const demoResponses = [
      `That's a question I've thought about more than you might imagine. The decision wasn't easy — there were moments of real doubt. But looking back, I can see how every challenge shaped who I became. ${input.timeline.location ? `Living in ${input.timeline.location}` : 'This life'} taught me things I never would have learned otherwise.`,
      `You know, it's strange being asked that. Sometimes I wonder about the other paths too — the choices I didn't make. But then I remember the specific moments that made this life mine. The people I met, the skills I built, the small victories that added up to something real.`,
      `Honestly? There are days I second-guess everything. But then there are days when it all makes perfect sense. I think that's true of any life — the one you chose, and the ones you didn't.`,
    ];
    return demoResponses[Math.floor(Math.random() * demoResponses.length)];
  }

  const identity = input.timeline.identity;
  const systemPrompt = SYSTEM_PROMPT_ALTERNATE_SELF({
    name: identity?.name,
    title: identity?.title,
    bio: identity?.bio,
    personality: identity?.personality,
    speakingStyle: identity?.speakingStyle,
    career: input.timeline.career,
    location: input.timeline.location,
    summaryNarrative: input.timeline.summaryNarrative,
  });

  const client = getGeminiClient();
  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemPrompt },
    ...input.conversationHistory.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user', content: input.newMessage },
  ];

  const response = await client.chat.completions.create({
    model: DEFAULT_MODEL,
    max_tokens: 600,
    temperature: 0.85,
    messages,
  });

  return response.choices[0]?.message?.content || "I'm not sure how to answer that right now.";
}

/**
 * Generate a future diary entry for an alternate timeline.
 */
export async function generateFutureDiary(input: {
  timeline: Timeline;
  simulatedDate: Date;
}): Promise<string> {
  if (isDemoMode()) {
    await new Promise((r) => setTimeout(r, 1000));
    const dateStr = input.simulatedDate.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return `[AI-GENERATED FICTION] ${dateStr}

The morning started with that particular quality of light that only comes in autumn here — golden and slightly melancholic. I made my coffee the way I always do, standing by the window, watching the city below move through its routines.

Work has been consuming lately. The project we've been building for the past six months is finally showing signs of life, and there's that specific kind of exhaustion that comes not from failure but from sustained effort toward something you actually care about. I called ${['Maya', 'Jordan', 'Alex', 'Sam'][Math.floor(Math.random() * 4)]} in the afternoon — just to hear a familiar voice.

I've been thinking about what brought me here. Not in a nostalgic way, but in the way you review a map after a long journey, recognizing landmarks you barely noticed while moving. There were decisions I made that felt arbitrary at the time and turned out to be pivotal. And there were grand choices I agonized over that ended up mattering less than I thought.

If the other version of me could see this life, would they envy it? I honestly don't know. I think they'd be surprised by the parts that turned out to be hard, and equally surprised by the parts that turned out to be beautiful.

Tomorrow: the meeting I've been both anticipating and dreading. But tonight — just this, the quiet, the coffee, the city lights coming on one by one.`;
  }

  const userPrompt = buildDiaryPrompt({
    identity: input.timeline.identity || {},
    timeline: input.timeline,
    simulatedDate: input.simulatedDate,
    events: input.timeline.events || [],
  });

  return await callAI(SYSTEM_PROMPT_DIARY, userPrompt, {
    temperature: 0.9,
    maxTokens: 800,
  });
}

/**
 * Simulate a decision by comparing current vs alternative paths.
 */
export async function simulateDecision(input: {
  question: string;
  profile?: Record<string, unknown>;
}): Promise<Record<string, unknown>> {
  if (isDemoMode()) {
    await new Promise((r) => setTimeout(r, 1200));
    return {
      currentPath: {
        title: 'Your Current Trajectory',
        summary: 'Continuing on your established path, building on existing foundations and relationships.',
        opportunities: ['Deep expertise in your current field', 'Established professional network', 'Financial stability and predictability'],
        challenges: ['Limited new experiences', 'Potential career plateau', 'Unexplored potential'],
        skills: ['Advanced domain expertise', 'Industry relationships', 'Refined processes'],
        financialOutlook: 'Steady growth with predictable trajectory',
        lifestyleImpact: 'Consistency and comfort, familiar routines',
      },
      alternativePath: {
        title: 'The Alternative You Imagine',
        summary: 'Taking the leap creates a fundamentally different life trajectory with new possibilities and challenges.',
        opportunities: ['New skills and perspectives', 'Potential for greater fulfillment', 'Expanded network in new domain'],
        challenges: ['Initial income disruption', 'Learning curve and uncertainty', 'Rebuilding credibility from scratch'],
        skills: ['Adaptability and resilience', 'New technical/creative skills', 'Entrepreneurial mindset'],
        financialOutlook: 'Short-term uncertainty, significant long-term potential',
        lifestyleImpact: 'Major adjustment period followed by alignment with values',
      },
      keyConsiderations: [
        'Timing matters — some transitions are easier at certain life stages',
        'Your transferable skills may be more valuable than you realize',
        'Financial runway determines how much risk you can absorb',
      ],
      unexpectedEffects: [
        'Your identity shifts when you change careers — expect a period of recalibration',
        'Old relationships may evolve as your context changes',
        'The skills you undervalue now may become central in the new path',
      ],
      disclaimer: 'This is a hypothetical exploration for reflection purposes, not professional advice.',
    };
  }

  const userPrompt = buildDecisionPrompt(input);
  return await callAIJSON<Record<string, unknown>>(
    SYSTEM_PROMPT_DECISION,
    userPrompt,
    { temperature: 0.8 }
  );
}

/**
 * Generate a suggested "What If" question for the user.
 */
export async function generateWhatIfSuggestions(profile?: {
  occupation?: string;
  interests?: string[];
  location?: string;
}): Promise<string[]> {
  if (isDemoMode()) {
    return [
      'What if I had studied fine arts instead of my current field?',
      'What if I had moved to Tokyo five years ago?',
      'What if I had started my own company right after school?',
      'What if I had taken that job offer in another city?',
      'What if I had pursued my childhood passion full-time?',
    ];
  }

  const context = profile
    ? `User is a ${profile.occupation || 'professional'} interested in ${profile.interests?.join(', ') || 'various things'}, currently in ${profile.location || 'their city'}.`
    : 'No profile context available.';

  const result = await callAIJSON<{ suggestions: string[] }>(
    'You are a thoughtful life coach helping people explore their potential.',
    `Generate 5 interesting, specific "What if" questions for life reflection. ${context}\n\nReturn JSON: {"suggestions": ["...", "...", "...", "...", "..."]}`,
    { temperature: 0.9, maxTokens: 500 }
  );

  return result.suggestions || [];
}

/**
 * Compare multiple timelines and generate insights.
 */
export async function compareTimelines(input: {
  timelines: Timeline[];
}): Promise<{ comparison: string; keyDifferences: string[]; insight: string }> {
  if (isDemoMode()) {
    return {
      comparison: 'Each timeline represents a fundamentally different expression of human potential, shaped by a single pivotal decision.',
      keyDifferences: [
        'Career fulfillment varies dramatically — from financial success to creative satisfaction',
        'Geographic choices create entirely different social contexts',
        'The skills emphasized reflect different values systems',
      ],
      insight: 'The most striking observation is that each path contains both gain and loss — suggesting that the question is not which path is better, but which trade-offs align with your deepest values.',
    };
  }

  const timelineSummaries = input.timelines.map((t) =>
    `Timeline: ${t.title}\nCareer: ${t.career}\nLocation: ${t.location}\nAchievements: ${t.achievements.join(', ')}\nChallenges: ${t.challenges.join(', ')}`
  ).join('\n\n---\n\n');

  const result = await callAIJSON<{ comparison: string; keyDifferences: string[]; insight: string }>(
    'You are a thoughtful life analyst helping people understand alternate paths.',
    `Compare these alternate life timelines and extract meaningful insights:\n\n${timelineSummaries}\n\nReturn JSON: {"comparison": "...", "keyDifferences": ["..."], "insight": "..."}`,
    { temperature: 0.7, maxTokens: 800 }
  );

  return result;
}
