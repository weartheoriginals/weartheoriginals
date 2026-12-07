import Link from 'next/link';

type Item = { name: string; slug: string };

export default function SubcategoryNav({ parent, items, activeSlug }: { parent: Item; items: Item[]; activeSlug: string }) {
  if (items.length === 0) return null;
  const links = [parent, ...items];

  return (
    <nav aria-label="Sub-categories" className="mx-auto max-w-350 px-6 md:px-10">
      <div className="flex gap-6 overflow-x-auto border-b border-espresso/10 py-5 scrollbar-none [&::-webkit-scrollbar]:hidden">
        {links.map(link => {
          const active = link.slug === activeSlug;
          return (
            <Link
              key={link.slug}
              href={`/c/${link.slug}`}
              className={`font-mono-label shrink-0 text-[11px] uppercase underline-offset-8 decoration-1 hover:underline ${
                active ? 'text-espresso underline' : 'text-umber hover:text-espresso'
              }`}
            >
              {link.name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
