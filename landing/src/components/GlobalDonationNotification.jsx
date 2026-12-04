import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { HeartHandshake, X } from "lucide-react";
import { donationsAPI } from "../utils/api";
import { getSampleRelativeTime } from "../utils/sampleRelativeTime";

const INITIAL_DELAY_MS = 3000;   // 3s after website loads
const VISIBLE_DURATION_MS = 3000; // 3s visible
const EXIT_ANIMATION_MS = 450;    // smooth upward fade-out
const BETWEEN_DELAY_MS = 5000;    // 5s wait before next notification
const REFRESH_INTERVAL_MS = 30000;

const HIDDEN_PATHS = new Set(["/login", "/topbar-notifications", "/mail"]);

function formatRelativeTime(dateValue, isHi, nowMs) {
  if (!dateValue) return "";
  const ts = new Date(dateValue).getTime();
  if (Number.isNaN(ts)) return "";

  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) {
    return isHi ? "अभी-अभी" : "Just now";
  }

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return isHi ? `${diffMin} मिनट पहले` : `${diffMin}m ago`;
  }

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return isHi ? `${diffHr} घंटे पहले` : `${diffHr}h ago`;
  }

  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) {
    return isHi ? `${diffDays} दिन पहले` : `${diffDays}d ago`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  return isHi ? `${diffMonths} माह पहले` : `${diffMonths}mo ago`;
}

