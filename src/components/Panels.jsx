/**
 * QueuePanel — SyncWave
 * Displays the room queue. Host can remove or reorder.
 */
export function QueuePanel({ queue, isHost, onRemove, onReorder }) {
  const moveUp = (index) => {
    if (index === 0) return;
    const q = [...queue];
    [q[index - 1], q[index]] = [q[index], q[index - 1]];
    onReorder(q);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {queue.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-2 p-8 text-center">
          <span className="text-4xl">📋</span>
          <p className="text-sm">Queue is empty</p>
          <p className="text-xs">{isHost ? "Search for songs to add" : "Ask the host to add songs"}</p>
        </div>
      ) : (
        <div className="p-3 space-y-1">
          {queue.map((track, i) => (
            <div key={track.queueId} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-800/60 group transition">
              <span className="text-gray-600 text-xs w-4 shrink-0">{i + 1}</span>
              {track.thumbnail && (
                <img src={track.thumbnail} alt="" className="w-9 h-7 object-cover rounded shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white truncate">{track.title}</p>
                <p className="text-xs text-gray-600 truncate">by {track.addedBy}</p>
              </div>
              {isHost && (
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 shrink-0">
                  <button onClick={() => moveUp(i)} className="text-gray-500 hover:text-white text-xs p-1" title="Move up">↑</button>
                  <button onClick={() => onRemove(track.queueId)} className="text-gray-500 hover:text-red-400 text-xs p-1" title="Remove">✕</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

/**
 * ChatPanel — SyncWave
 */
import { useState, useEffect, useRef } from "react";
import { useAppStore } from "../store/useAppStore";

export function ChatPanel({ onSend }) {
  const messages = useAppStore((s) => s.messages);
  const username = useAppStore((s) => s.username);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const msg = input.trim();
    if (!msg) return;
    onSend(msg);
    setInput("");
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-gray-600 text-sm text-center mt-8">No messages yet. Say hi! 👋</p>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`text-sm ${msg.isSystem ? "text-center" : ""}`}>
            {msg.isSystem ? (
              <span className="text-gray-600 text-xs italic">{msg.message}</span>
            ) : (
              <>
                <span className={`font-semibold ${msg.username === username ? "text-indigo-400" : "text-emerald-400"}`}>
                  {msg.username}
                </span>
                <span className="text-gray-400 ml-2">{msg.message}</span>
                <span className="text-gray-700 ml-2 text-xs">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-800 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type a message..."
          maxLength={500}
          className="flex-1 bg-gray-800 text-white text-sm placeholder-gray-600 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <button
          onClick={handleSend}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-3 py-2 rounded-xl transition"
        >
          Send
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

/**
 * MembersBar — shows member avatars in the header
 */
export function MembersBar({ members }) {
  return (
    <div className="flex items-center gap-1">
      {members.slice(0, 5).map((m, i) => (
        <div
          key={i}
          title={`${m.username}${m.isHost ? " (host)" : ""}`}
          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
            ${m.isHost ? "bg-indigo-600 ring-2 ring-indigo-400" : "bg-gray-700"}`}
        >
          {m.username[0].toUpperCase()}
        </div>
      ))}
      {members.length > 5 && (
        <span className="text-xs text-gray-500 ml-1">+{members.length - 5}</span>
      )}
    </div>
  );
}

// Re-export defaults for named imports in Room.jsx
export default QueuePanel;
