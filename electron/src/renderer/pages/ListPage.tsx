import { EmptyState, PageHeader } from "../components/Page";

export function ListPage() {
  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="Your picks" title="My list" />
      <EmptyState
        title="Nothing saved yet"
        body="Favourites from Live TV, movies and series collect here, in one place, across every device that syncs with this one."
      />
    </div>
  );
}