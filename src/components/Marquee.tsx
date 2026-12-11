// Only claims the brand makes itself. Edit with the client before adding more.
const items = [
  "Anti-tarnish",
  "Affordable",
  "Pan-India shipping",
  "Made for every day",
  "Order on WhatsApp",
];

/** Endless ticker of brand promises. Pure CSS, paused for reduced-motion users. */
export function Marquee() {
  const row = (
    <div className="flex shrink-0 items-center gap-10 pr-10" aria-hidden>
      {items.map((item) => (
        <span key={item} className="flex items-center gap-10 whitespace-nowrap">
          {item}
          <span className="text-gold">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="overflow-hidden border-y border-ink/10 bg-ink py-5 text-cream">
      <span className="sr-only">{items.join(", ")}</span>
      <div className="animate-marquee flex w-max font-display text-2xl italic sm:text-3xl">
        {row}
        {row}
      </div>
    </div>
  );
}
