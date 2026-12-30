import React, { useEffect, useRef, useState } from "react";
import { FaAndroid } from "react-icons/fa";

const TOAST_DURATION_MS = 4500;

/**
 * Compact vertical floating Android app download capsule on the right edge.
 * Content reads from bottom to top: small Android icon -> "Download Our Mobile App".
 */
const FloatingMobileAppButton = React.memo(function FloatingMobileAppButton() {
  const [showToast, setShowToast] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleOpenNotice = () => {
    setShowToast(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setShowToast(false);
      timerRef.current = null;
    }, TOAST_DURATION_MS);
  };

  const handleCloseNotice = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setShowToast(false);
  };

  return (
    <>
      <style>{`
        .jap-play-float-wrap {
          position: fixed;
          right: max(8px, env(safe-area-inset-right, 0px));
          top: calc(50% + 26px);
          transform: translateY(-50%);
          z-index: 998;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
        .jap-play-float-btn {
          width: 31px;
          padding: 9px 3px;
          border-radius: 999px;
          background: linear-gradient(180deg, #064e1d 0%, #0b6e28 52%, #053e16 100%);
          border: 1.5px solid #4ade80;
          box-shadow:
            0 0 12px rgba(74, 222, 128, 0.4),
            0 6px 16px rgba(6, 78, 29, 0.3);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          cursor: pointer;
          box-sizing: border-box;
          animation: japPlayGlowPulse 2.8s ease-in-out infinite;
          transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
        }
        .jap-play-float-btn:hover {
          transform: translateY(-2px) scale(1.03);
          border-color: #86efac;
          box-shadow:
            0 0 18px rgba(74, 222, 128, 0.58),
            0 8px 20px rgba(6, 78, 29, 0.4);
        }
        .jap-play-float-btn:focus-visible {
          outline: 2px solid #86efac;
          outline-offset: 2px;
        }
        .jap-play-top-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 13px;
          height: 13px;
          flex-shrink: 0;
        }
        .jap-play-vertical-text {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          font-size: 9.5px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: 0.02em;
          line-height: 1.1;
          white-space: nowrap;
          user-select: none;
        }
        .jap-play-highlight {
          color: #fde047;
        }
        .jap-play-android-icon {
          color: #a3e635;
          font-size: 14px;
          line-height: 1;
          flex-shrink: 0;
        }
        .jap-play-toast {
          position: fixed;
          right: max(48px, calc(env(safe-area-inset-right, 0px) + 46px));
          top: calc(50% + 26px);
          transform: translateY(-50%);
          z-index: 1000;
          width: min(320px, calc(100vw - 64px));
          background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%);
          border: 1.5px solid #16a34a;
          border-left: 4px solid #15803d;
          border-radius: 14px;
          padding: 12px 32px 12px 14px;
          box-shadow: 0 12px 30px rgba(15, 81, 50, 0.22), 0 4px 10px rgba(0, 0, 0, 0.08);
          box-sizing: border-box;
          animation: japPlayToastIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .jap-play-toast-close {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 22px;
          height: 22px;
          border-radius: 999px;
          border: 1px solid rgba(22, 163, 74, 0.24);
          background: rgba(220, 252, 231, 0.8);
          color: #14532d;
          font-size: 13px;
          font-weight: 700;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0;
        }
        .jap-play-toast-close:hover {
          background: #bbf7d0;
        }
        .jap-play-toast-en {
          margin: 0;
          font-size: 13px;
          font-weight: 700;
          color: #14532d;
          line-height: 1.45;
        }
        .jap-play-toast-hi {
          margin: 6px 0 0;
          font-size: 12.5px;
          font-weight: 600;
          color: #166534;
          line-height: 1.45;
        }

        @keyframes japPlayGlowPulse {
          0%, 100% {
            box-shadow:
              0 0 10px rgba(74, 222, 128, 0.35),
              0 6px 16px rgba(6, 78, 29, 0.28);
          }
          50% {
            box-shadow:
              0 0 17px rgba(74, 222, 128, 0.56),
              0 8px 20px rgba(6, 78, 29, 0.38);
          }
        }
        @keyframes japPlayToastIn {
          0% {
            opacity: 0;
            transform: translate3d(12px, -50%, 0) scale(0.96);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, -50%, 0) scale(1);
          }
        }

        @media (max-width: 767px) {
          .jap-play-float-wrap {
            right: max(5px, env(safe-area-inset-right, 0px));
            top: calc(50% + 28px);
          }
          .jap-play-float-btn {
            width: 27px;
            padding: 8px 2px;
            gap: 4px;
          }
          .jap-play-top-icon {
            width: 11px;
            height: 11px;
          }
          .jap-play-vertical-text {
            font-size: 8.5px;
          }
          .jap-play-android-icon {
            font-size: 12px;
          }
          .jap-play-toast {
            right: max(38px, calc(env(safe-area-inset-right, 0px) + 36px));
            top: calc(50% + 28px);
            width: min(270px, calc(100vw - 52px));
            padding: 10px 30px 10px 12px;
          }
          .jap-play-toast-en {
            font-size: 12px;
          }
          .jap-play-toast-hi {
            font-size: 11.5px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .jap-play-float-btn,
          .jap-play-toast {
            animation: none !important;
          }
        }
      `}</style>

      <div className="jap-play-float-wrap">
        <button
          type="button"
          onClick={handleOpenNotice}
          className="jap-play-float-btn"
          aria-label="Download Our Mobile App"
          title="Download Our Mobile App"
          data-testid="floating-mobile-app-button"
        >
          <span className="jap-play-top-icon" aria-hidden="true">
            <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none">
              <path d="M3.6 2.3C3.2 2.7 3 3.3 3 4.1V19.9C3 20.7 3.2 21.3 3.6 21.7L3.7 21.8L12.7 12.8V12.6V12.4L3.7 2.2L3.6 2.3Z" fill="#32BBFF" />
              <path d="M15.7 15.8L12.7 12.8V12.6V12.4L15.7 9.4L15.8 9.5L19.4 11.5C20.4 12.1 20.4 13.1 19.4 13.7L15.8 15.7L15.7 15.8Z" fill="#FFCE00" />
              <path d="M15.8 15.7L12.7 12.6L3.6 21.7C3.9 22.1 4.5 22.1 5.2 21.7L15.8 15.7Z" fill="#F14336" />
              <path d="M15.8 9.5L5.2 3.5C4.5 3.1 3.9 3.1 3.6 3.5L12.7 12.6L15.8 9.5Z" fill="#00F076" />
            </svg>
          </span>
          <span className="jap-play-vertical-text">
            Download Our <span className="jap-play-highlight">Mobile App</span>
          </span>
          <FaAndroid className="jap-play-android-icon" aria-hidden="true" />
        </button>
      </div>

      {showToast && (
        <div
          role="status"
          aria-live="polite"
          className="jap-play-toast"
          data-testid="floating-mobile-app-toast"
        >
          <button
            type="button"
            onClick={handleCloseNotice}
            className="jap-play-toast-close"
            aria-label="Close notification"
          >
            ×
          </button>
          <p className="jap-play-toast-en">
            Our Mobile App will be available on Google Play Store on 25 January 2027.
          </p>
          <p className="jap-play-toast-hi">
            हमारा मोबाइल ऐप 25 जनवरी 2027 को Google Play Store पर उपलब्ध होगा।
          </p>
        </div>
      )}
    </>
  );
});

export default FloatingMobileAppButton;
