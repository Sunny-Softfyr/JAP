import React from "react";
import japHeroMask from "../assets/jap-hero-mask.png";

/**
 * Three-column branded Jan Arogya Pariyojana hero banner displayed
 * immediately below the homepage YouTube video section.
 */
const HeroMaskBanner = React.memo(function HeroMaskBanner() {
  return (
    <section
      aria-label="Jan Arogya Pariyojana Healthcare Awareness Banner"
      data-testid="jap-hero-mask-banner"
      className="jap-hero-banner-outer"
    >
      <style>{`
        .jap-hero-banner-outer {
          width: 100%;
          max-width: 1400px;
          margin: 18px auto 0;
          padding: 0 clamp(12px, 2.5vw, 28px);
          box-sizing: border-box;
        }
        .jap-hero-banner-card {
          position: relative;
          width: 100%;
          min-height: 310px;
          border-radius: 20px;
          overflow: hidden;
          display: grid;
          grid-template-columns: minmax(210px, 1fr) minmax(300px, 1.35fr) minmax(210px, 1fr);
          align-items: center;
          gap: clamp(12px, 2vw, 24px);
          padding: 20px clamp(18px, 3vw, 38px);
          background:
            radial-gradient(ellipse 56% 86% at 50% 50%, rgba(255, 255, 255, 0.96) 0%, rgba(240, 253, 244, 0.9) 46%, rgba(209, 244, 215, 0.96) 100%),
            linear-gradient(135deg, #dcf5e0 0%, #f3fbf4 50%, #d4f1d9 100%);
          border: 1px solid rgba(22, 163, 74, 0.18);
          box-shadow:
            0 14px 34px rgba(15, 81, 50, 0.09),
            inset 0 1px 0 rgba(255, 255, 255, 0.92);
          box-sizing: border-box;
        }
        .jap-hero-wave {
          position: absolute;
          bottom: 0;
          height: 100%;
          width: clamp(160px, 31%, 440px);
          pointer-events: none;
          user-select: none;
          z-index: 1;
          will-change: transform;
        }
        .jap-hero-wave-left {
          left: 0;
          animation: japWaveFloatLeft 9s ease-in-out infinite;
        }
        .jap-hero-wave-right {
          right: 0;
          animation: japWaveFloatRight 9s ease-in-out infinite;
        }
        .jap-hero-leaf {
          position: absolute;
          top: 10px;
          pointer-events: none;
          user-select: none;
          z-index: 1;
          opacity: 0.72;
        }
        .jap-hero-leaf-left {
          left: 12px;
        }
        .jap-hero-leaf-right {
          right: 12px;
          transform: scaleX(-1);
        }

        /* Side Columns */
        .jap-hero-side {
          position: relative;
          z-index: 3;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 6px;
          padding: 12px 10px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.52);
          backdrop-filter: blur(4px);
          border: 1px solid rgba(22, 163, 74, 0.12);
          box-shadow: 0 6px 18px rgba(15, 81, 50, 0.05);
          box-sizing: border-box;
        }
        .jap-hero-side-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: linear-gradient(135deg, rgba(220, 252, 231, 0.95) 0%, rgba(187, 247, 208, 0.8) 100%);
          border: 1px solid rgba(22, 163, 74, 0.2);
          margin-bottom: 2px;
          animation: japSideIconFloat 4.2s ease-in-out infinite;
        }
        .jap-hero-side-icon-heart {
          animation: japHeartPulse 2.4s ease-in-out infinite;
        }
        .jap-hero-side-heading {
          margin: 0;
          font-size: clamp(18px, 1.8vw, 23px);
          font-weight: 800;
          color: #064e1d;
          line-height: 1.25;
          letter-spacing: -0.01em;
        }
        .jap-hero-side-sub {
          margin: 0;
          font-size: clamp(11.5px, 1.05vw, 13px);
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #15803d;
        }
        .jap-hero-side-desc {
          margin: 2px 0 0;
          font-size: clamp(12.5px, 1.15vw, 14px);
          font-weight: 500;
          color: #1f3b26;
          line-height: 1.45;
          max-width: 26ch;
        }
        .jap-hero-side-accent {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 4px;
          font-size: 11.5px;
          font-weight: 600;
          color: #166534;
          opacity: 0.88;
        }

        /* Center Mask Column */
        .jap-hero-center {
          position: relative;
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 0;
        }
        .jap-hero-mask-glow {
          position: absolute;
          width: 82%;
          height: 76%;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(74, 222, 128, 0.34) 0%, rgba(34, 197, 94, 0.14) 52%, transparent 74%);
          filter: blur(16px);
          z-index: 1;
          pointer-events: none;
          animation: japMaskGlowPulse 4s ease-in-out infinite;
        }
        .jap-hero-mask-ring {
          position: absolute;
          bottom: 4px;
          width: 78%;
          height: 28px;
          border-radius: 50%;
          border: 2px solid rgba(250, 204, 21, 0.42);
          box-shadow: 0 0 18px rgba(74, 222, 128, 0.38);
          z-index: 1;
          pointer-events: none;
          opacity: 0.8;
        }
        .jap-hero-mask-img {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 470px;
          max-height: 255px;
          height: auto;
          object-fit: contain;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
          filter:
            drop-shadow(0 16px 26px rgba(6, 78, 29, 0.25))
            drop-shadow(0 4px 10px rgba(0, 0, 0, 0.12));
          animation: japMaskFloat 5.2s ease-in-out infinite;
          will-change: transform;
        }

        @keyframes japWaveFloatLeft {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(-6px, 4px, 0) scale(1.02); }
        }
        @keyframes japWaveFloatRight {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(6px, 4px, 0) scale(1.02); }
        }
        @keyframes japMaskFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -6px, 0); }
        }
        @keyframes japMaskGlowPulse {
          0%, 100% { opacity: 0.78; transform: scale(0.98); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        @keyframes japSideIconFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -4px, 0); }
        }
        @keyframes japHeartPulse {
          0%, 100% { transform: scale(1); }
          35% { transform: scale(1.08); }
          55% { transform: scale(1.02); }
          75% { transform: scale(1.06); }
        }

        /* Tablet */
        @media (max-width: 1024px) {
          .jap-hero-banner-card {
            min-height: 255px;
            grid-template-columns: minmax(175px, 1fr) minmax(240px, 1.25fr) minmax(175px, 1fr);
            gap: 12px;
            padding: 16px 16px;
            border-radius: 16px;
          }
          .jap-hero-mask-img {
            max-width: 340px;
            max-height: 205px;
          }
          .jap-hero-side {
            padding: 10px 8px;
          }
          .jap-hero-side-icon {
            width: 40px;
            height: 40px;
          }
          .jap-hero-wave {
            width: clamp(110px, 26%, 280px);
          }
        }

        /* Mobile */
        @media (max-width: 767px) {
          .jap-hero-banner-outer {
            margin-top: 14px;
            padding: 0 12px;
          }
          .jap-hero-banner-card {
            min-height: auto;
            grid-template-columns: 1fr 1fr;
            grid-template-areas:
              "center center"
              "left right";
            gap: 12px 10px;
            padding: 18px 12px 16px;
            border-radius: 16px;
          }
          .jap-hero-center {
            grid-area: center;
            padding: 4px 0 6px;
          }
          .jap-hero-side-left {
            grid-area: left;
          }
          .jap-hero-side-right {
            grid-area: right;
          }
          .jap-hero-mask-img {
            max-width: 300px;
            max-height: 170px;
            width: 92%;
          }
          .jap-hero-side {
            height: 100%;
            padding: 10px 8px;
            border-radius: 12px;
            gap: 4px;
          }
          .jap-hero-side-icon {
            width: 36px;
            height: 36px;
            border-radius: 10px;
          }
          .jap-hero-side-heading {
            font-size: 15px;
          }
          .jap-hero-side-sub {
            font-size: 10.5px;
          }
          .jap-hero-side-desc {
            font-size: 12px;
            line-height: 1.4;
          }
          .jap-hero-wave {
            width: clamp(78px, 24%, 150px);
            opacity: 0.78;
          }
          .jap-hero-leaf {
            opacity: 0.45;
          }
        }

        /* Small Mobile */
        @media (max-width: 479px) {
          .jap-hero-banner-card {
            grid-template-columns: 1fr;
            grid-template-areas:
              "center"
              "left"
              "right";
            gap: 10px;
            padding: 16px 12px;
          }
          .jap-hero-mask-img {
            max-width: 280px;
            max-height: 155px;
          }
          .jap-hero-side {
            padding: 10px 12px;
          }
          .jap-hero-side-desc {
            max-width: 34ch;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .jap-hero-wave-left,
          .jap-hero-wave-right,
          .jap-hero-mask-img,
          .jap-hero-mask-glow,
          .jap-hero-side-icon,
          .jap-hero-side-icon-heart {
            animation: none !important;
          }
        }
      `}</style>

      <div className="jap-hero-banner-card">
        {/* Left layered green waves */}
        <svg
          className="jap-hero-wave jap-hero-wave-left"
          viewBox="0 0 420 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="japWaveLeft1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#86efac" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id="japWaveLeft2" x1="0%" y1="15%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4ade80" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#16a34a" stopOpacity="0.86" />
            </linearGradient>
            <linearGradient id="japWaveLeft3" x1="0%" y1="30%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#15803d" stopOpacity="0.94" />
            </linearGradient>
          </defs>
          <path
            d="M0,45 C95,75 150,192 265,244 C325,270 375,284 420,300 L0,300 Z"
            fill="url(#japWaveLeft1)"
          />
          <path
            d="M0,102 C85,126 135,220 245,264 C295,284 342,293 385,300 L0,300 Z"
            fill="url(#japWaveLeft2)"
          />
          <path
            d="M0,162 C70,185 115,248 215,285 C252,296 285,299 315,300 L0,300 Z"
            fill="url(#japWaveLeft3)"
          />
        </svg>

        {/* Right layered green waves */}
        <svg
          className="jap-hero-wave jap-hero-wave-right"
          viewBox="0 0 420 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="japWaveRight1" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#86efac" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id="japWaveRight2" x1="100%" y1="15%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4ade80" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#16a34a" stopOpacity="0.86" />
            </linearGradient>
            <linearGradient id="japWaveRight3" x1="100%" y1="30%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#15803d" stopOpacity="0.94" />
            </linearGradient>
          </defs>
          <path
            d="M420,45 C325,75 270,192 155,244 C95,270 45,284 0,300 L420,300 Z"
            fill="url(#japWaveRight1)"
          />
          <path
            d="M420,102 C335,126 285,220 175,264 C125,284 78,293 35,300 L420,300 Z"
            fill="url(#japWaveRight2)"
          />
          <path
            d="M420,162 C350,185 305,248 205,285 C168,296 135,299 105,300 L420,300 Z"
            fill="url(#japWaveRight3)"
          />
        </svg>

        {/* Subtle corner leaf accents */}
        <svg className="jap-hero-leaf jap-hero-leaf-left" width="54" height="36" viewBox="0 0 54 36" fill="none" aria-hidden="true">
          <path d="M4 30C10 14 25 6 48 6C42 22 28 31 4 30Z" fill="#22c55e" fillOpacity="0.35" />
          <path d="M4 30C18 22 31 15 46 7" stroke="#15803d" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <svg className="jap-hero-leaf jap-hero-leaf-right" width="54" height="36" viewBox="0 0 54 36" fill="none" aria-hidden="true">
          <path d="M4 30C10 14 25 6 48 6C42 22 28 31 4 30Z" fill="#22c55e" fillOpacity="0.35" />
          <path d="M4 30C18 22 31 15 46 7" stroke="#15803d" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
        </svg>

        {/* Left Column — Healthcare Awareness */}
        <div className="jap-hero-side jap-hero-side-left">
          <div className="jap-hero-side-icon jap-hero-side-icon-heart" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <path
                d="M16 27.5C16 27.5 4.5 20.2 4.5 11.8C4.5 8.1 7.4 5.2 11 5.2C13.2 5.2 15.1 6.3 16 8C16.9 6.3 18.8 5.2 21 5.2C24.6 5.2 27.5 8.1 27.5 11.8C27.5 20.2 16 27.5 16 27.5Z"
                fill="#16a34a"
                fillOpacity="0.18"
                stroke="#15803d"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M8.5 15.5H12L14 11.5L17 19.5L19.5 14H23.5"
                stroke="#dc2626"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h2 className="jap-hero-side-heading">स्वास्थ्य जागरूकता</h2>
          <p className="jap-hero-side-sub">Health Awareness</p>
          <p className="jap-hero-side-desc">
            नियमित स्वास्थ्य जांच से स्वस्थ जीवन की ओर एक कदम।
          </p>
        </div>

        {/* Center Column — Original JAP Mask */}
        <div className="jap-hero-center">
          <div className="jap-hero-mask-glow" aria-hidden="true" />
          <div className="jap-hero-mask-ring" aria-hidden="true" />
          <img
            src={japHeroMask}
            alt="जन आरोग्य परियोजना — समय पर जांच, स्वस्थ जीवन"
            width={1000}
            height={500}
            loading="eager"
            decoding="async"
            draggable={false}
            className="jap-hero-mask-img"
          />
        </div>

        {/* Right Column — Healthy Lifestyle */}
        <div className="jap-hero-side jap-hero-side-right">
          <div className="jap-hero-side-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <path
                d="M16 26V14"
                stroke="#15803d"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M16 17C16 11.5 20.5 7 26.5 7C26.5 13 22 17.5 16 17Z"
                fill="#22c55e"
                fillOpacity="0.32"
                stroke="#15803d"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path
                d="M16 20C16 14.5 11.5 10 5.5 10C5.5 16 10 20.5 16 20Z"
                fill="#4ade80"
                fillOpacity="0.32"
                stroke="#15803d"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <circle cx="16" cy="7.5" r="2.2" fill="#16a34a" />
            </svg>
          </div>
          <h2 className="jap-hero-side-heading">स्वस्थ जीवनशैली</h2>
          <p className="jap-hero-side-sub">Healthy Lifestyle</p>
          <p className="jap-hero-side-desc">
            संतुलित आहार, योग और स्वच्छता अपनाएं।
          </p>
        </div>
      </div>
    </section>
  );
});

export default HeroMaskBanner;
