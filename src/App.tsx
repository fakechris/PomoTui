import React, { useState, useEffect, useCallback } from 'react';
import { Box, Text, useApp, useInput } from 'ink';
import type { TimerPhase, TimerState, Settings, DailyStats, ViewMode } from './types.js';
import { TimerEngine } from './timer.js';
import { loadSettings, saveSettings, loadStats, addSession, updateTodayStats } from './storage.js';
import { TimerDisplay } from './components/TimerDisplay.js';
import { StatsView } from './components/StatsView.js';
import { SettingsView } from './components/SettingsView.js';

function playNotificationSound(): void {
  // Use system beep or play a sound file if available
  process.stdout.write('\x07'); // ASCII bell character
}

function sendNotification(title: string, message: string): void {
  // Try to use osascript on macOS
  if (process.platform === 'darwin') {
    const { exec } = require('child_process');
    exec(`osascript -e 'display notification "${message}" with title "${title}"'`);
  }
}

export function App(): React.ReactElement {
  const { exit } = useApp();
  const [view, setView] = useState<ViewMode>('timer');
  const [settings, setSettings] = useState<Settings>(loadSettings());
  const [stats, setStats] = useState<DailyStats[]>(loadStats());
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  
  // Timer state
  const [phase, setPhase] = useState<TimerPhase>('work');
  const [state, setState] = useState<TimerState>('idle');
  const [timeRemaining, setTimeRemaining] = useState(25 * 60);
  const [sessionCount, setSessionCount] = useState(0);
  const [timerEngine, setTimerEngine] = useState<TimerEngine | null>(null);

  // Initialize timer engine
  useEffect(() => {
    const engine = new TimerEngine(settings, {
      onTick: (remaining) => {
        setTimeRemaining(remaining);
      },
      onComplete: () => {
        handlePhaseComplete();
      },
      onPhaseChange: (newPhase) => {
        setPhase(newPhase);
        setState('idle');
      },
    });
    
    setTimerEngine(engine);
    setTimeRemaining(settings.workDuration * 60);

    return () => {
      engine.dispose();
    };
  }, []);

  // Update timer when settings change
  useEffect(() => {
    if (timerEngine) {
      timerEngine.updateSettings(settings);
    }
  }, [settings, timerEngine]);

  const handlePhaseComplete = useCallback(() => {
    if (timerEngine) {
      const session = timerEngine.getCurrentSession();
      if (session) {
        // Only save completed sessions (not skipped ones)
        if (!session.interrupted) {
          addSession(session);
          updateTodayStats(session);
          // Reload stats
          setStats(loadStats());
        }
      }
    }

    // Play sound and show notification
    if (settings.soundEnabled) {
      playNotificationSound();
    }
    if (settings.notificationsEnabled) {
      const nextPhase = phase === 'work' ? 'Break' : 'Work';
      sendNotification(
        'Pomodoro Timer',
        `${phase === 'work' ? 'Work' : 'Break'} session complete! Time for ${nextPhase.toLowerCase()}.`
      );
    }
  }, [timerEngine, phase, settings]);

  const handleToggle = useCallback(() => {
    if (timerEngine) {
      timerEngine.toggle();
      setState(timerEngine.getState());
      setSessionCount(timerEngine.getSessionCount());
    }
  }, [timerEngine]);

  const handleSkip = useCallback(() => {
    if (timerEngine) {
      timerEngine.skip();
      setState(timerEngine.getState());
      setSessionCount(timerEngine.getSessionCount());
      setTimeRemaining(timerEngine.getTimeRemaining());
      setPhase(timerEngine.getPhase());
    }
  }, [timerEngine]);

  const handleReset = useCallback(() => {
    if (timerEngine) {
      timerEngine.reset();
      setState('idle');
      setSessionCount(0);
      setTimeRemaining(timerEngine.getTimeRemaining());
      setPhase(timerEngine.getPhase());
    }
  }, [timerEngine]);

  const handleSwitchView = useCallback(() => {
    setView(prev => {
      if (prev === 'timer') {
        return 'stats';
      }
      if (prev === 'stats') {
        return 'settings';
      }
      return 'timer';
    });
  }, []);

  const handleSaveSettings = useCallback((newSettings: Settings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
    setView('timer');
  }, []);

  const handleCancelSettings = useCallback(() => {
    setView('timer');
  }, []);

  const handleQuit = useCallback(() => {
    if (timerEngine) {
      timerEngine.dispose();
    }
    exit();
  }, [timerEngine, exit]);

  const handleQuitRequest = useCallback(() => {
    setShowQuitConfirm(true);
  }, []);

  const handleCancelQuit = useCallback(() => {
    setShowQuitConfirm(false);
  }, []);

  const handleConfirmQuit = useCallback(() => {
    handleQuit();
  }, [handleQuit]);

  // Global quit handler
  useInput((input, key) => {
    if (showQuitConfirm) {
      if (input === 'y' || input === 'Y' || key.return) {
        handleConfirmQuit();
      } else if (input === 'n' || input === 'N' || key.escape) {
        handleCancelQuit();
      }
    } else {
      if (input === 'q' || input === 'Q') {
        handleQuitRequest();
      }
    }
  });

  return (
    <Box flexDirection="column" height="100%">
      {/* Header */}
      <Box paddingX={2} paddingY={1}>
        <Text bold color="cyan">
          🍅 Pomodoro Timer
        </Text>
        <Text dimColor> | </Text>
        <Text dimColor>
          {view === 'timer' ? 'Timer' : view === 'stats' ? 'Statistics' : 'Settings'}
        </Text>
      </Box>

      {/* Main Content */}
      <Box flexGrow={1}>
        {view === 'timer' && timerEngine && (
          <TimerDisplay
            timeRemaining={timeRemaining}
            phase={phase}
            state={state}
            sessionCount={sessionCount}
            sessionsBeforeLongBreak={settings.sessionsBeforeLongBreak}
            onToggle={handleToggle}
            onSkip={handleSkip}
            onReset={handleReset}
            onSwitchView={handleSwitchView}
            onQuit={handleQuitRequest}
          />
        )}

        {view === 'stats' && (
          <StatsView
            stats={stats}
            onSwitchView={handleSwitchView}
            onQuit={handleQuitRequest}
          />
        )}

        {view === 'settings' && (
          <SettingsView
            settings={settings}
            onSave={handleSaveSettings}
            onCancel={handleCancelSettings}
          />
        )}
      </Box>

      {/* Footer */}
      <Box paddingX={2} paddingY={1}>
        <Text dimColor>
          Press [Tab] to switch views • [Q] to quit
        </Text>
      </Box>

      {/* Quit Confirmation Dialog */}
      {showQuitConfirm && (
        <Box
          position="absolute"
          paddingX={4}
          paddingY={2}
          borderStyle="round"
          borderColor="yellow"
          backgroundColor="black"
        >
          <Box flexDirection="column" alignItems="center">
            <Text bold color="yellow">
              ⚠️  Quit Application?
            </Text>
            <Box marginTop={1}>
              <Text>
                [Y/Enter] Yes  [N/Esc] No
              </Text>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
