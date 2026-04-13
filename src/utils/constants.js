// src/utils/constants.js

// 1. GAME PHASES (The State Machine)
export const PHASES = {
  WAITING: "WAITING",
  STARTING: "STARTING", // Temporary transition state
  NIGHT: "NIGHT",
  DAY_DISCUSSION: "DAY_DISCUSSION",
  VOTING: "VOTING",
  ENDED: "ENDED"
};

// 2. ROLES (The Characters)
export const ROLES = {
  MAFIA: "MAFIA",
  KOMISSAR: "KOMISSAR",
  HEKIM: "HEKIM",
  VETENDAS: "VETENDAS"
};

// 3. GAME SETTINGS (Configuration)
export const GAME_CONFIG = {
  MIN_PLAYERS: 4,
  MAX_PLAYERS: 12,
  // Timers in milliseconds (1000ms = 1 second)
  NIGHT_DURATION: 30 * 1000,       // 30 seconds
  DISCUSSION_DURATION: 60 * 1000,  // 60 seconds
  VOTING_DURATION: 30 * 1000       // 30 seconds
};

// 4. THE ROOM SCHEMA (What a "Room" looks like)
// We don't run this code, but we use it as a reference.
export const INITIAL_ROOM_STATE = {
  phase: PHASES.WAITING,
  hostUid: "",           // Who started the game
  createdAt: null,       // Server timestamp
  totalPlayers: 0,
  mafiaCount: 1,         // Default 1 mafia
  
  // Round trackers
  nightNumber: 0,
  
  // Guard Flags (Security)
  nightResolved: false,
  voteResolved: false,
  donConfirmed: false,
  
  // Action Storage (The "Table" for night actions)
  pendingTarget: null,      // Who Mafia wants to kill
  investigationTarget: null,// Who Komissar checks
  saveTarget: null,         // Who Həkim saves
  
  // Timers
  timerEnd: null
};

// 5. THE PLAYER SCHEMA (What a "Player" looks like)
export const INITIAL_PLAYER_STATE = {
  uid: "",
  displayName: "",
  isAlive: true,
  role: null,           // Assigned at STARTING
  isDon: false,         // Only true for one Mafia
  joinedAt: null,       // For sorting order
  
  // Action trackers
  voteTarget: null,     // Who they voted for
  lastSavedTarget: null // (Həkim only) prevent saving same person twice
};