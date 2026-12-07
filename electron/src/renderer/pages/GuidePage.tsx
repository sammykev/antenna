import { EmptyState, PageHeader } from "../components/Page";

export function GuidePage() {
  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="Electronic programme guide" title="Guide" />
      <EmptyState
        title="The guide arrives with your playlist"
        body="Once a playlist with EPG data is added, the guide shows a timeline of everything airing across your channels, with one-click tune-in."
      />
    </div>
  );
}