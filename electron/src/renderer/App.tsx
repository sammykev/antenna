import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Rail } from "./components/Rail";
import { LivePage } from "./pages/LivePage";
import { GuidePage } from "./pages/GuidePage";
import { MoviesPage } from "./pages/MoviesPage";
import { SeriesPage } from "./pages/SeriesPage";
import { ListPage } from "./pages/ListPage";
import { SettingsPage } from "./pages/SettingsPage";

export type Route = "live" | "guide" | "movies" | "series" | "list" | "settings";

const PAGES: Record<Route, () => React.ReactNode> = {
  live: () => <LivePage />,
  guide: () => <GuidePage />,
  movies: () => <MoviesPage />,
  series: () => <SeriesPage />,
  list: () => <ListPage />,
  settings: () => <SettingsPage />,
};

export default function App() {
  const [route, setRoute] = useState<Route>("live");

  return (
    <div className="flex h-full">
      <Rail route={route} onNavigate={setRoute} />
      <main className="min-w-0 flex-1 pt-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className="h-full"
          >
            {PAGES[route]()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}