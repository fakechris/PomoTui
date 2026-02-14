import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import type { Settings, DailyStats, Session } from './types.js';
import { DEFAULT_SETTINGS } from './types.js';

const DATA_DIR = path.join(os.homedir(), '.pomodoro-tui');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const STATS_FILE = path.join(DATA_DIR, 'stats.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');

function ensureDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadSettings(): Settings {
  ensureDir();
  try {
    const data = fs.readFileSync(SETTINGS_FILE, 'utf-8');
    const parsed = JSON.parse(data) as Partial<Settings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  ensureDir();
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
}

export function loadStats(): DailyStats[] {
  ensureDir();
  try {
    const data = fs.readFileSync(STATS_FILE, 'utf-8');
    return JSON.parse(data) as DailyStats[];
  } catch {
    return [];
  }
}

export function saveStats(stats: DailyStats[]): void {
  ensureDir();
  fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2));
}

interface StoredSession {
  id: string;
  phase: string;
  duration: number;
  completedAt?: string;
  interrupted: boolean;
}

export function loadSessions(): Session[] {
  ensureDir();
  try {
    const data = fs.readFileSync(SESSIONS_FILE, 'utf-8');
    const sessions = JSON.parse(data) as StoredSession[];
    return sessions.map(s => {
      const session: Session = {
        id: s.id,
        phase: s.phase as 'work' | 'shortBreak' | 'longBreak',
        duration: s.duration,
        interrupted: s.interrupted,
      };
      if (s.completedAt) {
        session.completedAt = new Date(s.completedAt);
      }
      return session;
    });
  } catch {
    return [];
  }
}

export function saveSessions(sessions: Session[]): void {
  ensureDir();
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
}

export function addSession(session: Session): void {
  const sessions = loadSessions();
  sessions.push(session);
  // Keep only last 100 sessions
  if (sessions.length > 100) {
    sessions.shift();
  }
  saveSessions(sessions);
}

function getISODate(date: Date): string {
  const isoString = date.toISOString();
  const parts = isoString.split('T');
  if (parts.length > 0 && parts[0]) {
    return parts[0];
  }
  return isoString;
}

export function updateTodayStats(session: Session): void {
  const stats = loadStats();
  const today = getISODate(new Date());
  
  let todayStats: DailyStats = stats.find(s => s.date === today) ?? {
    date: today,
    sessionsCompleted: 0,
    totalWorkMinutes: 0,
    totalBreakMinutes: 0,
    interruptions: 0,
  };
  
  // If it's a new day, add it to stats
  if (!stats.find(s => s.date === today)) {
    stats.push(todayStats);
  }
  
  if (!session.interrupted) {
    todayStats.sessionsCompleted++;
    if (session.phase === 'work') {
      todayStats.totalWorkMinutes += session.duration;
    } else {
      todayStats.totalBreakMinutes += session.duration;
    }
  } else {
    todayStats.interruptions++;
  }
  
  // Keep only last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const cutoff = getISODate(thirtyDaysAgo);
  
  const filteredStats = stats.filter(s => s.date >= cutoff);
  saveStats(filteredStats);
}
