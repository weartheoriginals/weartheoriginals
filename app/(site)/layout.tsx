import SiteFooter from '@/components/site-footer';
import SiteHeader from '@/components/site-header';
import { CurrencyProvider } from '@/lib/currency-context';
import { getRates } from '@/lib/queries/rates';
import { getSupabasePublic } from '@/lib/supabase';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

async function getNavCategories() {
  const supabase = getSupabasePublic();
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, slug, parent_id')
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Failed to load nav categories:', error);
    return [];
  }

  const all = data ?? [];
  return all
    .filter((c) => !c.parent_id)
    .map((c) => ({
      name: c.name,
      slug: c.slug,
      children: all.filter((ch) => ch.parent_id === c.id).map((ch) => ({ name: ch.name, slug: ch.slug })),
    }));
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [categories, rates, cookieStore] = await Promise.all([getNavCategories(), getRates(), cookies()]);
  const saved = cookieStore.get('currency')?.value;
  const initial = saved && rates[saved] ? saved : 'USD';

  return (
    <CurrencyProvider rates={rates} initial={initial}>
      <SiteHeader categories={categories} />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </CurrencyProvider>
  );
}
