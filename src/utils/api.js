/**
 * API Utility — SyncWave
 * REST calls to the Express backend
 */

const BASE_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:4000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

/** Create a new room. Returns { roomId, hostToken } */
export async function createRoom(username) {
  return request("/api/rooms", {
    method: "POST",
    body: JSON.stringify({ username }),
  });
}

/** Verify a room exists. Returns room metadata or throws. */
export async function getRoom(roomId) {
  return request(`/api/rooms/${roomId}`);
}

/**
 * Upload an audio file to Firebase Storage via the backend.
 * Returns { url, filename, size }
 */
export async function uploadAudio(file, onProgress) {
  const formData = new FormData();
  formData.append("audio", file);

  // Using XMLHttpRequest for progress tracking
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE_URL}/api/upload`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };

    xhr.onload = () => {
      if (xhr.status === 200) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        reject(new Error("Upload failed"));
      }
    };

    xhr.onerror = () => reject(new Error("Upload failed"));
    xhr.send(formData);
  });
}
