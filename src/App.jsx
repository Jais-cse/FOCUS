import { useEffect, useState, useCallback, useRef } from 'react';
import NavShell from './components/NavShell';
import TimerView from './components/TimerView';
import SchedulerView from './components/SchedulerView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';
import { useFocusTimer } from './hooks/useFocusTimer';
import { useScheduler } from './hooks/useScheduler';
import { storage } from './utils/storage';
import { DEFAULT_TAGS, DEFAULT_SETTINGS } from './utils/constants';
import { isoDate } from './utils/time';
import { playChime } from './utils/alarmSound';
import {
  fireNotification,
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
} from './utils/notifications';

export default function App() {
  const [activeTab, setActiveTab] = useState('timer');

  // ---- Persisted state, hydrated once on mount ----
  const [tags, setTags] = useState(() => storage.getTags() ?? DEFAULT_TAGS);
  const [sessions, setSessions] = useState(() => storage.getSessions());
  const [settings, setSettings] = useState(() => storage.getSettings() ?? DEFAULT_SETTINGS);
  const [tasks, setTasks] = useState(() => storage.getTasks());
  const [selectedTagId, setSelectedTagId] = useState(null);
  const [notificationPermission, setNotificationPermission] = useState(
    isNotificationSupported() ? getNotificationPermission() : 'unsupported'
  );

  // Persist on every change
  useEffect(() => { storage.setTags(tags); }, [tags]);
  useEffect(() => { storage.setSessions(sessions); }, [sessions]);
  useEffect(() => { storage.setSettings(settings); }, [settings]);
  useEffect(() => { storage.setTasks(tasks); }, [tasks]);

  // ---- Focus timer ----
  const handleTimerComplete = useCallback(
    (mode) => {
      if (settings.soundEnabled) playChime();

      if (mode === 'focus') {
        setSessions((prev) => [
          ...prev,
          {
            id: `session-${Date.now()}`,
            tagId: selectedTagId,
            durationMinutes: settings.durations.focus,
            completedAt: new Date().toISOString(),
          },
        ]);
        fireNotification('Focus session complete', {
          body: 'Nice work. Time for a break?',
          tag: 'pft-session-complete',
        });
      } else {
        fireNotification('Break complete', {
          body: 'Ready to get back to it?',
          tag: 'pft-session-complete',
        });
      }
    },
    [settings.soundEnabled, settings.durations.focus, selectedTagId]
  );

  const timer = useFocusTimer({ durations: settings.durations, onComplete: handleTimerComplete });

  // When enabled, automatically switch into the next mode and start it:
  // focus -> break, break -> focus. Runs only on the transition from
  // running to stopped that follows a natural completion (not pause/reset),
  // so we key off secondsLeft hitting 0 while isRunning is false.
  const autoStartTriggeredRef = useRef(false);
  useEffect(() => {
    const justFinished = !timer.isRunning && timer.secondsLeft === 0;
    if (!justFinished) {
      autoStartTriggeredRef.current = false;
      return;
    }
    if (!settings.autoStartNext || autoStartTriggeredRef.current) return;
    autoStartTriggeredRef.current = true;

    const nextMode = timer.mode === 'focus' ? 'short' : 'focus';
    timer.switchMode(nextMode);
    // Give the mode switch a tick to settle the new duration before starting.
    const id = setTimeout(() => timer.start(), 50);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.isRunning, timer.secondsLeft, settings.autoStartNext]);

  // ---- Scheduler / alarms ----
  const { firingAlarms, dismissAlarm, dismissAllAlarms } = useScheduler(tasks, setTasks);

  const sessionsCompletedToday = sessions.filter(
    (s) => isoDate(new Date(s.completedAt)) === isoDate()
  ).length;

  // ---- Tag handlers ----
  function handleAddTag(tag) {
    setTags((prev) => [...prev, tag]);
  }
  function handleDeleteTag(tagId) {
    setTags((prev) => prev.filter((t) => t.id !== tagId));
    if (selectedTagId === tagId) setSelectedTagId(null);
  }

  // ---- Task handlers ----
  function handleAddTask(task) {
    setTasks((prev) => [...prev, task]);
  }
  function handleToggleComplete(taskId) {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
    dismissAlarm(taskId);
  }
  function handleDeleteTask(taskId) {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    dismissAlarm(taskId);
  }

  async function handleRequestNotificationPermission() {
    const perm = await requestNotificationPermission();
    setNotificationPermission(perm);
  }

  return (
    <NavShell active={activeTab} onChange={setActiveTab} alarmCount={firingAlarms.length}>
      {activeTab === 'timer' && (
        <TimerView
          timer={timer}
          tags={tags}
          selectedTagId={selectedTagId}
          onSelectTag={setSelectedTagId}
          sessionsCompletedToday={sessionsCompletedToday}
        />
      )}
      {activeTab === 'scheduler' && (
        <SchedulerView
          tasks={tasks}
          onAddTask={handleAddTask}
          onToggleComplete={handleToggleComplete}
          onDeleteTask={handleDeleteTask}
          firingAlarms={firingAlarms}
          onDismissAlarm={dismissAlarm}
          onDismissAllAlarms={dismissAllAlarms}
          notificationPermission={notificationPermission}
          onRequestNotificationPermission={handleRequestNotificationPermission}
        />
      )}
      {activeTab === 'analytics' && <AnalyticsView sessions={sessions} tags={tags} />}
      {activeTab === 'settings' && (
        <SettingsView
          settings={settings}
          onUpdateSettings={setSettings}
          tags={tags}
          onAddTag={handleAddTag}
          onDeleteTag={handleDeleteTag}
          sessions={sessions}
          tasks={tasks}
          notificationPermission={notificationPermission}
          onPermissionChange={setNotificationPermission}
        />
      )}
    </NavShell>
  );
}
