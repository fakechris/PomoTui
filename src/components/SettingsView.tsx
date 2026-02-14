import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import type { Settings } from '../types.js';

interface SettingsViewProps {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onCancel: () => void;
}

type NumericSettingKey = 'workDuration' | 'shortBreakDuration' | 'longBreakDuration' | 'sessionsBeforeLongBreak';

interface SettingItem {
  key: NumericSettingKey;
  label: string;
  min: number;
  max: number;
  step: number;
  suffix: string;
}

const SETTING_ITEMS: SettingItem[] = [
  { key: 'workDuration', label: 'Work Duration', min: 1, max: 60, step: 1, suffix: 'min' },
  { key: 'shortBreakDuration', label: 'Short Break', min: 1, max: 30, step: 1, suffix: 'min' },
  { key: 'longBreakDuration', label: 'Long Break', min: 1, max: 60, step: 1, suffix: 'min' },
  { key: 'sessionsBeforeLongBreak', label: 'Sessions Before Long Break', min: 1, max: 10, step: 1, suffix: '' },
];

export function SettingsView({
  settings,
  onSave,
  onCancel,
}: SettingsViewProps): React.ReactElement {
  const [editedSettings, setEditedSettings] = useState<Settings>({ ...settings });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useInput((input, key) => {
    if (key.upArrow) {
      setSelectedIndex(prev => Math.max(0, prev - 1));
    } else if (key.downArrow) {
      setSelectedIndex(prev => Math.min(SETTING_ITEMS.length - 1, prev + 1));
    } else if (key.leftArrow) {
      const item = SETTING_ITEMS[selectedIndex];
      if (item) {
        setEditedSettings(prev => {
          const currentValue = prev[item.key];
          const newValue = typeof currentValue === 'number' 
            ? Math.max(item.min, currentValue - item.step)
            : currentValue;
          return { ...prev, [item.key]: newValue };
        });
      }
    } else if (key.rightArrow) {
      const item = SETTING_ITEMS[selectedIndex];
      if (item) {
        setEditedSettings(prev => {
          const currentValue = prev[item.key];
          const newValue = typeof currentValue === 'number'
            ? Math.min(item.max, currentValue + item.step)
            : currentValue;
          return { ...prev, [item.key]: newValue };
        });
      }
    } else if (key.return) {
      onSave(editedSettings);
    } else if (key.escape) {
      onCancel();
    }
  });

  return (
    <Box flexDirection="column" padding={2}>
      {/* Header */}
      <Box marginBottom={2}>
        <Text bold underline>
          Settings
        </Text>
      </Box>

      {/* Settings List */}
      <Box flexDirection="column">
        {SETTING_ITEMS.map((item, index) => {
          const isSelected = index === selectedIndex;
          const value = editedSettings[item.key];
          const displayValue = typeof value === 'number' ? value : 0;
          
          return (
            <Box key={item.key} marginY={1}>
              <Text color={isSelected ? 'cyan' : 'white'}>
                {isSelected ? '› ' : '  '}
                {item.label}: 
              </Text>
              <Text bold color={isSelected ? 'green' : 'white'}>
                {' '}{displayValue}{item.suffix}
              </Text>
              {isSelected && (
                <Text dimColor>  [←] [-]  [→] [+]</Text>
              )}
            </Box>
          );
        })}
      </Box>

      {/* Boolean Settings */}
      <Box flexDirection="column" marginTop={2}>
        <Box marginY={1}>
          <Text>Auto-start Breaks: {editedSettings.autoStartBreaks ? '✓ Yes' : '✗ No'}</Text>
        </Box>
        <Box marginY={1}>
          <Text>Auto-start Work: {editedSettings.autoStartWork ? '✓ Yes' : '✗ No'}</Text>
        </Box>
        <Box marginY={1}>
          <Text>Sound Enabled: {editedSettings.soundEnabled ? '✓ Yes' : '✗ No'}</Text>
        </Box>
        <Box marginY={1}>
          <Text>Notifications: {editedSettings.notificationsEnabled ? '✓ Yes' : '✗ No'}</Text>
        </Box>
      </Box>

      {/* Controls */}
      <Box marginTop={3}>
        <Text dimColor>
          [↑/↓] Navigate  [←/→] Adjust  [Enter] Save  [Esc] Cancel
        </Text>
      </Box>
    </Box>
  );
}
