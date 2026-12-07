// M3U/M3U8 playlist parser (ported from Antenna.Core/Playlists/M3uParser.cs).

function parseM3U(content) {
  const lines = content.split(/\r?\n/);
  const channels = [];
  let current = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("#EXTM3U")) continue;

    if (trimmed.startsWith("#EXTINF")) {
      const match = trimmed.match(/#EXTINF:(-?\d+(?:\.\d+)?)\s*(.*)?(?:,([^,]+))?/);
      const duration = match ? parseFloat(match[1]) : -1;
      const attrs = match ? match[2] : "";
      const name = match && match[3] ? match[3].trim() : "Unknown";

      // Extract tvg-logo and group-title from attributes
      const logoMatch = attrs.match(/tvg-logo="([^"]+)"/);
      const groupMatch = attrs.match(/group-title="([^"]+)"/);

      current = {
        name,
        duration,
        logo: logoMatch ? logoMatch[1] : null,
        group: groupMatch ? groupMatch[1] : "Uncategorized",
        url: null,
      };
    } else if (!trimmed.startsWith("#") && current) {
      current.url = trimmed;
      channels.push(current);
      current = null;
    }
  }

  return channels;
}

module.exports = { parseM3U };