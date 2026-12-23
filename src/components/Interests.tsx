import { useState } from "react";
import { CountUp, Reveal, useSpotlight } from "@/components/motion";
import { anchors, countryPaths, MAP_H, MAP_W, smallPlaces, wishPins } from "@/data/worldMap";
import { cn } from "@/lib/utils";

const interests = [
  {
    emoji: "⚽",
    title: "Sports",
    body: "Football, basketball and badminton. Always down for a game.",
    tags: ["Football", "Basketball", "Badminton"],
  },
  {
    emoji: "🏃",
    title: "Running",
    body: "I run occasionally. It's how I clear my head.",
  },
  {
    emoji: "✈️",
    title: "Travel",
    body: "I love exploring new places, from city streets to mountains and fjords.",
  },
  {
    emoji: "🇰🇷",
    title: "Learning Korean",
    body: "Currently learning Korean, one 한글 character at a time.",
    accent: "안녕하세요!",
  },
];

/** `map` is the ISO code drawn on the map (Scotland & England share the UK shape). */
const places = [
  { code: "MY", flag: "🇲🇾", name: "Malaysia" },
  { code: "SG", flag: "🇸🇬", name: "Singapore" },
  { code: "TH", flag: "🇹🇭", name: "Thailand" },
  { code: "VN", flag: "🇻🇳", name: "Vietnam" },
  { code: "ID", flag: "🇮🇩", name: "Indonesia" },
  { code: "JP", flag: "🇯🇵", name: "Japan" },
  { code: "CN", flag: "🇨🇳", name: "China" },
  { code: "HK", flag: "🇭🇰", name: "Hong Kong" },
  { code: "TW", flag: "🇹🇼", name: "Taiwan" },
  { code: "AE", flag: "🇦🇪", name: "UAE" },
  { code: "AU", flag: "🇦🇺", name: "Australia" },
  { code: "FR", flag: "🇫🇷", name: "France" },
  { code: "IT", flag: "🇮🇹", name: "Italy" },
  { code: "VA", flag: "🇻🇦", name: "Vatican City" },
  { code: "MC", flag: "🇲🇨", name: "Monaco" },
  { code: "CH", flag: "🇨🇭", name: "Switzerland" },
  { code: "SCT", map: "GB", flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿", name: "Scotland" },
  { code: "ENG", map: "GB", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", name: "England" },
  { code: "IE", flag: "🇮🇪", name: "Ireland" },
  { code: "NO", flag: "🇳🇴", name: "Norway" },
  { code: "SE", flag: "🇸🇪", name: "Sweden" },
  { code: "FI", flag: "🇫🇮", name: "Finland" },
];

/** Where I want to go next — keys match `w` on the map paths. */
const wishlist = [
  { key: "NA", pin: "STEPH", emoji: "🏀", name: "North America", why: "To watch my GOAT Steph Curry" },
  { key: "EU", pin: "EU", emoji: "🏰", name: "More of Europe", why: "So much left to see" },
  { key: "EE", pin: "EE", emoji: "🏛️", name: "Eastern Europe", why: "Prague, Budapest, Kraków and beyond" },
  { key: "RU", pin: "RU", emoji: "🇷🇺", name: "Russia", why: "Moscow and the Trans-Siberian" },
  { key: "CA", pin: "CA", emoji: "🏔️", name: "Central Asia", why: "Mountains, steppes and the Silk Road" },
  { key: "BR", pin: "BR", emoji: "🇧🇷", name: "Brazil", why: "Rio and the Amazon" },
  { key: "AR", pin: "AR", emoji: "🇦🇷", name: "Argentina", why: "Buenos Aires and Patagonia" },
  { key: "ZA", pin: "ZA", emoji: "🇿🇦", name: "South Africa", why: "Cape Town and a safari" },
  { key: "EG", pin: "EG", emoji: "🇪🇬", name: "Egypt", why: "The pyramids" },
];

const byCode = Object.fromEntries(places.map((p) => [p.code, p]));
const wishByKey = Object.fromEntries(wishlist.map((w) => [w.key, w]));
const mapCode = (code: string) => byCode[code]?.map ?? code;

const InterestCard = ({ item, i }: { item: (typeof interests)[number]; i: number }) => {
  const spot = useSpotlight(6);
  return (
    <Reveal delay={i * 90}>
      <div
        {...spot}
        className="spotlight tilt group h-full rounded-2xl border bg-card p-7 hover:border-foreground/25"
      >
        <span
          aria-hidden
          className="mb-10 block text-4xl transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110 group-hover:-rotate-6"
        >
          {item.emoji}
        </span>
        <p className="font-display text-2xl md:text-3xl mb-3">{item.title}</p>
        <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
        {item.tags && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {item.tags.map((t) => (
              <span key={t} className="chip text-xs">
                {t}
              </span>
            ))}
          </div>
        )}
        {item.accent && <p className="mt-5 font-medium text-primary">{item.accent}</p>}
      </div>
    </Reveal>
  );
};

export const InterestCards = () => (
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {interests.map((item, i) => (
      <InterestCard key={item.title} item={item} i={i} />
    ))}
  </div>
);

/** Active is a visited place code, "SCT+ENG" for the UK shape, or "wish:<key>". */
export const TravelMap = () => {
  const [active, setActive] = useState<string | null>(null);
  const wishKey = active?.startsWith("wish:") ? active.slice(5) : null;

  const highlighted = active === "SCT+ENG" ? "GB" : active && !wishKey ? mapCode(active) : null;
  const tip = wishKey
    ? { flag: wishByKey[wishKey].emoji, name: wishByKey[wishKey].name, at: wishPins[wishByKey[wishKey].pin] }
    : active === "SCT+ENG"
      ? { flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿 🏴󠁧󠁢󠁥󠁮󠁧󠁿", name: "Scotland & England", at: anchors.ENG }
      : active && anchors[active]
        ? { flag: byCode[active].flag, name: byCode[active].name, at: anchors[active] }
        : null;
  const dim = (on: boolean) => active && !on && "opacity-40";

  return (
    <div className="rounded-2xl border bg-card p-5 md:p-10">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-4">
            <span className="text-primary">(✈)</span> — Places I've been
          </p>
          <h3 className="font-display text-4xl md:text-5xl">
            Seen a bit of the world<span className="text-primary">.</span>
          </h3>
        </div>
        <div className="md:text-right">
          <CountUp
            value={String(places.length)}
            className="font-display block text-6xl md:text-7xl tabular-nums text-primary"
          />
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Places explored
          </p>
        </div>
      </div>

      <div className="relative" onMouseLeave={() => setActive(null)}>
        <svg
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          className="w-full h-auto"
          role="img"
          aria-label={`World map highlighting places visited: ${places.map((p) => p.name).join(", ")}`}
        >
          <defs>
            <pattern id="wish-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" className="fill-primary/10" />
              <line x1="0" y1="0" x2="0" y2="5" className="stroke-primary/60" strokeWidth="1.6" />
            </pattern>
          </defs>
          {countryPaths.map((p, i) => (
            <path
              key={i}
              d={p.d}
              onMouseEnter={
                p.c
                  ? () => setActive(p.c === "GB" ? "SCT+ENG" : p.c)
                  : p.w
                    ? () => setActive(`wish:${p.w}`)
                    : undefined
              }
              fill={p.w && !p.c ? "url(#wish-hatch)" : undefined}
              className={cn(
                "stroke-background transition-[fill,opacity] duration-300",
                p.c
                  ? cn("fill-primary cursor-pointer", dim(highlighted === p.c))
                  : p.w
                    ? cn("cursor-pointer", dim(wishKey === p.w))
                    : "fill-foreground/[0.09]"
              )}
              strokeWidth={0.5}
            />
          ))}
          {Object.entries(smallPlaces).map(([code, [x, y]]) => (
            <g
              key={code}
              onMouseEnter={() => setActive(code)}
              className={cn("cursor-pointer transition-opacity duration-300", dim(active === code))}
            >
              <circle cx={x} cy={y} r={9} className="fill-transparent" />
              <circle cx={x} cy={y} r={2.6} className="fill-primary map-ping" />
              <circle cx={x} cy={y} r={2.6} className="fill-primary stroke-background" strokeWidth={0.8} />
            </g>
          ))}
          {/* Chase Center, San Francisco */}
          <g
            onMouseEnter={() => setActive("wish:NA")}
            className={cn("cursor-pointer transition-opacity duration-300", dim(wishKey === "NA"))}
          >
            <circle cx={wishPins.STEPH[0]} cy={wishPins.STEPH[1]} r={4} className="fill-orange-500 map-ping" />
            <circle
              cx={wishPins.STEPH[0]}
              cy={wishPins.STEPH[1]}
              r={4}
              className="fill-orange-500 stroke-background"
              strokeWidth={1}
            />
          </g>
        </svg>

        {tip && (
          <div
            key={tip.name}
            className="map-tip pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+10px)] whitespace-nowrap rounded-full bg-foreground text-background px-3 py-1.5 text-xs font-medium shadow-lg"
            style={{ left: `${(tip.at[0] / MAP_W) * 100}%`, top: `${(tip.at[1] / MAP_H) * 100}%` }}
          >
            <span className="mr-1.5">{tip.flag}</span>
            {tip.name}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-primary" /> Been there
        </span>
        <span className="flex items-center gap-2">
          <svg className="h-3 w-3 rounded-sm" viewBox="0 0 12 12">
            <rect width="12" height="12" fill="url(#wish-hatch)" />
          </svg>
          Next on the list
        </span>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {places.map((p) => (
          <button
            key={p.code}
            onMouseEnter={() => setActive(p.code)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(p.code)}
            onBlur={() => setActive(null)}
            className={cn("chip transition-colors", active === p.code && "border-primary text-primary")}
          >
            <span className="mr-1.5">{p.flag}</span>
            {p.name}
          </button>
        ))}
      </div>

      <div className="mt-12 border-t pt-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-6">
          <span className="text-primary">(→)</span> — Next on the list
        </p>
        <div className="grid md:grid-cols-3 gap-3">
          {wishlist.map((w) => (
            <button
              key={w.key}
              onMouseEnter={() => setActive(`wish:${w.key}`)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(`wish:${w.key}`)}
              onBlur={() => setActive(null)}
              className={cn(
                "group text-left rounded-xl border border-dashed bg-background p-5 transition-colors",
                wishKey === w.key ? "border-primary" : "hover:border-foreground/30"
              )}
            >
              <span className="block text-2xl mb-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:scale-110">
                {w.emoji}
              </span>
              <span className="block font-semibold">{w.name}</span>
              <span className="block mt-1 text-sm text-muted-foreground">{w.why}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
