import React, { useEffect, useRef, useState } from "react";

const frameModules = import.meta.glob("../assets/animation/ezgif-frame-*.jpg", {
  eager: true,
  import: "default",
});

const FRAME_URLS = Object.keys(frameModules)
  .sort((a, b) => {
    const numA = parseInt(a.match(/(\d+)\.jpg$/)?.[1] || "0", 10);
    const numB = parseInt(b.match(/(\d+)\.jpg$/)?.[1] || "0", 10);
    return numA - numB;
  })
  .map((key) => frameModules[key]);

const FRAME_INTERVAL_MS = 70;
const PRELOAD_AHEAD = 10;

/**
 * Automatically playing, loop-based sequential frame animation
 * positioned below the "OUR CERTIFICATES & ACHIEVEMENTS" heading.
 */
export default function CertificateFrameAnimation() {
  const containerRef = useRef(null);
  const preloadedRef = useRef(new Map());
  const [frameIndex, setFrameIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  // Track prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Start playing only when the section enters the viewport
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Preload a rolling window of upcoming frames without fetching all frames at once
  useEffect(() => {
    if (!isVisible || prefersReducedMotion || FRAME_URLS.length === 0) return;

    const total = FRAME_URLS.length;
    const keepIndices = new Set();

    for (let offset = 0; offset <= PRELOAD_AHEAD; offset += 1) {
      const idx = (frameIndex + offset) % total;
      keepIndices.add(idx);
      if (!preloadedRef.current.has(idx)) {
        const img = new Image();
        img.decoding = "async";
        img.src = FRAME_URLS[idx];
        preloadedRef.current.set(idx, img);
      }
    }

    // Evict older Image references outside the active window
    for (const cachedIdx of preloadedRef.current.keys()) {
      if (!keepIndices.has(cachedIdx)) {
        preloadedRef.current.delete(cachedIdx);
      }
    }
  }, [frameIndex, isVisible, prefersReducedMotion]);

  // Sequential animation loop synced with requestAnimationFrame
  useEffect(() => {
    if (!isVisible || prefersReducedMotion || FRAME_URLS.length <= 1) {
      return undefined;
    }

    let rafId = 0;
    let lastTick = performance.now();

    const step = (now) => {
      if (now - lastTick >= FRAME_INTERVAL_MS) {
        setFrameIndex((prev) => {
          const next = (prev + 1) % FRAME_URLS.length;
          const preloaded = preloadedRef.current.get(next);
          if (preloaded && preloaded.complete) {
            lastTick = now;
            return next;
          }
          return prev;
        });
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isVisible, prefersReducedMotion]);

  // Clear cached Image references on unmount
  useEffect(() => {
    const cache = preloadedRef.current;
    return () => {
      cache.clear();
    };
  }, []);

  if (FRAME_URLS.length === 0) return null;

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        maxWidth: 1160,
        margin: "8px auto 4px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        boxSizing: "border-box",
      }}
    >
      <style>{`
        @keyframes certBorderGoldenTravel {
          0% {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          100% {
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }
        .cert-anim-border-shell {
          position: relative;
          width: 100%;
          padding: 3.5px;
          border-radius: 19px;
          overflow: hidden;
          background: #087A3C;
          box-shadow: 0 10px 28px rgba(8, 122, 60, 0.22), 0 0 22px rgba(250, 204, 21, 0.28);
          box-sizing: border-box;
        }
        .cert-anim-border-shell::before {
          content: "";
          position: absolute;
          top: 50%;
          left: 50%;
          width: 160%;
          aspect-ratio: 1 / 1;
          background: conic-gradient(
            from 0deg,
            transparent 0deg 250deg,
            rgba(250, 204, 21, 0.35) 270deg,
            #facc15 300deg,
            #fef9c3 328deg,
            #fde047 346deg,
            transparent 360deg
          );
          animation: certBorderGoldenTravel 4.5s linear infinite;
          pointer-events: none;
          z-index: 0;
        }
        @media (prefers-reduced-motion: reduce) {
          .cert-anim-border-shell::before {
            animation: none;
          }
        }
      `}</style>
      <div className="cert-anim-border-shell">
        <div
          className="cert-anim-banner"
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            height: "clamp(215px, 38vw, 400px)",
            borderRadius: 15.5,
            overflow: "hidden",
            background: "#ffffff",
          }}
        >
          <img
            src={FRAME_URLS[frameIndex]}
            alt="Jan Arogya Pariyojana Certificates and Achievements Showcase"
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 14%",
              display: "block",
              userSelect: "none",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>
    </div>
  );
}
