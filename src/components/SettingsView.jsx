import { useState } from 'react';
import { TAG_PALETTE } from '../utils/constants';
import { syncToWebhook } from '../utils/storage';
import { requestNotificationPermission } from '../utils/notifications';

export default function SettingsView({
  settings,
  onUpdateSettings,
  tags,
  onAddTag,
  onDeleteTag,
  sessions,
  tasks,
  notificationPermission,
  onPermissionChange,
}) {
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_PALETTE[0]);
  const [syncStatus, setSyncStatus] = useState(null); // { ok, message }
  const [isSyncing, setIsSyncing] = useState(false);

  function handleDurationChange(key, value) {
    const num = Math.max(1, Math.min(180, Number(value) || 1));
    onUpdateSettings({ ...settings, durations: { ...settings.durations, [key]: num } });
  }

  function handleAddTag(e) {
    e.preventDefault();
    if (!newTagName.trim()) return;
    onAddTag({
      id: `tag-${Date.now()}`,
      name: newTagName.trim(),
      color: newTagColor,
    });
    setNewTagName('');
  }

  async function handleSync() {
    setIsSyncing(true);
    setSyncStatus(null);
    const payload = {
      exportedAt: new Date().toISOString(),
      tags,
      sessions,
      tasks,
      settings,
    };
    const result = await syncToWebhook(settings.webhookUrl, payload);
    setSyncStatus(
      result.ok
        ? { ok: true, message: 'Synced successfully.' }
        : { ok: false, message: result.error || `Webhook responded with status ${result.status}.` }
    );
    setIsSyncing(false);
  }

  function handleExportJson() {
    const payload = { exportedAt: new Date().toISOString(), tags, sessions, tasks, settings };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focuspoint-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleEnableNotifications() {
    const perm = await requestNotificationPermission();
    onPermissionChange(perm);
  }

  return (
    <div className="px-5 md:px-10 py-8 md:py-12 max-w-2xl mx-auto">
      <header className="mb-8">
        <h1 className="font-sans text-2xl md:text-[28px] font-extrabold tracking-tight">Settings</h1>
        <p className="text-sm text-ink-muted mt-1.5">Tune your timer, tags, and how your data is stored.</p>
      </header>

      {/* Durations */}
      <Section title="Timer durations (minutes)">
        <div className="grid grid-cols-3 gap-3">
          <DurationField
            label="Focus"
            value={settings.durations.focus}
            onChange={(v) => handleDurationChange('focus', v)}
          />
          <DurationField
            label="Short break"
            value={settings.durations.short}
            onChange={(v) => handleDurationChange('short', v)}
          />
          <DurationField
            label="Long break"
            value={settings.durations.long}
            onChange={(v) => handleDurationChange('long', v)}
          />
        </div>
        <label className="flex items-center justify-between mt-5 cursor-pointer">
          <span className="text-sm text-ink">Auto-start next session</span>
          <Toggle
            checked={settings.autoStartNext}
            onChange={(v) => onUpdateSettings({ ...settings, autoStartNext: v })}
          />
        </label>
        <label className="flex items-center justify-between mt-3 cursor-pointer">
          <span className="text-sm text-ink">Sound on session complete</span>
          <Toggle
            checked={settings.soundEnabled}
            onChange={(v) => onUpdateSettings({ ...settings, soundEnabled: v })}
          />
        </label>
      </Section>

      {/* Notifications */}
      <Section title="Scheduler alerts">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-ink">Browser notifications</p>
            <p className="text-xs text-ink-faint mt-0.5">
              Status:{' '}
              <span className={notificationPermission === 'granted' ? 'text-signal' : 'text-ink-muted'}>
                {notificationPermission === 'unsupported' ? 'Not supported in this browser' : notificationPermission}
              </span>
            </p>
          </div>
          {notificationPermission !== 'granted' && notificationPermission !== 'unsupported' && (
            <button
              onClick={handleEnableNotifications}
              className="shrink-0 px-3.5 py-2 rounded-lg bg-signal hover:bg-signal-hover text-void font-sans font-bold text-xs transition-colors"
            >
              Enable
            </button>
          )}
        </div>
      </Section>

      {/* Tags */}
      <Section title="Manage tags">
        <ul className="space-y-2 mb-4">
          {tags.map((tag) => (
            <li
              key={tag.id}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-panel border border-line"
            >
              <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: tag.color }} />
              <span className="text-sm text-ink flex-1 min-w-0 truncate">{tag.name}</span>
              <button
                onClick={() => onDeleteTag(tag.id)}
                className="text-ink-faint hover:text-signal transition-colors p-1"
                aria-label={`Delete ${tag.name}`}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
                  <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          ))}
          {tags.length === 0 && <p className="text-sm text-ink-faint">No tags yet.</p>}
        </ul>

        <form onSubmit={handleAddTag} className="flex items-center gap-2">
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="New tag name"
            className="flex-1 bg-panel border border-line rounded-lg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal outline-none transition-colors"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            {TAG_PALETTE.slice(0, 6).map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setNewTagColor(color)}
                className={`w-6 h-6 rounded-full transition-transform ${
                  newTagColor === color ? 'ring-2 ring-offset-2 ring-offset-card ring-ink scale-110' : ''
                }`}
                style={{ backgroundColor: color }}
                aria-label={`Pick color ${color}`}
              />
            ))}
          </div>
          <button
            type="submit"
            className="shrink-0 px-4 py-2.5 rounded-lg bg-signal hover:bg-signal-hover text-void font-sans font-bold text-sm transition-colors"
          >
            Add
          </button>
        </form>
      </Section>

      {/* Data sync */}
      <Section title="Data & sync">
        <p className="text-xs text-ink-faint mb-4 leading-relaxed">
          All session and task data is saved automatically to this browser's LocalStorage. Optionally,
          paste a webhook URL to also push a JSON snapshot of your data whenever you sync.
        </p>
        <label className="block font-mono text-[11px] text-ink-faint uppercase tracking-[0.15em] mb-1.5">
          Webhook URL (optional)
        </label>
        <input
          type="url"
          value={settings.webhookUrl}
          onChange={(e) => onUpdateSettings({ ...settings, webhookUrl: e.target.value })}
          placeholder="https://your-endpoint.example.com/sync"
          className="w-full bg-panel border border-line rounded-lg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-signal outline-none transition-colors mb-3"
        />
        <div className="flex gap-2.5">
          <button
            onClick={handleSync}
            disabled={!settings.webhookUrl || isSyncing}
            className="flex-1 py-2.5 rounded-lg bg-signal hover:bg-signal-hover disabled:bg-line disabled:text-ink-faint disabled:cursor-not-allowed text-void font-sans font-bold text-sm transition-colors"
          >
            {isSyncing ? 'Syncing…' : 'Sync now'}
          </button>
          <button
            onClick={handleExportJson}
            className="flex-1 py-2.5 rounded-lg border border-line text-ink hover:border-ink-faint font-sans font-bold text-sm transition-colors"
          >
            Export JSON
          </button>
        </div>
        {syncStatus && (
          <p className={`text-xs mt-3 ${syncStatus.ok ? 'text-signal' : 'text-signal-hover'}`}>
            {syncStatus.message}
          </p>
        )}
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="bg-card border border-line rounded-xl p-5 mb-5">
      <h2 className="font-mono text-[11px] text-ink-faint uppercase tracking-[0.15em] mb-4">{title}</h2>
      {children}
    </section>
  );
}

function DurationField({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs text-ink-muted mb-1.5">{label}</label>
      <input
        type="number"
        min={1}
        max={180}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-panel border border-line rounded-lg px-3 py-2 text-sm font-mono text-ink focus:border-signal outline-none transition-colors"
      />
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`w-10 h-6 rounded-full transition-colors relative shrink-0 ${checked ? 'bg-signal' : 'bg-line'}`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-ink transition-transform ${
          checked ? 'translate-x-[18px]' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}
