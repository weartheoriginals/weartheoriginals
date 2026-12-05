export default function CategoryHero({
  title,
  copy,
  imageUrl,
  imageAlt,
}: {
  title: string;
  copy: string;
  imageUrl: string;
  imageAlt: string;
}) {
  return (
    <section className="relative h-[60svh] w-full overflow-hidden bg-umber/10 md:h-svh md:min-h-120">
      <img
        src={imageUrl}
        alt={imageAlt}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-espresso/60 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 px-6 pb-8 text-ivory md:px-10 md:pb-10">
        <h1 className="font-display text-2xl font-light uppercase leading-tight md:text-3xl">
          {title}
        </h1>
        {copy && (
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ivory/85">
            {copy}
          </p>
        )}
      </div>
    </section>
  );
}
