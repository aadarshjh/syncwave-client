/**
 * SearchPanel — SyncWave
 * YouTube search + local file upload.
 * Host can play a result immediately or add to queue.
 */

import { useState, useRef } from "react";
import { searchYouTube, formatDuration } from "../utils/youtube";
import { uploadAudio } from "../utils/api";

export default function SearchPanel({ isHost, onSelectTrack, onAddToQueue, onClose }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    try {
      const tracks = await searchYouTube(query);
      setResults(tracks);
    } catch (e) {
      setError("Search failed. Check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadProgress(0);
    setError("");
    try {
      const { url } = await uploadAudio(file, setUploadProgress);
      const track = {
        id: url,
        title: file.name.replace(/\.[^.]+$/, ""),
        artist: "Local File",
        thumbnail: null,
        source: "upload",
        url,
        duration: 0,
      };
      onSelectTrack(track);
    } catch (e) {
      setError("Upload failed. File may be too large (max 50MB).");
    } finally {
      setUploadProgress(null);
    }
  };

  return (
    <div className="flex-1 border-t border-gray-800 bg-gray-950 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <h3 className="font-semibold text-white">Search Music</h3>
        <div className="flex gap-2">
          {/* Upload Button */}
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition"
          >
            📁 Upload File
          </button>
          <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={handleUpload} />
          <button onClick={onClose} className="text-gray-500 hover:text-white transition">✕</button>
        </div>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="px-6 py-4 flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search YouTube music..."
          className="flex-1 bg-gray-800 text-white placeholder-gray-500 border border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 transition"
        >
          {loading ? "..." : "Search"}
        </button>
      </form>

      {/* Upload Progress */}
      {uploadProgress !== null && (
        <div className="px-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-gray-700 rounded-full">
              <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
            </div>
            <span className="text-xs text-gray-400">{uploadProgress}%</span>
          </div>
        </div>
      )}

      {/* Error */}
      {error && <p className="px-6 text-red-400 text-sm">{error}</p>}

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-2">
        {results.map((track) => (
          <div key={track.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-800/60 group transition">
            {/* Thumbnail */}
            <img
              src={track.thumbnail}
              alt={track.title}
              className="w-12 h-9 object-cover rounded-lg shrink-0"
            />
            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{track.title}</p>
              <p className="text-xs text-gray-500 truncate">{track.artist}</p>
            </div>
            {/* Duration */}
            <span className="text-xs text-gray-600 shrink-0">{formatDuration(track.duration)}</span>
            {/* Actions */}
            {isHost && (
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition shrink-0">
                <button
                  onClick={() => onSelectTrack(track)}
                  title="Play now"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-2 py-1 rounded-lg"
                >
                  ▶
                </button>
                <button
                  onClick={() => onAddToQueue(track)}
                  title="Add to queue"
                  className="bg-gray-700 hover:bg-gray-600 text-white text-xs px-2 py-1 rounded-lg"
                >
                  +
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
