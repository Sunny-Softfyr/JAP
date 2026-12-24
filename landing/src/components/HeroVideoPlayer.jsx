import { useCallback, useEffect, useRef, useState } from "react";
import {
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

const YOUTUBE_VIDEO_ID = "TzQe7FnZhc4";

let ytApiPromise = null;

function loadYouTubeIframeAPI() {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.YT && typeof window.YT.Player === "function") {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") {
        try {
          prevReady();
        } catch {
          // ignore previous callback errors
        }
      }
      resolve(window.YT);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

function formatTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  const paddedSecs = secs < 10 ? `0${secs}` : `${secs}`;
  if (hours > 0) {
    const paddedMins = mins < 10 ? `0${mins}` : `${mins}`;
    return `${hours}:${paddedMins}:${paddedSecs}`;
  }
  return `${mins}:${paddedSecs}`;
}

export default function HeroVideoPlayer() {
  const containerRef = useRef(null);
  const inlineHostRef = useRef(null);
  const inlinePlayerRef = useRef(null);
  const popupHostRef = useRef(null);
  const popupPlayerRef = useRef(null);
  const progressBarRef = useRef(null);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  const [showControls, setShowControls] = useState(false);
  const [isHoveringControls, setIsHoveringControls] = useState(false);
  const [stateFlash, setStateFlash] = useState(null); // { key: number, type: "play" | "pause" }

  const flashTimerRef = useRef(null);
  const hideControlsTimerRef = useRef(null);
  const hasPlayedOnceRef = useRef(false);

  // Track native fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  // Initialize hero YouTube player using YouTube IFrame Player API
  useEffect(() => {
    let mounted = true;

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (!mounted || !inlineHostRef.current) return;

        const player = new YT.Player(inlineHostRef.current, {
          width: "100%",
          height: "100%",
          videoId: YOUTUBE_VIDEO_ID,
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            loop: 1,
            playlist: YOUTUBE_VIDEO_ID,
            rel: 0,
            playsinline: 1,
            modestbranding: 1,
            iv_load_policy: 3,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (!mounted) return;
              setIsReady(true);
              try {
                const dur = event.target.getDuration?.();
                if (Number.isFinite(dur) && dur > 0) setDuration(dur);
                event.target.mute();
                event.target.playVideo();
              } catch {
                // ignore
              }
            },
            onStateChange: (event) => {
              if (!mounted) return;
              const state = event.data;
              if (state === YT.PlayerState.PLAYING) {
                setIsPlaying(true);
                setIsPaused(false);
                setIsBuffering(false);
                try {
                  const dur = event.target.getDuration?.();
                  if (Number.isFinite(dur) && dur > 0) setDuration(dur);
                } catch {
                  // ignore
                }
                if (hasPlayedOnceRef.current) {
                  setStateFlash({ key: Date.now(), type: "play" });
                  if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
                  flashTimerRef.current = setTimeout(() => setStateFlash(null), 550);
                }
                hasPlayedOnceRef.current = true;
              } else if (state === YT.PlayerState.PAUSED) {
                setIsPlaying(false);
                setIsPaused(true);
                setIsBuffering(false);
                hasPlayedOnceRef.current = true;
                setStateFlash({ key: Date.now(), type: "pause" });
                if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
                flashTimerRef.current = setTimeout(() => setStateFlash(null), 550);
              } else if (state === YT.PlayerState.BUFFERING) {
                setIsBuffering(true);
              } else if (state === YT.PlayerState.ENDED) {
                setIsPlaying(false);
                try {
                  event.target.playVideo();
                } catch {
                  // ignore
                }
              }
            },
          },
        });

        inlinePlayerRef.current = player;
      })
      .catch(() => {
        if (mounted) setIsBuffering(false);
      });

    return () => {
      mounted = false;
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      if (hideControlsTimerRef.current) clearTimeout(hideControlsTimerRef.current);
      if (inlinePlayerRef.current) {
        try {
          inlinePlayerRef.current.destroy();
        } catch {
          // ignore
        }
        inlinePlayerRef.current = null;
      }
    };
  }, []);

  // Poll real playback time & duration from the YouTube player
  useEffect(() => {
    if (!isReady || isSeeking) return undefined;

    const syncProgress = () => {
      const player = inlinePlayerRef.current;
      if (!player) return;
      try {
        const cur = player.getCurrentTime?.();
        const dur = player.getDuration?.();
        if (Number.isFinite(cur) && cur >= 0) setCurrentTime(cur);
        if (Number.isFinite(dur) && dur > 0) setDuration(dur);
      } catch {
        // ignore
      }
    };

    syncProgress();
    const interval = setInterval(syncProgress, 250);
    return () => clearInterval(interval);
  }, [isReady, isSeeking, isPlaying]);

  const scheduleHideControls = useCallback(() => {
    if (hideControlsTimerRef.current) clearTimeout(hideControlsTimerRef.current);
    hideControlsTimerRef.current = setTimeout(() => {
      if (!isHoveringControls && isPlaying) {
        setShowControls(false);
      }
    }, 2600);
  }, [isHoveringControls, isPlaying]);

  const handleContainerPointerMove = () => {
    setShowControls(true);
    scheduleHideControls();
  };

  const handleContainerMouseLeave = () => {
    if (hideControlsTimerRef.current) clearTimeout(hideControlsTimerRef.current);
    if (isPlaying && !isHoveringControls) {
      setShowControls(false);
    }
  };

  const handleTogglePlayPause = (e) => {
    e?.stopPropagation?.();
    const player = inlinePlayerRef.current;
    if (!player) return;
    try {
      const state = player.getPlayerState?.();
      if (state === window.YT?.PlayerState?.PLAYING) {
        player.pauseVideo?.();
      } else {
        player.playVideo?.();
      }
    } catch {
      // ignore
    }
    setShowControls(true);
    scheduleHideControls();
  };

  const handleToggleMute = (e) => {
    e?.stopPropagation?.();
    const player = inlinePlayerRef.current;
    if (!player) return;

    try {
      if (isMuted) {
        player.unMute?.();
        player.setVolume?.(100);
        player.playVideo?.();
        setIsMuted(false);
      } else {
        player.mute?.();
        setIsMuted(true);
      }
    } catch {
      // ignore player API errors
    }
    setShowControls(true);
    scheduleHideControls();
  };

  const handleToggleFullscreen = (e) => {
    e?.stopPropagation?.();
    const el = containerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen?.();
      } else {
        el.requestFullscreen?.();
      }
    } catch {
      // ignore fullscreen API errors
    }
  };

  const seekToRatio = useCallback(
    (clientX) => {
      const bar = progressBarRef.current;
      const player = inlinePlayerRef.current;
      if (!bar || !player || !duration) return;
      const rect = bar.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const targetTime = ratio * duration;
      setCurrentTime(targetTime);
      try {
        player.seekTo?.(targetTime, true);
      } catch {
        // ignore
      }
    },
    [duration]
  );

  const handleProgressPointerDown = (e) => {
    e.stopPropagation();
    setIsSeeking(true);
    seekToRatio(e.clientX);

    const handleMove = (moveEvent) => {
      seekToRatio(moveEvent.clientX);
    };
    const handleUp = (upEvent) => {
      seekToRatio(upEvent.clientX);
      setIsSeeking(false);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const handleOpenPopup = (e) => {
    e?.stopPropagation?.();
    const player = inlinePlayerRef.current;
    if (player) {
      try {
        player.mute?.();
      } catch {
        // ignore
      }
    }
    setIsMuted(true);
    setIsPopupOpen(true);
  };

  const handleClosePopup = useCallback(() => {
    setIsPopupOpen(false);
    const player = inlinePlayerRef.current;
    if (player) {
      try {
        player.mute?.();
        player.playVideo?.();
      } catch {
        // ignore
      }
    }
    setIsMuted(true);
  }, []);

  // Initialize popup player with sound and native YouTube controls when modal opens
  useEffect(() => {
    if (!isPopupOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        handleClosePopup();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    let mounted = true;
    loadYouTubeIframeAPI()
      .then((YT) => {
        if (!mounted || !popupHostRef.current) return;
        const popupPlayer = new YT.Player(popupHostRef.current, {
          width: "100%",
          height: "100%",
          videoId: YOUTUBE_VIDEO_ID,
          playerVars: {
            autoplay: 1,
            mute: 0,
            controls: 1,
            rel: 0,
            playsinline: 1,
            modestbranding: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (!mounted) return;
              try {
                event.target.unMute?.();
                event.target.setVolume?.(100);
                event.target.playVideo?.();
              } catch {
                // ignore
              }
            },
          },
        });
        popupPlayerRef.current = popupPlayer;
      })
      .catch(() => {
        // ignore
      });

    return () => {
      mounted = false;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (popupPlayerRef.current) {
        try {
          popupPlayerRef.current.stopVideo?.();
          popupPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        popupPlayerRef.current = null;
      }
    };
  }, [isPopupOpen, handleClosePopup]);

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const controlsVisible = showControls || isPaused || isHoveringControls;

  return (
    <>
      <style>{`
        .jap-hero-yt-frame-wrap {
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        .jap-hero-yt-frame-wrap iframe {
          width: 100% !important;
          height: 100% !important;
          border: 0;
          display: block;
          pointer-events: none;
        }
        @keyframes japYtPulseFade {
          0% {
            opacity: 0.92;
            transform: translate(-50%, -50%) scale(0.82);
          }
          45% {
            opacity: 0.95;
            transform: translate(-50%, -50%) scale(1.04);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(1.22);
          }
        }
        @keyframes japYtSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .jap-yt-spin {
          animation: japYtSpin 0.85s linear infinite;
        }
        .jap-yt-state-flash {
          position: absolute;
          top: 50%;
          left: 50%;
          z-index: 20;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: rgba(15, 23, 42, 0.72);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          animation: japYtPulseFade 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .jap-hero-top-btn {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.3);
          background: rgba(15, 15, 15, 0.78);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
          transition: transform 0.15s ease, background-color 0.15s ease;
        }
        .jap-hero-top-btn:hover {
          background: rgba(15, 15, 15, 0.95);
          transform: scale(1.05);
        }
        .jap-yt-controls-bar {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 25;
          padding: 26px 14px 10px;
          background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.45) 55%, rgba(0, 0, 0, 0) 100%);
          display: flex;
          flex-direction: column;
          gap: 8px;
          transition: opacity 0.2s ease;
        }
        .jap-yt-progress-track {
          position: relative;
          width: 100%;
          height: 14px;
          display: flex;
          align-items: center;
          cursor: pointer;
          touch-action: none;
        }
        .jap-yt-progress-rail {
          position: relative;
          width: 100%;
          height: 4px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.28);
          overflow: visible;
          transition: height 0.12s ease;
        }
        .jap-yt-progress-track:hover .jap-yt-progress-rail {
          height: 6px;
        }
        .jap-yt-progress-fill {
          position: relative;
          height: 100%;
          border-radius: 999px;
          background: #ff0000;
        }
        .jap-yt-progress-thumb {
          position: absolute;
          right: -6px;
          top: 50%;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #ff0000;
          transform: translateY(-50%) scale(0);
          transition: transform 0.12s ease;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
        }
        .jap-yt-progress-track:hover .jap-yt-progress-thumb {
          transform: translateY(-50%) scale(1);
        }
        .jap-yt-ctrl-btn {
          background: transparent;
          border: none;
          color: #ffffff;
          padding: 4px 6px;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background-color 0.15s ease, transform 0.12s ease;
        }
        .jap-yt-ctrl-btn:hover {
          background: rgba(255, 255, 255, 0.14);
        }
        @media (hover: none), (max-width: 767px) {
          .jap-hero-top-btn {
            width: 32px;
            height: 32px;
          }
          .jap-hero-top-actions {
            top: 8px !important;
            right: 8px !important;
          }
          .jap-yt-controls-bar {
            opacity: 1 !important;
            padding: 18px 10px 8px;
            gap: 4px;
          }
        }
      `}</style>

      {/* Dark YouTube-Style Hero Player Container */}
      <div
        ref={containerRef}
        onClick={handleOpenPopup}
        onMouseEnter={handleContainerPointerMove}
        onMouseMove={handleContainerPointerMove}
        onMouseLeave={handleContainerMouseLeave}
        onTouchStart={handleContainerPointerMove}
        data-testid="hero-video-trigger"
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          aspectRatio: "16 / 9",
          borderRadius: 12,
          overflow: "hidden",
          background: "#0f0f0f",
          border: "1.5px solid #27272a",
          boxShadow: "0 8px 22px rgba(0, 0, 0, 0.22)",
          cursor: "pointer",
          boxSizing: "border-box",
        }}
      >
        {/* Full-Width 16:9 YouTube Player Frame */}
        <div
          className="jap-hero-yt-frame-wrap"
          style={{
            width: "100%",
            height: "100%",
            position: "relative",
          }}
        >
          <div ref={inlineHostRef} style={{ width: "100%", height: "100%" }} />
        </div>

        {/* Buffering Spinner */}
        {isBuffering && (
          <div
            aria-label="Loading video"
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 21,
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: "rgba(15, 15, 15, 0.72)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <Loader2 size={24} className="jap-yt-spin" />
          </div>
        )}

        {/* Centered Play Button when Paused */}
        {isPaused && !isBuffering && (
          <button
            type="button"
            onClick={handleTogglePlayPause}
            aria-label="Play video"
            data-testid="hero-video-center-play"
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 22,
              width: 64,
              height: 46,
              borderRadius: 12,
              border: "none",
              background: "rgba(255, 0, 0, 0.92)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 6px 20px rgba(0, 0, 0, 0.45)",
            }}
          >
            <Play size={24} fill="#ffffff" style={{ marginLeft: 2 }} />
          </button>
        )}

        {/* YouTube-style Play/Pause Transition Flash */}
        {stateFlash && !isPaused && (
          <div key={stateFlash.key} className="jap-yt-state-flash" aria-hidden="true">
            {stateFlash.type === "play" ? (
              <Play size={24} fill="#ffffff" style={{ marginLeft: 2 }} />
            ) : (
              <Pause size={24} fill="#ffffff" />
            )}
          </div>
        )}

        {/* Upper-Right Persistent Mute/Unmute Button */}
        <div
          className="jap-hero-top-actions"
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            zIndex: 26,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <button
            type="button"
            onClick={handleToggleMute}
            title={isMuted ? "Unmute video" : "Mute video"}
            aria-label={isMuted ? "Unmute video" : "Mute video"}
            data-testid="hero-video-mute-toggle"
            className="jap-hero-top-btn"
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>

        {/* Bottom YouTube-Style Control Bar */}
        <div
          className="jap-yt-controls-bar"
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={() => setIsHoveringControls(true)}
          onMouseLeave={() => {
            setIsHoveringControls(false);
            scheduleHideControls();
          }}
          style={{
            opacity: controlsVisible ? 1 : 0,
            pointerEvents: controlsVisible ? "auto" : "none",
          }}
        >
          {/* Progress Timeline / Seek Bar */}
          <div
            ref={progressBarRef}
            className="jap-yt-progress-track"
            onPointerDown={handleProgressPointerDown}
            role="slider"
            aria-label="Seek video"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration || 0)}
            aria-valuenow={Math.round(currentTime || 0)}
            data-testid="hero-video-progress"
          >
            <div className="jap-yt-progress-rail">
              <div
                className="jap-yt-progress-fill"
                style={{ width: `${progressPct}%` }}
              >
                <span className="jap-yt-progress-thumb" />
              </div>
            </div>
          </div>

          {/* Controls Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button
                type="button"
                className="jap-yt-ctrl-btn"
                onClick={handleTogglePlayPause}
                aria-label={isPlaying ? "Pause" : "Play"}
                title={isPlaying ? "Pause" : "Play"}
                data-testid="hero-video-play-toggle"
              >
                {isPlaying ? <Pause size={18} fill="#ffffff" /> : <Play size={18} fill="#ffffff" />}
              </button>

              <button
                type="button"
                className="jap-yt-ctrl-btn"
                onClick={handleToggleMute}
                aria-label={isMuted ? "Unmute" : "Mute"}
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>

              <span
                style={{
                  color: "#f1f5f9",
                  fontSize: "0.78rem",
                  fontWeight: 500,
                  fontVariantNumeric: "tabular-nums",
                  userSelect: "none",
                  marginLeft: 2,
                }}
              >
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <button
                type="button"
                className="jap-yt-ctrl-btn"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                data-testid="hero-video-expand"
              >
                {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Centered 16:9 Popup Video Modal */}
      {isPopupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="YouTube Video Player"
          data-testid="hero-video-modal"
          onClick={handleClosePopup}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 12000,
            background: "rgba(15, 23, 42, 0.82)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "clamp(12px, 3vw, 28px)",
            boxSizing: "border-box",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 960,
              background: "#000000",
              borderRadius: 14,
              overflow: "hidden",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.55)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
            }}
          >
            <button
              type="button"
              onClick={handleClosePopup}
              aria-label="Close video"
              data-testid="hero-video-modal-close"
              style={{
                position: "absolute",
                top: 10,
                right: 10,
                zIndex: 20,
                width: 36,
                height: 36,
                borderRadius: "50%",
                border: "2px solid #ffffff",
                background: "#15803D",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.45)",
              }}
            >
              <X size={18} strokeWidth={2.5} />
            </button>

            <div
              style={{
                width: "100%",
                aspectRatio: "16 / 9",
                background: "#000000",
              }}
            >
              <div
                ref={popupHostRef}
                style={{ width: "100%", height: "100%" }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Decorative horizontal golden/yellow divider with a centered YouTube logo badge.
 * Non-interactive visual frame used above and below the homepage hero video.
 */
export function YouTubeFrameDivider({ position = "top" }) {
  return (
    <>
      <style>{`
        @keyframes japYtBadgeGlide {
          0%, 100% {
            transform: translateX(calc(-50% - 14px));
          }
          50% {
            transform: translateX(calc(-50% + 14px));
          }
        }
        @keyframes japYtStreakFlow {
          0% {
            opacity: 0.45;
            transform: translateX(-8px);
          }
          50% {
            opacity: 1;
            transform: translateX(8px);
          }
          100% {
            opacity: 0.45;
            transform: translateX(-8px);
          }
        }
        .jap-yt-badge-motion {
          animation: japYtBadgeGlide 3.4s ease-in-out infinite;
          will-change: transform;
        }
        .jap-yt-streak-track {
          animation: japYtStreakFlow 2.2s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .jap-yt-badge-motion,
          .jap-yt-streak-track {
            animation: none !important;
          }
        }
      `}</style>
      <div
        aria-hidden="true"
        data-testid={`hero-youtube-divider-${position}`}
        className="jap-yt-badge-motion"
        style={{
          position: "absolute",
          left: "50%",
          ...(position === "top" ? { top: -16 } : { bottom: -16 }),
          transform: "translateX(-50%)",
          zIndex: 30,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          pointerEvents: "none",
          userSelect: "none",
          maxWidth: "calc(100% - 16px)",
        }}
      >
        {/* Left subtle motion streak + chevrons */}
        <div
          className="jap-yt-streak-track"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span
            style={{
              width: 34,
              height: 2,
              borderRadius: 999,
              background: "linear-gradient(90deg, rgba(251, 191, 36, 0) 0%, #fbbf24 100%)",
              boxShadow: "0 0 8px rgba(251, 191, 36, 0.7)",
            }}
          />
          <span style={{ color: "#fde047", fontSize: 13, fontWeight: 900, lineHeight: 1, textShadow: "0 0 8px rgba(251, 191, 36, 0.85)" }}>
            »
          </span>
        </div>

        {/* Centered YouTube logo badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: "#ffffff",
            border: "2px solid #ffffff",
            borderRadius: 999,
            padding: "4px 13px",
            boxShadow: "0 3px 12px rgba(0, 0, 0, 0.25), 0 0 12px rgba(254, 240, 138, 0.45)",
          }}
        >
          <svg
            width="22"
            height="16"
            viewBox="0 0 24 17"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M23.5 2.66A3.01 3.01 0 0 0 21.38.53C19.5 0 12 0 12 0S4.5 0 2.62.53A3.01 3.01 0 0 0 .5 2.66C0 4.55 0 8.5 0 8.5s0 3.95.5 5.84a3.01 3.01 0 0 0 2.12 2.13C4.5 17 12 17 12 17s7.5 0 9.38-.53a3.01 3.01 0 0 0 2.12-2.13C24 12.45 24 8.5 24 8.5s0-3.95-.5-5.84Z"
              fill="#FF0000"
            />
            <path d="M9.6 12.14 15.84 8.5 9.6 4.86v7.28Z" fill="#FFFFFF" />
          </svg>
          <span
            style={{
              color: "#0f0f0f",
              fontSize: 13.5,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1,
              fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
            }}
          >
            YouTube
          </span>
        </div>

        {/* Right subtle motion streak + chevrons */}
        <div
          className="jap-yt-streak-track"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span style={{ color: "#fde047", fontSize: 13, fontWeight: 900, lineHeight: 1, textShadow: "0 0 8px rgba(251, 191, 36, 0.85)" }}>
            »
          </span>
          <span
            style={{
              width: 34,
              height: 2,
              borderRadius: 999,
              background: "linear-gradient(90deg, #fbbf24 0%, rgba(251, 191, 36, 0) 100%)",
              boxShadow: "0 0 8px rgba(251, 191, 36, 0.7)",
            }}
          />
        </div>
      </div>
    </>
  );
}
