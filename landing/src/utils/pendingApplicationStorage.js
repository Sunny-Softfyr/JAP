const LEGACY_PENDING_KEY = "pendingApplication";

export function getPendingApplicationKey(applicationId) {
  return applicationId ? `pendingApplication_${applicationId}` : LEGACY_PENDING_KEY;
}

export function savePendingApplication(applicationId, payload) {
  if (!applicationId || typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(
      getPendingApplicationKey(applicationId),
      JSON.stringify({ ...payload, applicationId })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function readPendingApplication(applicationId) {
  if (typeof sessionStorage === "undefined") return null;

  if (applicationId) {
    try {
      const scopedRaw = sessionStorage.getItem(getPendingApplicationKey(applicationId));
      if (scopedRaw) {
        const parsed = JSON.parse(scopedRaw);
        const storedId = parsed?.applicationId || parsed?.applicationData?._id;
        if (String(storedId || "") === String(applicationId)) {
          return parsed;
        }
      }
    } catch {
      // ignore parse errors
    }

    // Legacy fallback ONLY if its stored applicationId matches the requested applicationId
    try {
      const legacyRaw = sessionStorage.getItem(LEGACY_PENDING_KEY);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw);
        const storedId = parsed?.applicationId || parsed?.applicationData?._id;
        if (String(storedId || "") === String(applicationId)) {
          return parsed;
        }
      }
    } catch {
      // ignore parse errors
    }
    return null;
  }

  return null;
}

export function removePendingApplication(applicationId) {
  if (!applicationId || typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.removeItem(getPendingApplicationKey(applicationId));
  } catch {
    // ignore storage errors
  }
}
