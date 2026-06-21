
const TABS = [
  { id: 'timer', label: 'Timer', icon: TimerIcon },
  { id: 'scheduler', label: 'Scheduler', icon: BellIcon },
  { id: 'analytics', label: 'Analytics', icon: ChartIcon },
  { id: 'settings', label: 'Settings', icon: GearIcon },
];

export default function NavShell({ active, onChange, alarmCount, children }) {
  return (
    <div className="min-h-screen bg-void text-ink flex flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-line bg-panel">
        <div className="px-6 py-7">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-signal flex items-center justify-center shadow-glow-sm">
              <span className="font-mono font-bold text-sm text-void">25</span>
            </div>
            <div className="leading-tight">
              <p className="font-sans font-extrabold tracking-tight text-base">FOCUSPOINT</p>
              <p className="font-mono text-[10px] text-ink-faint tracking-widest uppercase">time discipline</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {TABS.map((tab) => (
            <NavButton
              key={tab.id}
              tab={tab}
              isActive={active === tab.id}
              alarmCount={tab.id === 'scheduler' ? alarmCount : 0}
              onClick={() => onChange(tab.id)}
            />
          ))}
        </nav>

        <div className="px-6 py-5 border-t border-line">
          <p className="font-mono text-[10px] text-ink-faint leading-relaxed">
            Data saved locally on this device.
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden flex items-center justify-between px-4 py-3.5 border-b border-line bg-panel sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-signal flex items-center justify-center">
            <span className="font-mono font-bold text-xs text-void">25</span>
          </div>
          <p className="font-sans font-extrabold tracking-tight text-sm">FOCUSPOINT</p>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 min-w-0 pb-20 md:pb-0">{children}</main>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-panel border-t border-line grid grid-cols-4">
        {TABS.map((tab) => (
          <MobileTabButton
            key={tab.id}
            tab={tab}
            isActive={active === tab.id}
            alarmCount={tab.id === 'scheduler' ? alarmCount : 0}
            onClick={() => onChange(tab.id)}
          />
        ))}
      </nav>
    </div>
  );
}

function NavButton({ tab, isActive, alarmCount, onClick }) {
  const Icon = tab.icon;
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-sans text-sm font-medium transition-colors relative
        ${isActive ? 'bg-signal/10 text-ink shadow-glow-sm' : 'text-ink-muted hover:text-ink hover:bg-card'}`}
    >
      <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-signal' : 'text-ink-faint'}`} />
      <span>{tab.label}</span>
      {alarmCount > 0 && (
        <span className="ml-auto bg-signal text-void text-[10px] font-mono font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulseRing">
          {alarmCount}
        </span>
      )}
      {isActive && <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-signal rounded-full" />}
    </button>
  );
}

function MobileTabButton({ tab, isActive, alarmCount, onClick }) {
  const Icon = tab.icon;
  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center gap-1 py-2.5 font-sans text-[10px] font-medium
        ${isActive ? 'text-signal' : 'text-ink-faint'}`}
    >
      <Icon className="w-5 h-5" />
      <span>{tab.label}</span>
      {alarmCount > 0 && (
        <span className="absolute top-1.5 right-[28%] bg-signal text-void text-[9px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center">
          {alarmCount}
        </span>
      )}
    </button>
  );
}

function TimerIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="13" r="8" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 9v4l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 2h4M12 2v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function BellIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M6 9a6 6 0 1 1 12 0c0 4.5 1.5 5.5 1.5 6.5H4.5C4.5 14.5 6 13.5 6 9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M10 19a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function ChartIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 20V10M11 20V4M18 20v-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function GearIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M19.4 13a7.97 7.97 0 0 0 0-2l1.9-1.5-2-3.4-2.2.9a8 8 0 0 0-1.7-1l-.3-2.4h-4l-.3 2.4a8 8 0 0 0-1.7 1l-2.2-.9-2 3.4L6.6 11a7.97 7.97 0 0 0 0 2l-1.9 1.5 2 3.4 2.2-.9a8 8 0 0 0 1.7 1l.3 2.4h4l.3-2.4a8 8 0 0 0 1.7-1l2.2.9 2-3.4L19.4 13Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
