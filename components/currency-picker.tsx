"use client";

import { useCurrency } from "@/lib/currency-context";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

export default function CurrencyPicker({
  triggerClassName = "",
}: {
  triggerClassName?: string;
}) {
  const { currency, setCurrency, rates } = useCurrency();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState("");

  const names = useMemo(() => {
    try {
      return new Intl.DisplayNames(["en"], { type: "currency" });
    } catch {
      return null;
    }
  }, []);

  const entries = useMemo(
    () =>
      Object.keys(rates)
        .sort()
        .map((code) => ({ code, name: names?.of(code) ?? code })),
    [rates, names],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) => e.code.toLowerCase().includes(q) || e.name.toLowerCase().includes(q),
    );
  }, [entries, query]);

  const open = () => {
    setMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
  };

  const close = useCallback(() => {
    setVisible(false);
    setTimeout(() => {
      setMounted(false);
      setQuery("");
    }, 350);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mounted, close]);

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={`Currency: ${currency}`}
        className={`flex items-center gap-1.5 ${triggerClassName}`}
      >
        <span>{currency}</span>
        <svg
          width="9"
          height="6"
          viewBox="0 0 12 8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M1 1.5l5 5 5-5" />
        </svg>
      </button>

      {mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-100"
            role="dialog"
            aria-modal="true"
            aria-label="Select currency"
          >
            <div
              onClick={close}
              className={`absolute inset-0 bg-espresso/40 transition-opacity duration-300 ${
                visible ? "opacity-100" : "opacity-0"
              }`}
            />
            <div
              className={`absolute inset-0 flex flex-col bg-ivory transition-transform duration-300 ease-out md:right-auto md:w-105 ${
                visible
                  ? "translate-x-0 translate-y-0"
                  : "translate-y-full md:translate-y-0 md:-translate-x-full"
              }`}
            >
              <div className="flex items-center justify-between px-6 py-5 md:px-8 md:py-6">
                <p className="font-mono-label text-[12px] uppercase tracking-widest text-espresso">
                  Currency
                </p>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white transition-opacity hover:opacity-80"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M1 1l10 10M11 1L1 11" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <div className="px-6 pb-3 md:px-8">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search currency"
                  aria-label="Search currency"
                  className="w-full border border-espresso/20 bg-ivory px-4 py-3 text-base text-espresso placeholder:text-umber/60 focus:border-brass focus:outline-none"
                />
              </div>

              <ul className="flex-1 overflow-y-auto px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-8">
                {filtered.length === 0 && (
                  <li className="py-6 text-sm text-umber">No currency found.</li>
                )}
                {filtered.map(({ code, name }) => {
                  const selected = code === currency;
                  return (
                    <li
                      key={code}
                      className="border-b border-espresso/10 first:border-t"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setCurrency(code);
                          close();
                        }}
                        className={`flex w-full items-center justify-between py-4 text-left text-base transition-colors hover:text-brass ${
                          selected ? "text-espresso" : "text-umber"
                        }`}
                      >
                        <span>
                          <span className="font-mono-label text-[12px] tracking-widest">
                            {code}
                          </span>
                          <span className="ml-3">{name}</span>
                        </span>
                        {selected && (
                          <svg
                            width="16"
                            height="12"
                            viewBox="0 0 16 12"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className="shrink-0 text-brass"
                            aria-hidden="true"
                          >
                            <path
                              d="M1 6l5 5L15 1"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
