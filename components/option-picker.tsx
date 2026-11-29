'use client';

import type { ProductVariant } from '@/lib/types';
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export default function OptionPicker({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ProductVariant[];
  value: string;
  onChange: (value: string) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  const open = () => {
    setMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
  };

  const close = useCallback(() => {
    setVisible(false);
    setTimeout(() => setMounted(false), 350);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mounted, close]);

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={`Select ${label}, current: ${value}`}
        className="flex w-full flex-col items-center justify-center gap-0.5 border border-espresso px-3 py-2.5 text-center font-mono-label uppercase text-espresso transition-colors hover:bg-espresso hover:text-ivory focus:outline-none focus-visible:ring-1 focus-visible:ring-brass"
      >
        <span className="text-[9px] tracking-widest opacity-60">{label}</span>
        <span className="wrap-break-word text-[11px] leading-tight tracking-widest">{value}</span>
      </button>

      {mounted &&
        createPortal(
          <div className="fixed inset-0 z-100" role="dialog" aria-modal="true" aria-label={`Select ${label}`}>
            <div
              onClick={close}
              className={`absolute inset-0 bg-espresso/40 transition-opacity duration-300 ${
                visible ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div
              className={`absolute inset-0 flex flex-col bg-ivory transition-transform duration-300 ease-out md:right-auto md:w-105 ${
                visible ? 'translate-x-0 translate-y-0' : 'translate-y-full md:translate-y-0 md:-translate-x-full'
              }`}
            >
              <div className="flex items-center justify-between px-6 py-5 md:px-8 md:py-6">
                <p className="font-mono-label text-[12px] uppercase tracking-widest text-espresso">{label}</p>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  autoFocus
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

              <ul className="flex-1 overflow-y-auto px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-8">
                {options.map(v => {
                  const selected = v.attribute_value === value;
                  return (
                    <li key={v.id} className="border-b border-espresso/10 first:border-t">
                      <button
                        type="button"
                        onClick={() => {
                          onChange(v.attribute_value);
                          close();
                        }}
                        className={`flex w-full items-center justify-between py-5 text-left text-base transition-colors hover:text-brass ${
                          selected ? 'text-espresso' : 'text-umber'
                        }`}
                      >
                        <span className={selected ? 'font-medium' : ''}>{v.attribute_value}</span>
                        {selected && (
                          <svg
                            width="16"
                            height="12"
                            viewBox="0 0 16 12"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className="text-brass"
                            aria-hidden="true"
                          >
                            <path d="M1 6l5 5L15 1" strokeLinecap="round" strokeLinejoin="round" />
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
