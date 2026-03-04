/**
 * useYouTubePlayer — SyncWave
 *
 * Manages the YouTube IFrame Player lifecycle.
 * The player is hidden in a portal div; audio/video is extracted via iframe.
 *
 * Key behaviors:
 *  - Host: player is fully interactive → events fire → emitted via Socket.IO
 *  - Guest: player is programmatically controlled via incoming socket events
 *
 * YouTube IFrame API docs: https://developers.google.com/youtube/iframe_api_reference
 */

import { useEffect, useRef, useCallback } from "react";

const YT_API_SCRIPT_ID = "yt-iframe-api";

// Load YouTube IFrame API once
function loadYouTubeAPI() {
  if (document.getElementById(YT_API_SCRIPT_ID)) return;
  const tag = document.createElement("script");
  tag.id = YT_API_SCRIPT_ID;
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
}

export function useYouTubePlayer({ containerId, onReady, onStateChange, onTimeUpdate }) {
  const playerRef = useRef(null);
  const timeUpdateRef = useRef(null);

  useEffect(() => {
    loadYouTubeAPI();

    // YT.Player is created once the API fires onYouTubeIframeAPIReady
    const initPlayer = () => {
      playerRef.current = new window.YT.Player(containerId, {
        height: "0",         // Hidden — audio only
        width: "0",
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            onReady?.(e.target);
          },
          onStateChange: (e) => {
            onStateChange?.(e.data);

            // Start polling for time updates when playing
            if (e.data === window.YT.PlayerState.PLAYING) {
              clearInterval(timeUpdateRef.current);
              timeUpdateRef.current = setInterval(() => {
                const t = playerRef.current?.getCurrentTime?.() || 0;
                onTimeUpdate?.(t);
              }, 1000);
            } else {
              clearInterval(timeUpdateRef.current);
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      clearInterval(timeUpdateRef.current);
      playerRef.current?.destroy?.();
      playerRef.current = null;
    };
  }, [containerId]);

  // ── Control Methods ──────────────────────────────────────────────────────

  const loadVideo = useCallback((videoId) => {
    playerRef.current?.loadVideoById(videoId);
  }, []);

  const playVideo = useCallback(() => {
    playerRef.current?.playVideo();
  }, []);

  const pauseVideo = useCallback(() => {
    playerRef.current?.pauseVideo();
  }, []);

  const seekTo = useCallback((seconds) => {
    playerRef.current?.seekTo(seconds, true);
  }, []);

  const getCurrentTime = useCallback(() => {
    return playerRef.current?.getCurrentTime?.() || 0;
  }, []);

  const setVolume = useCallback((vol) => {
    playerRef.current?.setVolume(vol); // 0–100
  }, []);

  return { loadVideo, playVideo, pauseVideo, seekTo, getCurrentTime, setVolume };
}
