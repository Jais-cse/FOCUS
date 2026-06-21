import { useEffect, useState } from 'react';
import { formatClock } from '../utils/time';
import { MODE_LABELS } from '../utils/constants';
import { primeAudio, playChime } from '../utils/alarmSound';

const RING_SIZE = 280;
const RING_STROKE = 10;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRC = 2 * Math.PI * RING_RADIUS;

export default function TimerView({
  timer,
  tags,
  selectedTagId,
  onSelectTag,
  sessionsCompletedToday,
}) {
  const [hasPrimedAudio, setHasPrimedAudio] = useState(false);
  const { mode, secondsLeft, isRunning, progress, start, pause, reset, switchMode } = timer;

  useEffect(() => {
    document.title = isRunning
      ? `${formatClock(secondsLeft)} · ${MODE_LABELS[mode]} — FocusPoint`
      : 'FocusPoint';
  }, [secondsLeft, isRunning, mode]);

  const dashOffset = RING_CIRC * (1 - progress);
  const isLowTime = secondsLeft <= 10 && secondsLeft > 0 && isRunning;
  const activeTag = tags.find((t) => t.id === selectedTagId);

  function handleStart() {
    if (!hasPrimedAudio) {
      primeAudio();
      setHasPrimedAudio(true);
    }
    start();
  }

  function handleReset() {
    reset();
  }

  return (
    <div className="px-5 md:px-10 py-8 md:py-12 max-w-3xl mx-auto">
      <header className="mb-8">
        <p className="font-mono text-[11px] text-signal tracking-[0.2em] uppercase mb-1.5">
          {sessionsCompletedToday > 0 ? `${sessionsCompletedToday} sessions today` : 'Ready when you are'}
        </p>
        <h1 className="font-sans text-2xl md:text-[28px] font-extrabold tracking-tight">Focus Timer</h1>
      </header>

      {/* Mode switcher */}
      <div className="inline-flex rounded-lg bg-card border border-line p-1 mb-8">
        {Object.keys(MODE_LABELS).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`px-3.5 py-1.5 rounded-md font-sans text-xs font-semibold transition-colors
              ${mode === m ? 'bg-signal text-void' : 'text-ink-muted hover:text-ink'}`}
          >
            {MODE_LABELS[m]}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center">
        {/* Countdown ring */}
        <div className="relative" style={{ width: RING_SIZE, height: RING_SIZE }}>
          <svg width={RING_SIZE} height={RING_SIZE} className="-rotate-90">
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              stroke="#1f1f1f"
              strokeWidth={RING_STROKE}
            />
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              stroke="#ef233c"
              strokeWidth={RING_STROKE}
              strokeLinecap="round"
              strokeDasharray={RING_CIRC}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 0.3s linear',
                filter: isRunning ? 'drop-shadow(0 0 10px rgba(239,35,60,0.65))' : 'none',
              }}
            />
          </svg>
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center ${
              isLowTime ? 'animate-pulseRing' : ''
            }`}
          >
            <span className="font-mono text-5xl md:text-[56px] font-bold tabular-nums tracking-tight">
              {formatClock(secondsLeft)}
            </span>
            <span className="font-mono text-[11px] text-ink-faint uppercase tracking-[0.2em] mt-2">
              {isRunning ? 'In progress' : 'Paused'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 mt-9">
          <button
            onClick={handleReset}
            className="w-12 h-12 rounded-full border border-line text-ink-muted hover:text-ink hover:border-ink-faint transition-colors flex items-center justify-center"
            aria-label="Reset timer"
            title="Reset"
          >
            <ResetIcon className="w-5 h-5" />
          </button>

          {!isRunning ? (
            <button
              onClick={handleStart}
              className="px-10 py-4 rounded-full bg-signal hover:bg-signal-hover text-void font-sans font-bold text-base shadow-glow transition-colors"
            >
              Start
            </button>
          ) : (
            <button
              onClick={pause}
              className="px-10 py-4 rounded-full bg-card border border-signal text-signal font-sans font-bold text-base hover:bg-signal/10 transition-colors"
            >
              Pause
            </button>
          )}

          <button
            onClick={() => playChime()}
            className="w-12 h-12 rounded-full border border-line text-ink-muted hover:text-ink hover:border-ink-faint transition-colors flex items-center justify-center"
            aria-label="Preview sound"
            title="Preview completion sound"
          >
            <SpeakerIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Tag selector */}
      <div className="mt-12">
        <p className="font-mono text-[11px] text-ink-faint uppercase tracking-[0.2em] mb-3">
          {activeTag ? `Tagged · ${activeTag.name}` : 'Select a tag for this session'}
        </p>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => {
            const isSelected = tag.id === selectedTagId;
            return (
              <button
                key={tag.id}
                onClick={() => onSelectTag(isSelected ? null : tag.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full border font-sans text-sm font-medium transition-all
                  ${
                    isSelected
                      ? 'border-transparent text-void'
                      : 'border-line text-ink-muted hover:text-ink hover:border-ink-faint'
                  }`}
                style={isSelected ? { backgroundColor: tag.color } : {}}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: isSelected ? 'rgba(10,10,10,0.5)' : tag.color }}
                />
                {tag.name}
              </button>
            );
          })}
          {tags.length === 0 && (
            <p className="text-sm text-ink-faint">
              No tags yet — add some in Settings to categorize your sessions.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ResetIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M4 12a8 8 0 1 1 2.6 5.9M4 12V7M4 12h5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function SpeakerIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M5 9.5v5h3.5L13 18V6L8.5 9.5H5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M16.5 9a4 4 0 0 1 0 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
