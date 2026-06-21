import { useMemo } from 'react';
import { computeStreak, lastNDays, dayLabel, formatMinutesLabel, isoDate } from '../utils/time';

export default function AnalyticsView({ sessions, tags }) {
  const streak = useMemo(() => computeStreak(sessions), [sessions]);

  const last7 = useMemo(() => lastNDays(7), []);
  const minutesByDay = useMemo(() => {
    const map = {};
    last7.forEach((d) => (map[d] = 0));
    sessions.forEach((s) => {
      const d = isoDate(new Date(s.completedAt));
      if (d in map) map[d] += s.durationMinutes;
    });
    return map;
  }, [sessions, last7]);

  const maxMinutes = Math.max(1, ...Object.values(minutesByDay));

  const totalFocusMinutes = useMemo(
    () => sessions.reduce((sum, s) => sum + s.durationMinutes, 0),
    [sessions]
  );

  const tagStats = useMemo(() => {
    const byTag = {};
    sessions.forEach((s) => {
      const key = s.tagId || 'untagged';
      if (!byTag[key]) byTag[key] = { minutes: 0, count: 0 };
      byTag[key].minutes += s.durationMinutes;
      byTag[key].count += 1;
    });
    const rows = Object.entries(byTag).map(([tagId, stat]) => {
      const tag = tags.find((t) => t.id === tagId);
      return {
        tagId,
        name: tag ? tag.name : 'Untagged',
        color: tag ? tag.color : '#525252',
        minutes: stat.minutes,
        count: stat.count,
      };
    });
    rows.sort((a, b) => b.minutes - a.minutes);
    return rows;
  }, [sessions, tags]);

  const totalSessions = sessions.length;
  const totalTagMinutes = Math.max(1, tagStats.reduce((s, r) => s + r.minutes, 0));

  return (
    <div className="px-5 md:px-10 py-8 md:py-12 max-w-4xl mx-auto">
      <header className="mb-8">
        <p className="font-mono text-[11px] text-signal tracking-[0.2em] uppercase mb-1.5">
          {totalSessions} sessions logged
        </p>
        <h1 className="font-sans text-2xl md:text-[28px] font-extrabold tracking-tight">Analytics</h1>
      </header>

      {/* Top stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
        <StatCard label="Day streak" value={streak} suffix={streak === 1 ? 'day' : 'days'} highlight />
        <StatCard label="Total focus time" value={formatMinutesLabel(totalFocusMinutes)} />
        <StatCard
          label="Avg. session"
          value={totalSessions ? formatMinutesLabel(totalFocusMinutes / totalSessions) : '0m'}
          className="col-span-2 md:col-span-1"
        />
      </div>

      {/* Focus trend chart */}
      <section className="bg-card border border-line rounded-xl p-5 mb-6">
        <h2 className="font-mono text-[11px] text-ink-faint uppercase tracking-[0.15em] mb-5">
          Focus trend · last 7 days
        </h2>
        <div className="flex items-end justify-between gap-2.5 h-40">
          {last7.map((d) => {
            const mins = minutesByDay[d];
            const heightPct = mins === 0 ? 4 : Math.max(6, (mins / maxMinutes) * 100);
            const isToday = d === isoDate();
            return (
              <div key={d} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="font-mono text-[10px] text-ink-faint">
                  {mins > 0 ? formatMinutesLabel(mins) : ''}
                </span>
                <div className="w-full h-full flex items-end">
                  <div
                    className={`w-full rounded-t-md transition-all ${isToday ? 'bg-signal shadow-glow-sm' : 'bg-signal/40'}`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className={`font-mono text-[10px] uppercase ${isToday ? 'text-signal' : 'text-ink-faint'}`}>
                  {dayLabel(d)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tag breakdown */}
      <section className="bg-card border border-line rounded-xl p-5">
        <h2 className="font-mono text-[11px] text-ink-faint uppercase tracking-[0.15em] mb-5">
          Time spent per tag
        </h2>

        {tagStats.length === 0 ? (
          <p className="text-sm text-ink-faint py-6 text-center">
            Complete a focus session with a tag selected to see your breakdown here.
          </p>
        ) : (
          <>
            {/* Stacked proportion bar */}
            <div className="w-full h-3 rounded-full overflow-hidden flex mb-5 bg-panel">
              {tagStats.map((row) => (
                <div
                  key={row.tagId}
                  style={{
                    width: `${(row.minutes / totalTagMinutes) * 100}%`,
                    backgroundColor: row.color,
                  }}
                  title={`${row.name}: ${formatMinutesLabel(row.minutes)}`}
                />
              ))}
            </div>

            <ul className="space-y-3">
              {tagStats.map((row) => (
                <li key={row.tagId} className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: row.color }} />
                  <span className="text-sm font-medium text-ink flex-1 min-w-0 truncate">{row.name}</span>
                  <span className="font-mono text-xs text-ink-faint">
                    {row.count} {row.count === 1 ? 'session' : 'sessions'}
                  </span>
                  <span className="font-mono text-xs font-semibold text-ink w-16 text-right">
                    {formatMinutesLabel(row.minutes)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value, suffix, highlight, className = '' }) {
  return (
    <div className={`bg-card border rounded-xl p-4 ${highlight ? 'border-signal/50' : 'border-line'} ${className}`}>
      <p className="font-mono text-[10px] text-ink-faint uppercase tracking-[0.15em] mb-2">{label}</p>
      <p className="font-mono text-2xl font-bold tabular-nums">
        {value}
        {suffix && <span className="text-sm text-ink-muted ml-1 font-sans font-medium">{suffix}</span>}
      </p>
    </div>
  );
}
