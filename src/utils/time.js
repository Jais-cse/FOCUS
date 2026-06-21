// Formats a seconds count as MM:SS (or H:MM:SS once it crosses an hour).
export function formatClock(totalSeconds) {
  const sec = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  if (h > 0) return `${h}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}

// Formats minutes of focus time into a compact "Xh Ym" label for analytics cards.
export function formatMinutesLabel(totalMinutes) {
  const mins = Math.round(totalMinutes);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function isoDate(date = new Date()) {
  // YYYY-MM-DD in local time (not UTC) so streaks line up with the user's day.
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dayLabel(isoDateStr) {
  const d = new Date(`${isoDateStr}T00:00:00`);
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}

// Returns the last N calendar days (including today) as ISO date strings, oldest first.
export function lastNDays(n) {
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    out.push(isoDate(d));
  }
  return out;
}

// Computes the current day-streak: consecutive days (ending today or yesterday)
// that have at least one completed focus session.
export function computeStreak(sessions) {
  if (!sessions || sessions.length === 0) return 0;
  const daysWithSessions = new Set(sessions.map((s) => isoDate(new Date(s.completedAt))));
  let streak = 0;
  const cursor = new Date();

  // If nothing logged today, the streak can still hold if yesterday was completed —
  // it just means "today" hasn't broken it yet.
  if (!daysWithSessions.has(isoDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (daysWithSessions.has(isoDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function formatDeadline(isoString) {
  const d = new Date(isoString);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
