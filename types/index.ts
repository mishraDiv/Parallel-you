// ============================================================
// PARALLEL YOU — Core TypeScript Types
// ============================================================

export interface UserProfile {
  id: string;
  nickname?: string;
  ageRange?: string;
  education?: string;
  occupation?: string;
  skills: string[];
  interests: string[];
  ambitions: string[];
  currentLocation?: string;
  dreamLocation?: string;
  lifeGoals: string[];
  onboardingDone: boolean;
}

export interface SimulationInput {
  question: string;
  duration: 1 | 5 | 10 | 20;
  numTimelines: 2 | 3 | 4;
  scenarioStyle: 'realistic' | 'optimistic' | 'experimental';
  detailLevel: 'brief' | 'detailed' | 'cinematic';
  profile?: Partial<UserProfile>;
}

export interface TimelineEvent {
  id: string;
  year: number;
  title: string;
  description: string;
  type: 'milestone' | 'challenge' | 'opportunity' | 'turning_point';
  impact: 'low' | 'medium' | 'high';
  order: number;
}

export interface Relationship {
  name: string;
  role: string;
  description: string;
}

export interface FinancialData {
  startSalary: number;
  peakSalary: number;
  netWorthEstimate: number;
  currency: string;
  disclaimer: string;
  yearlyData: Array<{
    year: number;
    income: number;
    netWorth: number;
  }>;
}

export interface AlternateIdentity {
  id: string;
  name?: string;
  title?: string;
  bio?: string;
  personality?: string;
  values: string[];
  quirks?: string;
  speakingStyle?: string;
  imageUrl?: string;
}

export interface Timeline {
  id: string;
  simulationId: string;
  title: string;
  tagline?: string;
  alternateName?: string;
  career?: string;
  location?: string;
  lifestyle?: string;
  achievements: string[];
  challenges: string[];
  skills: string[];
  relationships?: Relationship[];
  financialPath?: FinancialData;
  colorScheme: string;
  summaryNarrative?: string;
  order: number;
  events: TimelineEvent[];
  identity?: AlternateIdentity;
}

export interface Simulation {
  id: string;
  userId: string;
  question: string;
  duration: number;
  numTimelines: number;
  scenarioStyle: string;
  detailLevel: string;
  status: 'pending' | 'generating' | 'complete' | 'failed';
  isPublic: boolean;
  shareToken?: string;
  createdAt: string;
  updatedAt: string;
  timelines: Timeline[];
}

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  userId: string;
  timelineId: string;
  title?: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  timelineId: string;
  simulatedDate: string;
  content: string;
  mood?: string;
  isFavorite: boolean;
  createdAt: string;
}

// AI Service types
export interface AIGenerationOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface GenerateAlternateLifeInput {
  question: string;
  duration: number;
  numTimelines: number;
  scenarioStyle: string;
  detailLevel: string;
  profile?: Partial<UserProfile>;
}

export interface AITimelineOutput {
  title: string;
  tagline: string;
  alternateName: string;
  career: string;
  location: string;
  lifestyle: string;
  achievements: string[];
  challenges: string[];
  skills: string[];
  relationships: Relationship[];
  financialPath: FinancialData;
  colorScheme: string;
  summaryNarrative: string;
  events: Omit<TimelineEvent, 'id'>[];
  identity: Omit<AlternateIdentity, 'id'>;
}

export interface AISimulationOutput {
  timelines: AITimelineOutput[];
}

// Demo data types
export interface DemoScenario {
  id: string;
  question: string;
  timelines: Timeline[];
}

// Navigation types
export interface NavItem {
  label: string;
  href: string;
  icon?: string;
}

// Theme types
export type ColorScheme =
  | 'violet'
  | 'cyan'
  | 'emerald'
  | 'rose'
  | 'amber'
  | 'indigo';

export const COLOR_SCHEMES: Record<ColorScheme, {
  primary: string;
  secondary: string;
  glow: string;
  badge: string;
  border: string;
  bg: string;
}> = {
  violet: {
    primary: 'text-violet-400',
    secondary: 'text-violet-300',
    glow: 'shadow-glow-violet',
    badge: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
    border: 'border-violet-500/30',
    bg: 'bg-violet-500/10',
  },
  cyan: {
    primary: 'text-cyan-400',
    secondary: 'text-cyan-300',
    glow: 'shadow-glow-cyan',
    badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    border: 'border-cyan-500/30',
    bg: 'bg-cyan-500/10',
  },
  emerald: {
    primary: 'text-emerald-400',
    secondary: 'text-emerald-300',
    glow: 'shadow-glow-sm',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/10',
  },
  rose: {
    primary: 'text-rose-400',
    secondary: 'text-rose-300',
    glow: 'shadow-glow-sm',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    border: 'border-rose-500/30',
    bg: 'bg-rose-500/10',
  },
  amber: {
    primary: 'text-amber-400',
    secondary: 'text-amber-300',
    glow: 'shadow-glow-sm',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/10',
  },
  indigo: {
    primary: 'text-indigo-400',
    secondary: 'text-indigo-300',
    glow: 'shadow-glow-sm',
    badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    border: 'border-indigo-500/30',
    bg: 'bg-indigo-500/10',
  },
};
