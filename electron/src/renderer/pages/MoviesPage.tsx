import { useState, useEffect } from "react";
import { EmptyState, PageHeader } from "../components/Page";
import { Player } from "../components/Player";

export function MoviesPage() {
  const [movies, setMovies] = useState<any[]>([]);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  useEffect(() => {
    setMovies(window.antenna.library.getMovies());
  }, []);

  if (movies.length === 0) {
    return (
      <div className="h-full overflow-y-auto pb-10">
        <PageHeader kicker="On demand" title="Movies" />
        <EmptyState
          title="No movies yet"
          body="Add an Xtream playlist with a VOD catalogue and films will appear here as artwork-first rows with metadata, trailers and continue-watching."
        />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="On demand" title="Movies" />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4 px-10">
        {movies.slice(0, 120).map((m) => (
          <button
            key={m.id}
            onClick={() => setPlayingUrl(m.url)}
            className="flex flex-col items-start rounded-lg border border-hairline bg-surface p-3 text-left transition-colors hover:bg-surface-hover"
          >
            {m.backdrop || m.logo ? (
              <img
                src={m.backdrop || m.logo}
                alt=""
                className="mb-2 aspect-video w-full rounded object-cover"
                onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
              />
            ) : (
              <div className="mb-2 aspect-video w-full rounded bg-surface-hover" />
            )}
            <p className="line-clamp-2 text-sm font-medium">{m.name}</p>
            {m.year && <p className="mt-1 text-xs text-ink-muted">{m.year}</p>}
          </button>
        ))}
      </div>
      {movies.length > 120 && (
        <p className="mt-6 px-10 text-sm text-ink-muted">
          Showing first 120 of {movies.length} movies. Search and categories arrive in phase 3.
        </p>
      )}
      <Player url={playingUrl} onClose={() => setPlayingUrl(null)} />
    </div>
  );
}