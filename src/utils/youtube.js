/**
 * YouTube Search Utility — SyncWave
 *
 * Uses YouTube Data API v3 (free, 10,000 units/day quota).
 * Get your API key: https://console.cloud.google.com/
 *   → Enable "YouTube Data API v3"
 *   → Create credentials → API Key
 *
 * Cost: A search costs 100 units. Free tier = 100 searches/day.
 * For higher limits, use the RapidAPI YouTube search proxy or
 * yt-search npm package (scraper, no API key needed).
 */

const YT_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
const YT_BASE_URL = "https://www.googleapis.com/youtube/v3";

/**
 * Search YouTube for videos matching a query.
 * Returns an array of track objects.
 */
export async function searchYouTube(query, maxResults = 10) {
  if (!YT_API_KEY) {
    console.warn("VITE_YOUTUBE_API_KEY not set — using mock data");
    return getMockResults(query);
  }

  const params = new URLSearchParams({
    part: "snippet",
    q: `${query} music`,
    type: "video",
    videoCategoryId: "10", // Music category
    maxResults,
    key: YT_API_KEY,
  });

  const res = await fetch(`${YT_BASE_URL}/search?${params}`);
  if (!res.ok) throw new Error(`YouTube API error: ${res.status}`);

  const data = await res.json();
  return data.items.map(itemToTrack);
}

/**
 * Get details (duration) for a video by ID.
 */
export async function getVideoDetails(videoId) {
  if (!YT_API_KEY) return null;

  const params = new URLSearchParams({
    part: "contentDetails,snippet",
    id: videoId,
    key: YT_API_KEY,
  });

  const res = await fetch(`${YT_BASE_URL}/videos?${params}`);
  const data = await res.json();
  const item = data.items?.[0];
  if (!item) return null;

  return {
    duration: parseDuration(item.contentDetails.duration),
    ...itemToTrack({ id: { videoId }, snippet: item.snippet }),
  };
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function itemToTrack(item) {
  return {
    id: item.id.videoId,
    title: item.snippet.title,
    artist: item.snippet.channelTitle,
    thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
    source: "youtube",
    url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
    duration: 0, // Filled in by getVideoDetails if needed
  };
}

/** Parse ISO 8601 duration (PT4M13S) → seconds */
function parseDuration(iso) {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const [, h = 0, m = 0, s = 0] = match.map(Number);
  return h * 3600 + m * 60 + s;
}

/** Format seconds → "3:45" */
export function formatDuration(seconds) {
  if (!seconds) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Mock results for development when no API key is set */
function getMockResults(query) {
  return [
    { id: "dQw4w9WgXcQ", title: `${query} - Top Result`, artist: "Artist One", thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg", source: "youtube", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", duration: 213 },
    { id: "9bZkp7q19f0", title: `${query} - Remix`, artist: "Artist Two", thumbnail: "https://img.youtube.com/vi/9bZkp7q19f0/mqdefault.jpg", source: "youtube", url: "https://www.youtube.com/watch?v=9bZkp7q19f0", duration: 252 },
    { id: "JGwWNGJdvx8", title: `${query} - Live Version`, artist: "Artist Three", thumbnail: "https://img.youtube.com/vi/JGwWNGJdvx8/mqdefault.jpg", source: "youtube", url: "https://www.youtube.com/watch?v=JGwWNGJdvx8", duration: 295 },
  ];
}
