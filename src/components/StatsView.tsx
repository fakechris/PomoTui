import React from 'react';
import { Box, Text, useInput } from 'ink';
import type { DailyStats } from '../types.js';

interface StatsViewProps {
  stats: DailyStats[];
  onSwitchView: () => void;
  onQuit: () => void;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  });
}

export function StatsView({
  stats,
  onSwitchView,
  onQuit,
}: StatsViewProps): React.ReactElement {
  useInput((input, key) => {
    if (key.tab || input === 't' || input === 'T') {
      onSwitchView();
    } else if (input === 'q' || input === 'Q') {
      onQuit();
    }
  });

  // Calculate totals
  const totalSessions = stats.reduce((sum, s) => sum + s.sessionsCompleted, 0);
  const totalWorkMinutes = stats.reduce((sum, s) => sum + s.totalWorkMinutes, 0);
  const totalBreakMinutes = stats.reduce((sum, s) => s.totalBreakMinutes, 0);
  const totalInterruptions = stats.reduce((sum, s) => s.interruptions, 0);

  // Get recent stats (last 7 days)
  const recentStats = stats.slice(-7).toReversed();

  return (
    <Box flexDirection="column" padding={2}>
      {/* Header */}
      <Box marginBottom={1}>
        <Text bold underline>
          Statistics
        </Text>
      </Box>

      {/* Summary */}
      <Box flexDirection="column" marginY={1}>
        <Text bold color="cyan">Summary (Last 30 Days)</Text>
        <Box marginLeft={2} flexDirection="column">
          <Text>Total Sessions: {totalSessions}</Text>
          <Text>Work Time: {Math.floor(totalWorkMinutes / 60)}h {totalWorkMinutes % 60}m</Text>
          <Text>Break Time: {Math.floor(totalBreakMinutes / 60)}h {totalBreakMinutes % 60}m</Text>
          <Text>Interruptions: {totalInterruptions}</Text>
        </Box>
      </Box>

      {/* Recent Activity */}
      <Box flexDirection="column" marginY={1}>
        <Text bold color="cyan">Recent Activity (Last 7 Days)</Text>
        {recentStats.length === 0 ? (
          <Box marginLeft={2}>
            <Text dimColor>No activity recorded yet</Text>
          </Box>
        ) : (
          <Box marginLeft={2} flexDirection="column">
            {recentStats.map((stat) => (
              <Box key={stat.date}>
                <Text>
                  {formatDate(stat.date)}: {stat.sessionsCompleted} sessions, {stat.totalWorkMinutes}m work
                  {stat.interruptions > 0 ? ` (${stat.interruptions} interruptions)` : ''}
                </Text>
              </Box>
            ))}
          </Box>
        )}
      </Box>

      {/* Controls */}
      <Box marginTop={2}>
        <Text dimColor>
          [Tab] Timer  [Q]uit
        </Text>
      </Box>
    </Box>
  );
}
