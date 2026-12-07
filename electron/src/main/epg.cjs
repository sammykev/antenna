// XMLTV EPG parser and cache.
const { net } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");
const { app } = require("electron");

const EPG_PATH = path.join(app.getPath("userData"), "epg-cache.json");

class EpgStore {
  constructor() {
    this.cache = {}; // channel_id -> [{start, stop, title, desc}]
  }

  async load() {
    try {
      const data = await fs.readFile(EPG_PATH, "utf8");
      this.cache = JSON.parse(data);
    } catch {}
  }

  async save() {
    await fs.writeFile(EPG_PATH, JSON.stringify(this.cache, null, 2), "utf8");
  }

  async fetchXmltv(url) {
    const res = await net.fetch(url);
    if (!res.ok) throw new Error(`EPG fetch failed: ${res.status}`);
    const xml = await res.text();
    return this.parseXmltv(xml);
  }

  parseXmltv(xml) {
    // Basic XMLTV parsing: extract <programme> elements.
    // Full XML parser would be better, but this handles the common case.
    const programmes = [];
    const progRegex = /<programme[^>]+start="([^"]+)"[^>]+stop="([^"]+)"[^>]+channel="([^"]+)"[^>]*>([\s\S]*?)<\/programme>/g;
    let match;

    while ((match = progRegex.exec(xml)) !== null) {
      const [, start, stop, channel, content] = match;
      const titleMatch = content.match(/<title[^>]*>([^<]+)<\/title>/);
      const descMatch = content.match(/<desc[^>]*>([^<]+)<\/desc>/);

      programmes.push({
        channel,
        start: this.parseXmltvTime(start),
        stop: this.parseXmltvTime(stop),
        title: titleMatch ? titleMatch[1] : "Unknown",
        desc: descMatch ? descMatch[1] : "",
      });
    }

    // Group by channel.
    const byChannel = {};
    for (const p of programmes) {
      if (!byChannel[p.channel]) byChannel[p.channel] = [];
      byChannel[p.channel].push(p);
    }

    return byChannel;
  }

  parseXmltvTime(s) {
    // XMLTV time format: 20231207120000 +0000 or 20231207120000
    const match = s.match(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?\s*([+-]\d{4})?/);
    if (!match) return new Date(s).getTime();

    const [, year, month, day, hour, min, sec, tz] = match;
    const iso = `${year}-${month}-${day}T${hour}:${min}:${sec || "00"}${tz || "Z"}`;
    return new Date(iso).getTime();
  }

  getChannelProgrammes(channelId) {
    return this.cache[channelId] || [];
  }

  setChannelProgrammes(channelId, programmes) {
    this.cache[channelId] = programmes;
  }
}

const store = new EpgStore();
store.load().catch(console.error);

module.exports = { store };