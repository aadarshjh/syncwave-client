/**
 * Room Page — SyncWave
 *
 * Layout:
 *   ┌─────────────────────┬────────────────┐
 *   │  Player + Search    │  Queue / Chat  │
 *   └─────────────────────┴────────────────┘
 */

import { useEffect, useRef, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";
import { useSocket } from "../hooks/useSocket";
import { useYouTubePlayer } from "../hooks/useYouTubePlayer";
import MusicPlayer from "../components/MusicPlayer";
import SearchPanel from "../components/SearchPanel";
import { QueuePanel, ChatPanel, MembersBar } from "../components/Panels";

export default function Room() {
  const { roomId } = useParams();
  const { state: navState } = useLocation();
  const navigate = useNavigate();

  const {
    username, isHost, members,
    currentTrack, isPlaying, currentTime,
    setCurrentTime, setIsPlaying,
    queue, activePanel, setActivePanel,
  } = useAppStore();

  const {
    joinRoom, play, pause, seek,
    changeTrack, skip, addToQueue,
    removeFromQueue, reorderQueue,
    sendMessage, requestSync,
  } = useSocket();

  const [volume, setVolume] = useState(80);
  const [searchOpen, setSearchOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // ── YouTube Player ─────────────────────────────────────────────────────────
  const { loadVideo, playVideo, pauseVideo, seekTo, setVolume: setYTVolume } =
    useYouTubePlayer({
      containerId: "yt-player",
      onReady: () => {
        setYTVolume(volume);
        // Request sync on load
        requestSync(roomId);
      },
      onStateChange: (state) => {
        // YT.PlayerState: -1=unstarted, 0=ended, 1=playing, 2=paused, 3=buffering, 5=cued
        if (!isHost) return; // Guests don't emit playback events
        if (state === 1) play(roomId, currentTime);
        if (state === 2) pause(roomId, currentTime);
      },
      onTimeUpdate: (t) => setCurrentTime(t),
    });

  // ── Audio ref for uploaded files ──────────────────────────────────────────
  const audioRef = useRef(null);

  // ── Join Room on Mount ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!username) { navigate("/"); return; }
    const hostToken = navState?.hostToken || sessionStorage.getItem(`ht_${roomId}`);
    joinRoom(roomId, username, hostToken || undefined);
  }, [roomId]);

  // ── React to incoming track changes ───────────────────────────────────────
  useEffect(() => {
    if (!currentTrack) return;
    if (currentTrack.source === "youtube") {
      loadVideo(currentTrack.id);
    } else if (currentTrack.source === "upload" && audioRef.current) {
      audioRef.current.src = currentTrack.url;
      audioRef.current.load();
    }
  }, [currentTrack?.id]);

  // ── React to play/pause from socket ───────────────────────────────────────
  useEffect(() => {
    if (!currentTrack) return;
    if (currentTrack.source === "youtube") {
      if (isPlaying) playVideo(); else pauseVideo();
    } else if (audioRef.current) {
      if (isPlaying) audioRef.current.play(); else audioRef.current.pause();
    }
  }, [isPlaying]);

  // ── React to seek events ──────────────────────────────────────────────────
  useEffect(() => {
    if (!isHost) {
      if (currentTrack?.source === "youtube") seekTo(currentTime);
      else if (audioRef.current) audioRef.current.currentTime = currentTime;
    }
  }, [currentTime]);

  // ── Volume sync ───────────────────────────────────────────────────────────
  useEffect(() => {
    setYTVolume(volume);
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  // ── Host controls ─────────────────────────────────────────────────────────
  const handlePlay = () => {
    if (!isHost) return;
    const t = currentTrack?.source === "youtube"
      ? (window.ytPlayer?.getCurrentTime?.() || 0)
      : (audioRef.current?.currentTime || 0);
    play(roomId, t);
    setIsPlaying(true);
    if (currentTrack?.source === "youtube") playVideo();
    else audioRef.current?.play();
  };

  const handlePause = () => {
    if (!isHost) return;
    const t = currentTrack?.source === "youtube"
      ? (window.ytPlayer?.getCurrentTime?.() || 0)
      : (audioRef.current?.currentTime || 0);
    pause(roomId, t);
    setIsPlaying(false);
    if (currentTrack?.source === "youtube") pauseVideo();
    else audioRef.current?.pause();
  };

  const handleSeek = (t) => {
    if (!isHost) return;
    seek(roomId, t);
    if (currentTrack?.source === "youtube") seekTo(t);
    else if (audioRef.current) audioRef.current.currentTime = t;
  };

  const handleSkip = () => {
    if (!isHost) return;
    skip(roomId);
  };

  const handleSelectTrack = (track) => {
    changeTrack(roomId, track);
    setSearchOpen(false);
  };

  const handleAddToQueue = (track) => addToQueue(roomId, track);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎵</span>
          <span className="font-bold text-lg tracking-tight">SyncWave</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Room Code */}
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 rounded-lg px-3 py-2 text-sm transition"
          >
            <span className="text-gray-400">Room:</span>
            <span className="font-mono font-bold tracking-widest text-indigo-400">{roomId}</span>
            <span className="text-gray-500 text-xs">{copied ? "✓ Copied" : "📋"}</span>
          </button>

          {/* Members */}
          <MembersBar members={members} />

          {/* Leave */}
          <button
            onClick={() => navigate("/")}
            className="text-gray-500 hover:text-red-400 text-sm transition"
          >
            Leave
          </button>
        </div>
      </header>

      {/* Main */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left: Player + Search */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <MusicPlayer
            track={currentTrack}
            isPlaying={isPlaying}
            currentTime={currentTime}
            volume={volume}
            isHost={isHost}
            onPlay={handlePlay}
            onPause={handlePause}
            onSeek={handleSeek}
            onSkip={handleSkip}
            onVolumeChange={setVolume}
            onSearchOpen={() => setSearchOpen(true)}
            onSyncRequest={() => requestSync(roomId)}
          />

          {/* Search Panel (slide-in) */}
          {searchOpen && (
            <SearchPanel
              roomId={roomId}
              isHost={isHost}
              onSelectTrack={handleSelectTrack}
              onAddToQueue={handleAddToQueue}
              onClose={() => setSearchOpen(false)}
            />
          )}
        </div>

        {/* Right: Queue + Chat tabs */}
        <div className="w-80 border-l border-gray-800 flex flex-col shrink-0">
          {/* Tab Bar */}
          <div className="flex border-b border-gray-800 shrink-0">
            {["queue", "chat"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActivePanel(tab)}
                className={`flex-1 py-3 text-sm font-semibold capitalize transition
                  ${activePanel === tab
                    ? "text-indigo-400 border-b-2 border-indigo-400"
                    : "text-gray-500 hover:text-gray-300"
                  }`}
              >
                {tab === "queue" ? `Queue (${queue.length})` : "Chat"}
              </button>
            ))}
          </div>

          {activePanel === "queue" ? (
            <QueuePanel
              queue={queue}
              isHost={isHost}
              roomId={roomId}
              onRemove={(queueId) => removeFromQueue(roomId, queueId)}
              onReorder={(q) => reorderQueue(roomId, q)}
            />
          ) : (
            <ChatPanel
              roomId={roomId}
              username={username}
              onSend={(msg) => sendMessage(roomId, msg)}
            />
          )}
        </div>
      </div>

      {/* Hidden YouTube IFrame player */}
      <div id="yt-player" className="absolute -top-96 -left-96 w-0 h-0 overflow-hidden" />

      {/* Hidden HTML5 Audio for uploaded files */}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => isHost && setCurrentTime(e.target.currentTime)}
        onEnded={() => isHost && handleSkip()}
      />
    </div>
  );
}
