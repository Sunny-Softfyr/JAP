import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, ThumbsUp } from "lucide-react";
import {
  formatLikeCount,
  getTotalLikeCount,
  readUserLikes,
  writeUserLikes,
} from "../utils/likeCounter.js";

const HEART_COLORS = ["#16a34a", "#22c55e", "#15803d", "#4ade80"];

export default function FloatingLikeButton() {
  const [userLikes, setUserLikes] = useState(() => readUserLikes());
  const [hearts, setHearts] = useState([]);
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const particleSeqRef = useRef(0);
  const cleanupTimersRef = useRef(new Map());

  const totalLikes = getTotalLikeCount(userLikes);
  const formattedLikes = formatLikeCount(totalLikes);

  useEffect(() => {
    const timers = cleanupTimersRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const removeHeart = useCallback((id) => {
    const timerId = cleanupTimersRef.current.get(id);
    if (timerId) {
      clearTimeout(timerId);
      cleanupTimersRef.current.delete(id);
    }
    setHearts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const spawnHeartBatch = useCallback(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReducedMotion) return;

    const count = Math.random() < 0.5 ? 5 : 6;
    const batch = [];
    // Distribute hearts across rightward-fanned lanes so none clip off the left viewport edge
    const laneSteps = count === 5 ? [4, 34, 68, 104, 142] : [-4, 24, 54, 86, 120, 154];
    for (let i = 0; i < count; i += 1) {
      particleSeqRef.current += 1;
      const id = particleSeqRef.current;
      const startX = Math.round(14 + (i % 3) * 14 + (Math.random() - 0.5) * 8);
      const startY = Math.round(-6 + (i % 2) * 16 + (Math.random() - 0.5) * 6);
      const jitterX = Math.round((Math.random() - 0.5) * 16);
      const dx = laneSteps[i] + jitterX;
      const midX = Math.round(dx * 0.42 + (i % 2 === 0 ? 18 : -10));
      const dy = -Math.round(170 + (i % 3) * 32 + Math.random() * 44); // -170px to -278px
      const midY = Math.round(dy * 0.46);
      const scale = Number((0.92 + Math.random() * 0.38).toFixed(2));
      const delay = i * 115;
      const color = HEART_COLORS[i % HEART_COLORS.length];

      batch.push({ id, startX, startY, dx, midX, dy, midY, scale, delay, color });

      const fallbackTimer = setTimeout(() => {
        removeHeart(id);
      }, 2950 + delay);
      cleanupTimersRef.current.set(id, fallbackTimer);
    }

    setHearts((prev) => [...prev, ...batch]);
  }, [removeHeart]);

  // Decorative auto-trigger: once on mount/reload, then every 5–10s while open (never modifies likes/localStorage)
  useEffect(() => {
    let cancelled = false;
    let autoTimerId = null;

    spawnHeartBatch();

    const scheduleNext = () => {
      if (cancelled) return;
      const nextDelayMs = 5000 + Math.floor(Math.random() * 5001); // 5000–10000ms
      autoTimerId = setTimeout(() => {
        if (cancelled) return;
        spawnHeartBatch();
        scheduleNext();
      }, nextDelayMs);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      if (autoTimerId) clearTimeout(autoTimerId);
    };
  }, [spawnHeartBatch]);

  const handleLikeClick = () => {
    setUserLikes((prev) => {
      const next = prev + 1;
      writeUserLikes(next);
      return next;
    });

    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 160);

    spawnHeartBatch();
  };

  return (
    <>
      <style>{`
        .jap-like-float-wrap {
          position: fixed;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          z-index: 999;
          display: flex;
          align-items: center;
          user-select: none;
        }
        .jap-like-float-btn {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          border: 1.5px solid rgba(255, 255, 255, 0.28);
          background: linear-gradient(145deg, #0d7a47 0%, #075B35 100%);
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          cursor: pointer;
          position: relative;
          box-shadow: 0 8px 22px rgba(7, 91, 53, 0.38);
          transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, filter 0.2s ease;
          -webkit-tap-highlight-color: transparent;
          padding: 0;
        }
        .jap-like-float-btn:hover {
          transform: scale(1.06);
          box-shadow: 0 10px 26px rgba(7, 91, 53, 0.48);
          filter: brightness(1.05);
        }
        .jap-like-float-btn[data-pressed="true"] {
          transform: scale(0.93);
        }
        .jap-like-count-text {
          font-size: 11px;
          font-weight: 800;
          line-height: 1;
          color: #ffffff;
          letter-spacing: 0.01em;
          font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        }
        .jap-like-tooltip {
          position: absolute;
          left: calc(100% + 10px);
          top: 50%;
          transform: translateY(-50%) translateX(-6px);
          padding: 6px 12px;
          background: #ffffff;
          color: #075B35;
          border: 1px solid rgba(7, 91, 53, 0.22);
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
          pointer-events: none;
          opacity: 0;
          visibility: hidden;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
          transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s ease;
          font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        }
        .jap-like-tooltip[data-visible="true"] {
          opacity: 1;
          visibility: visible;
          transform: translateY(-50%) translateX(0);
        }
        @keyframes japLikeHeartFloat {
          0% {
            opacity: 0;
            transform: translate(0, 0) scale(0.45);
          }
          14% {
            opacity: 1;
            transform: translate(calc(var(--mid-x) * 0.35), calc(var(--mid-y) * 0.3)) scale(var(--scale));
          }
          48% {
            opacity: 0.96;
            transform: translate(var(--mid-x), var(--mid-y)) scale(calc(var(--scale) * 1.04));
          }
          76% {
            opacity: 0.72;
            transform: translate(calc(var(--dx) * 0.85), calc(var(--dy) * 0.82)) scale(var(--scale));
          }
          100% {
            opacity: 0;
            transform: translate(var(--dx), var(--dy)) scale(calc(var(--scale) * 0.92));
          }
        }
        .jap-like-heart-particle {
          position: absolute;
          pointer-events: none;
          z-index: 10;
          filter: drop-shadow(0 0 8px rgba(34, 197, 94, 0.75));
          animation: japLikeHeartFloat 2750ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @media (hover: none), (max-width: 767px) {
          .jap-like-float-wrap {
            left: 8px;
          }
          .jap-like-float-btn {
            width: 48px;
            height: 48px;
          }
          .jap-like-count-text {
            font-size: 10px;
          }
          .jap-like-tooltip {
            display: none !important;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .jap-like-float-btn,
          .jap-like-tooltip {
            transition: none !important;
          }
          .jap-like-heart-particle {
            display: none !important;
          }
        }
      `}</style>

      <div
        className="jap-like-float-wrap"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Floating Green Heart Particles */}
        {hearts.map((h) => (
          <span
            key={h.id}
            className="jap-like-heart-particle"
            aria-hidden="true"
            onAnimationEnd={() => removeHeart(h.id)}
            style={{
              left: `${h.startX}px`,
              top: `${h.startY}px`,
              "--dx": `${h.dx}px`,
              "--mid-x": `${h.midX}px`,
              "--dy": `${h.dy}px`,
              "--mid-y": `${h.midY}px`,
              "--scale": h.scale,
              animationDelay: `${h.delay}ms`,
            }}
          >
            <Heart size={30} fill={h.color} color={h.color} />
          </span>
        ))}

        <button
          type="button"
          onClick={handleLikeClick}
          className="jap-like-float-btn"
          data-pressed={isPressed ? "true" : "false"}
          data-testid="floating-like-button"
          aria-label={`Like us (${totalLikes.toLocaleString("en-IN")} likes)`}
        >
          <ThumbsUp size={20} color="#ffffff" strokeWidth={2.2} aria-hidden="true" />
          <span className="jap-like-count-text" data-testid="floating-like-count">
            {formattedLikes}
          </span>
        </button>

        <div
          className="jap-like-tooltip"
          data-visible={isHovered ? "true" : "false"}
          role="tooltip"
        >
          Like us if you like
        </div>
      </div>
    </>
  );
}
