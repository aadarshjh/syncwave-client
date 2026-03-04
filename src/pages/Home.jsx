/**
 * Home Page — SyncWave
 * Username entry + Create Room / Join Room
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";
import { createRoom, getRoom } from "../utils/api";

export default function Home() {
  const navigate = useNavigate();
  const { username, setUsername } = useAppStore();

  const [nameInput, setNameInput] = useState(username);
  const [roomCode, setRoomCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validateName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) { setError("Enter a username first"); return null; }
    if (trimmed.length < 2) { setError("Username must be at least 2 characters"); return null; }
    setUsername(trimmed);
    return trimmed;
  };

  const handleCreate = async () => {
    const name = validateName();
    if (!name) return;
    setLoading(true);
    setError("");
    try {
      const { roomId, hostToken } = await createRoom(name);
      // Store hostToken so we can rejoin as host
      sessionStorage.setItem(`ht_${roomId}`, hostToken);
      navigate(`/room/${roomId}`, { state: { hostToken } });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    const name = validateName();
    if (!name) return;
    const code = roomCode.trim().toUpperCase();
    if (!code) { setError("Enter a room code"); return; }
    setLoading(true);
    setError("");
    try {
      await getRoom(code); // Verify it exists
      navigate(`/room/${code}`);
    } catch (e) {
      setError("Room not found. Check the code and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-4xl">🎵</span>
            <h1 className="text-4xl font-bold text-white tracking-tight">SyncWave</h1>
          </div>
          <p className="text-gray-400 text-sm">Listen together, in real time.</p>
        </div>

        {/* Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-6">
          {/* Username */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Your Name
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Enter username..."
              maxLength={24}
              className="w-full bg-gray-800 text-white placeholder-gray-500 border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          {/* Divider */}
          <div className="border-t border-gray-800" />

          {/* Create Room */}
          <button
            onClick={handleCreate}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2"
          >
            <span>🎤</span>
            {loading ? "Creating..." : "Create a Room"}
          </button>

          {/* OR */}
          <div className="flex items-center gap-3 text-gray-600 text-sm">
            <div className="flex-1 border-t border-gray-800" />
            <span>or join existing</span>
            <div className="flex-1 border-t border-gray-800" />
          </div>

          {/* Join Room */}
          <div className="flex gap-2">
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
              placeholder="Room code..."
              maxLength={6}
              className="flex-1 bg-gray-800 text-white placeholder-gray-500 border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition font-mono uppercase tracking-widest"
            />
            <button
              onClick={handleJoin}
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold px-5 rounded-xl transition"
            >
              Join
            </button>
          </div>

          {/* Error */}
          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          No account needed · Free · Open source
        </p>
      </div>
    </div>
  );
}
