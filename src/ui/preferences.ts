interface Preferences {
  period?: string;
  week?: string;
  eventDate?: string;
  category?: string;
  search?: string;
}

const preferenceVersion = '.preferences.v1';
const key = 'randwise' + preferenceVersion;

function readStoredPreferences() {
  const current = localStorage.getItem(key);
  if (current !== null) return current;

  // Restore an older dashboard's saved view on this origin when its key is unambiguous.
  const previousKeys = Object.keys(localStorage).filter(candidate => candidate.endsWith(preferenceVersion));
  if (previousKeys.length !== 1) return null;
  const previous = localStorage.getItem(previousKeys[0]);
  const value = JSON.parse(previous ?? 'null') as { period?: unknown } | null;
  return typeof value?.period === 'string' && /^\d{4}-\d{2}$/.test(value.period) ? previous : null;
}

export function readPreferences(): Preferences {
  try {
    const stored = JSON.parse(readStoredPreferences() ?? '{}') as unknown;
    if (typeof stored !== 'object' || stored === null) return {};

    const values = stored as Record<string, unknown>;
    return {
      period: typeof values.period === 'string' ? values.period : undefined,
      week: typeof values.week === 'string' ? values.week : undefined,
      eventDate: typeof values.eventDate === 'string' ? values.eventDate : undefined,
      category: typeof values.category === 'string' ? values.category : undefined,
      search: typeof values.search === 'string' ? values.search : undefined,
    };
  } catch {
    return {};
  }
}

export function savePreferences(preferences: Preferences) {
  try {
    localStorage.setItem(key, JSON.stringify(preferences));
  } catch {
    // Storage can be unavailable. The dashboard still works in the current session.
  }
}

const customerNameKey = 'randwise.customer-name.v1';

export function readCustomerName(): string {
  try {
    return localStorage.getItem(customerNameKey)?.trim().slice(0, 40) ?? '';
  } catch {
    return '';
  }
}

export function saveCustomerName(name: string) {
  try {
    localStorage.setItem(customerNameKey, name);
  } catch {
    // Personalization still works for the current session.
  }
}

export function getOrCreateDatasetSeed(): number {
  const seedKey = 'randwise.dataset-seed.v1';
  const nextSeed = crypto.getRandomValues(new Uint32Array(1))[0];
  try {
    const stored = localStorage.getItem(seedKey);
    if (stored !== null && /^\d+$/.test(stored) && Number(stored) <= 0xffffffff) {
      return Number(stored);
    }
    localStorage.setItem(seedKey, String(nextSeed));
  } catch {
    // Storage can be disabled. Keep the generated values for this visit.
  }
  return nextSeed;
}
