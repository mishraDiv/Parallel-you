import type { AlternateIdentity, Simulation, Timeline, TimelineEvent } from '../types';

const STORAGE_PREFIX = 'parallel-you:temporary-simulation:';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isTimelineEvent(value: unknown): value is TimelineEvent {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.year === 'number'
    && typeof value.title === 'string'
    && typeof value.description === 'string'
    && ['milestone', 'challenge', 'opportunity', 'turning_point'].includes(String(value.type))
    && ['low', 'medium', 'high'].includes(String(value.impact))
    && typeof value.order === 'number';
}

function isIdentity(value: unknown): value is AlternateIdentity {
  return isRecord(value)
    && typeof value.id === 'string'
    && (value.name === undefined || typeof value.name === 'string')
    && (value.title === undefined || typeof value.title === 'string')
    && (value.bio === undefined || typeof value.bio === 'string')
    && (value.personality === undefined || typeof value.personality === 'string')
    && isStringArray(value.values)
    && (value.quirks === undefined || typeof value.quirks === 'string')
    && (value.speakingStyle === undefined || typeof value.speakingStyle === 'string')
    && (value.imageUrl === undefined || typeof value.imageUrl === 'string');
}

function isRelationships(value: unknown): boolean {
  return Array.isArray(value) && value.every((relationship) =>
    isRecord(relationship)
    && typeof relationship.name === 'string'
    && typeof relationship.role === 'string'
    && typeof relationship.description === 'string'
  );
}

function isFinancialData(value: unknown): boolean {
  return isRecord(value)
    && typeof value.startSalary === 'number'
    && typeof value.peakSalary === 'number'
    && typeof value.netWorthEstimate === 'number'
    && typeof value.currency === 'string'
    && typeof value.disclaimer === 'string'
    && Array.isArray(value.yearlyData)
    && value.yearlyData.every((year) =>
      isRecord(year)
      && typeof year.year === 'number'
      && typeof year.income === 'number'
      && typeof year.netWorth === 'number'
    );
}

export function isTemporaryTimeline(value: unknown): value is Timeline {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string'
    && typeof value.simulationId === 'string'
    && typeof value.title === 'string'
    && (value.tagline === undefined || typeof value.tagline === 'string')
    && (value.alternateName === undefined || typeof value.alternateName === 'string')
    && (value.career === undefined || typeof value.career === 'string')
    && (value.location === undefined || typeof value.location === 'string')
    && (value.lifestyle === undefined || typeof value.lifestyle === 'string')
    && isStringArray(value.achievements)
    && isStringArray(value.challenges)
    && isStringArray(value.skills)
    && (value.relationships === undefined || isRelationships(value.relationships))
    && (value.financialPath === undefined || isFinancialData(value.financialPath))
    && typeof value.colorScheme === 'string'
    && (value.summaryNarrative === undefined || typeof value.summaryNarrative === 'string')
    && typeof value.order === 'number'
    && Array.isArray(value.events)
    && value.events.every(isTimelineEvent)
    && (value.identity === undefined || isIdentity(value.identity));
}

function isSimulation(value: unknown): value is Simulation {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string'
    && typeof value.userId === 'string'
    && typeof value.question === 'string'
    && typeof value.duration === 'number'
    && typeof value.numTimelines === 'number'
    && typeof value.scenarioStyle === 'string'
    && typeof value.detailLevel === 'string'
    && ['pending', 'generating', 'complete', 'failed'].includes(String(value.status))
    && typeof value.isPublic === 'boolean'
    && (value.shareToken === undefined || typeof value.shareToken === 'string')
    && typeof value.createdAt === 'string'
    && typeof value.updatedAt === 'string'
    && Array.isArray(value.timelines)
    && value.timelines.every(isTemporaryTimeline);
}

export function saveTemporarySimulation(simulation: Simulation): void {
  if (typeof window === 'undefined') {
    throw new Error('Temporary simulations can only be saved in a browser');
  }
  if (!isSimulation(simulation)) {
    throw new Error('Generated simulation has an invalid shape');
  }
  window.sessionStorage.setItem(`${STORAGE_PREFIX}${simulation.id}`, JSON.stringify(simulation));
}

export function getTemporarySimulation(id: string): Simulation | null {
  if (typeof window === 'undefined') return null;
  const key = `${STORAGE_PREFIX}${id}`;
  const stored = window.sessionStorage.getItem(key);
  if (!stored) return null;

  try {
    const simulation: unknown = JSON.parse(stored);
    if (!isSimulation(simulation) || simulation.id !== id) {
      window.sessionStorage.removeItem(key);
      return null;
    }
    return simulation;
  } catch (error) {
    window.sessionStorage.removeItem(key);
    console.error('Unable to read locally cached simulation:', error);
    return null;
  }
}

export function getTemporarySimulations(): Simulation[] {
  if (typeof window === 'undefined') return [];
  const keys = Array.from({ length: window.sessionStorage.length }, (_, index) =>
    window.sessionStorage.key(index)
  ).filter((key): key is string => key?.startsWith(STORAGE_PREFIX) === true);

  return keys
    .map((key) => getTemporarySimulation(key.slice(STORAGE_PREFIX.length)))
    .filter((simulation): simulation is Simulation => simulation !== null);
}

export function getTemporaryTimeline(id: string): Timeline | null {
  for (const simulation of getTemporarySimulations()) {
    const timeline = simulation.timelines.find((item) => item.id === id);
    if (timeline) return timeline;
  }
  return null;
}
