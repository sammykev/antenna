import { EmptyState, PageHeader, SignalButton } from "../components/Page";
import { PlusIcon } from "../components/icons";

// Phase 1 shell: the channel grid and player land in phase 2 with the bundled mpv playback core.
export function LivePage() {
  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="Broadcast" title="Live TV" />
      <EmptyState
        title="No playlist yet"
        body="Add an M3U or Xtream Codes playlist in Settings and your channels will appear here as a grid with live preview. Streams play through the bundled playback core — no browser codecs, works with raw MPEG-TS."
        action={
          <SignalButton>
            <span className="inline-flex items-center gap-2">
              <PlusIcon size={16} /> Add playlist
            </span>
          </SignalButton>
        }
      />
    </div>
  );
}