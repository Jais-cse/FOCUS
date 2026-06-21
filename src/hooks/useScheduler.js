import { useEffect, useRef, useState } from 'react';
import { playAlarmBurst } from '../utils/alarmSound';
import { fireNotification } from '../utils/notifications';

const ALARM_MESSAGE = 'Reminder: These tasks have to be completed by this time!';
const CHECK_INTERVAL_MS = 1000;
const ALARM_REPEAT_MS = 4000; // re-beep every 4s while an alarm is unacknowledged

// Watches the task list every second. When a task's deadline passes and it
// hasn't been completed or already alerted, it's pushed into `firingAlarms`
// (tasks currently ringing) and a notification + sound are triggered.
// The caller is responsible for persisting `tasks` updates (e.g. marking
// `alerted: true`) back to storage via setTasks.
export function useScheduler(tasks, setTasks) {
  const [firingAlarms, setFiringAlarms] = useState([]); // array of task objects currently ringing
  const repeatTimerRef = useRef(null);
  const tasksRef = useRef(tasks);

  // Keep the ref current without mutating it during render.
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  // Main watcher: checks every second for newly-due tasks.
  useEffect(() => {
    const intervalId = setInterval(() => {
      const now = Date.now();
      const current = tasksRef.current;
      const dueNow = current.filter(
        (t) => !t.completed && !t.alerted && new Date(t.deadline).getTime() <= now
      );

      if (dueNow.length > 0) {
        setTasks((prev) =>
          prev.map((t) =>
            dueNow.some((d) => d.id === t.id) ? { ...t, alerted: true } : t
          )
        );
        setFiringAlarms((prev) => {
          const ids = new Set(prev.map((p) => p.id));
          const additions = dueNow.filter((t) => !ids.has(t.id));
          return [...prev, ...additions];
        });

        playAlarmBurst();
        const titleSuffix = dueNow.length > 1 ? ` (${dueNow.length} tasks)` : '';
        const notif = fireNotification(`⏰ Task Deadline Reached${titleSuffix}`, {
          body:
            dueNow.length === 1
              ? `"${dueNow[0].title}" — ${ALARM_MESSAGE}`
              : `${dueNow.map((t) => t.title).join(', ')} — ${ALARM_MESSAGE}`,
          tag: 'pft-scheduler-alarm',
        });
        if (notif) {
          notif.onclick = () => {
            window.focus();
            notif.close();
          };
        }
      }
    }, CHECK_INTERVAL_MS);

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // While there are unacknowledged firing alarms, keep re-beeping every few
  // seconds so an alert can't silently go unnoticed in a background tab.
  useEffect(() => {
    if (firingAlarms.length === 0) {
      if (repeatTimerRef.current) clearInterval(repeatTimerRef.current);
      return undefined;
    }
    repeatTimerRef.current = setInterval(() => {
      playAlarmBurst();
    }, ALARM_REPEAT_MS);
    return () => clearInterval(repeatTimerRef.current);
  }, [firingAlarms.length]);

  function dismissAlarm(taskId) {
    setFiringAlarms((prev) => prev.filter((t) => t.id !== taskId));
  }

  function dismissAllAlarms() {
    setFiringAlarms([]);
  }

  return { firingAlarms, dismissAlarm, dismissAllAlarms, ALARM_MESSAGE };
}
