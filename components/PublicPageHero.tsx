import type { ReactNode } from "react";

/** Shared hero band for secondary public pages. */
export function PublicPageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="site-grain relative overflow-hidden bg-forest-950 text-cream-50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-gold-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-20 size-96 rounded-full bg-forest-500/25 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full text-gold-400/10 sm:h-24"
      >
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          d="M0,110 C220,55 460,150 700,95 C900,50 1080,95 1200,80"
        />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          d="M0,140 C250,95 480,170 740,120 C950,80 1090,120 1200,110"
        />
      </svg>
      <div className="site-container relative py-12 sm:py-16 lg:py-20">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/25 bg-white/5 px-3.5 py-1.5 text-[0.68rem] font-bold tracking-[0.2em] text-gold-300 uppercase backdrop-blur-sm">
          {eyebrow}
        </span>
        <h1 className="mt-5 max-w-3xl font-display text-3xl leading-[1.08] tracking-[-0.02em] sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-sm leading-7 text-cream-100/75 sm:text-base">
            {description}
          </p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
