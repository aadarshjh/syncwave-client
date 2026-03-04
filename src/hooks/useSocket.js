/**
 * useSocket — SyncWave
 * Fixed: waits for socket connection before allowing join_room emit.
 */

import { useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";
import { useAppStore } from "../store/useAppStore";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:4000";

// Singleton — one connection per browser tab
let socketInstance = null;

function getSocket() {
  if (!socketInstance) {
    socketInstance = io(SERVER_URL, {
      transports: ["websocket"],
      autoConnect: true,
    });
  }
  return socketInstance;
}

export function useSocket() {
  const socketRef = useRef(null);
  const {
    setRoom, setMembers, setCurrentTrack, setPlaybackState,
    setIsPlaying, setCurrentTime, setQueue, addMessage,
  } = useAppStore();

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    socket.on("room_state", ({ roomId, currentTrack, playbackState, queue, members, isHost }) => {
      setRoom({ roomId, isHost, members });
      if (currentTrack) setCurrentTrack(currentTrack);
      if (playbackState) setPlaybackState(playbackState);
      setQueue(queue || []);
    });

    socket.on("playback_play",  ({ currentTime }) => { setCurrentTime(currentTime); setIsPlaying(true); });
    socket.on("playback_pause", ({ currentTime }) => { setCurrentTime(currentTime); setIsPlaying(false); });
    socket.on("playback_seek",  ({ currentTime }) => { setCurrentTime(currentTime); });

    socket.on("track_changed", ({ track, playbackState }) => {
      setCurrentTrack(track);
      setPlaybackState(playbackState);
    });

    socket.on("playback_sync", ({ playbackState, currentTrack }) => {
      if (currentTrack) setCurrentTrack(currentTrack);
      if (playbackState) setPlaybackState(playbackState);
    });

    socket.on("queue_updated", (queue) => setQueue(queue));
    socket.on("new_message",   (msg)   => addMessage(msg));
    socket.on("member_list",   (members) => setMembers(members));

    socket.on("member_joined", ({ username }) =>
      addMessage({ id: Date.now(), username: "System", message: `${username} joined the room`, isSystem: true })
    );
    socket.on("member_left", ({ username }) =>
      addMessage({ id: Date.now(), username: "System", message: `${username} left the room`, isSystem: true })
    );
    socket.on("error", ({ message }) => console.error("[Socket error]", message));

    return () => {
      socket.off("room_state");
      socket.off("playback_play");
      socket.off("playback_pause");
      socket.off("playback_seek");
      socket.off("track_changed");
      socket.off("playback_sync");
      socket.off("queue_updated");
      socket.off("new_message");
      socket.off("member_list");
      socket.off("member_joined");
      socket.off("member_left");
      socket.off("error");
    };
  }, []);

  // ── Emit helper — waits for connection if not yet ready ─────────────────
  const emit = useCallback((event, data) => {
    const socket = getSocket();
    if (socket.connected) {
      socket.emit(event, data);
    } else {
      // Buffer: wait for connect then emit once
      socket.once("connect", () => socket.emit(event, data));
    }
  }, []);

  // ── joinRoom: also handles the case where socket is already connected ────
  const joinRoom = useCallback((roomId, username, hostToken) => {
    emit("join_room", { roomId, username, hostToken });
  }, [emit]);

  const play    = useCallback((roomId, currentTime) => emit("play",    { roomId, currentTime }), [emit]);
  const pause   = useCallback((roomId, currentTime) => emit("pause",   { roomId, currentTime }), [emit]);
  const seek    = useCallback((roomId, currentTime) => emit("seek",    { roomId, currentTime }), [emit]);
  const changeTrack = useCallback((roomId, track)   => emit("change_track", { roomId, track }), [emit]);
  const skip    = useCallback((roomId)               => emit("skip",    { roomId }), [emit]);

  const addToQueue      = useCallback((roomId, track)         => emit("add_to_queue",      { roomId, track }),    [emit]);
  const removeFromQueue = useCallback((roomId, queueId)       => emit("remove_from_queue", { roomId, queueId }), [emit]);
  const reorderQueue    = useCallback((roomId, queue)         => emit("reorder_queue",     { roomId, queue }),    [emit]);
  const sendMessage     = useCallback((roomId, message)       => emit("send_message",      { roomId, message }), [emit]);
  const requestSync     = useCallback((roomId)                => emit("request_sync",      { roomId }),           [emit]);

  return {
    socket: socketRef.current,
    joinRoom, play, pause, seek, changeTrack, skip,
    addToQueue, removeFromQueue, reorderQueue,
    sendMessage, requestSync,
  };
}