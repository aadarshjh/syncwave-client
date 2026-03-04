/**
 * Zustand Store — SyncWave
 *
 * Manages:
 *  - User identity (username)
 *  - Room state (roomId, isHost, members)
 *  - Playback state (currentTrack, isPlaying, currentTime)
 *  - Queue
 *  - Chat messages
 */

import { create } from "zustand";

export const useAppStore = create((set, get) => ({
  // ── User ────────────────────────────────────────────────────────────────────
  username: localStorage.getItem("sw_username") || "",
  setUsername: (username) => {
    localStorage.setItem("sw_username", username);
    set({ username });
  },

  // ── Room ────────────────────────────────────────────────────────────────────
  roomId: null,
  hostToken: null,    // Only set for the host
  isHost: false,
  members: [],        // [{ username, isHost }]

  setRoom: ({ roomId, hostToken, isHost, members }) =>
    set({ roomId, hostToken: hostToken || null, isHost, members }),

  setMembers: (members) => set({ members }),

  leaveRoom: () =>
    set({
      roomId: null,
      hostToken: null,
      isHost: false,
      members: [],
      currentTrack: null,
      isPlaying: false,
      currentTime: 0,
      queue: [],
      messages: [],
    }),

  // ── Playback ────────────────────────────────────────────────────────────────
  currentTrack: null,   // { id, title, artist, thumbnail, source, url, duration }
  isPlaying: false,
  currentTime: 0,       // Seconds

  setCurrentTrack: (track) => set({ currentTrack: track }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (currentTime) => set({ currentTime }),

  setPlaybackState: ({ isPlaying, currentTime }) =>
    set({ isPlaying, currentTime }),

  // ── Queue ───────────────────────────────────────────────────────────────────
  queue: [],
  setQueue: (queue) => set({ queue }),

  // ── Chat ────────────────────────────────────────────────────────────────────
  messages: [],
  addMessage: (msg) =>
    set((state) => ({ messages: [...state.messages.slice(-200), msg] })),

  // ── UI State ────────────────────────────────────────────────────────────────
  activePanel: "queue", // "queue" | "chat"
  setActivePanel: (activePanel) => set({ activePanel }),
}));
