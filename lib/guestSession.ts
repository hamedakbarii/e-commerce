const STORAGE_KEY = "ashop-guest-session";

let memorySessionId = "";

function createSessionId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns a stable id for guests so favorites can be stored per session
 * without an account. Falls back to memory when storage is unavailable.
 */
export function getGuestSessionId() {
  if (memorySessionId) return memorySessionId;

  if (typeof window === "undefined") return "";

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      memorySessionId = stored;
      return stored;
    }

    const created = createSessionId();
    window.localStorage.setItem(STORAGE_KEY, created);
    memorySessionId = created;
    return created;
  } catch {
    memorySessionId = createSessionId();
    return memorySessionId;
  }
}
