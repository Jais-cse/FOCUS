export const DEFAULT_TAGS = [
  { id: 'tag-deep-work', name: 'Deep Work', color: '#ef233c' },
  { id: 'tag-study', name: 'Study', color: '#ff6b81' },
  { id: 'tag-admin', name: 'Admin', color: '#9b59b6' },
  { id: 'tag-creative', name: 'Creative', color: '#3498db' },
];

export const DEFAULT_SETTINGS = {
  durations: {
    focus: 25,
    short: 5,
    long: 15,
  },
  longBreakInterval: 4, // every Nth focus session triggers a long break
  autoStartNext: false,
  soundEnabled: true,
  webhookUrl: '',
};

export const MODE_LABELS = {
  focus: 'Focus',
  short: 'Short Break',
  long: 'Long Break',
};

export const TAG_PALETTE = [
  '#ef233c', '#ff6b81', '#ff9f43', '#f1c40f',
  '#2ecc71', '#1abc9c', '#3498db', '#9b59b6',
  '#e84393', '#95a5a6',
];
