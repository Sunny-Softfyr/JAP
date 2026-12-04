import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Heart, HeartHandshake } from "lucide-react";
import { donationsAPI } from "../utils/api";
import { getSampleRelativeTime } from "../utils/sampleRelativeTime";

const SCROLL_SPEED_PX_PER_SEC = 45;
const REFRESH_INTERVAL_MS = 30000;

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

export default function RecentContributionsStrip() {
  const location = useLocation();
  const langParam = new URLSearchParams(location.search).get("lang");
  const isHi = langParam !== "en";

  const [contributions, setContributions] = useState([]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [repeatCount, setRepeatCount] = useState(1);
  const [duration, setDuration] = useState(20);

  const viewportRef = useRef(null);
  const seqRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    let routeMissing = false;
    let intervalId = null;

    const fetchRecent = async () => {
      if (routeMissing) return;
      try {
        const res = await donationsAPI.getRecent();
        if (!mounted) return;
        const now = Date.now();
        setNowMs(now);
        if (res?.success && Array.isArray(res.data?.contributions)) {
          setContributions(res.data.contributions);
        } else if (res?.error === "Route not found" || /not found/i.test(res?.error || "")) {
          routeMissing = true;
          if (intervalId !== null) {
            window.clearInterval(intervalId);
            intervalId = null;
          }
        }
      } catch {
        // Keep existing state on transient network error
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
      mounted = false;
      if (intervalId !== null) window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
    };
  }, []);

  const shouldScroll = contributions.length >= 2;

  useEffect(() => {
    const updateMarquee = () => {
      if (!shouldScroll) return;
      if (viewportRef.current && seqRef.current) {
        const vw = viewportRef.current.clientWidth;
        const sw = seqRef.current.scrollWidth;
        if (vw > 0 && sw > 0) {
          const repeat = Math.max(1, Math.ceil(vw / sw));
          setRepeatCount(repeat);
          setDuration(Math.max(6, +((sw * repeat) / SCROLL_SPEED_PX_PER_SEC).toFixed(2)));
        }
      }
    };

    updateMarquee();
    window.addEventListener("resize", updateMarquee);
    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(updateMarquee);
      if (viewportRef.current) ro.observe(viewportRef.current);
      if (seqRef.current) ro.observe(seqRef.current);
    }
    return () => {
      window.removeEventListener("resize", updateMarquee);
      if (ro) ro.disconnect();
    };
  }, [shouldScroll, contributions, isHi]);

  if (!contributions || contributions.length === 0) {
    return null;
  }

  const renderBubble = (item, key) => {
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
    const relTime = isSample
      ? getSampleRelativeTime(item.id, isHi)
      : formatRelativeTime(item.donatedAt, isHi, nowMs);
    const metaLabel = relTime;

    return (
      <div
        key={key}
        tabIndex={0}
        className="rc-bubble"
      >
        <span className="rc-avatar" aria-hidden="true">
          <Heart size={13} strokeWidth={2.4} fill="currentColor" />
        </span>
        <span className="rc-bubble-body">
          <span className="rc-donor-name">{displayName}</span>
          <span className="rc-sep" aria-hidden="true">•</span>
          <span className="rc-message">
            {hasAmount ? (
              <>
                <strong className="rc-amount">₹{item.amount.toLocaleString("en-IN")}</strong>{" "}
                {isHi ? "का सहयोग दिया" : "contribution"}
                {purposeText ? ` • ${purposeText}` : ""}
              </>
            ) : (
              <>
                {purposeText
                  ? isHi
                    ? `${purposeText} में सहयोग दिया`
                    : `Supported ${purposeText}`
                  : isHi
                    ? "जन आरोग्य अभियान में सहयोग दिया"
                    : "Supported Jan Arogya Campaign"}
              </>
            )}
          </span>
          {metaLabel && (
            <>
              <span className="rc-sep" aria-hidden="true">•</span>
              <span className="rc-time">{metaLabel}</span>
            </>
          )}
        </span>
      </div>
    );
  };

  return (
    <section
      aria-label={isHi ? "हाल ही में मिला सहयोग" : "Recent Contributions"}
      className="rc-section-outer"
    >
      <style>{`
        .rc-section-outer {
          width: 100%;
          padding: 14px 40px;
          box-sizing: border-box;
          background: #ffffff;
        }
        .rc-strip-card {
          max-width: 1320px;
          margin: 0 auto;
          background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
          border: 1px solid #bbf7d0;
          border-radius: 14px;
          box-shadow: 0 2px 10px rgba(21, 128, 61, 0.06);
          padding: 10px 16px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-sizing: border-box;
          overflow: hidden;
        }
        .rc-heading-box {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          flex-shrink: 0;
          padding-right: 14px;
          border-right: 1.5px solid #bbf7d0;
        }
        .rc-icon-circle {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: #dcfce7;
          border: 1px solid #86efac;
          color: #15803d;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .rc-heading-text {
          margin: 0;
          font-size: 14px;
          font-weight: 800;
          color: #14532d;
          white-space: nowrap;
          letter-spacing: normal;
          line-height: 1.25;
        }
        .rc-viewport {
          flex: 1 1 0;
          min-width: 0;
          overflow: hidden;
          display: flex;
          align-items: center;
        }
        @keyframes rcMarquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .rc-track {
          display: inline-flex;
          align-items: center;
          white-space: nowrap;
          animation: rcMarquee ${duration}s linear infinite;
          will-change: transform;
        }
        .rc-viewport:hover .rc-track,
        .rc-viewport:focus-within .rc-track {
          animation-play-state: paused;
        }
        .rc-bubble {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          width: fit-content;
          flex-shrink: 0;
          margin: 0 7px;
          padding: 6px 13px 6px 7px;
          background: #ffffff;
          border: 1px solid #dcfce7;
          border-radius: 999px;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
          white-space: nowrap;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .rc-bubble:hover,
        .rc-bubble:focus-visible {
          border-color: #16a34a;
          box-shadow: 0 2px 8px rgba(21, 128, 61, 0.14);
        }
        .rc-avatar {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
          color: #ffffff;
          font-size: 12px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .rc-bubble-body {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12.5px;
          line-height: 1.3;
          letter-spacing: normal;
        }
        .rc-donor-name {
          font-weight: 700;
          color: #14532d;
        }
        .rc-sep {
          color: #94a3b8;
          font-size: 11px;
        }
        .rc-message {
          color: #334155;
          font-weight: 500;
        }
        .rc-amount {
          color: #15803d;
          font-weight: 800;
        }
        .rc-time {
          color: #64748b;
          font-size: 11px;
          font-weight: 600;
        }

        @media (prefers-reduced-motion: reduce) {
          .rc-track {
            animation: none !important;
          }
          .rc-viewport {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
          }
        }

        @media (max-width: 1023px) {
          .rc-section-outer {
            padding: 12px 18px;
          }
        }

        @media (max-width: 767px) {
          .rc-section-outer {
            padding: 10px 12px;
          }
          .rc-strip-card {
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
            padding: 10px 12px;
            border-radius: 12px;
          }
          .rc-heading-box {
            border-right: none;
            border-bottom: 1px solid #bbf7d0;
            padding-right: 0;
            padding-bottom: 8px;
            justify-content: center;
          }
          .rc-icon-circle {
            width: 30px;
            height: 30px;
            border-radius: 8px;
          }
          .rc-heading-text {
            font-size: 13.5px;
          }
          .rc-viewport {
            flex: none;
            width: 100%;
            height: auto;
          }
          .rc-bubble {
            padding: 5px 11px 5px 6px;
            margin: 0 5px;
            gap: 7px;
          }
          .rc-avatar {
            width: 24px;
            height: 24px;
            font-size: 11px;
          }
          .rc-bubble-body {
            font-size: 11.5px;
            gap: 5px;
          }
          .rc-time {
            font-size: 10.5px;
          }
        }
      `}</style>

      <div className="rc-strip-card">
        {/* Stationary Left / Top Heading */}
        <div className="rc-heading-box">
          <span className="rc-icon-circle" aria-hidden="true">
            <HeartHandshake size={18} />
          </span>
          <h2 className="rc-heading-text">
            {isHi ? "हाल ही में मिला सहयोग" : "Recent Contributions"}
          </h2>
        </div>

        {/* Sliding Bubbles Viewport */}
        <div
          ref={viewportRef}
          className="rc-viewport"
          style={{
            justifyContent: shouldScroll ? "flex-start" : "center",
            WebkitMaskImage: shouldScroll
              ? "linear-gradient(90deg, transparent 0%, #000 2%, #000 98%, transparent 100%)"
              : "none",
            maskImage: shouldScroll
              ? "linear-gradient(90deg, transparent 0%, #000 2%, #000 98%, transparent 100%)"
              : "none",
          }}
        >
          {shouldScroll ? (
            <div className="rc-track">
              {[0, 1].map((half) => (
                <div
                  key={half}
                  style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}
                  aria-hidden={half === 1 ? "true" : undefined}
                >
                  {Array.from({ length: repeatCount }).map((_, rIdx) => (
                    <div
                      key={rIdx}
                      ref={half === 0 && rIdx === 0 ? seqRef : null}
                      style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}
                    >
                      {contributions.map((item, idx) =>
                        renderBubble(item, `${item.id || idx}-${half}-${rIdx}`)
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}>
              {contributions.map((item, idx) => renderBubble(item, item.id || idx))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
