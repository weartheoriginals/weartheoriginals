export const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.91,
  GBP: 0.76,
  CAD: 1.42,
  AUD: 1.5,
  AED: 3.6725,
  SAR: 3.75,
  INR: 92.9,
  PKR: 276.5,
};

export function formatMoney(amountUSD: number, code: string, rate: number): string {
  const value = amountUSD * rate;
  if (code === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    }).format(value);
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: code }).format(value);
}
