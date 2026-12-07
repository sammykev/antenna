import { EmptyState, PageHeader } from "../components/Page";

export function SeriesPage() {
  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="On demand" title="Series" />
      <EmptyState
        title="No series yet"
        body="Box sets, season and episode browsing with resume points arrive in phase 2 of the rebuild."
      />
    </div>
  );
}