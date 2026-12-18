'use client';

import { useCart } from '@/lib/cart-context';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

type NavChild = { name: string; slug: string };
type NavCategory = NavChild & { children: NavChild[] };

export default function SiteHeader({ categories }: { categories: NavCategory[] }) {
  const { itemCount } = useCart();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const hasHero = isHome || pathname.startsWith('/c/');

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeParent, setActiveParent] = useState<NavCategory | null>(null);
  const [subOpen, setSubOpen] = useState(false);

  // Go back to the main list after the menu has finished closing
  useEffect(() => {
    if (menuOpen) return;
    const t = setTimeout(() => setSubOpen(false), 800);
    return () => clearTimeout(t);
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = (e?: Event) => {
      const el = e?.target instanceof HTMLElement ? e.target : null;
      const y = Math.max(window.scrollY, document.documentElement.scrollTop, el?.scrollTop ?? 0);
      setScrolled(y > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => window.removeEventListener('scroll', onScroll, { capture: true });
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const transparent = hasHero && !scrolled;

  const headerClass = transparent
    ? 'bg-transparent border-b border-transparent text-ivory'
    : 'bg-ivory/90 backdrop-blur-sm border-b border-espresso/10 text-espresso';

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  return (
    <>
      {!hasHero && <div className="h-20.25 md:h-24.25" />}
      <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${headerClass}`}>
        <div className="mx-auto max-w-350 px-6 md:px-10">
          <div
            className={`grid grid-cols-[1fr_auto_1fr] items-center transition-[height] duration-300 ease-in-out ${
              scrolled ? 'h-16' : 'h-20 md:h-24'
            }`}
          >
            {/* Left: hamburger (mobile) / categories (desktop) */}
            <div className="flex items-center">
              <button
                type="button"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
                className="relative z-50 w-6 h-5 flex flex-col justify-between"
              >
                <span
                  className={`block h-[0.5px] w-full bg-current transition-transform duration-300 ${
                    menuOpen ? 'translate-y-2.25 rotate-45' : ''
                  }`}
                />
                <span
                  className={`block h-[0.5px] w-full bg-current transition-opacity duration-300 ${
                    menuOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`block h-[0.5px] w-full bg-current transition-transform duration-300 ${
                    menuOpen ? '-translate-y-2.25 -rotate-45' : ''
                  }`}
                />
              </button>
            </div>

            {/* Center: logo */}
            <Link href="/" className="flex items-center justify-center" onClick={() => setMenuOpen(false)}>
              <Image
                src="/logo.png"
                alt="Wear The Originals"
                width={480}
                height={121}
                className={`w-auto transition-[height,filter] duration-300 ease-in-out ${
                  scrolled ? 'h-5 md:h-7' : 'h-6 md:h-8'
                } ${transparent ? 'brightness-0 invert' : ''}`}
                priority
              />
            </Link>

            {/* Right: cart */}
            <div className="flex items-center justify-end gap-4 md:gap-6">
              <Link href="/cart" aria-label={`View cart (${itemCount})`} className="relative">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 8h14l-1 12H6L5 8Z" />
                  <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                </svg>
                {itemCount > 0 && (
                  <span
                    className={`absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono-label text-[9px] ${
                      transparent ? 'bg-ivory text-espresso' : 'bg-espresso text-ivory'
                    }`}
                  >
                    {itemCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Desktop side panel */}
      <div
        aria-hidden={!menuOpen}
        className={`hidden xl:block fixed inset-0 z-50 ${menuOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-espresso/30 backdrop-blur-md transition-opacity duration-500 ${
            menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-y-0 left-0 flex w-105 flex-col overflow-hidden bg-ivory will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            menuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between px-8 py-6">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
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

          <nav className="grid px-8 pt-10">
            {/* Main list */}
            <div
              inert={subOpen}
              className={`col-start-1 row-start-1 flex flex-col gap-6 transition-opacity ${
                subOpen ? 'opacity-0 duration-200' : 'opacity-100 delay-200 duration-300'
              }`}
            >
              {categories.map((category) => {
                const href = `/c/${category.slug}`;
                const itemClass = `text-left font-display text-3xl text-espresso transition-colors hover:text-brass ${
                  isActive(href) ? 'underline underline-offset-8 decoration-1' : ''
                }`;
                return category.children.length > 0 ? (
                  <button
                    key={category.slug}
                    type="button"
                    onClick={() => {
                      setActiveParent(category);
                      setSubOpen(true);
                    }}
                    className={itemClass}
                  >
                    {category.name}
                  </button>
                ) : (
                  <Link key={category.slug} href={href} onClick={() => setMenuOpen(false)} className={itemClass}>
                    {category.name}
                  </Link>
                );
              })}
              <Link
                href="/custom"
                onClick={() => setMenuOpen(false)}
                className={`font-display text-3xl text-espresso transition-colors hover:text-brass ${
                  isActive('/custom') ? 'underline underline-offset-8 decoration-1' : ''
                }`}
              >
                Custom
              </Link>
            </div>

            {/* Sub-categories */}
            <div
              inert={!subOpen}
              className={`col-start-1 row-start-1 flex flex-col items-start gap-5 transition-opacity ${
                subOpen ? 'opacity-100 delay-200 duration-300' : 'opacity-0 duration-200'
              }`}
            >
              {activeParent && (
                <>
                  <button
                    type="button"
                    onClick={() => setSubOpen(false)}
                    className="mb-3 flex items-center gap-2 text-sm text-umber transition-colors hover:text-espresso"
                  >
                    <svg
                      width="8"
                      height="14"
                      viewBox="0 0 8 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M7 1L1 7l6 6" />
                    </svg>
                    Back
                  </button>

                  <Link
                    href={`/c/${activeParent.slug}`}
                    onClick={() => setMenuOpen(false)}
                    className="font-display text-3xl text-espresso transition-colors hover:text-brass"
                  >
                    {activeParent.name}
                  </Link>

                  {activeParent.children.map((child) => {
                    const href = `/c/${child.slug}`;
                    return (
                      <Link
                        key={child.slug}
                        href={href}
                        onClick={() => setMenuOpen(false)}
                        className={`font-display text-xl transition-colors hover:text-brass ${
                          isActive(href) ? 'text-brass' : 'text-espresso/70'
                        }`}
                      >
                        {child.name}
                      </Link>
                    );
                  })}
                </>
              )}
            </div>
          </nav>
        </aside>
      </div>

      {/* Full-screen circle-reveal overlay */}
      <div
        aria-hidden={!menuOpen}
        className="xl:hidden fixed inset-0 z-40 bg-espresso transition-[clip-path] duration-700 ease-in-out"
        style={{
          clipPath: menuOpen ? 'circle(150% at 2.25rem 2rem)' : 'circle(0% at 2.25rem 2rem)',
          pointerEvents: menuOpen ? 'auto' : 'none',
        }}
      >
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className="absolute top-4 left-6 text-ivory text-3xl leading-none"
        >
          ×
        </button>

        <nav className="grid h-full place-items-center">
          {/* Main list */}
          <div
            inert={subOpen}
            className={`col-start-1 row-start-1 flex flex-col items-center gap-8 transition-opacity ${
              subOpen ? 'opacity-0 duration-200' : 'opacity-100 delay-200 duration-300'
            }`}
          >
            {categories.map((category, i) => {
              const style = {
                transitionDelay: menuOpen ? `${150 + i * 80}ms` : '0ms',
                opacity: menuOpen ? 1 : 0,
              };
              return category.children.length > 0 ? (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() => {
                    setActiveParent(category);
                    setSubOpen(true);
                  }}
                  className="font-display text-3xl text-ivory transition-opacity duration-500"
                  style={style}
                >
                  {category.name}
                </button>
              ) : (
                <Link
                  key={category.slug}
                  href={`/c/${category.slug}`}
                  onClick={() => setMenuOpen(false)}
                  className="font-display text-3xl text-ivory transition-opacity duration-500"
                  style={style}
                >
                  {category.name}
                </Link>
              );
            })}

            <Link
              href="/custom"
              onClick={() => setMenuOpen(false)}
              className="font-display text-3xl text-ivory transition-opacity duration-500"
              style={{
                transitionDelay: menuOpen ? `${150 + categories.length * 80}ms` : '0ms',
                opacity: menuOpen ? 1 : 0,
              }}
            >
              Custom
            </Link>
          </div>

          {/* Sub-categories */}
          <div
            inert={!subOpen}
            className={`col-start-1 row-start-1 flex flex-col items-center gap-5 transition-opacity ${
              subOpen ? 'opacity-100 delay-200 duration-300' : 'opacity-0 duration-200'
            }`}
          >
            {activeParent && (
              <>
                <button
                  type="button"
                  onClick={() => setSubOpen(false)}
                  className="mb-3 flex items-center gap-2 text-sm text-ivory/70"
                >
                  <svg
                    width="8"
                    height="14"
                    viewBox="0 0 8 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M7 1L1 7l6 6" />
                  </svg>
                  Back
                </button>

                <Link
                  href={`/c/${activeParent.slug}`}
                  onClick={() => setMenuOpen(false)}
                  className="font-display text-3xl text-ivory"
                >
                  {activeParent.name}
                </Link>

                {activeParent.children.map((child) => (
                  <Link
                    key={child.slug}
                    href={`/c/${child.slug}`}
                    onClick={() => setMenuOpen(false)}
                    className="font-display text-xl text-ivory/80"
                  >
                    {child.name}
                  </Link>
                ))}
              </>
            )}
          </div>
        </nav>
      </div>
    </>
  );
}
