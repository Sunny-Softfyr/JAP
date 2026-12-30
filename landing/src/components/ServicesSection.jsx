import React, { useEffect, useRef, useState } from "react";
import japServiceMask from "../assets/jap-service-mask.png";

/**
 * Returns the crisp healthcare overlay SVG rendered on the center of each
 * service card's JAP mask, matched to service numbers 01–08.
 */
function renderMaskOverlayIcon(num) {
  switch (num) {
    case "01":
      return (
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M24 41C24 41 7 30.2 7 17.5C7 11.9 11.4 7.5 16.9 7.5C20.2 7.5 22.8 9.2 24 11.7C25.2 9.2 27.8 7.5 31.1 7.5C36.6 7.5 41 11.9 41 17.5C41 30.2 24 41 24 41Z"
            stroke="#a3e635"
            strokeWidth="2.8"
            strokeLinejoin="round"
            fill="rgba(163, 230, 53, 0.14)"
          />
          <path
            d="M11 23H17.5L20.5 16L25 30L28.5 21H37"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "02":
      return (
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M14 9V18C14 23.5 18.5 28 24 28C29.5 28 34 23.5 34 18V9"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path d="M11 9H17M31 9H37" stroke="#a3e635" strokeWidth="2.8" strokeLinecap="round" />
          <path
            d="M24 28V33C24 37.4 27.6 41 32 41C36.4 41 40 37.4 40 33V26"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="40" cy="23" r="3.5" fill="#a3e635" stroke="#ffffff" strokeWidth="1.8" />
        </svg>
      );
    case "03":
      return (
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="22" cy="17" r="6.5" stroke="#ffffff" strokeWidth="2.6" fill="rgba(163, 230, 53, 0.18)" />
          <path
            d="M13 18C13 11.5 17 7.5 22 7.5C27 7.5 31 11.5 31 18"
            stroke="#a3e635"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M11 39C11 32.5 15.8 28 22 28C25.5 28 28.6 29.4 30.7 31.8"
            stroke="#ffffff"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="34" cy="34" r="7" fill="#a3e635" />
          <path d="M34 30.5V37.5M30.5 34H37.5" stroke="#064e1d" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case "04":
      return (
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="25" r="13.5" stroke="#ffffff" strokeWidth="2.8" fill="rgba(163, 230, 53, 0.15)" />
          <path d="M24 11.5C24 8.5 26.8 6.5 29.5 8" stroke="#a3e635" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="19" cy="23.5" r="2" fill="#ffffff" />
          <circle cx="29" cy="23.5" r="2" fill="#ffffff" />
          <path d="M18.5 29.5C20 32 22 33 24 33C26 33 28 32 29.5 29.5" stroke="#a3e635" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="9" cy="25" r="2.2" fill="#ffffff" />
          <circle cx="39" cy="25" r="2.2" fill="#ffffff" />
        </svg>
      );
    case "05":
      return (
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M8 23L24 10L40 23"
            stroke="#a3e635"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13 21V38H35V21"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinejoin="round"
            fill="rgba(255, 255, 255, 0.1)"
          />
          <path d="M24 23.5V32.5M19.5 28H28.5" stroke="#a3e635" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "06":
      return (
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="13" r="4.2" fill="#a3e635" />
          <path
            d="M24 19C20 19 17 22 15 26L11 29.5C10 30.4 10.5 32 11.8 32H18.5L24 27.5L29.5 32H36.2C37.5 32 38 30.4 37 29.5L33 26C31 22 28 19 24 19Z"
            fill="#ffffff"
          />
          <path
            d="M13 37.5C16.5 35.5 20 34.5 24 34.5C28 34.5 31.5 35.5 35 37.5"
            stroke="#a3e635"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "07":
      return (
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect
            x="9"
            y="10"
            width="30"
            height="22"
            rx="4"
            stroke="#ffffff"
            strokeWidth="2.8"
            fill="rgba(163, 230, 53, 0.14)"
          />
          <path d="M24 16V26M19 21H29" stroke="#a3e635" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 32V38M17 38H31" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "08":
    default:
      return (
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M24 8C24 8 12 21.5 12 29.5C12 36.1 17.4 41.5 24 41.5C30.6 41.5 36 36.1 36 29.5C36 21.5 24 8 24 8Z"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinejoin="round"
            fill="rgba(163, 230, 53, 0.16)"
          />
          <circle cx="24" cy="29.5" r="6.5" fill="#a3e635" />
          <path d="M24 26V33M20.5 29.5H27.5" stroke="#064e1d" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
}

const ServicesSection = React.memo(function ServicesSection({ services, isHi }) {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(
    () => typeof IntersectionObserver === "undefined"
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sectionRef}
      className={`jap-services-section${isVisible ? " is-visible" : ""}`}
      data-testid="jap-services-section"
    >
      <style>{`
        .jap-services-section {
          width: 100%;
          box-sizing: border-box;
        }
        .jap-services-header {
          margin-bottom: 22px;
        }
        .jap-services-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
          flex-wrap: wrap;
        }
        .jap-services-accent-bar {
          width: 4px;
          height: 24px;
          background: #16803d;
          border-radius: 2px;
          flex-shrink: 0;
        }
        .jap-services-title {
          font-size: clamp(20px, 2vw, 24px);
          font-weight: 800;
          color: #14532d;
          margin: 0;
          letter-spacing: 0.01em;
        }
        .jap-services-subtitle-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 3px 0 0 14px;
          flex-wrap: wrap;
        }
        .jap-services-subtitle {
          font-size: 13.5px;
          color: #475569;
          margin: 0;
          font-weight: 500;
        }
        .jap-services-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 32px;
          width: 100%;
          box-sizing: border-box;
        }
        .jap-service-card {
          background: linear-gradient(180deg, #fcfdf9 0%, #f5fbf5 100%);
          border: 1.5px solid rgba(22, 163, 74, 0.28);
          border-radius: 16px;
          box-shadow: 0 6px 18px rgba(15, 81, 50, 0.06);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-sizing: border-box;
          height: 100%;
          opacity: 0;
          transform: translate3d(0, 14px, 0);
          transition:
            opacity 0.5s ease,
            transform 0.35s ease,
            box-shadow 0.28s ease,
            border-color 0.28s ease;
        }
        .jap-services-section.is-visible .jap-service-card {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
        .jap-service-card:hover {
          transform: translate3d(0, -4px, 0);
          box-shadow: 0 14px 28px rgba(15, 81, 50, 0.12);
          border-color: rgba(22, 163, 74, 0.55);
        }
        .jap-service-card-body {
          padding: 16px 16px 12px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .jap-service-card-top {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 10px;
        }
        .jap-service-icon-box {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          background: rgba(22, 163, 74, 0.11);
          border: 1px solid rgba(22, 163, 74, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #15803d;
          flex-shrink: 0;
        }
        .jap-service-heading {
          font-size: 15.5px;
          font-weight: 800;
          color: #14532d;
          margin: 0;
          line-height: 1.3;
        }
        .jap-service-bullets {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .jap-service-bullet-item {
          font-size: 12.8px;
          line-height: 1.45;
          color: #1f2937;
          display: flex;
          align-items: flex-start;
          gap: 7px;
        }
        .jap-service-bullet-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #16a34a;
          margin-top: 6px;
          flex-shrink: 0;
        }

        /* Bottom Mask Showcase */
        .jap-service-mask-stage {
          position: relative;
          width: 100%;
          height: 154px;
          margin-top: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px 12px 12px;
          box-sizing: border-box;
          overflow: hidden;
          background:
            radial-gradient(ellipse 75% 75% at 50% 45%, rgba(255, 255, 255, 0.94) 0%, rgba(232, 249, 235, 0.9) 55%, rgba(203, 241, 211, 0.95) 100%);
          border-top: 1px solid rgba(22, 163, 74, 0.12);
        }
        .jap-service-wave-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 1;
          animation: japServiceWaveDrift 9s ease-in-out infinite;
          will-change: transform;
        }
        .jap-service-mask-wrap {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 245px;
          height: 124px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: japServiceMaskFloat 5.4s ease-in-out infinite;
          will-change: transform;
        }
        .jap-service-mask-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
          filter:
            drop-shadow(0 10px 16px rgba(6, 78, 29, 0.24))
            drop-shadow(0 3px 6px rgba(0, 0, 0, 0.1));
        }
        .jap-service-mask-icon {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-top: 8px;
          pointer-events: none;
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25));
        }

        .jap-service-num-pill {
          position: absolute;
          top: 6px;
          left: 50%;
          transform: translateX(-50%);
          background: #ffffff;
          color: #14532d;
          font-size: 11px;
          font-weight: 800;
          line-height: 1;
          padding: 3px 9px;
          border-radius: 999px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
          border: 1px solid rgba(22, 163, 74, 0.28);
          letter-spacing: 0.04em;
          pointer-events: none;
        }
        @keyframes japServiceMaskFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -4px, 0); }
        }
        @keyframes japServiceWaveDrift {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(0, 2px, 0) scale(1.02); }
        }

        @media (max-width: 1100px) {
          .jap-services-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px;
          }
          .jap-service-mask-stage {
            height: 162px;
          }
          .jap-service-mask-wrap {
            max-width: 265px;
            height: 132px;
          }
        }

        @media (max-width: 640px) {
          .jap-services-grid {
            grid-template-columns: 1fr;
            gap: 14px;
          }
          .jap-service-card-body {
            padding: 15px 14px 12px;
          }
          .jap-service-mask-stage {
            height: 158px;
          }
          .jap-service-mask-wrap {
            max-width: 255px;
            height: 128px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .jap-service-card {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }
          .jap-service-mask-wrap,
          .jap-service-wave-bg {
            animation: none !important;
          }
        }
      `}</style>

      {/* Section Heading */}
      <div className="jap-services-header">
        <div className="jap-services-title-row">
          <div className="jap-services-accent-bar" />
          <h3
            className="jap-services-title"
            style={{
              fontFamily: isHi
                ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif"
                : "'Inter', system-ui, sans-serif",
            }}
          >
            {isHi ? "हमारी प्रमुख सेवाएँ" : "Our Key Services"}
          </h3>
          <svg width="24" height="20" viewBox="0 0 28 22" fill="none" aria-hidden="true">
            <path d="M3 19C6 9 15 3 26 3C22 14 14 20 3 19Z" fill="#4ade80" />
            <path d="M3 19C11 13 18 8 25 4" stroke="#15803d" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
        <div className="jap-services-subtitle-row">
          <p className="jap-services-subtitle">
            {isHi
              ? "स्वास्थ्य जागरूकता, जांच शिविर एवं जनकल्याणकारी मार्गदर्शन सेवाएँ"
              : "Healthcare awareness, check-up camps, and public welfare guidance services"}
          </p>
        </div>
      </div>

      {/* 8 Service Cards Grid */}
      <div className="jap-services-grid">
        {services.map((s, idx) => {
          const content = isHi ? s.hi : s.en;
          const fontFamily = isHi
            ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif"
            : "'Inter', system-ui, sans-serif";

          return (
            <article
              key={s.num || idx}
              className="jap-service-card"
              style={{ transitionDelay: `${idx * 45}ms` }}
            >
              {/* Top: Service Icon + Heading + Description Bullets */}
              <div className="jap-service-card-body">
                <div className="jap-service-card-top">
                  <div className="jap-service-icon-box" aria-hidden="true">
                    {s.icon}
                  </div>
                  <h4 className="jap-service-heading" style={{ fontFamily }}>
                    {content.title}
                  </h4>
                </div>

                <ul className="jap-service-bullets">
                  {content.bullets.map((b, bIdx) => (
                    <li
                      key={bIdx}
                      className="jap-service-bullet-item"
                      style={{ fontFamily }}
                    >
                      <span className="jap-service-bullet-dot" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bottom: Prominent JAP Mask with Number 01–08 & Healthcare Icon */}
              <div className="jap-service-mask-stage">
                <svg
                  className="jap-service-wave-bg"
                  viewBox="0 0 320 150"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0,96 C68,118 110,136 160,134 C215,132 258,112 320,94 L320,150 L0,150 Z"
                    fill="#86efac"
                    fillOpacity="0.45"
                  />
                  <path
                    d="M0,114 C75,134 125,144 175,140 C228,136 272,120 320,110 L320,150 L0,150 Z"
                    fill="#22c55e"
                    fillOpacity="0.5"
                  />
                  <path
                    d="M0,132 C85,145 145,148 210,144 C255,140 288,132 320,126 L320,150 L0,150 Z"
                    fill="#16a34a"
                    fillOpacity="0.62"
                  />
                </svg>

                <div className="jap-service-mask-wrap">
                  <img
                    src={japServiceMask}
                    alt={`${content.title} (${s.num})`}
                    width={800}
                    height={400}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="jap-service-mask-img"
                  />
                  <div className="jap-service-mask-icon" aria-hidden="true">
                    {renderMaskOverlayIcon(s.num)}
                  </div>
                  <span className="jap-service-num-pill">{s.num}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
});

export default ServicesSection;
