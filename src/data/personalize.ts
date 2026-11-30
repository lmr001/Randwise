import type { Purchase } from '../domain/spending.ts';

export function personalizePurchases(purchases: readonly Purchase[], seed: number): Purchase[] {
  return purchases.map(purchase => {
    let hash = seed ^ 0x811c9dc5;
    for (const character of purchase.id) {
      hash = Math.imul(hash ^ character.charCodeAt(0), 0x01000193);
    }
    hash ^= hash >>> 16;

    // Keep sample prices within 20% of the original amounts.
    const multiplier = 800 + (hash >>> 0) % 401;
    return { ...purchase, cents: Math.round(purchase.cents * multiplier / 1000) };
  });
}
