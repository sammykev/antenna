// Library: holds playlists and their channels/movies/series in memory.
const { app } = require("electron");
const path = require("node:path");
const fs = require("node:fs/promises");
const { XtreamClient } = require("./xtream.cjs");
const { parseM3U } = require("./m3u.cjs");

const LIBRARY_PATH = path.join(app.getPath("userData"), "library.json");

class Library {
  constructor() {
    this.playlists = [];
    this.channels = [];
    this.movies = [];
    this.series = [];
  }

  async load() {
    try {
      const data = await fs.readFile(LIBRARY_PATH, "utf8");
      const obj = JSON.parse(data);
      this.playlists = obj.playlists || [];
      this.channels = obj.channels || [];
      this.movies = obj.movies || [];
      this.series = obj.series || [];
    } catch {
      // First run or corrupt file: start empty.
    }
  }

  async save() {
    const obj = {
      playlists: this.playlists,
      channels: this.channels,
      movies: this.movies,
      series: this.series,
    };
    await fs.writeFile(LIBRARY_PATH, JSON.stringify(obj, null, 2), "utf8");
  }

  async addXtreamPlaylist(name, serverUrl, username, password) {
    const client = new XtreamClient(serverUrl, username, password);
    const auth = await client.auth();

    const playlist = {
      id: Date.now().toString(),
      name,
      kind: "xtream",
      server: client.baseUrl,
      username,
      password,
      maxConnections: auth.user_info?.max_connections || 1,
    };
    this.playlists.push(playlist);

    // Fetch live streams (limit to 5000 for phase 2; full catalogue in phase 3).
    const liveData = await client.getLiveStreams();
    const channels = liveData.slice(0, 5000).map((s) => ({
      id: s.stream_id.toString(),
      name: s.name,
      logo: s.stream_icon,
      group: s.category_id?.toString() || "Uncategorized",
      playlistId: playlist.id,
      url: client.liveUrl(s.stream_id.toString()),
    }));
    this.channels.push(...channels);

    // Fetch VOD (limit to 2000 for phase 2).
    const vodData = await client.getVodStreams();
    const movies = vodData.slice(0, 2000).map((s) => ({
      id: s.stream_id.toString(),
      name: s.name,
      logo: s.stream_icon,
      backdrop: s.backdrop_path?.[0] || null,
      rating: s.rating || "0",
      year: s.year || "",
      playlistId: playlist.id,
      url: client.movieUrl(s.stream_id.toString(), s.container_extension || "mp4"),
    }));
    this.movies.push(...movies);

    // Fetch series (limit to 1000 for phase 2).
    const seriesData = await client.getSeries();
    const series = seriesData.slice(0, 1000).map((s) => ({
      id: s.series_id.toString(),
      name: s.name,
      logo: s.cover,
      backdrop: s.backdrop_path?.[0] || null,
      rating: s.rating || "0",
      year: s.year || "",
      playlistId: playlist.id,
      // Episodes loaded on demand via getSeriesInfo.
    }));
    this.series.push(...series);

    await this.save();
    return { playlist, channels: channels.length, movies: movies.length, series: series.length };
  }

  async addM3UPlaylist(name, content) {
    const channels = parseM3U(content).map((ch, i) => ({
      id: `${Date.now()}-${i}`,
      name: ch.name,
      logo: ch.logo,
      group: ch.group,
      playlistId: null, // M3U doesn't have a playlist record yet (phase 3).
      url: ch.url,
    }));
    this.channels.push(...channels);
    await this.save();
    return { channels: channels.length };
  }

  getLiveChannels(group = null) {
    if (!group) return this.channels;
    return this.channels.filter((c) => c.group === group);
  }

  getMovieCategories() {
    const cats = new Set();
    for (const m of this.movies) {
      // Xtream VOD categories aren't stored per-movie yet; use a placeholder.
      cats.add("All movies");
    }
    return Array.from(cats);
  }

  getSeriesCategories() {
    const cats = new Set();
    for (const s of this.series) {
      cats.add("All series");
    }
    return Array.from(cats);
  }

  async getSeriesInfo(seriesId, playlistId) {
    const playlist = this.playlists.find((p) => p.id === playlistId);
    if (!playlist || playlist.kind !== "xtream") {
      throw new Error("Series info only available for Xtream playlists.");
    }
    const client = new XtreamClient(playlist.server, playlist.username, playlist.password);
    const info = await client.getSeriesInfo(seriesId);
    return info;
  }
}

module.exports = { Library };