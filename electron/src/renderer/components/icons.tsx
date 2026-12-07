// Hand-drawn 1.5px monoline icon set, tuned for the Antenna rail. No icon library.
type IconProps = { size?: number; className?: string; strokeWidth?: number };

function base({ size = 20, className, strokeWidth = 1.5 }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
}

export const AntennaIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 13v8" />
    <path d="M8.5 9.5a5 5 0 0 1 7 0" />
    <path d="M5.5 6.5a9.5 9.5 0 0 1 13 0" />
    <circle cx="12" cy="13" r="1.6" />
  </svg>
);

export const LiveIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="6" width="18" height="13" rx="2.5" />
    <path d="M8 2.5 12 6l4-3.5" />
    <path d="M9.5 11.5v4l3.5-2z" fill="currentColor" stroke="none" />
  </svg>
);

export const GuideIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="4.5" width="18" height="15" rx="2" />
    <path d="M3 9.5h18M8.5 9.5v10M15 4.5v15" />
  </svg>
);

export const MoviesIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="4.5" width="18" height="15" rx="2" />
    <path d="M3 8.5h18M7.5 4.5v4M12 4.5v4M16.5 4.5v4" />
    <path d="M10.5 12.5v4l3.5-2z" fill="currentColor" stroke="none" />
  </svg>
);

export const SeriesIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="7" width="18" height="12" rx="2" />
    <path d="M7 3.5h10" />
    <path d="M7.5 11h6M7.5 14.5h4" />
  </svg>
);

export const ListIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 4.5c1.2 2.4 2.4 3.6 4.8 4.3-2.4.7-3.6 1.9-4.8 4.3-1.2-2.4-2.4-3.6-4.8-4.3 2.4-.7 3.6-1.9 4.8-4.3Z" transform="translate(0 3)" />
    <path d="M4 20h16" />
  </svg>
);

export const SettingsIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.8v3M12 18.2v3M21.2 12h-3M5.8 12h-3M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1M18.5 18.5l-2.1-2.1M7.6 7.6 5.5 5.5" />
  </svg>
);

export const SearchIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
  </svg>
);

export const PlusIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);