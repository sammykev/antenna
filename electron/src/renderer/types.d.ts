export {};

declare global {
  interface Window {
    antenna: {
      platform: string;
      versions: { electron: string; chrome: string };
      library: {
        addXtreamPlaylist: (name: string, server: string, user: string, pass: string) => Promise<any>;
        addM3UPlaylist: (name: string, content: string) => Promise<any>;
        getLiveChannels: (group?: string | null) => any[];
        getMovies: () => any[];
        getSeries: () => any[];
        getSeriesInfo: (seriesId: string, playlistId: string) => Promise<any>;
      };
      playback: {
        load: (url: string) => Promise<{ url: string | null; paused: boolean }>;
        play: () => Promise<{ paused: boolean }>;
        pause: () => Promise<{ paused: boolean }>;
        stop: () => Promise<{ url: string | null; paused: boolean }>;
        seek: (seconds: number) => Promise<{ seconds: number }>;
        volume: (level: number) => Promise<{ level: number }>;
      };
    };
  }
}