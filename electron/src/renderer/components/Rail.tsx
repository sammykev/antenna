import { motion } from "motion/react";
import type { Route } from "../App";
import {
  AntennaIcon,
  LiveIcon,
  GuideIcon,
  MoviesIcon,
  SeriesIcon,
  ListIcon,
  SettingsIcon,
} from "./icons";

const ITEMS: { route: Route; label: string; Icon: typeof LiveIcon }[] = [
  { route: "live", label: "Live TV", Icon: LiveIcon },
  { route: "guide", label: "Guide", Icon: GuideIcon },
  { route: "movies", label: "Movies", Icon: MoviesIcon },
  { route: "series", label: "Series", Icon: SeriesIcon },
  { route: "list", label: "My list", Icon: ListIcon },
  { route: "settings", label: "Settings", Icon: SettingsIcon },
];

export function Rail({ route, onNavigate }: { route: Route; onNavigate: (r: Route) => void }) {
  return (
    <nav
      aria-label="Primary"
      className="flex w-[76px] shrink-0 flex-col items-center gap-1 border-r border-hairline bg-stage pt-12 pb-4"
      style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
    >
      <div className="mb-5 text-signal" style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}>
        <AntennaIcon size={26} strokeWidth={1.7} />
      </div>
      {ITEMS.map(({ route: r, label, Icon }) => {
        const active = r === route;
        return (
          <button
            key={r}
            onClick={() => onNavigate(r)}
            title={label}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            className="relative flex h-12 w-12 items-center justify-center rounded-xl transition-colors duration-150"
            style={{
              color: active ? "var(--color-signal)" : "var(--color-ink-muted)",
              WebkitAppRegion: "no-drag",
            } as React.CSSProperties}
          >
            {active && (
              <motion.span
                layoutId="rail-active"
                className="absolute inset-0 rounded-xl bg-signal-soft"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative">
              <Icon size={21} />
            </span>
          </button>
        );
      })}
    </nav>
  );
}