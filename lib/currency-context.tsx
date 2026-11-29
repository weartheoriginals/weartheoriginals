'use client';

import { formatMoney } from '@/lib/currency';
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';

type CurrencyContextValue = {
  currency: string;
  setCurrency: (code: string) => void;
  rates: Record<string, number>;
  format: (amountUSD: number) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({
  rates,
  initial,
  children,
}: {
  rates: Record<string, number>;
  initial: string;
  children: ReactNode;
}) {
  const [currency, setCurrencyState] = useState(initial);

  const setCurrency = useCallback(
    (code: string) => {
      if (!rates[code]) return;
      setCurrencyState(code);
      document.cookie = `currency=${code}; path=/; max-age=31536000; samesite=lax`;
    },
    [rates],
  );

  const format = useCallback(
    (amountUSD: number) => formatMoney(amountUSD, currency, rates[currency] ?? 1),
    [currency, rates],
  );

  const value = useMemo(() => ({ currency, setCurrency, rates, format }), [currency, setCurrency, rates, format]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used within a CurrencyProvider');
  return context;
}
