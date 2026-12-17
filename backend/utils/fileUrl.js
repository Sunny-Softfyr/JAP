const LOCAL_HOST_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?$/i;
const DEFAULT_PROD_API_ORIGIN = "https://api.janarogyapariyojana.com";

/**
 * Determine the public API origin (protocol + host, no trailing /api).
 * In production, never returns localhost or 127.0.0.1.
 */
export function getPublicApiOrigin(req = null) {
  const envOrigin = (
    process.env.PUBLIC_API_URL ||
    process.env.BACKEND_URL ||
    ""
  )
    .trim()
    .replace(/\/api\/?$/i, "")
    .replace(/\/+$/, "");

  const isProd = process.env.NODE_ENV === "production";

  if (envOrigin && (!isProd || !LOCAL_HOST_REGEX.test(envOrigin))) {
    return envOrigin;
  }

  if (req && typeof req.get === "function") {
    const forwardedHost = req.get("x-forwarded-host");
    const rawHost = (forwardedHost || req.get("host") || "").split(",")[0].trim();
    const forwardedProto = req.get("x-forwarded-proto");
    const proto = (forwardedProto || req.protocol || (isProd ? "https" : "http"))
      .split(",")[0]
      .trim();

    if (rawHost && (!isProd || !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(rawHost))) {
      return `${proto}://${rawHost}`;
    }
  }

  if (isProd) {
    return DEFAULT_PROD_API_ORIGIN;
  }

  return `http://localhost:${process.env.PORT || 3005}`;
}

/**
 * Normalize any stored file reference (legacy localhost URL, /uploads/..., or relative path)
 * into a clean relative `/api/files/...` path for database storage.
 * External third-party HTTPS URLs (non-localhost) are preserved unchanged.
 */
export function toRelativeFilePath(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }

  // Strip localhost / 127.0.0.1 origin if present
  const localMatch = trimmed.match(LOCAL_HOST_REGEX);
  let pathPart = trimmed;
  if (localMatch) {
    pathPart = localMatch[3] || "/";
  } else if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (
        parsed.pathname.startsWith("/api/files/") ||
        parsed.pathname.startsWith("/uploads/") ||
        parsed.pathname.startsWith("/api/uploads/")
      ) {
        pathPart = parsed.pathname + parsed.search;
      } else {
        return trimmed;
      }
    } catch {
      return trimmed;
    }
  }

  pathPart = pathPart.replace(/\\/g, "/");

  if (pathPart.startsWith("/api/files/")) {
    return pathPart;
  }
  if (pathPart.startsWith("/api/uploads/")) {
    return `/api/files/${pathPart.slice("/api/uploads/".length)}`;
  }
  if (pathPart.startsWith("/uploads/")) {
    return `/api/files/${pathPart.slice("/uploads/".length)}`;
  }
  if (pathPart.startsWith("uploads/")) {
    return `/api/files/${pathPart.slice("uploads/".length)}`;
  }

  const clean = pathPart.replace(/^\/+/, "");
  return `/api/files/${clean}`;
}

/**
 * Convert a relative `/api/files/...` path (or legacy localhost URL) into a
 * production-safe absolute URL using centralized backend configuration.
 */
export function resolvePublicFileUrl(rawUrl, req = null) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }

  // Preserve non-localhost external URLs unless they point to /api/files or /uploads
  if (/^https?:\/\//i.test(trimmed) && !LOCAL_HOST_REGEX.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (
        !parsed.pathname.startsWith("/api/files/") &&
        !parsed.pathname.startsWith("/uploads/") &&
        !parsed.pathname.startsWith("/api/uploads/")
      ) {
        return trimmed;
      }
    } catch {
      return trimmed;
    }
  }

  const relativePath = toRelativeFilePath(trimmed);
  if (!relativePath.startsWith("/")) return relativePath;
  return `${getPublicApiOrigin(req)}${relativePath}`;
}

/**
 * Normalize specified file URL fields on a plain object or Mongoose document
 * for API responses without mutating the database.
 */
export function normalizeFileFields(record, fields = [], req = null) {
  if (!record || typeof record !== "object") return record;
  const plain = typeof record.toObject === "function" ? record.toObject() : { ...record };
  for (const field of fields) {
    if (typeof plain[field] === "string" && plain[field].trim()) {
      plain[field] = resolvePublicFileUrl(plain[field], req);
    }
  }
  return plain;
}
