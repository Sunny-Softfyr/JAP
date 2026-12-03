const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);

const VIDEO_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Validates that a URL is a genuine supported YouTube video URL
 * (watch?v=, youtu.be/, /shorts/, /embed/, /live/).
 * Rejects arbitrary external websites, non-HTTP(S) schemes, and invalid IDs.
 */
export function validateYoutubeVideoUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter a YouTube video URL." };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: "Invalid URL format. Please enter a valid YouTube video URL." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { valid: false, error: "URL must start with https:// or http://." };
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
    return {
      valid: false,
      error: "Only valid YouTube video URLs (youtube.com or youtu.be) are allowed.",
    };
  }

  let videoId = "";
  if (host === "youtu.be") {
    const seg = parsed.pathname.split("/").filter(Boolean)[0] || "";
    videoId = seg;
  } else {
    const pathParts = parsed.pathname.split("/").filter(Boolean);
    if (parsed.pathname === "/watch") {
      videoId = parsed.searchParams.get("v") || "";
    } else if (
      pathParts.length >= 2 &&
      ["shorts", "embed", "live", "v"].includes(pathParts[0])
    ) {
      videoId = pathParts[1];
    }
  }

  if (!VIDEO_ID_REGEX.test(videoId)) {
    return {
      valid: false,
      error: "Please provide a valid YouTube video link (e.g., https://youtu.be/... or https://www.youtube.com/watch?v=...).",
    };
  }

  return {
    valid: true,
    url: parsed.toString(),
    videoId,
  };
}
