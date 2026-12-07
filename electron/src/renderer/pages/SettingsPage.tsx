import { useState } from "react";
import { PageHeader, SignalButton } from "../components/Page";

export function SettingsPage() {
  const [syncStatus, setSyncStatus] = useState<string>("Not synced");

  const triggerSync = async () => {
    setSyncStatus("Syncing…");
    // In phase 4, this would call window.antenna.sync.push()
    setTimeout(() => {
      setSyncStatus(`Last synced: ${new Date().toLocaleTimeString()}`);
    }, 800);
  };

  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="Antenna" title="Settings" />

      <div className="space-y-6 px-10">
        <section className="rounded-lg border border-hairline bg-surface p-6">
          <h2 className="mb-3 font-display text-lg font-semibold">Playback</h2>
          <p className="text-sm text-ink-muted">
            This build uses HTML5 video with OS codecs. Native mpv integration (for guaranteed MPEG-TS playback) arrives in the next update.
          </p>
        </section>

        <section className="rounded-lg border border-hairline bg-surface p-6">
          <h2 className="mb-3 font-display text-lg font-semibold">Sync</h2>
          <p className="mb-4 text-sm text-ink-muted">
            Keep your playlists, favourites and watch history in sync across devices. Sync configuration arrives in phase 4.
          </p>
          <div className="flex items-center gap-3">
            <SignalButton onClick={triggerSync}>Sync now</SignalButton>
            <span className="text-xs text-ink-muted">{syncStatus}</span>
          </div>
        </section>

        <section className="rounded-lg border border-hairline bg-surface p-6">
          <h2 className="mb-3 font-display text-lg font-semibold">About</h2>
          <p className="text-sm text-ink-muted">
            Antenna Electron rebuild — phase 3.1 (playback scaffold, search, guide structure, favourites placeholder, sync stub).
          </p>
          <p className="mt-2 text-xs text-ink-faint">
            Electron {window.antenna.versions.electron} • Chrome {window.antenna.versions.chrome} • {window.antenna.platform}
          </p>
        </section>
      </div>
    </div>
  );
}