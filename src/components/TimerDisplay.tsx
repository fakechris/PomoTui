import React from 'react';
import { Box, Text, useInput } from 'ink';
import type { TimerPhase, TimerState } from '../types.js';
import { PHASE_LABELS, PHASE_COLORS } from '../types.js';

interface TimerDisplayProps {
  timeRemaining: number;
  phase: TimerPhase;
  state: TimerState;
  sessionCount: number;
  sessionsBeforeLongBreak: number;
  onToggle: () => void;
  onSkip: () => void;
  onReset: () => void;
  onSwitchView: () => void;
  onQuit: () => void;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function getStateIcon(state: TimerState): string {
  switch (state) {
    case 'running':
      return '▶';
    case 'paused':
      return '⏸';
    case 'completed':
      return '✓';
    case 'idle':
    default:
      return '⏹';
  }
}

function getProgressBar(timeRemaining: number, totalTime: number, width: number = 40): string {
  const progress = Math.max(0, Math.min(1, 1 - timeRemaining / totalTime));
  const filled = Math.round(width * progress);
  const empty = width - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}

export function TimerDisplay({
  timeRemaining,
  phase,
  state,
  sessionCount,
  sessionsBeforeLongBreak,
  onToggle,
  onSkip,
  onReset,
  onSwitchView,
  onQuit,
}: TimerDisplayProps): React.ReactElement {
  useInput((input, key) => {
    if (key.return || input === ' ') {
      onToggle();
    } else if (input === 's' || input === 'S') {
      onSkip();
    } else if (input === 'r' || input === 'R') {
      onReset();
    } else if (key.tab) {
      onSwitchView();
    } else if (input === 'q' || input === 'Q') {
      onQuit();
    }
  });

  const totalTime = phase === 'work' ? 25 * 60 : phase === 'shortBreak' ? 5 * 60 : 15 * 60;
  const progress = getProgressBar(timeRemaining, totalTime);
  const phaseColor = PHASE_COLORS[phase];

  return (
    <Box flexDirection="column" alignItems="center" padding={2}>
      {/* Phase Header */}
      <Box marginBottom={1}>
        <Text bold color={phaseColor}>
          {PHASE_LABELS[phase]}
        </Text>
      </Box>

      {/* Session Counter */}
      <Box marginBottom={1}>
        <Text dimColor>
          Session {sessionCount + 1} of {sessionsBeforeLongBreak} {phase === 'work' ? '(Work)' : '(Break)'}
        </Text>
      </Box>

      {/* Main Timer Display */}
      <Box marginY={2}>
        <Text bold>
          <Text color={phaseColor} backgroundColor="black">
            {`  ${formatTime(timeRemaining)}  `}
          </Text>
        </Text>
      </Box>

      {/* Progress Bar */}
      <Box marginY={1}>
        <Text color={phaseColor}>{progress}</Text>
      </Box>

      {/* State Indicator */}
      <Box marginY={1}>
        <Text bold>
          {getStateIcon(state)} {state.charAt(0).toUpperCase() + state.slice(1)}
        </Text>
      </Box>

      {/* Controls */}
      <Box flexDirection="column" alignItems="center" marginTop={3}>
        <Box marginBottom={1}>
          <Text dimColor>
            [Space] {state === 'running' ? 'Pause' : 'Start'}  [S]kip  [R]eset  [Tab] Stats  [Q]uit
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
