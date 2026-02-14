pomodoro-tui/
├── src/
│   ├── components/
│   │   ├── TimerDisplay.tsx    # Timer UI with progress bar
│   │   ├── StatsView.tsx       # Statistics and history
│   │   └── SettingsView.tsx    # Configuration interface
│   ├── index.tsx               # Entry point
│   ├── App.tsx                 # Main application logic
│   ├── timer.ts                # Timer engine (state machine)
│   ├── storage.ts              # Data persistence
│   └── types.ts                # TypeScript definitions
├── dist/                       # Compiled JavaScript
├── node_modules/               # Dependencies
├── package.json                # Project config
├── tsconfig.json               # TypeScript config
├── .gitignore                  # Git ignore rules
└── README.md                   # Documentation

Data Storage (~/.pomodoro-tui/):
├── settings.json               # User preferences
├── stats.json                  # 30-day statistics
└── sessions.json               # Session history
