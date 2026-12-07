// Favourites store: channels, movies, series the user has marked.
const fs = require("node:fs/promises");
const path = require("node:path");
const { app } = require("electron");

const FAV_PATH = path.join(app.getPath("userData"), "favourites.json");

class FavouritesStore {
  constructor() {
    this.favourites = { channels: [], movies: [], series: [] };
  }

  async load() {
    try {
      const data = await fs.readFile(FAV_PATH, "utf8");
      this.favourites = JSON.parse(data);
    } catch {}
  }

  async save() {
    await fs.writeFile(FAV_PATH, JSON.stringify(this.favourites, null, 2), "utf8");
  }

  isFavourite(type, id) {
    return this.favourites[type]?.includes(id) || false;
  }

  async toggle(type, id) {
    if (!this.favourites[type]) this.favourites[type] = [];
    const idx = this.favourites[type].indexOf(id);
    if (idx >= 0) {
      this.favourites[type].splice(idx, 1);
    } else {
      this.favourites[type].push(id);
    }
    await this.save();
    return this.favourites[type];
  }

  getFavourites(type) {
    return this.favourites[type] || [];
  }
}

const store = new FavouritesStore();
store.load().catch(console.error);

module.exports = { store };