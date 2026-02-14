# 🍅 Pomodoro TUI

A beautiful, keyboard-driven Terminal User Interface (TUI) Pomodoro timer built with React and Ink. Designed with Jobs-style minimalism and Amazon-style operation path optimization.

## Features

### Complete Functionality
- **Work Sessions**: Configurable focus periods (default: 25 min)
- **Short Breaks**: Quick rest periods (default: 5 min)
- **Long Breaks**: Extended recovery (default: 15 min, every 4 work sessions)
- **Auto-start**: Optional automatic transitions between phases
- **Session Tracking**: Complete history and statistics
- **Persistent Storage**: Settings and stats saved to `~/.pomodoro-tui/`

### Keyboard-First Design (Amazon-Style Optimization)
All operations require minimal keypresses:

| Key | Action |
|-----|--------|
| `Space` | Start / Pause / Resume timer |
| `S` | Skip current phase |
| `R` | Reset timer |
| `Tab` | Switch between Timer / Stats / Settings |
| `Q` | Show quit confirmation |

**Quit Confirmation:**
| Key | Action |
|-----|--------|
| `Y` or `Enter` | Confirm quit |
| `N` or `Esc` | Cancel, return to app |

**Settings Navigation:**
| Key | Action |
|-----|--------|
| `↑ / ↓` | Navigate settings |
| `← / →` | Adjust values |
| `Enter` | Save & return |
| `Esc` | Cancel & return |

### Jobs-Style Product Design
- **Minimalist Interface**: Clean, distraction-free UI
- **Visual Hierarchy**: Clear emphasis on timer and current state
- **Color Coding**: 
  - 🔴 Red for Work
  - 🟢 Cyan for Short Breaks
  - 🔵 Blue for Long Breaks
- **Progress Visualization**: ASCII progress bar showing time remaining
- **Consistent Layout**: Three views with unified navigation

### Statistics & Insights
- Daily session tracking
- Work vs. break time ratios
- Interruption count
- 30-day history
- Visual summaries

### Notifications
- Audio notifications (system beep)
- Native notifications (macOS via osascript)
- Configurable on/off

## Installation

```bash
# Clone or download the project
git clone <repository>
cd pomodoro-tui

# Install dependencies
npm install

# Build the TypeScript
npm run build

# Run the application
npm start
```

Or install globally:
```bash
npm link
pomodoro
```

## Usage

### Starting a Session
1. Launch the app: `npm start`
2. Press `Space` to begin the timer
3. Focus on your work!

### During a Session
- **Pause**: Press `Space`
- **Resume**: Press `Space` again
- **Skip**: Press `S` (marks session as interrupted)
- **Reset**: Press `R` (starts fresh)

### Viewing Statistics
1. Press `Tab` to switch to Stats view
2. See your productivity metrics
3. Press `Tab` again or `Q` to return

### Customizing Settings
1. Press `Tab` twice to reach Settings
2. Use `↑/↓` to navigate options
3. Use `←/→` to adjust values
4. Press `Enter` to save

### Quitting the Application
To prevent accidental exits, quitting requires confirmation:
1. Press `Q` to show the quit confirmation dialog
2. Press `Y` or `Enter` to confirm and exit
3. Press `N` or `Esc` to cancel and continue

This protects your active timer session from being lost to an accidental keystroke.

### Configuration Options
- Work duration: 1-60 minutes
- Short break: 1-30 minutes
- Long break: 1-60 minutes
- Sessions before long break: 1-10
- Auto-start breaks: On/Off
- Auto-start work: On/Off
- Sound enabled: On/Off
- Notifications: On/Off

## Architecture

```
src/
├── index.tsx          # Entry point
├── App.tsx            # Main app component with state management
├── timer.ts           # Timer engine (state machine)
├── storage.ts         # Persistence layer
├── types.ts           # TypeScript definitions
└── components/
    ├── TimerDisplay.tsx  # Timer view
    ├── StatsView.tsx     # Statistics view
    └── SettingsView.tsx  # Settings view
```

### State Machine
The timer uses a clean state machine:
- **idle**: Ready to start
- **running**: Counting down
- **paused**: Temporarily stopped
- **completed**: Phase finished, auto-advances

### Data Storage
All data is stored in `~/.pomodoro-tui/`:
- `settings.json`: User preferences
- `stats.json`: Daily statistics (30 days)
- `sessions.json`: Recent session history (100 entries)

## Design Philosophy

### Amazon-Style Operation Path Optimization
- Every action is 1 keypress away
- No menus to navigate
- Context-aware shortcuts
- Immediate feedback

### Jobs-Style Minimalism
- Remove everything that doesn't serve the core purpose
- Visual clarity over visual noise
- Color has meaning
- Typography creates hierarchy
- Consistent spacing and rhythm

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run
npm start

# Development mode (build + run)
npm run dev
```

## Requirements

- Node.js 18+
- Terminal with TTY support
- macOS, Linux, or Windows (with WSL recommended)

## License

MIT

## Credits

Built with:
- [Ink](https://github.com/vadimdemedes/ink) - React for CLIs
- [React](https://reactjs.org/) - UI library
- TypeScript - Type safety

---

**Focus on what matters. Let the timer handle the rest.** 🎯
