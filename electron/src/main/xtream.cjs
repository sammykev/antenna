// Xtream Codes API client (ported from Antenna.Core/Playlists/XtreamClient.cs).
const { net } = require("electron");

function normalizeServer(serverUrl) {
  let s = serverUrl.trim();
  if (!s.includes("://")) s = "http://" + s;
  const uri = new URL(s);
  return uri.origin;
}

function esc(s) {
  return encodeURIComponent(s);
}

class XtreamClient {
  constructor(serverUrl, username, password) {
    this._base = normalizeServer(serverUrl);
    this._user = username.trim();
    this._pass = password.trim();
  }

  get baseUrl() { return this._base; }

  xmltvUrl() {
    return `${this._base}/xmltv.php?username=${esc(this._user)}&password=${esc(this._pass)}`;
  }

  liveUrl(streamId, ext = "ts") {
    return `${this._base}/live/${esc(this._user)}/${esc(this._pass)}/${streamId}.${ext}`;
  }

  movieUrl(streamId, ext) {
    return `${this._base}/movie/${esc(this._user)}/${esc(this._pass)}/${streamId}.${ext}`;
  }

  episodeUrl(episodeId, ext) {
    return `${this._base}/series/${esc(this._user)}/${esc(this._pass)}/${episodeId}.${ext}`;
  }

  async auth() {
    const url = `${this._base}/player_api.php?username=${esc(this._user)}&password=${esc(this._pass)}`;
    const res = await net.fetch(url);
    if (!res.ok) throw new Error(`Xtream auth failed: ${res.status}`);
    const data = await res.json();
    if (data.user_info?.auth !== 1) {
      throw new Error(`Xtream auth rejected: ${data.user_info?.status || "unknown"}`);
    }
    return data;
  }

  async getLiveCategories() {
    const url = `${this._base}/player_api.php?username=${esc(this._user)}&password=${esc(this._pass)}&action=get_live_categories`;
    const res = await net.fetch(url);
    return res.json();
  }

  async getLiveStreams() {
    const url = `${this._base}/player_api.php?username=${esc(this._user)}&password=${esc(this._pass)}&action=get_live_streams`;
    const res = await net.fetch(url);
    return res.json();
  }

  async getVodCategories() {
    const url = `${this._base}/player_api.php?username=${esc(this._user)}&password=${esc(this._pass)}&action=get_vod_categories`;
    const res = await net.fetch(url);
    return res.json();
  }

  async getVodStreams(categoryId = null) {
    let url = `${this._base}/player_api.php?username=${esc(this._user)}&password=${esc(this._pass)}&action=get_vod_streams`;
    if (categoryId) url += `&category_id=${categoryId}`;
    const res = await net.fetch(url);
    return res.json();
  }

  async getSeriesCategories() {
    const url = `${this._base}/player_api.php?username=${esc(this._user)}&password=${esc(this._pass)}&action=get_series_categories`;
    const res = await net.fetch(url);
    return res.json();
  }

  async getSeries(categoryId = null) {
    let url = `${this._base}/player_api.php?username=${esc(this._user)}&password=${esc(this._pass)}&action=get_series`;
    if (categoryId) url += `&category_id=${categoryId}`;
    const res = await net.fetch(url);
    return res.json();
  }

  async getSeriesInfo(seriesId) {
    const url = `${this._base}/player_api.php?username=${esc(this._user)}&password=${esc(this._pass)}&action=get_series_info&series_id=${seriesId}`;
    const res = await net.fetch(url);
    return res.json();
  }
}

module.exports = { XtreamClient, normalizeServer };