export default function GlobalDonationNotification() {
  const location = useLocation();
  const langParam = new URLSearchParams(location.search).get("lang");
  const isHi = langParam !== "en";
  const isHiddenRoute = HIDDEN_PATHS.has(location.pathname);

  const [activeItem, setActiveItem] = useState(null);
  const [phase, setPhase] = useState("idle"); // 'idle' | 'entering' | 'visible' | 'exiting'
  const [nowMs, setNowMs] = useState(() => Date.now());

  const donationsRef = useRef([]);
  const currentIndexRef = useRef(0);
  const cycleStartedRef = useRef(false);
  const isMountedRef = useRef(true);
  const isHiddenRouteRef = useRef(isHiddenRoute);
  const activeItemRef = useRef(null);
  const phaseRef = useRef("idle");
  const timersRef = useRef({
    next: null,
    enter: null,
    stay: null,
    exit: null,
  });

  useEffect(() => {
    isHiddenRouteRef.current = isHiddenRoute;
  }, [isHiddenRoute]);

  useEffect(() => {
    activeItemRef.current = activeItem;
  }, [activeItem]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearSequenceTimers = useCallback(() => {
    Object.keys(timersRef.current).forEach((k) => {
      if (timersRef.current[k] !== null) {
        window.clearTimeout(timersRef.current[k]);
        timersRef.current[k] = null;
      }
    });
  }, []);

  const scheduleNextCycle = useCallback((delayMs) => {
    if (!isMountedRef.current) return;
    if (timersRef.current.next !== null) {
      window.clearTimeout(timersRef.current.next);
      timersRef.current.next = null;
    }

    timersRef.current.next = window.setTimeout(() => {
      timersRef.current.next = null;
      if (!isMountedRef.current) return;

      const list = donationsRef.current;
      if (!list || list.length === 0) {
        cycleStartedRef.current = false;
        return;
      }

      // If currently on a hidden route or an item is still active, retry after BETWEEN_DELAY_MS
      if (isHiddenRouteRef.current || activeItemRef.current || phaseRef.current !== "idle") {
        scheduleNextCycle(BETWEEN_DELAY_MS);
        return;
      }

      const idx = currentIndexRef.current % list.length;
      const chosen = list[idx];
      currentIndexRef.current = (idx + 1) % list.length;

      setNowMs(Date.now());
      setActiveItem(chosen);
      setPhase("entering");

      // Trigger smooth upward enter transition on next frame
      timersRef.current.enter = window.setTimeout(() => {
        timersRef.current.enter = null;
        if (!isMountedRef.current) return;
        setPhase("visible");
      }, 30);

      // Keep visible for 5s, then fade out upward
      timersRef.current.stay = window.setTimeout(() => {
        timersRef.current.stay = null;
        if (!isMountedRef.current) return;
        setPhase("exiting");

        timersRef.current.exit = window.setTimeout(() => {
          timersRef.current.exit = null;
          if (!isMountedRef.current) return;
          setActiveItem(null);
          setPhase("idle");
          scheduleNextCycle(BETWEEN_DELAY_MS);
        }, EXIT_ANIMATION_MS);
      }, VISIBLE_DURATION_MS);
    }, delayMs);
  }, []);

  const handleDismiss = useCallback(() => {
    if (phaseRef.current === "exiting" || !activeItemRef.current) return;
    if (timersRef.current.enter !== null) {
      window.clearTimeout(timersRef.current.enter);
      timersRef.current.enter = null;
    }
    if (timersRef.current.stay !== null) {
      window.clearTimeout(timersRef.current.stay);
      timersRef.current.stay = null;
    }
    if (timersRef.current.exit !== null) {
      window.clearTimeout(timersRef.current.exit);
      timersRef.current.exit = null;
    }

    setPhase("exiting");
    timersRef.current.exit = window.setTimeout(() => {
      timersRef.current.exit = null;
      if (!isMountedRef.current) return;
      setActiveItem(null);
      setPhase("idle");
      scheduleNextCycle(BETWEEN_DELAY_MS);
    }, EXIT_ANIMATION_MS);
  }, [scheduleNextCycle]);

  // Fetch recent completed donations once at root and refresh periodically without resetting cycle
  useEffect(() => {
    isMountedRef.current = true;
    let routeMissing = false;
    let intervalId = null;

    const fetchRecent = async () => {
      if (routeMissing || !isMountedRef.current) return;
      try {
        const res = await donationsAPI.getRecent();
        if (!isMountedRef.current) return;
        setNowMs(Date.now());

        if (res?.success && Array.isArray(res.data?.contributions)) {
          const eligible = res.data.contributions.filter(Boolean);
          donationsRef.current = eligible;

          if (eligible.length > 0 && !cycleStartedRef.current) {
            cycleStartedRef.current = true;
            scheduleNextCycle(INITIAL_DELAY_MS);
          }
        } else if (res?.error === "Route not found" || /not found/i.test(res?.error || "")) {
          routeMissing = true;
          if (intervalId !== null) {
            window.clearInterval(intervalId);
            intervalId = null;
          }
        }
      } catch {
        // Ignore transient network errors; keep existing donationsRef intact
      }
    };

    fetchRecent();

    intervalId = window.setInterval(() => {
      if (routeMissing) return;
      if (document.visibilityState === "visible") {
        fetchRecent();
      } else {
        setNowMs(Date.now());
      }
    }, REFRESH_INTERVAL_MS);

    const handleVisibilityOrFocus = () => {
      if (!routeMissing && document.visibilityState === "visible") {
        fetchRecent();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);

    return () => {
      isMountedRef.current = false;
      cycleStartedRef.current = false;
      if (intervalId !== null) window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      clearSequenceTimers();
    };
  }, [clearSequenceTimers, scheduleNextCycle]);

  if (isHiddenRoute || !activeItem) {
    return null;
  }

  const displayName =
    !activeItem.isAnonymous && activeItem.donorName
      ? activeItem.donorName
      : isHi
        ? "अज्ञात दानदाता"
        : "Anonymous Donor";

  const purposeText = isHi
    ? activeItem.purposeTitleHi || activeItem.purposeTitle
    : activeItem.purposeTitle || activeItem.purposeTitleHi;

  const isSample = activeItem.isSample === true;
  const hasAmount = typeof activeItem.amount === "number" && activeItem.amount > 0;
  const relTime = isSample
    ? getSampleRelativeTime(activeItem.id, isHi)
    : formatRelativeTime(activeItem.donatedAt, isHi, nowMs);
  const metaTimeLabel = relTime;

  return (
    <>
      <style>{`
        .gdn-toast-wrap {
          position: fixed;
          right: 20px;
          bottom: 148px;
          z-index: 985;
          width: min(340px, calc(100vw - 40px));
          pointer-events: auto;
          transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.42s ease;
          will-change: transform, opacity;
        }
        .gdn-toast-wrap--entering {
          opacity: 0;
          transform: translateY(18px) scale(0.98);
        }
        .gdn-toast-wrap--visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
        .gdn-toast-wrap--exiting {
          opacity: 0;
          transform: translateY(-16px) scale(0.98);
          pointer-events: none;
        }
        .gdn-toast-card {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          padding: 12px 13px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid #bbf7d0;
          box-shadow: 0 12px 30px rgba(21, 128, 61, 0.14), 0 2px 8px rgba(15, 23, 42, 0.06);
          box-sizing: border-box;
        }
        .gdn-icon-circle {
          width: 38px;
          height: 38px;
          border-radius: 9999px;
          background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
          border: 1px solid #86efac;
          color: #15803d;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 1px;
        }
        .gdn-content {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .gdn-top-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
        }
        .gdn-donor-name {
          font-size: 13.5px;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.3;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .gdn-amount-row {
          font-size: 12.5px;
          color: #334155;
          line-height: 1.35;
        }
        .gdn-amount {
          font-weight: 800;
          color: #15803d;
        }
        .gdn-meta-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 5px;
          font-size: 11.5px;
          color: #64748b;
          line-height: 1.3;
          margin-top: 1px;
        }
        .gdn-purpose {
          color: #166534;
          font-weight: 600;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 170px;
        }
        .gdn-time {
          color: #64748b;
          font-weight: 500;
          white-space: nowrap;
        }
        .gdn-dismiss-btn {
          width: 22px;
          height: 22px;
          border-radius: 9999px;
          border: none;
          background: transparent;
          color: #94a3b8;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          padding: 0;
          transition: background-color 0.18s ease, color 0.18s ease;
        }
        .gdn-dismiss-btn:hover {
          background: #f0fdf4;
          color: #15803d;
        }
        .gdn-dismiss-btn:focus-visible {
          outline: 2px solid #16a34a;
          outline-offset: 1px;
        }
        @media (max-width: 767px) {
          .gdn-toast-wrap {
            right: 12px;
            bottom: calc(118px + env(safe-area-inset-bottom, 0px));
            width: min(300px, calc(100vw - 24px));
          }
          .gdn-toast-card {
            padding: 10px 11px;
            gap: 9px;
            border-radius: 15px;
          }
          .gdn-icon-circle {
            width: 34px;
            height: 34px;
          }
          .gdn-donor-name {
            font-size: 12.5px;
          }
          .gdn-amount-row {
            font-size: 12px;
          }
          .gdn-meta-row {
            font-size: 11px;
          }
          .gdn-purpose {
            max-width: 135px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .gdn-toast-wrap {
            transition: opacity 0.18s ease;
            transform: none !important;
          }
          .gdn-toast-wrap--entering,
          .gdn-toast-wrap--visible,
          .gdn-toast-wrap--exiting {
            transform: none !important;
          }
        }
      `}</style>
      <aside
        role="status"
        aria-live="polite"
        aria-label={isHi ? "हालिया सहयोग सूचना" : "Recent donation notification"}
        className={`gdn-toast-wrap gdn-toast-wrap--${phase}`}
      >
        <div className="gdn-toast-card">
          <div className="gdn-icon-circle" aria-hidden="true">
            <HeartHandshake size={18} strokeWidth={2.2} />
          </div>

          <div className="gdn-content">
            <div className="gdn-top-row">
              <span className="gdn-donor-name" title={displayName}>
                {displayName}
              </span>
              <button
                type="button"
                className="gdn-dismiss-btn"
                onClick={handleDismiss}
                aria-label={isHi ? "सूचना बंद करें" : "Dismiss notification"}
                title={isHi ? "बंद करें" : "Dismiss"}
              >
                <X size={14} strokeWidth={2.3} />
              </button>
            </div>

            <div className="gdn-amount-row">
              {hasAmount ? (
                <>
                  <span className="gdn-amount">₹{activeItem.amount.toLocaleString("en-IN")}</span>{" "}
                  <span>{isHi ? "का सहयोग किया" : "donated"}</span>
                </>
              ) : (
                <span>
                  {isHi ? "जन आरोग्य अभियान में सहयोग किया" : "supported Jan Arogya Campaign"}
                </span>
              )}
            </div>

            {(purposeText || metaTimeLabel) && (
              <div className="gdn-meta-row">
                {purposeText && (
                  <span className="gdn-purpose" title={purposeText}>
                    {purposeText}
                  </span>
                )}
                {purposeText && metaTimeLabel && <span aria-hidden="true">•</span>}
                {metaTimeLabel && <span className="gdn-time">{metaTimeLabel}</span>}
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
