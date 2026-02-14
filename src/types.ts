export type TimerPhase = 'work' | 'shortBreak' | 'longBreak';
export type TimerState = 'idle' | 'running' | 'paused' | 'completed';
export type ViewMode = 'timer' | 'stats' | 'settings';

export interface Settings {
  workDuration: number;        // minutes
  shortBreakDuration: number;  // minutes
  longBreakDuration: number;   // minutes
  sessionsBeforeLongBreak: number;
  autoStartBreaks: boolean;
  autoStartWork: boolean;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
  autoStartBreaks: false,
  autoStartWork: false,
  soundEnabled: true,
  notificationsEnabled: true,
};

export interface Session {
  id: string;
  phase: TimerPhase;
  duration: number;     // planned duration in minutes
  completedAt?: Date;
  interrupted: boolean;
}

export interface DailyStats {
  date: string;
  sessionsCompleted: number;
  totalWorkMinutes: number;
  totalBreakMinutes: number;
  interruptions: number;
}

export interface AppState {
  phase: TimerPhase;
  state: TimerState;
  timeRemaining: number;  // seconds
  sessionCount: number;
  currentSession?: Session;
  settings: Settings;
  stats: DailyStats[];
}

export type PhaseLabels = Record<TimerPhase, string>;
export const PHASE_LABELS: PhaseLabels = {
  work: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

export type PhaseColors = Record<TimerPhase, string>;
export const PHASE_COLORS: PhaseColors = {
  work: '#ff6b6b',
  shortBreak: '#4ecdc4',
  longBreak: '#45b7d1',
};

export interface KeyboardShortcut {
  key: string;
  description: string;
  action: string;
}

export type KeyboardShortcutArray = KeyboardShortcut[];
export const GLOBAL_SHORTCUTS: KeyboardShortcutArray = [
  { key: 'Space', description: 'Start/Pause/Resume', action: 'toggle' },
  { key: 's', description: 'Skip current phase', action: 'skip' },
  { key: 'r', description: 'Reset timer', action: 'reset' },
  { key: 'q', description: 'Quit', action: 'quit' },
  { key: 'Tab', description: 'Switch view', action: 'switchView' },
];

export const SETTINGS_SHORTCUTS: KeyboardShortcutArray = [
  { key: '↑/↓', description: 'Navigate settings', action: 'navigate' },
  { key: '←/→', description: 'Adjust values', action: 'adjust' },
  { key: 'Enter', description: 'Save & return', action: 'save' },
  { key: 'Esc', description: 'Cancel & return', action: 'cancel' },
];
