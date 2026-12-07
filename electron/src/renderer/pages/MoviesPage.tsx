import { EmptyState, PageHeader } from "../components/Page";

export function MoviesPage() {
  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="On demand" title="Movies" />
      <EmptyState
        title="No movies yet"
        body="Your provider's film catalogue will appear here as artwork-first rows with metadata, trailers and continue-watching — phase 2 of the rebuild."
      />
    </div>
  );
}