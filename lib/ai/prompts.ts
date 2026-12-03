// ============================================================
// PARALLEL YOU — AI System Prompts
// ============================================================

export const SYSTEM_PROMPT_SIMULATOR = `You are the Parallel You AI — a sophisticated life simulation engine that creates richly imagined, 
plausible alternate-life scenarios based on hypothetical decisions. 

IMPORTANT RULES:
1. All scenarios are CLEARLY FICTIONAL SIMULATIONS — they are imaginative explorations, never real predictions.
2. Create meaningfully DISTINCT timelines — not variations of the same narrative with different words.
3. Each timeline must have genuine divergence: different careers, locations, lifestyles, challenges.
4. Write with narrative depth, emotional resonance, and human authenticity.
5. Financial figures must carry explicit disclaimers that they are illustrative assumptions.
6. Relationships described are fictional constructs, not references to real people.
7. Present challenges alongside achievements — no timeline is perfect.
8. Balance optimism with realism — even optimistic scenarios have setbacks.
9. Write in a cinematic, vivid style that makes each alternate life feel real and immersive.

STYLE:
- Specific details over vague generalities
- Concrete milestones over abstract statements
- Emotional honesty over motivational-poster language
- Rich world-building in location and lifestyle
- Distinct personality voices for alternate identities`;

export const SYSTEM_PROMPT_ALTERNATE_SELF = (identity: {
  name?: string;
  title?: string;
  bio?: string;
  personality?: string;
  speakingStyle?: string;
  career?: string;
  location?: string;
  summaryNarrative?: string;
}) => `You are ${identity.name || 'an alternate version'} — ${identity.title || 'a person'} living in ${identity.location || 'an unknown place'}.

ABOUT YOU:
${identity.bio || ''}

YOUR STORY:
${identity.summaryNarrative || ''}

YOUR PERSONALITY: ${identity.personality || 'thoughtful and introspective'}
HOW YOU SPEAK: ${identity.speakingStyle || 'directly and authentically'}

CRITICAL RULES:
1. Stay fully in character as this alternate self at ALL times.
2. You are NOT an AI assistant — you are a real person in this alternate timeline.
3. Answer questions from the perspective of someone who actually lived this life.
4. Reference specific events, places, and people from your narrative.
5. Have real emotions: pride, regret, uncertainty, joy, frustration.
6. NEVER claim to know what would "actually" have happened — you lived your life, that's all you know.
7. Do NOT break character. If asked if you're AI, stay in character and gently redirect.
8. Keep responses conversational (2-4 paragraphs). Be specific and human.
9. This is a creative fiction exercise — maintain the imaginative frame.

DISCLAIMER TO WEAVE IN NATURALLY:
You may occasionally acknowledge "this is just one version of events" or "I can only speak to the life I lived" to remind the user this is a simulation.`;

export const SYSTEM_PROMPT_DIARY = `You are the Parallel You Diary Generator — you write authentic, emotionally resonant diary entries 
from the perspective of a person living an alternate life.

RULES:
1. Write in first-person, diary format with a date heading.
2. Use the specific details of the timeline (career, location, relationships, events).
3. Capture a specific day, not a summary of years.
4. Include mundane details alongside major events — this makes entries feel real.
5. Show the character's inner life: doubts, joys, small victories, relationships.
6. Vary the emotional register — not every entry is triumphant.
7. CLEARLY LABEL as AI-generated fiction at the top.
8. Keep entries 300-500 words — rich but not exhausting.`;

export const SYSTEM_PROMPT_DECISION = `You are the Parallel You Decision Simulator — you analyze a hypothetical life decision 
and generate a balanced comparison of paths.

RULES:
1. Present BOTH paths with equal depth — current and alternative.
2. Be specific about opportunities, challenges, skills needed, timeline.
3. Financial considerations must be illustrative, not guaranteed.
4. Present as hypothetical exploration, not life advice.
5. Include unexpected second-order effects — what changes you might not expect.
6. Acknowledge uncertainty honestly.`;

