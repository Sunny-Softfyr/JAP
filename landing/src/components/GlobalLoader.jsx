import React, { useEffect, useRef, useState } from "react";
import japLoaderMask from "../assets/jap-loader-mask.png";

const EXIT_DURATION_MS = 320;
const MIN_VISIBLE_MS = 1500;

const GlobalLoader = React.memo(function GlobalLoader({
  visible = true,
  message = "Loading",
  subtext = "Jan Arogya Pariyojana",
}) {
  const [shouldRender, setShouldRender] = useState(Boolean(visible));
  const [isFadingOut, setIsFadingOut] = useState(false);
  const shownAtRef = useRef(visible ? Date.now() : 0);

  useEffect(() => {
    if (visible) {
      if (!shouldRender || !shownAtRef.current) {
        shownAtRef.current = Date.now();
      }
      setShouldRender(true);
      setIsFadingOut(false);
      return undefined;
    }

    if (!shouldRender) return undefined;

    const elapsed = shownAtRef.current ? Date.now() - shownAtRef.current : 0;
    const remainingMinMs = Math.max(0, MIN_VISIBLE_MS - elapsed);

    let unmountTimer = null;
    const holdTimer = setTimeout(() => {
      setIsFadingOut(true);
      unmountTimer = setTimeout(() => {
        setShouldRender(false);
        setIsFadingOut(false);
        shownAtRef.current = 0;
      }, EXIT_DURATION_MS);
    }, remainingMinMs);

    return () => {
      clearTimeout(holdTimer);
      if (unmountTimer) clearTimeout(unmountTimer);
    };
  }, [visible, shouldRender]);

  if (!shouldRender) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${message} ${subtext}`}
      data-testid="jap-global-loader"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        minHeight: "100dvh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        boxSizing: "border-box",
        backgroundColor: "rgba(255, 255, 255, 0.4)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
        opacity: isFadingOut ? 0 : 1,
        pointerEvents: isFadingOut ? "none" : "auto",
        transition: `opacity ${EXIT_DURATION_MS}ms ease, visibility ${EXIT_DURATION_MS}ms ease`,
      }}
    >
      <style>{`
        @keyframes japLoaderRingSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes japLoaderHaloPulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.34);
          }
          50% {
            box-shadow: 0 0 0 14px rgba(34, 197, 94, 0);
          }
        }
        @keyframes japLoaderLiquidFlow {
          0% { background-position: 0% 50%; transform: translateX(-45%); }
          50% { background-position: 100% 50%; transform: translateX(25%); }
          100% { background-position: 0% 50%; transform: translateX(-45%); }
        }
        @keyframes japLoaderDots {
          0%, 20% { opacity: 0.2; }
          50% { opacity: 1; }
          100% { opacity: 0.2; }
        }
        .jap-loader-ring-svg {
          animation: japLoaderRingSpin 1.35s linear infinite;
          transform-origin: center;
          will-change: transform;
        }
        .jap-loader-halo {
          animation: japLoaderHaloPulse 2s ease-in-out infinite;
        }
        .jap-loader-liquid-bar {
          width: 72%;
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #15803d 0%, #22c55e 45%, #86efac 68%, #16a34a 100%);
          background-size: 200% 100%;
          animation: japLoaderLiquidFlow 1.6s ease-in-out infinite;
          will-change: transform, background-position;
        }
        .jap-loader-dot-1 { animation: japLoaderDots 1.4s infinite 0s; }
        .jap-loader-dot-2 { animation: japLoaderDots 1.4s infinite 0.2s; }
        .jap-loader-dot-3 { animation: japLoaderDots 1.4s infinite 0.4s; }
        @media (prefers-reduced-motion: reduce) {
          .jap-loader-ring-svg,
          .jap-loader-halo,
          .jap-loader-liquid-bar,
          .jap-loader-dot-1,
          .jap-loader-dot-2,
          .jap-loader-dot-3 {
            animation: none !important;
          }
          .jap-loader-liquid-bar {
            width: 100% !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Prominent Round Mask Container with All Loader Elements Overlaid Inside */}
      <div
        className="jap-loader-halo"
        style={{
          position: "relative",
          width: "clamp(224px, 54vw, 280px)",
          height: "clamp(224px, 54vw, 280px)",
          borderRadius: "50%",
          overflow: "hidden",
          background: "#041b11",
          border: "3px solid #22c55e",
          boxShadow:
            "0 16px 40px rgba(21, 148, 71, 0.24), inset 0 0 24px rgba(0, 0, 0, 0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Layer 1: Static Branded Mask Image (Background Visual Layer, Preserved Aspect Ratio) */}
        <img
          src={japLoaderMask}
          alt="Jan Arogya Pariyojana"
          loading="eager"
          decoding="async"
          style={{
            position: "relative",
            zIndex: 1,
            width: "92%",
            height: "92%",
            objectFit: "contain",
            display: "block",
            userSelect: "none",
            pointerEvents: "none",
          }}
        />

        {/* Layer 2: Subtle Translucent Scrim for Overlay Readability */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 2,
            background:
              "linear-gradient(to bottom, rgba(4, 27, 17, 0.04) 0%, rgba(4, 27, 17, 0.24) 46%, rgba(4, 27, 17, 0.72) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Layer 3: Overlaid Circular Indicator, Loading Text & Liquid Progress Bar Inside Circle */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 3,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-end",
            padding: "16px 26px 26px",
            boxSizing: "border-box",
            gap: 8,
            textAlign: "center",
          }}
        >
          {/* Animated Circular Healthcare Indicator */}
          <div
            style={{
              position: "relative",
              width: 38,
              height: 38,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(4, 27, 17, 0.64)",
              borderRadius: "50%",
              padding: 3,
              boxSizing: "border-box",
            }}
          >
            <svg
              className="jap-loader-ring-svg"
              viewBox="0 0 120 120"
              style={{
                width: "100%",
                height: "100%",
              }}
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="rgba(220, 252, 231, 0.35)"
                strokeWidth="10"
              />
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="#4ade80"
                strokeWidth="10.5"
                strokeLinecap="round"
                strokeDasharray="96 210"
              />
            </svg>
          </div>

          {/* Animated Loading Text */}
          <div
            style={{
              fontSize: "clamp(13px, 2.2vw, 15px)",
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: "0.03em",
              textShadow: "0 1px 6px rgba(0, 0, 0, 0.88)",
              fontFamily:
                "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
            }}
          >
            {message}
            <span className="jap-loader-dot-1">.</span>
            <span className="jap-loader-dot-2">.</span>
            <span className="jap-loader-dot-3">.</span>
          </div>

          {/* Green Liquid-Style Animated Progress Bar */}
          <div
            aria-hidden="true"
            style={{
              width: "66%",
              height: 7,
              borderRadius: 999,
              background: "rgba(220, 252, 231, 0.28)",
              border: "1px solid rgba(187, 247, 208, 0.6)",
              overflow: "hidden",
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.35)",
            }}
          >
            <div className="jap-loader-liquid-bar" />
          </div>
        </div>
      </div>
    </div>
  );
});

export default GlobalLoader;
