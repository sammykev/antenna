import { PageHeader } from "../components/Page";

export function SettingsPage() {
  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="Antenna" title="Settings" />
      <div className="mx-10 rounded-2xl border border-hairline bg-surface p-8">
        <h2 className="font-display text-lg font-semibold">Playback core</h2>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-muted">
          This build is the phase-1 shell of the Electron rebuild. The bundled playback core
          (mpv), playlist import, library and sync land in the next phases — the existing
          WinUI app remains the full-featured player until they do.
        </p>
      </div>
    </div>
  );
}