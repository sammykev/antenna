import { useState, useEffect } from "react";
import { EmptyState, PageHeader } from "../components/Page";

export function SeriesPage() {
  const [series, setSeries] = useState<any[]>([]);

  useEffect(() => {
    setSeries(window.antenna.library.getSeries());
  }, []);

  if (series.length === 0) {
    return (
      <div className="h-full overflow-y-auto pb-10">
        <PageHeader kicker="On demand" title="Series" />
        <EmptyState
          title="No series yet"
          body="Add an Xtream playlist with a series catalogue and box sets will appear here with season and episode browsing. Episode playback arrives in phase 3."
        />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="On demand" title="Series" />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4 px-10">
        {series.slice(0, 120).map((s) => (
          <div
            key={s.id}
            className="flex flex-col items-start rounded-lg border border-hairline bg-surface p-3 text-left"
          >
            {s.backdrop || s.logo ? (
              <img
                src={s.backdrop || s.logo}
                alt=""
                className="mb-2 aspect-[2/3] w-full rounded object-cover"
                onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
              />
            ) : (
              <div className="mb-2 aspect-[2/3] w-full rounded bg-surface-hover" />
            )}
            <p className="line-clamp-2 text-sm font-medium">{s.name}</p>
            {s.year && <p className="mt-1 text-xs text-ink-muted">{s.year}</p>}
          </div>
        ))}
      </div>
      {series.length > 120 && (
        <p className="mt-6 px-10 text-sm text-ink-muted">
          Showing first 120 of {series.length} series. Episode browsing arrives in phase 3.
        </p>
      )}
    </div>
  );
}