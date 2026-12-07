import { useState, useEffect } from "react";
import { EmptyState, PageHeader, SignalButton } from "../components/Page";
import { PlusIcon, SearchIcon } from "../components/icons";
import { Player } from "../components/Player";

export function LivePage() {
  const [channels, setChannels] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");

  const loadChannels = () => {
    const chs = window.antenna.library.getLiveChannels();
    setChannels(chs);
    setFiltered(chs);
  };

  useEffect(() => {
    loadChannels();
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(channels);
    } else {
      const q = search.toLowerCase();
      setFiltered(channels.filter((c) => c.name.toLowerCase().includes(q)));
    }
  }, [search, channels]);

  const addPlaylist = async () => {
    const name = prompt("Playlist name?");
    if (!name) return;
    const server = prompt("Server URL (e.g. http://example.com:8080)?");
    if (!server) return;
    const user = prompt("Username?");
    if (!user) return;
    const pass = prompt("Password?");
    if (!pass) return;

    try {
      await window.antenna.library.addXtreamPlaylist(name, server, user, pass);
      loadChannels();
      setShowAdd(false);
    } catch (err) {
      alert(`Failed to add playlist: ${err}`);
    }
  };

  const playChannel = (url: string) => {
    setPlayingUrl(url);
    window.antenna.playback.load(url);
  };

  if (channels.length === 0) {
    return (
      <div className="h-full overflow-y-auto pb-10">
        <PageHeader kicker="Broadcast" title="Live TV" />
        <EmptyState
          title="No playlist yet"
          body="Add an Xtream Codes playlist and your channels will appear here as a grid with live preview. Streams play through native mpv for reliable MPEG-TS support."
          action={
            <SignalButton onClick={() => setShowAdd(true)}>
              <span className="inline-flex items-center gap-2">
                <PlusIcon size={16} /> Add playlist
              </span>
            </SignalButton>
          }
        />
        {showAdd && (
          <div className="mx-10 mt-6 rounded-lg border border-hairline bg-surface p-6">
            <p className="mb-4 text-sm">Enter your Xtream Codes credentials. The playlist will be fetched and saved locally.</p>
            <SignalButton onClick={addPlaylist}>Continue</SignalButton>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader
        kicker="Broadcast"
        title="Live TV"
        action={
          <SignalButton variant="ghost" onClick={() => setShowAdd(true)}>
            <span className="inline-flex items-center gap-2">
              <PlusIcon size={16} /> Add another
            </span>
          </SignalButton>
        }
      />
      <div className="px-10 pb-6">
        <div className="flex items-center gap-3 rounded-lg border border-hairline bg-surface px-4 py-2.5">
          <SearchIcon size={18} className="text-ink-muted" />
          <input
            type="text"
            placeholder="Search channels…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-ink-faint"
          />
          {search && (
            <button onClick={() => setSearch("")} className="text-xs text-ink-muted hover:text-ink">
              Clear
            </button>
          )}
        </div>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4 px-10">
        {filtered.slice(0, 500).map((ch) => (
          <button
            key={ch.id}
            onClick={() => playChannel(ch.url)}
            className="flex flex-col items-start rounded-lg border border-hairline bg-surface p-4 text-left transition-colors hover:bg-surface-hover"
          >
            {ch.logo && (
              <img
                src={ch.logo}
                alt=""
                className="mb-3 h-12 w-12 rounded object-contain"
                onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
              />
            )}
            <p className="line-clamp-2 text-sm font-medium">{ch.name}</p>
            <p className="mt-1 text-xs text-ink-muted">{ch.group}</p>
          </button>
        ))}
      </div>
      {filtered.length > 500 && (
        <p className="mt-6 px-10 text-sm text-ink-muted">
          Showing first 500 of {filtered.length} channels. Refine search to see more.
        </p>
      )}
      <Player url={playingUrl} onClose={() => setPlayingUrl(null)} />
    </div>
  );
}