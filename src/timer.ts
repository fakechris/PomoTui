import type { TimerPhase, TimerState, Settings, Session } from './types.js';

interface TimerCallbacks {
  onTick: (timeRemaining: number) => void;
  onComplete: () => void;
  onPhaseChange: (phase: TimerPhase) => void;
}

export class TimerEngine {
  private phase: TimerPhase = 'work';
  private state: TimerState = 'idle';
  private timeRemaining: number = 0;
  private sessionCount: number = 0;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private settings: Settings;
  private callbacks: TimerCallbacks;
  private currentSession: Session | null = null;

  constructor(settings: Settings, callbacks: TimerCallbacks) {
    this.settings = settings;
    this.callbacks = callbacks;
    this.reset();
  }

  private getDurationForPhase(phase: TimerPhase): number {
    switch (phase) {
      case 'work':
        return this.settings.workDuration * 60;
      case 'shortBreak':
        return this.settings.shortBreakDuration * 60;
      case 'longBreak':
        return this.settings.longBreakDuration * 60;
    }
  }

  private determineNextPhase(): TimerPhase {
    if (this.phase === 'work') {
      this.sessionCount++;
      if (this.sessionCount % this.settings.sessionsBeforeLongBreak === 0) {
        return 'longBreak';
      }
      return 'shortBreak';
    }
    return 'work';
  }

  private createSession(): Session {
    return {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      phase: this.phase,
      duration: Math.floor(this.getDurationForPhase(this.phase) / 60),
      interrupted: false,
    };
  }

  start(): void {
    if (this.state === 'running') {
      return;
    }

    if (this.state === 'idle' || this.state === 'completed') {
      this.currentSession = this.createSession();
      this.timeRemaining = this.getDurationForPhase(this.phase);
    }

    this.state = 'running';
    this.intervalId = setInterval(() => {
      this.tick();
    }, 1000);
  }

  pause(): void {
    if (this.state !== 'running') {
      return;
    }
    
    this.state = 'paused';
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  resume(): void {
    if (this.state !== 'paused') {
      return;
    }
    this.start();
  }

  toggle(): void {
    if (this.state === 'running') {
      this.pause();
    } else {
      this.start();
    }
  }

  skip(): void {
    this.stop();
    if (this.currentSession) {
      this.currentSession.interrupted = true;
    }
    this.completePhase();
  }

  reset(): void {
    this.stop();
    this.phase = 'work';
    this.state = 'idle';
    this.timeRemaining = this.getDurationForPhase('work');
    this.sessionCount = 0;
    this.currentSession = null;
    this.callbacks.onTick(this.timeRemaining);
    this.callbacks.onPhaseChange(this.phase);
  }

  private stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private tick(): void {
    this.timeRemaining--;
    this.callbacks.onTick(this.timeRemaining);

    if (this.timeRemaining <= 0) {
      this.completePhase();
    }
  }

  private completePhase(): void {
    this.stop();
    this.state = 'completed';

    if (this.currentSession && !this.currentSession.interrupted) {
      this.currentSession.completedAt = new Date();
    }

    this.callbacks.onComplete();

    // Auto-transition to next phase
    const nextPhase = this.determineNextPhase();
    this.phase = nextPhase;
    this.state = 'idle';
    this.timeRemaining = this.getDurationForPhase(nextPhase);
    this.callbacks.onPhaseChange(nextPhase);

    // Auto-start if enabled
    if (nextPhase === 'work' && this.settings.autoStartWork) {
      this.start();
    } else if (nextPhase !== 'work' && this.settings.autoStartBreaks) {
      this.start();
    }
  }

  // Getters
  getPhase(): TimerPhase {
    return this.phase;
  }

  getState(): TimerState {
    return this.state;
  }

  getTimeRemaining(): number {
    return this.timeRemaining;
  }

  getSessionCount(): number {
    return this.sessionCount;
  }

  getCurrentSession(): Session | null {
    return this.currentSession;
  }

  updateSettings(settings: Settings): void {
    this.settings = settings;
    if (this.state === 'idle' || this.state === 'completed') {
      this.timeRemaining = this.getDurationForPhase(this.phase);
      this.callbacks.onTick(this.timeRemaining);
    }
  }

  dispose(): void {
    this.stop();
  }
}
