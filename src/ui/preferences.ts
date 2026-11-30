interface Preferences {
  period?: string;
  week?: string;
  category?: string;
  search?: string;
}

const key = 'daymark.preferences.v1';

export function readPreferences(): Preferences {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? '{}') as unknown;
    if (typeof stored !== 'object' || stored === null) return {};

    const values = stored as Record<string, unknown>;
    return {
      period: typeof values.period === 'string' ? values.period : undefined,
      week: typeof values.week === 'string' ? values.week : undefined,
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
