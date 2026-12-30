import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { HeartHandshake } from "lucide-react";
import { donationsAPI } from "../utils/api";
import { getSampleRelativeTime } from "../utils/sampleRelativeTime";
import japServiceMask from "../assets/jap-service-mask.png";
import japInjectionIcon from "../assets/jap-injection-icon.png";

const ROTATION_INTERVAL_MS = 3000;
const SLIDE_DURATION_MS = 350;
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

  const [donations, setDonations] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [transitionTick, setTransitionTick] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const currentIndexRef = useRef(0);
  const donationsLenRef = useRef(0);
  const rotationTimerRef = useRef(null);
  const slideClearTimerRef = useRef(null);
  const nextTickAtRef = useRef(0);
  const isMountedRef = useRef(true);
  const isHiddenRouteRef = useRef(isHiddenRoute);
  const wrapRef = useRef(null);

  useEffect(() => {
    isHiddenRouteRef.current = isHiddenRoute;
  }, [isHiddenRoute]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    donationsLenRef.current = donations.length;
  }, [donations.length]);

  const clearRotationTimers = useCallback(() => {
    if (rotationTimerRef.current !== null) {
      window.clearTimeout(rotationTimerRef.current);
      rotationTimerRef.current = null;
    }
    if (slideClearTimerRef.current !== null) {
      window.clearTimeout(slideClearTimerRef.current);
      slideClearTimerRef.current = null;
    }
  }, []);

  const scheduleNextTick = useCallback(() => {
    if (rotationTimerRef.current !== null) {
      window.clearTimeout(rotationTimerRef.current);
      rotationTimerRef.current = null;
    }

    if (
      !isMountedRef.current ||
      isHiddenRouteRef.current ||
      donationsLenRef.current <= 1 ||
      document.visibilityState === "hidden"
    ) {
      return;
    }

    const now = performance.now();
    if (!nextTickAtRef.current || nextTickAtRef.current < now - ROTATION_INTERVAL_MS) {
      nextTickAtRef.current = now + ROTATION_INTERVAL_MS;
    }

    const delay = Math.max(0, nextTickAtRef.current - now);
    rotationTimerRef.current = window.setTimeout(() => {
      rotationTimerRef.current = null;
      if (
        !isMountedRef.current ||
        isHiddenRouteRef.current ||
        donationsLenRef.current <= 1 ||
        document.visibilityState === "hidden"
      ) {
        return;
      }

      const len = donationsLenRef.current;
      const oldIdx = currentIndexRef.current % len;
      const nextIdx = (oldIdx + 1) % len;

      setNowMs(Date.now());
      setPrevIndex(oldIdx);
      setCurrentIndex(nextIdx);
      setTransitionTick((t) => t + 1);

      if (slideClearTimerRef.current !== null) {
        window.clearTimeout(slideClearTimerRef.current);
      }
      slideClearTimerRef.current = window.setTimeout(() => {
        slideClearTimerRef.current = null;
        if (isMountedRef.current) {
          setPrevIndex(null);
        }
      }, SLIDE_DURATION_MS);

      nextTickAtRef.current += ROTATION_INTERVAL_MS;
      scheduleNextTick();
    }, delay);
  }, []);

  // Single rotation lifecycle: start/pause cleanly on count, route, or tab visibility
  useEffect(() => {
    if (isHiddenRoute || donations.length <= 1) {
      clearRotationTimers();
      setPrevIndex(null);
      return undefined;
    }

    if (document.visibilityState === "visible") {
      nextTickAtRef.current = performance.now() + ROTATION_INTERVAL_MS;
      scheduleNextTick();
    }

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        clearRotationTimers();
        setPrevIndex(null);
      } else if (document.visibilityState === "visible") {
        nextTickAtRef.current = performance.now() + ROTATION_INTERVAL_MS;
        scheduleNextTick();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      clearRotationTimers();
    };
  }, [donations.length, isHiddenRoute, clearRotationTimers, scheduleNextTick]);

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
          setDonations(eligible);
          setCurrentIndex((prev) => (eligible.length > 0 ? prev % eligible.length : 0));
        } else if (res?.error === "Route not found" || /not found/i.test(res?.error || "")) {
          routeMissing = true;
          if (intervalId !== null) {
            window.clearInterval(intervalId);
            intervalId = null;
          }
        }
      } catch {
        // Ignore transient network errors; keep existing donations intact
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

    const handleFocusRefresh = () => {
      if (!routeMissing && document.visibilityState === "visible") {
        fetchRecent();
      }
    };

    window.addEventListener("focus", handleFocusRefresh);

    return () => {
      isMountedRef.current = false;
      if (intervalId !== null) window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocusRefresh);
      clearRotationTimers();
    };
  }, [clearRotationTimers]);

  // Dynamically reserve bottom scroll clearance equal to the bar's actual height + 9px
  useEffect(() => {
    const isVisible = !isHiddenRoute && donations.length > 0;
    if (!isVisible) {
      document.body.style.removeProperty("padding-bottom");
      return undefined;
    }

    const CLEARANCE_PX = 9;
    let lastApplied = "";

    const updateBottomClearance = () => {
      const el = wrapRef.current;
      if (!el) return;
      const height = Math.ceil(el.getBoundingClientRect().height);
      if (height <= 0) return;
      const nextValue = `${height + CLEARANCE_PX}px`;
      if (nextValue !== lastApplied) {
        lastApplied = nextValue;
        document.body.style.setProperty("padding-bottom", nextValue, "important");
      }
    };

    updateBottomClearance();

    let ro = null;
    if (typeof ResizeObserver !== "undefined" && wrapRef.current) {
      ro = new ResizeObserver(updateBottomClearance);
      ro.observe(wrapRef.current);
    }
    window.addEventListener("resize", updateBottomClearance, { passive: true });
    window.addEventListener("orientationchange", updateBottomClearance, { passive: true });

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", updateBottomClearance);
      window.removeEventListener("orientationchange", updateBottomClearance);
      document.body.style.removeProperty("padding-bottom");
    };
  }, [isHiddenRoute, donations.length]);

  if (isHiddenRoute || donations.length === 0) {
    return null;
  }

  const activeItem = donations[currentIndex % donations.length];
  const outgoingItem =
    prevIndex !== null && donations[prevIndex % donations.length]
      ? donations[prevIndex % donations.length]
      : null;

  const renderContentLines = (item, isOutgoing) => {
    const displayName =
      !item.isAnonymous && item.donorName
        ? item.donorName
        : isHi
          ? "अज्ञात दानदाता"
          : "Anonymous Donor";

    const purposeText = isHi
      ? item.purposeTitleHi || item.purposeTitle
      : item.purposeTitle || item.purposeTitleHi;

    const isSample = item.isSample === true;
    const hasAmount = typeof item.amount === "number" && item.amount > 0;
    const metaTimeLabel = isSample
      ? getSampleRelativeTime(item.id, isHi)
      : formatRelativeTime(item.donatedAt, isHi, nowMs);

    return (
      <div
        className={`gdn-content-lines ${isOutgoing
          ? "gdn-ticker-layer gdn-ticker-layer--outgoing"
          : transitionTick > 0
            ? "gdn-ticker-layer gdn-ticker-layer--incoming"
            : "gdn-ticker-layer"
          }`}
        aria-hidden={isOutgoing ? "true" : undefined}
        aria-live={isOutgoing ? undefined : "polite"}
        aria-atomic={isOutgoing ? undefined : "true"}
      >
        <div className="gdn-line-1">
          <span className="gdn-icon-inline" aria-hidden="true">
            <HeartHandshake size={16} strokeWidth={2.2} />
          </span>

          <span className="gdn-donor-name" title={displayName}>
            {displayName}
          </span>{" "}
          <span className="gdn-action-text">
            {hasAmount ? (
              <>
                <span className="gdn-amount">₹{item.amount.toLocaleString("en-IN")}</span>
                <span className="gdn-action-suffix">
                  {" "}
                  {isHi ? "का सहयोग किया" : "donated"}
                </span>
              </>
            ) : (
              <span>
                {isHi ? "जन आरोग्य अभियान में सहयोग किया" : "supported Jan Arogya Campaign"}
              </span>
            )}
          </span>
        </div>

        {(purposeText || metaTimeLabel) && (
          <div className="gdn-line-2">
            {purposeText && (
              <>
                <span className="gdn-sep gdn-sep-purpose" aria-hidden="true">•</span>
                <span className="gdn-purpose" title={purposeText}>
                  {purposeText}
                </span>
              </>
            )}

            {metaTimeLabel && (
              <span className="gdn-time-wrap">
                {purposeText && (
                  <span className="gdn-sep gdn-sep-time" aria-hidden="true">•</span>
                )}
                <span className="gdn-time">{metaTimeLabel}</span>
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{`
        .gdn-toast-wrap {
          position: fixed;
          left: 50%;
          bottom: 0;
          transform: translateX(-50%);
          z-index: 1050;
          width: fit-content;
          max-width: min(820px, calc(100vw - 130px));
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          pointer-events: auto;
        }
        .gdn-deco-circle {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #0f7622;
          border: 2px solid #86efac;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          padding: 4px;
          box-sizing: border-box;
          overflow: hidden;
          margin-bottom: 3px;
        }
        .gdn-deco-mask {
          width: 100%;
          height: auto;
          object-fit: contain;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }
        .gdn-deco-injection {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }
        .gdn-toast-card {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 7px 20px calc(7px + env(safe-area-inset-bottom, 0px)) 20px;
          border-radius: 22px 22px 0 0;
          border: 3px solid #0a6b12;
          border-bottom: none;
          background: #0aca00;
          color: #000000;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.25;
          box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.12);
          box-sizing: border-box;
          white-space: nowrap;
        }
        .gdn-ticker-viewport {
          position: relative;
          overflow: hidden;
          height: 22px;
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        @keyframes gdnSlideInUp {
          from {
            opacity: 0;
            transform: translateY(100%);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes gdnSlideOutUp {
          from {
            opacity: 1;
            transform: translateY(0);
          }
          to {
            opacity: 0;
            transform: translateY(-100%);
          }
        }
        .gdn-ticker-layer {
          will-change: transform, opacity;
        }
        .gdn-ticker-layer--incoming {
          animation: gdnSlideInUp 350ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .gdn-ticker-layer--outgoing {
          position: absolute;
          inset: 0;
          pointer-events: none;
          animation: gdnSlideOutUp 350ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .gdn-content-lines {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-width: 0;
          white-space: nowrap;
        }
        .gdn-line-1,
        .gdn-line-2,
        .gdn-time-wrap {
          display: contents;
        }
        @keyframes gdnBorderStreakDesktop {
          0% {
            background-position: -190% 0, 0 0;
          }
          100% {
            background-position: 290% 0, 0 0;
          }
        }
        @keyframes gdnBorderStreakMobile {
          0% {
            background-position: -100% 0, 0 0;
          }
          100% {
            background-position: 200% 0, 0 0;
          }
        }
        @supports ((mask-composite: exclude) or (-webkit-mask-composite: xor)) {
          .gdn-toast-card {
            border: none;
          }
          .gdn-toast-card::before {
            content: "";
            position: absolute;
            inset: 0;
            border-radius: inherit;
            padding: 3px 3px 0 3px;
            pointer-events: none;
            z-index: 2;
            background-image:
              linear-gradient(
                90deg,
                transparent 0%,
                #c0c4c8 30%,
                #f4f6f8 50%,
                #c0c4c8 70%,
                transparent 100%
              ),
              linear-gradient(#0a6b12, #0a6b12);
            background-repeat: no-repeat, no-repeat;
            background-size: 65% 100%, 100% 100%;
            background-position: -190% 0, 0 0;
            -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
            -webkit-mask-composite: xor;
            mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
            mask-composite: exclude;
            filter: drop-shadow(0 0 4px rgba(210, 216, 222, 0.85));
            will-change: background-position;
            animation: gdnBorderStreakDesktop 4.2s linear infinite;
          }
        }
        .gdn-icon-inline {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #000000;
        }
        .gdn-line {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
          overflow: hidden;
          white-space: nowrap;
        }
        .gdn-donor-name {
          font-weight: 700;
          color: #000000;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .gdn-action-text {
          flex-shrink: 0;
          font-weight: 600;
          color: #000000;
        }
        .gdn-amount {
          font-weight: 800;
          color: #000000;
        }
        .gdn-sep {
          flex-shrink: 0;
          font-size: 11px;
          color: rgba(0, 0, 0, 0.65);
        }
        .gdn-purpose {
          flex-shrink: 0;
          font-size: 12px;
          font-weight: 600;
          color: rgba(0, 0, 0, 0.78);
          max-width: 190px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .gdn-time {
          flex-shrink: 0;
          font-size: 11.5px;
          font-weight: 600;
          color: rgba(0, 0, 0, 0.7);
          white-space: nowrap;
        }
        @media (max-width: 767px) and (min-width: 600px) {
          .gdn-purpose,
          .gdn-sep-purpose {
            display: none;
          }
        }
        @media (max-width: 599.98px) {
          .gdn-toast-wrap {
            --bar-side: clamp(30px, 11vw, 48px);
            left: var(--bar-side);
            right: var(--bar-side);
            transform: none;
            margin: 0;
            width: auto;
            max-width: none;
          }
          .gdn-toast-card {
            width: 100%;
            height: calc(var(--donation-bar-h, 40px) + env(safe-area-inset-bottom, 0px));
            min-height: 0;
            padding: 3px 10px calc(4px + env(safe-area-inset-bottom, 0px)) 10px;
            gap: 0;
            white-space: nowrap;
          }
          .gdn-ticker-viewport {
            width: 100%;
            height: 33px;
          }
          .gdn-content-lines {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 1px;
            width: 100%;
            min-width: 0;
            overflow: hidden;
            text-align: center;
            white-space: nowrap;
          }
          .gdn-line-1 {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            width: 100%;
            min-width: 0;
            max-width: 100%;
            font-size: clamp(10.5px, 2.95vw, 12px);
            line-height: 1.3;
            white-space: nowrap;
          }
          .gdn-icon-inline {
            display: inline-flex;
            flex: 0 0 auto;
            margin-right: 0;
          }
          .gdn-icon-inline svg {
            width: 14px;
            height: 14px;
          }
          .gdn-donor-name {
            flex: 0 1 auto;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            padding: 1px 0;
          }
          .gdn-action-text {
            flex: 0 0 auto;
            white-space: nowrap;
          }
          .gdn-toast-wrap {
            gap: 6px;
            max-width: calc(100vw - 24px);
          }
          .gdn-deco-circle {
            width: 28px;
            height: 28px;
            padding: 3px;
          }
          .gdn-line-2 {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            width: 100%;
            min-width: 0;
            max-width: 100%;
            font-size: 11px;
            line-height: 1.3;
            white-space: nowrap;
          }
          .gdn-sep-purpose {
            display: none;
          }
          .gdn-purpose {
            display: block;
            flex: 0 1 auto;
            min-width: 0;
            max-width: none;
            font-size: inherit;
            line-height: 1.3;
            padding: 1px 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .gdn-time-wrap {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            flex: 0 0 auto;
            white-space: nowrap;
          }
          .gdn-sep-time {
            display: inline;
          }
          .gdn-time {
            display: inline;
            font-size: inherit;
            white-space: nowrap;
          }
          @supports ((mask-composite: exclude) or (-webkit-mask-composite: xor)) {
            .gdn-toast-card::before {
              padding: 2px 2px 0 2px;
              background-size: 50% 100%, 100% 100%;
              background-position: -100% 0, 0 0;
              animation: gdnBorderStreakMobile 3.6s linear infinite;
            }
          }
        }
        @media (max-width: 339.98px) {
          .gdn-line-1 {
            font-size: 11.5px;
          }
          .gdn-toast-wrap {
            gap: 6px;
            max-width: calc(100vw - 24px);
          }
          .gdn-deco-circle {
            width: 28px;
            height: 28px;
            padding: 3px;
          }
          .gdn-line-2 {
            font-size: 10.5px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .gdn-ticker-layer--incoming,
          .gdn-ticker-layer--outgoing {
            animation: none !important;
            transform: none !important;
          }
          .gdn-toast-card::before {
            animation: none !important;
            background-image: linear-gradient(#0a6b12, #0a6b12);
            filter: none;
          }
        }
      `}</style>
      <aside
        ref={wrapRef}
        role="status"
        aria-label={isHi ? "हालिया सहयोग सूचना" : "Recent donation notification"}
        className="gdn-toast-wrap"
      >
        <div className="gdn-deco-circle" aria-hidden="true">
          <img
            src={japServiceMask}
            alt=""
            width={30}
            height={16}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="gdn-deco-mask"
          />
        </div>
        <div className="gdn-toast-card">
          <div className="gdn-ticker-viewport">
            {outgoingItem && (
              <div key={`out-${transitionTick}-${outgoingItem.id}`} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {renderContentLines(outgoingItem, true)}
              </div>
            )}
            <div key={`in-${transitionTick}-${activeItem.id}`} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {renderContentLines(activeItem, false)}
            </div>
          </div>
        </div>
        <div className="gdn-deco-circle" aria-hidden="true">
          <img
            src={japInjectionIcon}
            alt=""
            width={30}
            height={30}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="gdn-deco-injection"
          />
        </div>
      </aside>
    </>
  );
}
