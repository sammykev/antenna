import { useState, useEffect } from "react";
import { EmptyState, PageHeader } from "../components/Page";

export function GuidePage() {
  const [channels, setChannels] = useState<any[]>([]);

  useEffect(() => {
    const chs = window.antenna.library.getLiveChannels();
    setChannels(chs.slice(0, 50)); // Limit to 50 channels for phase 3 guide
  }, []);

  // EPG loading would fetch XMLTV data per channel. For phase 3, show placeholder.
  if (channels.length === 0) {
    return (
      <div className="h-full overflow-y-auto pb-10">
        <PageHeader kicker="Electronic programme guide" title="Guide" />
        <EmptyState
          title="The guide arrives with your playlist"
          body="Once a playlist with EPG data is added, the guide shows a timeline of everything airing across your channels, with one-click tune-in. EPG parsing arrives in phase 3.1."
        />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="Electronic programme guide" title="Guide" />
      <div className="px-10">
        <p className="mb-6 text-sm text-ink-muted">
          EPG data parsing and timeline view arrive in phase 3.1. This is a placeholder showing the channel list.
        </p>
        <div className="space-y-2">
          {channels.map((ch) => (
            <div key={ch.id} className="rounded border border-hairline bg-surface p-3">
              <p className="text-sm font-medium">{ch.name}</p>
              <p className="mt-1 text-xs text-ink-muted">{ch.group}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}