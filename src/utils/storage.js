// Centralized LocalStorage access for the app.
// All app data lives under prefixed keys so it never collides with other sites.

const PREFIX = 'pft_'; // Pomodoro Focus Tracker

const KEYS = {
  TAGS: `${PREFIX}tags`,
  SESSIONS: `${PREFIX}sessions`,
  SETTINGS: `${PREFIX}settings`,
  TASKS: `${PREFIX}tasks`,
  STREAK: `${PREFIX}streak`,
};

function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Failed to read ${key} from storage`, err);
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error(`Failed to write ${key} to storage`, err);
    return false;
  }
}

export const storage = {
  KEYS,
  getTags: () => safeGet(KEYS.TAGS, null),
  setTags: (tags) => safeSet(KEYS.TAGS, tags),

  getSessions: () => safeGet(KEYS.SESSIONS, []),
  setSessions: (sessions) => safeSet(KEYS.SESSIONS, sessions),

  getSettings: () => safeGet(KEYS.SETTINGS, null),
  setSettings: (settings) => safeSet(KEYS.SETTINGS, settings),

  getTasks: () => safeGet(KEYS.TASKS, []),
  setTasks: (tasks) => safeSet(KEYS.TASKS, tasks),
};

// Sends a snapshot of the local data to a user-configured webhook URL.
// Fails silently into a returned result object so the UI can show feedback
// without throwing across the app.
export async function syncToWebhook(webhookUrl, payload) {
  if (!webhookUrl) return { ok: false, error: 'No webhook URL configured.' };
  try {
   const body = new URLSearchParams();
body.append("payload", JSON.stringify(payload));

const res = await fetch(webhookUrl, {
  method: "POST",
  body,
});
    return { ok: res.ok, status: res.status };
  } catch (err) {
    return { ok: false, error: err.message || 'Network error reaching webhook.' };
  }
  
}
