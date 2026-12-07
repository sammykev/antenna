import { useState, useEffect } from "react";
import { EmptyState, PageHeader } from "../components/Page";

export function ListPage() {
  const [favourites, setFavourites] = useState({ channels: [] as any[], movies: [] as any[], series: [] as any[] });

  useEffect(() => {
    loadFavourites();
  }, []);

  const loadFavourites = () => {
    // Filter by favourite IDs. In a real implementation, this would come from window.antenna.favourites.
    // For now, show empty lists.
    setFavourites({ channels: [], movies: [], series: [] });
  };

  const total = favourites.channels.length + favourites.movies.length + favourites.series.length;

  if (total === 0) {
    return (
      <div className="h-full overflow-y-auto pb-10">
        <PageHeader kicker="Your picks" title="My list" />
        <EmptyState
          title="Nothing saved yet"
          body="Favourites from Live TV, movies and series collect here, in one place, across every device that syncs with this one. Mark items as favourites to add them."
        />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="Your picks" title="My list" />

      {favourites.channels.length > 0 && (
        <section className="mb-8 px-10">
          <h2 className="mb-4 font-display text-lg font-semibold">Favourite channels</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
            {favourites.channels.map((ch) => (
              <div key={ch.id} className="rounded-lg border border-hairline bg-surface p-4">
                <p className="text-sm font-medium">{ch.name}</p>
                <p className="mt-1 text-xs text-ink-muted">{ch.group}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {favourites.movies.length > 0 && (
        <section className="mb-8 px-10">
          <h2 className="mb-4 font-display text-lg font-semibold">Favourite movies</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4">
            {favourites.movies.map((m) => (
              <div key={m.id} className="rounded-lg border border-hairline bg-surface p-3">
                {m.backdrop || m.logo ? (
                  <img src={m.backdrop || m.logo} alt="" className="mb-2 aspect-video w-full rounded object-cover" />
                ) : (
                  <div className="mb-2 aspect-video w-full rounded bg-surface-hover" />
                )}
                <p className="line-clamp-2 text-sm font-medium">{m.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {favourites.series.length > 0 && (
        <section className="px-10">
          <h2 className="mb-4 font-display text-lg font-semibold">Favourite series</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4">
            {favourites.series.map((s) => (
              <div key={s.id} className="rounded-lg border border-hairline bg-surface p-3">
                {s.backdrop || s.logo ? (
                  <img src={s.backdrop || s.logo} alt="" className="mb-2 aspect-[2/3] w-full rounded object-cover" />
                ) : (
                  <div className="mb-2 aspect-[2/3] w-full rounded bg-surface-hover" />
                )}
                <p className="line-clamp-2 text-sm font-medium">{s.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}