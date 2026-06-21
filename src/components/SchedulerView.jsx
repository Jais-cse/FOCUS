import { useEffect, useMemo, useState } from 'react';
import { formatDeadline } from '../utils/time';

export default function SchedulerView({
  tasks,
  onAddTask,
  onToggleComplete,
  onDeleteTask,
  firingAlarms,
  onDismissAlarm,
  onDismissAllAlarms,
  notificationPermission,
  onRequestNotificationPermission,
}) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  }, [tasks]);

  const upcoming = sortedTasks.filter((t) => !t.completed);
  const completed = sortedTasks.filter((t) => t.completed);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Give the task a name.');
      return;
    }
    if (!date || !time) {
      setError('Pick both a date and a time.');
      return;
    }
    const deadline = new Date(`${date}T${time}`);
    if (Number.isNaN(deadline.getTime())) {
      setError('That date/time is invalid.');
      return;
    }
    if (deadline.getTime() <= Date.now()) {
      setError('Pick a deadline that\u2019s in the future.');
      return;
    }
    onAddTask({
      id: `task-${Date.now()}`,
      title: title.trim(),
      deadline: deadline.toISOString(),
      completed: false,
      alerted: false,
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setDate('');
    setTime('');
  }

  return (
    <div className="px-5 md:px-10 py-8 md:py-12 max-w-3xl mx-auto">
      <header className="mb-6">
        <p className="font-mono text-[11px] text-signal tracking-[0.2em] uppercase mb-1.5">
          {upcoming.length} pending
        </p>
        <h1 className="font-sans text-2xl md:text-[28px] font-extrabold tracking-tight">Task Scheduler</h1>
        <p className="text-sm text-ink-muted mt-1.5">
          Set a deadline and FocusPoint will sound an alarm the moment it arrives — even if you've moved to
          another tab.
        </p>
      </header>

      {notificationPermission !== 'granted' && notificationPermission !== 'unsupported' && (
        <button
          onClick={onRequestNotificationPermission}
          className="w-full mb-6 flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-signal/40 bg-signal/10 text-left hover:bg-signal/15 transition-colors"
        >
          <span className="text-sm text-ink">
            Enable browser notifications so deadline alerts reach you outside this tab.
          </span>
          <span className="shrink-0 font-mono text-xs font-bold text-signal uppercase tracking-wide">
            Enable
          </span>
        </button>
      )}

      {firingAlarms.length > 0 && (
        <div className="mb-6 space-y-2.5">
          {firingAlarms.map((task) => (
            <div
              key={task.id}
              className="flex items-start gap-3 px-4 py-3.5 rounded-lg border border-signal bg-signal/15 animate-flashAlert"
            >
              <span className="mt-0.5 text-signal text-lg leading-none">⏰</span>
              <div className="flex-1 min-w-0">
                <p className="font-sans font-bold text-sm text-ink">{task.title}</p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Reminder: These tasks have to be completed by this time!
                </p>
              </div>
              <button
                onClick={() => onDismissAlarm(task.id)}
                className="shrink-0 font-mono text-xs font-bold text-signal hover:text-signal-hover uppercase tracking-wide px-2 py-1"
              >
                Dismiss
              </button>
            </div>
          ))}
          {firingAlarms.length > 1 && (
            <button
              onClick={onDismissAllAlarms}
              className="text-xs font-mono text-ink-faint hover:text-ink-muted underline underline-offset-2"
            >
              Dismiss all
            </button>
          )}
        </div>
      )}

      {/* New task form */}
      <form onSubmit={handleSubmit} className="bg-card border border-line rounded-xl p-5 mb-8 space-y-4">
        <div>
          <label className="block font-mono text-[11px] text-ink-faint uppercase tracking-[0.15em] mb-1.5">
            Task
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Submit quarterly report"
            className="w-full bg-panel border border-line rounded-lg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal outline-none transition-colors"
          />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block font-mono text-[11px] text-ink-faint uppercase tracking-[0.15em] mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-panel border border-line rounded-lg px-3.5 py-2.5 text-sm text-ink focus:border-signal outline-none transition-colors [color-scheme:dark]"
            />
          </div>
          <div className="flex-1">
            <label className="block font-mono text-[11px] text-ink-faint uppercase tracking-[0.15em] mb-1.5">
              Time
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full bg-panel border border-line rounded-lg px-3.5 py-2.5 text-sm text-ink focus:border-signal outline-none transition-colors [color-scheme:dark]"
            />
          </div>
        </div>
        {error && <p className="text-xs text-signal-hover">{error}</p>}
        <button
          type="submit"
          className="w-full py-2.5 rounded-lg bg-signal hover:bg-signal-hover text-void font-sans font-bold text-sm transition-colors"
        >
          Schedule task
        </button>
      </form>

      {/* Upcoming list */}
      <section className="mb-8">
        <h2 className="font-mono text-[11px] text-ink-faint uppercase tracking-[0.15em] mb-3">
          Upcoming · {upcoming.length}
        </h2>
        {upcoming.length === 0 ? (
          <EmptyState text="No tasks scheduled. Add one above and FocusPoint will watch the clock for you." />
        ) : (
          <ul className="space-y-2">
            {upcoming.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onDeleteTask={onDeleteTask}
                now={now}
              />
            ))}
          </ul>
        )}
      </section>

      {completed.length > 0 && (
        <section>
          <h2 className="font-mono text-[11px] text-ink-faint uppercase tracking-[0.15em] mb-3">
            Completed · {completed.length}
          </h2>
          <ul className="space-y-2">
            {completed.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onDeleteTask={onDeleteTask}
                now={now}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function TaskRow({ task, onToggleComplete, onDeleteTask, now }) {
  const isOverdue = !task.completed && new Date(task.deadline).getTime() <= now;
  return (
    <li
      className={`flex items-center gap-3 px-4 py-3 rounded-lg border bg-card transition-colors
        ${isOverdue ? 'border-signal/50' : 'border-line'}`}
    >
      <button
        onClick={() => onToggleComplete(task.id)}
        className={`shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition-colors
          ${task.completed ? 'bg-signal border-signal' : 'border-ink-faint hover:border-signal'}`}
        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
      >
        {task.completed && (
          <svg viewBox="0 0 24 24" className="w-3 h-3 text-void" fill="none">
            <path d="M5 12l4 4 10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`font-sans text-sm font-medium truncate ${task.completed ? 'text-ink-faint line-through' : 'text-ink'}`}>
          {task.title}
        </p>
        <p className={`font-mono text-xs mt-0.5 ${isOverdue ? 'text-signal' : 'text-ink-faint'}`}>
          {isOverdue ? 'Overdue · ' : 'Due '}
          {formatDeadline(task.deadline)}
        </p>
      </div>
      <button
        onClick={() => onDeleteTask(task.id)}
        className="shrink-0 text-ink-faint hover:text-signal transition-colors p-1.5"
        aria-label="Delete task"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m1 0-.7 12.1a1 1 0 0 1-1 .9H8.7a1 1 0 0 1-1-.9L7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </li>
  );
}

function EmptyState({ text }) {
  return (
    <div className="border border-dashed border-line rounded-lg px-4 py-8 text-center">
      <p className="text-sm text-ink-faint">{text}</p>
    </div>
  );
}
