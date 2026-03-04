/**
 * MusicPlayer Component — SyncWave
 * Shows album art, title, progress bar, and playback controls.
 * Host sees interactive controls; guests see a locked player.
 */

import { formatDuration } from "../utils/youtube";

export default function MusicPlayer({
  track, isPlaying, currentTime, volume,
  isHost, onPlay, onPause, onSeek, onSkip,
  onVolumeChange, onSearchOpen, onSyncRequest,
}) {
  const duration = track?.duration || 0;
  const progress = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 gap-6">

      {/* Album Art */}
      <div className="w-64 h-64 rounded-2xl overflow-hidden shadow-2xl bg-gray-800 flex items-center justify-center">
        {track?.thumbnail ? (
          <img src={track.thumbnail} alt={track.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-6xl">🎵</span>
        )}
      </div>

      {/* Track Info */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-white truncate max-w-xs">
          {track?.title || "No track selected"}
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          {track?.artist || (isHost ? "Search for a song to get started" : "Waiting for host...")}
        </p>
        {!isHost && (
          <span className="inline-flex items-center gap-1 text-xs text-indigo-400 mt-1 bg-indigo-900/30 px-2 py-0.5 rounded-full">
            👂 Listening mode
          </span>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-sm">
        <div
          className={`relative h-2 bg-gray-700 rounded-full cursor-pointer group ${!isHost && "cursor-default"}`}
          onClick={(e) => {
            if (!isHost || !duration) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = (e.clientX - rect.left) / rect.width;
            onSeek(ratio * duration);
          }}
        >
          <div
            className="h-full bg-indigo-500 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
          {isHost && (
            <div
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 transition"
              style={{ left: `calc(${progress}% - 8px)` }}
            />
          )}
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{formatDuration(currentTime)}</span>
          <span>{formatDuration(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6">
        {/* Sync button (guests) */}
        {!isHost && (
          <button
            onClick={onSyncRequest}
            title="Re-sync with host"
            className="text-gray-500 hover:text-indigo-400 transition text-lg"
          >
            🔄
          </button>
        )}

        {/* Play / Pause */}
        <button
          onClick={isPlaying ? onPause : onPlay}
          disabled={!isHost}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition
            ${isHost
              ? "bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-900/50"
              : "bg-gray-700 cursor-not-allowed opacity-60"
            }`}
        >
          {isPlaying ? "⏸" : "▶️"}
        </button>

        {/* Skip */}
        <button
          onClick={onSkip}
          disabled={!isHost}
          title="Skip to next"
          className={`text-2xl transition ${isHost ? "hover:text-white text-gray-400" : "text-gray-700 cursor-not-allowed"}`}
        >
          ⏭
        </button>
      </div>

      {/* Volume + Actions */}
      <div className="flex items-center gap-4 w-full max-w-sm">
        <span className="text-gray-500 text-sm">🔊</span>
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          className="flex-1 accent-indigo-500"
        />
        <span className="text-gray-500 text-xs w-8 text-right">{volume}%</span>
      </div>

      {/* Action Buttons */}
      {isHost && (
        <div className="flex gap-3">
          <button
            onClick={onSearchOpen}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 rounded-xl px-4 py-2 text-sm text-gray-300 transition"
          >
            🔍 Search Songs
          </button>
        </div>
      )}
    </div>
  );
}
