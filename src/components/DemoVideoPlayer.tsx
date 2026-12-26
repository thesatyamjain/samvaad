"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize2 } from "lucide-react";

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          width?: string | number;
          height?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayer }) => void;
            onStateChange?: (e: { data: number }) => void;
          };
        }
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function DemoVideoPlayer({ videoId }: { videoId: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);

  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Initialize YT.Player only once per videoId
  useEffect(() => {
    let mounted = true;

    const initPlayer = () => {
      if (!mounted || !mountRef.current || !window.YT?.Player) return;
      playerRef.current = new window.YT.Player(mountRef.current, {
        width: "100%",
        height: "100%",
        videoId,
        playerVars: {
          controls: 0,
          disablekb: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          playsinline: 1,
        },
        events: {
          onReady: (e) => {
            if (!mounted) return;
            setReady(true);
            setDuration(e.target.getDuration() || 0);
          },
          onStateChange: (e) => {
            if (!mounted) return;
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
            if (e.data === 1) {
              setPlaying(true);
              setDuration(playerRef.current?.getDuration() || 0);
            } else if (e.data === 2 || e.data === 0) {
              setPlaying(false);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        initPlayer();
      };
      if (
        !document.querySelector(
          'script[src="https://www.youtube.com/iframe_api"]'
        )
      ) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
    }

    return () => {
      mounted = false;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [videoId]);

  // Poll playback time only while playing
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (playerRef.current) {
        setCurrentTime(playerRef.current.getCurrentTime() || 0);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [playing]);

  const togglePlay = () => {
    if (!playerRef.current || !ready) return;
    if (playing) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  };

  const toggleMute = () => {
    if (!playerRef.current || !ready) return;
    if (muted) {
      playerRef.current.unMute();
      setMuted(false);
    } else {
      playerRef.current.mute();
      setMuted(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCurrentTime(val);
    playerRef.current?.seekTo(val, true);
  };

  const handleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void containerRef.current.requestFullscreen();
    }
  };

  return (
    <div ref={containerRef} className="space-y-3">
      {/* Video Frame with pointer-events blocked so YouTube share/copy UI cannot be clicked */}
      <div
        onClick={togglePlay}
        onContextMenu={(e) => e.preventDefault()}
        className="relative w-full aspect-video rounded-[var(--radius-part)] overflow-hidden border border-[var(--color-rule)] bg-black cursor-pointer select-none"
      >
        <div className="absolute inset-0 w-full h-full pointer-events-none">
          <div ref={mountRef} className="w-full h-full" />
        </div>

        {/* Center Play Overlay when paused */}
        {!playing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-opacity">
            <div className="h-14 w-14 rounded-full bg-[var(--color-accent)] text-white flex items-center justify-center shadow-lg">
              <Play className="h-6 w-6 ml-0.5" strokeWidth={2} />
            </div>
          </div>
        )}
      </div>

      {/* Custom Samvaad Transport Controls */}
      <div className="p-3 rounded-[var(--radius-part)] border border-[var(--color-rule)] bg-[var(--color-paper)] flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          disabled={!ready}
          aria-label={playing ? "Pause demo" : "Play demo"}
          className="h-9 w-9 rounded-[var(--radius-part)] bg-[var(--color-accent)] text-white flex items-center justify-center shrink-0 disabled:opacity-40 cursor-pointer"
        >
          {playing ? (
            <Pause className="h-4 w-4" strokeWidth={2} />
          ) : (
            <Play className="h-4 w-4 ml-0.5" strokeWidth={2} />
          )}
        </button>

        <span className="text-xs font-mono-tech text-[var(--color-muted)] shrink-0 w-20">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.5}
          value={currentTime}
          onChange={handleSeek}
          disabled={!ready}
          aria-label="Seek demo video"
          className="ribbon-fader flex-1"
        />

        <button
          type="button"
          onClick={toggleMute}
          disabled={!ready}
          aria-label={muted ? "Unmute" : "Mute"}
          className="h-9 w-9 rounded-[var(--radius-part)] border border-[var(--color-rule)] text-[var(--color-ink-2)] flex items-center justify-center shrink-0 cursor-pointer"
        >
          {muted ? (
            <VolumeX className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <Volume2 className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>

        <button
          type="button"
          onClick={handleFullscreen}
          aria-label="Fullscreen"
          className="h-9 w-9 rounded-[var(--radius-part)] border border-[var(--color-rule)] text-[var(--color-ink-2)] flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Maximize2 className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
