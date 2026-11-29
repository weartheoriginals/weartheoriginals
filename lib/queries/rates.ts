import { FALLBACK_RATES } from '@/lib/currency';

const URL = 'https://open.er-api.com/v6/latest/USD';
const TTL_MS = 12 * 60 * 60 * 1000;

let cache: { rates: Record<string, number>; at: number } | null = null;

// In-memory cache, because the site layout is force-dynamic and that turns off fetch caching.
export async function getRates(): Promise<Record<string, number>> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.rates;

  try {
    const res = await fetch(URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = await res.json();
    if (data.result !== 'success' || !data.rates) throw new Error('bad response');
    cache = { rates: data.rates, at: Date.now() };
    return cache.rates;
  } catch (err) {
    console.error('getRates error:', err);
    return cache?.rates ?? FALLBACK_RATES;
  }
}
