import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { EmptyState, PageHeader } from "../components/Page";

type Programme = {
  title: string;
  start: number;
  stop: number;
  desc: string;
};

export function GuidePage() {
  const [channels, setChannels] = useState<any[]>([]);
  const [epg] = useState<Record<string, Programme[]>>({});
  const [now, setNow] = useState(Date.now());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const chs = window.antenna.library.getLiveChannels();
    setChannels(chs.slice(0, 30));

    // Update current time every minute.
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  // EPG data would load from the main process cache. For now, show placeholder timeline.
  useEffect(() => {
    // In phase 3.1, this would call window.antenna.epg.getChannelProgrammes(ch.id)
    // and populate the epg state. Placeholder: empty EPG.
  }, [channels]);

  if (channels.length === 0) {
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

  // Timeline: show next 4 hours, starting from the top of the current hour.
  const startHour = new Date(now);
  startHour.setMinutes(0, 0, 0);
  const startTime = startHour.getTime();
  const endTime = startTime + 4 * 60 * 60 * 1000;
  const hourWidth = 300; // px per hour
  const totalWidth = hourWidth * 4;

  return (
    <div className="h-full overflow-y-auto pb-10">
      <PageHeader kicker="Electronic programme guide" title="Guide" />
      <div className="px-10">
        <p className="mb-4 text-sm text-ink-muted">
          Timeline view (next 4 hours). EPG data loading arrives in the next update; this shows the channel list structure.
        </p>
        <div ref={scrollRef} className="overflow-x-auto rounded-lg border border-hairline bg-surface">
          <div className="flex" style={{ width: totalWidth + 200 }}>
            {/* Time headers */}
            <div className="sticky left-0 z-10 w-[200px] shrink-0 bg-surface">
              <div className="h-10 border-b border-hairline" />
              {channels.map((ch) => (
                <div key={ch.id} className="flex h-16 items-center border-b border-hairline px-4">
                  <p className="truncate text-sm font-medium">{ch.name}</p>
                </div>
              ))}
            </div>

            {/* Timeline area */}
            <div className="flex-1">
              <div className="flex h-10 border-b border-hairline">
                {Array.from({ length: 4 }, (_, i) => {
                  const hour = new Date(startTime + i * 60 * 60 * 1000);
                  return (
                    <div
                      key={i}
                      className="flex items-center border-r border-hairline px-3 text-xs text-ink-muted"
                      style={{ width: hourWidth }}
                    >
                      {hour.getHours()}:00
                    </div>
                  );
                })}
              </div>

              {channels.map((ch) => {
                const prog = epg[ch.id] || [];

                return (
                  <div key={ch.id} className="relative flex h-16 border-b border-hairline">
                    {prog
                      .filter((p) => p.stop > startTime && p.start < endTime)
                      .map((p, i) => {
                        const left = Math.max(0, ((p.start - startTime) / 1000 / 3600) * hourWidth);
                        const width = Math.min(hourWidth * 4 - left, ((p.stop - p.start) / 1000 / 3600) * hourWidth);
                        const isNow = p.start <= now && p.stop > now;

                        return (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className={`absolute top-1 bottom-1 flex flex-col justify-center rounded px-3 ${
                              isNow ? "bg-signal-soft ring-1 ring-signal" : "bg-surface-hover"
                            }`}
                            style={{ left, width }}
                          >
                            <p className="truncate text-xs font-medium">{p.title}</p>
                            {p.desc && <p className="truncate text-[10px] text-ink-muted">{p.desc}</p>}
                          </motion.div>
                        );
                      })}

                    {prog.length === 0 && (
                      <div className="flex w-full items-center justify-center text-xs text-ink-faint">
                        No EPG data
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}