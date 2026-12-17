const LOCAL_HOST_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?$/i;
const DEFAULT_PROD_API_ORIGIN = "https://api.janarogyapariyojana.com";

export function getApiOrigin() {
  const raw =
    import.meta.env?.VITE_API_URL ||
    import.meta.env?.VITE_BACKEND_URL ||
    (import.meta.env?.DEV ? "http://localhost:3005" : DEFAULT_PROD_API_ORIGIN);

  const cleaned = String(raw || "")
    .trim()
    .replace(/\/api\/?$/i, "")
    .replace(/\/+$/, "");

  if (!import.meta.env?.DEV && (!cleaned || LOCAL_HOST_REGEX.test(cleaned))) {
    return DEFAULT_PROD_API_ORIGIN;
  }

  return cleaned || (import.meta.env?.DEV ? "http://localhost:3005" : DEFAULT_PROD_API_ORIGIN);
}

/**
 * Resolve any file URL (relative `/api/files/...`, `/uploads/...`, or legacy
 * `http://localhost:3005/api/files/...`) into a safe runtime URL.
 * Never returns localhost URLs in production builds.
 */
export function resolveFileUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }

  const origin = getApiOrigin();
  const localMatch = trimmed.match(LOCAL_HOST_REGEX);
  if (localMatch) {
    const pathPart = (localMatch[3] || "/").replace(/\\/g, "/");
    if (pathPart.startsWith("/uploads/")) {
      return `${origin}/api/files/${pathPart.slice("/uploads/".length)}`;
    }
    if (pathPart.startsWith("/api/uploads/")) {
      return `${origin}/api/files/${pathPart.slice("/api/uploads/".length)}`;
    }
    return `${origin}${pathPart.startsWith("/") ? pathPart : `/${pathPart}`}`;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const normalized = trimmed.replace(/\\/g, "/");
  if (normalized.startsWith("/api/files/")) {
    return `${origin}${normalized}`;
  }
  if (normalized.startsWith("/api/uploads/")) {
    return `${origin}/api/files/${normalized.slice("/api/uploads/".length)}`;
  }
  if (normalized.startsWith("/uploads/")) {
    return `${origin}/api/files/${normalized.slice("/uploads/".length)}`;
  }
  if (normalized.startsWith("uploads/")) {
    return `${origin}/api/files/${normalized.slice("uploads/".length)}`;
  }

  return `${origin}/api/files/${normalized.replace(/^\/+/, "")}`;
}

export function isPdfFileUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  const clean = rawUrl.split("?")[0].split("#")[0].trim().toLowerCase();
  return clean.endsWith(".pdf");
}