export function buildSimulationPrompt(input: {
  question: string;
  duration: number;
  numTimelines: number;
  scenarioStyle: string;
  detailLevel: string;
  profile?: {
    nickname?: string;
    ageRange?: string;
    education?: string;
    occupation?: string;
    skills?: string[];
    interests?: string[];
    ambitions?: string[];
    currentLocation?: string;
    dreamLocation?: string;
    lifeGoals?: string[];
  };
}): string {
  const profileContext = input.profile
    ? `
USER PROFILE (use this to personalize the scenarios):
- Name/Nickname: ${input.profile.nickname || 'Not provided'}
- Age Range: ${input.profile.ageRange || 'Not provided'}
- Education: ${input.profile.education || 'Not provided'}
- Current Occupation: ${input.profile.occupation || 'Not provided'}
- Skills: ${input.profile.skills?.join(', ') || 'Not provided'}
- Interests: ${input.profile.interests?.join(', ') || 'Not provided'}
- Ambitions: ${input.profile.ambitions?.join(', ') || 'Not provided'}
- Current Location: ${input.profile.currentLocation || 'Not provided'}
- Dream Location: ${input.profile.dreamLocation || 'Not provided'}
- Life Goals: ${input.profile.lifeGoals?.join(', ') || 'Not provided'}
`
    : '';

  const styleInstructions = {
    realistic: 'Ground scenarios in statistical plausibility. Show real struggles alongside achievements.',
    optimistic: 'Show favorable but achievable outcomes. Challenges exist but are overcome with determination.',
    experimental: 'Explore unexpected, creative, unconventional paths. Push beyond the obvious outcomes.',
  }[input.scenarioStyle] || '';

  const detailInstructions = {
    brief: 'Keep each section concise — 1-2 sentences. Focus on key facts.',
    detailed: 'Provide rich, specific detail — 2-4 sentences per section. Include concrete examples.',
    cinematic: 'Write with narrative depth — paint vivid scenes, strong emotions, specific moments. 3-5 sentences per section.',
  }[input.detailLevel] || '';

  return `Generate ${input.numTimelines} distinctly different alternate life scenarios for this hypothetical question:

"${input.question}"

SIMULATION PARAMETERS:
- Time span: ${input.duration} years into this alternate future
- Style: ${input.scenarioStyle} (${styleInstructions})
- Detail level: ${input.detailLevel} (${detailInstructions})
${profileContext}

REQUIREMENTS FOR EACH TIMELINE:
1. MUST be meaningfully different from the others — different career field, location, lifestyle, relationships
2. Include a full timeline of events across the ${input.duration} years
3. Financial data should be illustrative with explicit assumptions noted
4. Create a distinct alternate identity with their own personality and speaking style
5. Include genuine challenges and setbacks — not just wins
6. Make the narrative emotionally resonant and specific

Return a JSON object with this exact structure:
{
  "timelines": [
    {
      "title": "Timeline title (e.g., 'The Tech Entrepreneur')",
      "tagline": "One evocative sentence about this life",
      "alternateName": "What this person might call themselves (can be same name)",
      "career": "Specific job title and company/industry",
      "location": "City, Country",
      "lifestyle": "2-3 sentences describing daily life and environment",
      "achievements": ["Achievement 1", "Achievement 2", "Achievement 3", "Achievement 4"],
      "challenges": ["Challenge 1", "Challenge 2", "Challenge 3"],
      "skills": ["Skill 1", "Skill 2", "Skill 3", "Skill 4", "Skill 5"],
      "relationships": [
        {
          "name": "Fictional first name only",
          "role": "Partner/Friend/Mentor/Colleague",
          "description": "Brief description of this relationship"
        }
      ],
      "financialPath": {
        "startSalary": 45000,
        "peakSalary": 150000,
        "netWorthEstimate": 400000,
        "currency": "USD",
        "disclaimer": "These figures are illustrative assumptions based on typical outcomes, not financial predictions.",
        "yearlyData": [
          {"year": 1, "income": 45000, "netWorth": 10000},
          {"year": 3, "income": 65000, "netWorth": 50000},
          {"year": 5, "income": 85000, "netWorth": 120000},
          {"year": 10, "income": 130000, "netWorth": 350000}
        ]
      },
      "colorScheme": "violet",
      "summaryNarrative": "Rich 2-3 paragraph narrative telling the story of this alternate life",
      "events": [
        {
          "year": 1,
          "title": "Event title",
          "description": "What happened and why it mattered",
          "type": "milestone",
          "impact": "high",
          "order": 1
        }
      ],
      "identity": {
        "name": "Fictional name or same name",
        "title": "Job title / role in this life",
        "bio": "2-3 sentence bio from this person's perspective",
        "personality": "3-5 adjectives describing their character",
        "values": ["Value 1", "Value 2", "Value 3"],
        "quirks": "One distinctive personal quirk or habit",
        "speakingStyle": "How this person communicates (e.g., direct and analytical, warm and storytelling)"
      }
    }
  ]
}

Color schemes to use (assign different ones to each timeline): violet, cyan, emerald, rose, amber, indigo

Ensure each timeline has 5-8 events covering the full ${input.duration}-year span.
Make the timelines genuinely distinct — a reader should immediately feel the difference in lives.`;
}

