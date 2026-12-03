export const CONFIG = {
  CANVAS_WIDTH: 960,
  CANVAS_HEIGHT: 540,
  
  // River mechanics
  RIVER_X: 60,
  RIVER_WIDTH: 600,
  WATERFALL_Y: 480,
  SPAWN_INTERVAL_MIN: 1.5, // seconds
  SPAWN_INTERVAL_MAX: 2.8,
  RAFT_SPEED_MIN: 35, // pixels per second downward
  RAFT_SPEED_PTS: 55,
  MAX_ACTIVE_RAFTS: 12,
  
  // Game rules
  INITIAL_LIVES: 3,
  ROUND_DURATION: 90, // seconds
  
  // Scoring
  POINTS_PER_LETTER: 10,
  INKWELL_THRESHOLD: 6, // 6+ letters triggers bonus
  
  // Colors (Dark ink-and-paper palette)
  COLOR_BG: '#0b1329',
  COLOR_NAVY: '#0f172a',
  COLOR_PANEL: '#131c38',
  COLOR_PANEL_BORDER: '#2b3959',
  COLOR_TEXT: '#f8fafc',
  COLOR_MUTED: '#94a3b8',
  COLOR_GOLD: '#fbbf24',
  COLOR_GOLD_GLOW: 'rgba(251, 191, 36, 0.4)',
  COLOR_TEAL: '#2dd4bf',
  COLOR_TEAL_DARK: '#115e59',
  COLOR_CREAM: '#fef3c7',
  COLOR_CREAM_DARK: '#d97706',
  COLOR_WATER: '#1e3a8a',
  COLOR_WATERFALL: '#38bdf8',
  COLOR_WOOD: '#78350f',
  COLOR_WOOD_DARK: '#451a03',
  COLOR_LANTERN_LIT: '#f59e0b',
  COLOR_LANTERN_OFF: '#334155',
  COLOR_SPLASH: '#38bdf8'
};
