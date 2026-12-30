import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { landingConfigAPI } from "../utils/api.js";

export default function ApplicationTutorialStrip() {
  const [careersYoutubeUrl, setCareersYoutubeUrl] = useState("");
  const [loadingYoutubeUrl, setLoadingYoutubeUrl] = useState(true);
  const [youtubeNotice, setYoutubeNotice] = useState("");

  useEffect(() => {
    let mounted = true;
    landingConfigAPI
      .getCareersYoutubeUrl()
      .then((res) => {
        if (!mounted) return;
        setCareersYoutubeUrl(String(res?.careersYoutubeUrl || "").trim());
      })
      .catch(() => {
        if (mounted) setCareersYoutubeUrl("");
      })
      .finally(() => {
        if (mounted) setLoadingYoutubeUrl(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const labelContent = (
    <span className="jap-yt-cta-bilingual">
      <span className="jap-yt-cta-hi">आवेदन पत्र भरने की पूरी प्रक्रिया देखें</span>
      <span className="jap-yt-cta-sep" aria-hidden="true">|</span>
      <span className="jap-yt-cta-en">Watch the Complete Form Filling Process</span>
    </span>
  );

  const ctaContent = careersYoutubeUrl ? (
    <div className="jap-yt-cta-group">
      <a
        href={careersYoutubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="jap-yt-cta-text"
      >
        {labelContent}
      </a>
      <a
        href={careersYoutubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="jap-yt-cta-btn"
      >
        <span className="jap-yt-icon-badge" aria-hidden="true">
          <Play size={11} fill="#fff" strokeWidth={0} />
        </span>
        <span>YouTube</span>
      </a>
    </div>
  ) : (
    <div className="jap-yt-cta-group">
      <button
        type="button"
        onClick={() =>
          setYoutubeNotice(
            loadingYoutubeUrl
              ? "Loading tutorial video link..."
              : "Tutorial video is not configured yet."
          )
        }
        className="jap-yt-cta-text jap-yt-cta-text-btn"
      >
        {labelContent}
      </button>
      <button
        type="button"
        aria-disabled="true"
        onClick={() =>
          setYoutubeNotice(
            loadingYoutubeUrl
              ? "Loading tutorial video link..."
              : "Tutorial video is not configured yet."
          )
        }
        className="jap-yt-cta-btn jap-yt-cta-btn-disabled"
      >
        <span className="jap-yt-icon-badge" aria-hidden="true">
          <Play size={11} fill="#fff" strokeWidth={0} />
        </span>
        <span>YouTube</span>
      </button>
    </div>
  );

  return (
    <div
      data-testid="home-application-tutorial"
      className="jap-yt-cta-outer"
    >
      <style>{`
        .jap-yt-cta-outer {
          max-width: 1400px;
          width: 100%;
          margin: 16px auto 0;
          padding: 0 clamp(12px, 2.5vw, 28px);
          box-sizing: border-box;
        }
        .jap-yt-cta-track {
          width: 100%;
          overflow: hidden;
          border-radius: 14px;
          padding: 10px 16px;
          box-sizing: border-box;
          background: linear-gradient(90deg, rgba(255, 255, 255, 0.96) 0%, rgba(254, 242, 242, 0.85) 50%, rgba(255, 255, 255, 0.96) 100%);
          border: 1px solid rgba(220, 38, 38, 0.16);
          box-shadow: 0 4px 16px rgba(220, 38, 38, 0.06);
          display: flex;
          align-items: center;
          position: relative;
        }
        .jap-yt-cta-marquee {
          position: relative;
          display: inline-flex;
          align-items: center;
          width: max-content;
          max-width: 100%;
          animation: japYoutubePingPong 10s ease-in-out infinite alternate;
          will-change: left, transform;
        }
        .jap-yt-cta-track:hover .jap-yt-cta-marquee,
        .jap-yt-cta-track:focus-within .jap-yt-cta-marquee {
          animation-play-state: paused;
        }
        .jap-yt-cta-group {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          white-space: nowrap;
          max-width: 100%;
        }
        .jap-yt-cta-text {
          display: inline-flex;
          align-items: center;
          text-decoration: none;
          line-height: 1.4;
        }
        .jap-yt-cta-text-btn {
          background: transparent;
          border: none;
          padding: 0;
          cursor: pointer;
          font-family: inherit;
        }
        .jap-yt-cta-bilingual {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: center;
        }
        .jap-yt-cta-hi {
          color: #14532d;
          font-weight: 800;
          font-size: clamp(14px, 1.45vw, 16px);
        }
        .jap-yt-cta-sep {
          color: #cbd5e1;
          font-weight: 500;
        }
        .jap-yt-cta-en {
          color: #dc2626;
          font-weight: 700;
          font-size: clamp(13px, 1.3vw, 15px);
        }
        .jap-yt-cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          height: 34px;
          padding: 0 15px;
          border-radius: 999px;
          border: none;
          background: linear-gradient(135deg, #ff1a1a 0%, #dc2626 100%);
          color: #ffffff;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          line-height: 1;
          flex-shrink: 0;
          box-shadow: 0 0 12px rgba(255, 0, 0, 0.25), 0 3px 8px rgba(220, 38, 38, 0.2);
          animation: japYtBtnPulse 2.4s ease-in-out infinite;
          transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
        }
        .jap-yt-cta-btn:hover {
          transform: translateY(-1px) scale(1.04);
          box-shadow: 0 0 18px rgba(255, 0, 0, 0.38), 0 5px 14px rgba(220, 38, 38, 0.28);
          filter: brightness(1.05);
        }
        .jap-yt-cta-btn-disabled {
          opacity: 0.72;
          cursor: not-allowed;
          animation: none;
        }
        .jap-yt-icon-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 13px;
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.24);
          flex-shrink: 0;
        }
        @keyframes japYoutubePingPong {
          0% {
            left: 0%;
            transform: translate3d(0%, 0, 0);
          }
          100% {
            left: 100%;
            transform: translate3d(-100%, 0, 0);
          }
        }
        @keyframes japYtBtnPulse {
          0%, 100% {
            box-shadow: 0 0 10px rgba(255, 0, 0, 0.22), 0 3px 8px rgba(220, 38, 38, 0.18);
          }
          50% {
            box-shadow: 0 0 18px rgba(255, 0, 0, 0.38), 0 4px 12px rgba(220, 38, 38, 0.28);
          }
        }
        @media (max-width: 767px) {
          .jap-yt-cta-outer {
            padding: 0 12px;
            margin-top: 12px;
          }
          .jap-yt-cta-track {
            padding: 10px 10px;
            border-radius: 12px;
          }
          .jap-yt-cta-marquee {
            animation-duration: 8s;
          }
          .jap-yt-cta-group {
            gap: 8px;
            flex-wrap: wrap;
            justify-content: center;
            white-space: normal;
            text-align: center;
          }
          .jap-yt-cta-bilingual {
            gap: 2px 8px;
          }
          .jap-yt-cta-hi {
            font-size: 13.5px;
          }
          .jap-yt-cta-sep {
            display: none;
          }
          .jap-yt-cta-en {
            font-size: 12.5px;
          }
          .jap-yt-cta-btn {
            height: 30px;
            padding: 0 12px;
            font-size: 12px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .jap-yt-cta-track {
            justify-content: center;
          }
          .jap-yt-cta-marquee {
            animation: none !important;
            left: auto !important;
            transform: none !important;
            width: auto;
            max-width: 100%;
          }
          .jap-yt-cta-group {
            flex-wrap: wrap;
            justify-content: center;
            white-space: normal;
            text-align: center;
          }
          .jap-yt-cta-btn {
            animation: none !important;
          }
        }
      `}</style>

      <div className="jap-yt-cta-track">
        <div className="jap-yt-cta-marquee">{ctaContent}</div>
      </div>

      {youtubeNotice && (
        <div
          style={{
            marginTop: 6,
            textAlign: "center",
            fontSize: 12,
            color: "#6b7280",
          }}
        >
          {youtubeNotice}
        </div>
      )}
    </div>
  );
}