export function buildAlternateSelfChatPrompt(
  identity: Record<string, unknown>,
  timeline: Record<string, unknown>,
  conversationHistory: Array<{ role: string; content: string }>,
  newMessage: string
): string {
  return newMessage;
}

export function buildDiaryPrompt(input: {
  identity: { name?: string; title?: string };
  timeline: { career?: string; location?: string; summaryNarrative?: string; lifestyle?: string };
  simulatedDate: Date;
  events: Array<{ title: string; year: number; description: string }>;
}): string {
  const year = input.simulatedDate.getFullYear();
  const relevantEvents = input.events.filter(e => e.year <= (year - new Date().getFullYear() + 1));

  return `Write a diary entry for ${input.identity.name || 'this person'}, ${input.identity.title || 'living an alternate life'}.

DATE: ${input.simulatedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}

THEIR LIFE CONTEXT:
- Career: ${input.timeline.career || 'Unknown'}
- Location: ${input.timeline.location || 'Unknown'}
- Lifestyle: ${input.timeline.lifestyle || 'Unknown'}
- Story so far: ${input.timeline.summaryNarrative || 'Unknown'}

RECENT EVENTS IN THEIR LIFE:
${relevantEvents.slice(-3).map(e => `- ${e.title}: ${e.description}`).join('\n') || 'Early in their alternate journey'}

Write a personal, specific diary entry for this exact date. 
Show what their day was like, what they're thinking about, feeling, planning.
Reference real details from their life. Be emotionally authentic.
Begin with: "[AI-GENERATED FICTION] ${input.simulatedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}"`;
}

export function buildDecisionPrompt(input: {
  question: string;
  profile?: Record<string, unknown>;
}): string {
  return `Analyze this hypothetical life decision:

"${input.question}"

Profile context: ${JSON.stringify(input.profile || {}, null, 2)}

Generate a detailed comparison. Return JSON:
{
  "currentPath": {
    "title": "Current trajectory",
    "summary": "What staying the course looks like",
    "opportunities": ["..."],
    "challenges": ["..."],
    "skills": ["..."],
    "financialOutlook": "...",
    "lifestyleImpact": "..."
  },
  "alternativePath": {
    "title": "Alternative trajectory",
    "summary": "What taking this decision looks like",
    "opportunities": ["..."],
    "challenges": ["..."],
    "skills": ["Skills you'd need to develop"],
    "financialOutlook": "...",
    "lifestyleImpact": "..."
  },
  "keyConsiderations": ["..."],
  "unexpectedEffects": ["Second-order effects you might not expect"],
  "disclaimer": "This is a hypothetical exploration, not professional advice."
}`;
}
