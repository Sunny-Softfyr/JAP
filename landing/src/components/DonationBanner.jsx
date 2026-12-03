
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import donationImage from "../assets/donation.png";

export default function DonationBanner() {
  const navigate = useNavigate();
  const [showNotice, setShowNotice] = useState(false);
  const [language, setLanguage] = useState("hi");

  const handleDonateClick = () => {
    navigate(`/donation?lang=${language}`);
    window.scrollTo(0, 0);
  };


  const isHindi = language === "hi";

  const content = {
    hi: {
      campaign: "जन आरोग्य सहयोग अभियान",
      heading1: "आपका सहयोग,",
      headingHighlight: "स्वस्थ भारत",
      heading2: "की ओर एक कदम।",
      description:
        "आइए, जन आरोग्य परियोजना के स्वास्थ्य जागरूकता एवं जनकल्याणकारी प्रयासों को मजबूत बनाने में अपना योगदान दें। आपका छोटा सा सहयोग किसी के जीवन में बड़ी उम्मीद बन सकता है।",
      donate: "अभी दान करें",
      tagline: "सेवा • सहयोग • स्वस्थ समाज",
      slogan1: "एक छोटी मदद, किसी की बड़ी उम्मीद!",
      slogan2: "आपका दान, स्वस्थ समाज की नई पहचान!",
      slogan3: "सेवा का हाथ बढ़ाएँ, खुशियों का संसार बनाएँ!",
      notice:
        "धन्यवाद! ऑनलाइन दान पोर्टल शीघ्र ही सक्रिय किया जा रहा है।",
    },
    en: {
      campaign: "JAN AROGYA SUPPORT CAMPAIGN",
      heading1: "Your Support,",
      headingHighlight: "A Healthier India",
      heading2: "Begins With One Step.",
      description:
        "Join Jan Arogya Pariyojana in strengthening health awareness and community welfare initiatives. Your small contribution can bring hope and make a meaningful difference in someone's life.",
      donate: "DONATE NOW",
      tagline: "SERVICE • SUPPORT • HEALTHY SOCIETY",
      slogan1: "A Small Act of Kindness, A Big Hope!",
      slogan2: "Your Donation, A Healthier Society!",
      slogan3: "Extend a Helping Hand, Spread Happiness!",
      notice:
        "Thank you! Our online donation portal will be activated soon.",
    },
  };

  const text = content[language];

  return (
    <section
      className="donation-banner-section"
      aria-label="Jan Arogya donation campaign"
    >
      <style>{`
        .donation-banner-section {
          position: relative;
          width: 100%;
          min-height: 470px;
          overflow: hidden;
          isolation: isolate;
          background-image:
            linear-gradient(
              90deg,
              rgba(2, 38, 22, 0.94) 0%,
              rgba(3, 53, 30, 0.87) 36%,
              rgba(3, 48, 27, 0.54) 63%,
              rgba(2, 35, 19, 0.30) 100%
            ),
            url(${donationImage});
          background-size: cover;
          background-position: center 43%;
          background-repeat: no-repeat;
          border-top: 1px solid #bbf7d0;
          border-bottom: 1px solid #bbf7d0;
        }

        .donation-banner-inner {
          position: relative;
          max-width: 1500px;
          min-height: 470px;
          margin: auto;
          padding: 75px 5% 58px;
          display: flex;
          align-items: center;
          box-sizing: border-box;
        }

        /* Language Switch */

        .donation-language-switch {
          position: absolute;
          top: 18px;
          right: 5%;
          z-index: 10;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 5px;
          border: 1px solid rgba(253, 224, 71, 0.75);
          border-radius: 50px;
          background: rgba(2, 45, 25, 0.82);
          backdrop-filter: blur(12px);
          box-shadow: 0 5px 18px rgba(0,0,0,0.25);
        }

        .donation-language-btn {
          min-width: 76px;
          padding: 9px 13px;
          border: none;
          border-radius: 30px;
          background: transparent;
          color: #e5f5e9;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .donation-language-btn.active {
          background: linear-gradient(135deg, #facc15, #fde68a);
          color: #174525;
          box-shadow: 0 2px 8px rgba(250,204,21,0.25);
        }

        .donation-language-btn:hover:not(.active) {
          background: rgba(255,255,255,0.12);
          color: #ffffff;
        }

        .donation-language-btn:focus-visible {
          outline: 2px solid #ffffff;
          outline-offset: 2px;
        }

        .donation-banner-content {
          position: relative;
          z-index: 3;
          width: 62%;
          max-width: 760px;
          color: #ffffff;
        }

        .donation-campaign-label {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 9px 17px;
          margin-bottom: 22px;
          border: 1px solid rgba(255,255,255,0.45);
          border-radius: 50px;
          background: rgba(255,255,255,0.12);
          backdrop-filter: blur(8px);
          color: #fff;
          font-size: 14px;
          font-weight: 800;
        }

        .donation-label-dot {
          width: 10px;
          height: 10px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #facc15;
          box-shadow: 0 0 0 4px rgba(250,204,21,0.2);
        }

        .donation-main-heading {
          margin: 0 0 18px;
          max-width: 720px;
          color: #ffffff;
          font-size: clamp(30px, 3.2vw, 46px);
          line-height: 1.35;
          font-weight: 900;
          letter-spacing: -0.5px;
          text-shadow: 0 3px 15px rgba(0,0,0,0.35);
        }

        .donation-main-heading span {
          color: #fde047;
          text-shadow: 0 2px 12px rgba(0,0,0,0.35);
        }

        .donation-description {
          max-width: 650px;
          margin: 0 0 27px;
          color: #f1f5f9;
          font-size: 17px;
          font-weight: 500;
          line-height: 1.85;
          text-shadow: 0 2px 8px rgba(0,0,0,0.4);
        }

        .donation-cta-area {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 13px;
        }

        .donation-cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          min-width: 245px;
          padding: 17px 30px;
          border: 2px solid rgba(255,255,255,0.75);
          border-radius: 12px;
          color: #ffffff;
          font-size: 17px;
          font-weight: 900;
          letter-spacing: 0.5px;
          cursor: pointer;
          animation:
            donationColorCycle 6s ease-in-out infinite,
            donationButtonPulse 2.8s ease-in-out infinite;
          transition: filter 0.25s ease;
          box-shadow: 0 8px 25px rgba(0,0,0,0.3);
        }

        .donation-cta-btn:hover {
          filter: brightness(1.12);
        }

        @keyframes donationColorCycle {
          0%, 100% {
            background-color: #15803d;
            border-color: #86efac;
          }
          33% {
            background-color: #ca8a04;
            border-color: #fde68a;
          }
          66% {
            background-color: #1d4ed8;
            border-color: #93c5fd;
          }
        }

        @keyframes donationButtonPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.035); }
        }

        .donation-tagline {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #fde68a;
          font-size: 14px;
          font-weight: 800;
          text-shadow: 0 2px 8px rgba(0,0,0,0.5);
        }

        /* Floating Slogans */

        .donation-floating-slogans {
          position: absolute;
          z-index: 2;
          inset: 0;
          pointer-events: none;
        }

        .donation-slogan {
          position: absolute;
          display: inline-flex;
          align-items: center;
          gap: 9px;
          max-width: 310px;
          padding: 12px 18px;
          border: 1px solid rgba(255,255,255,0.75);
          border-radius: 9px;
          background: linear-gradient(135deg, #facc15, #fde68a);
          color: #173b20;
          font-size: 14px;
          line-height: 1.5;
          font-weight: 900;
          box-shadow: 0 8px 22px rgba(0,0,0,0.28);
          animation: donationSloganFloat 3.8s ease-in-out infinite;
        }

        .donation-slogan::before {
          content: "✦";
          color: #b45309;
          font-size: 18px;
          flex-shrink: 0;
        }

        .donation-slogan-one {
          top: 23%;
          right: 6%;
        }

        .donation-slogan-two {
          top: 51%;
          right: 3%;
          animation-delay: 1.2s;
        }

        .donation-slogan-three {
          bottom: 15%;
          right: 11%;
          animation-delay: 0.6s;
        }

        @keyframes donationSloganFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-13px); }
        }

        .donation-coming-soon {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          max-width: 480px;
          padding: 12px 15px;
          margin-top: 5px;
          border: 1px solid #fde68a;
          border-left: 4px solid #eab308;
          border-radius: 8px;
          background: #fffbeb;
          color: #713f12;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.6;
        }

        .donation-notice-close {
          flex-shrink: 0;
          padding: 3px 7px;
          border: none;
          background: transparent;
          color: #713f12;
          font-size: 18px;
          cursor: pointer;
        }

        /* Tablet */

        @media (max-width: 1024px) {
          .donation-banner-inner {
            min-height: 430px;
            padding: 75px 4% 48px;
          }

          .donation-banner-content {
            width: 70%;
          }

          .donation-main-heading {
            font-size: 32px;
          }

          .donation-description {
            font-size: 15px;
          }

          .donation-slogan {
            max-width: 230px;
            font-size: 11px;
            padding: 9px 12px;
          }

          .donation-language-switch {
            right: 4%;
          }
        }

        /* Mobile */

        @media (max-width: 767px) {
          .donation-banner-section {
            height: auto;
            min-height: 0;
            margin-bottom: 0;
            background-position: 70% center;
          }

          .donation-banner-section::before {
            background: linear-gradient(
              180deg,
              rgba(1, 35, 19, 0.91) 0%,
              rgba(1, 42, 23, 0.82) 55%,
              rgba(1, 35, 19, 0.65) 100%
            );
          }

          .donation-banner-inner {
            height: auto;
            min-height: 0;
            padding: 16px 16px 20px;
            flex-direction: column;
            align-items: stretch;
          }

          .donation-language-switch {
            position: static;
            top: auto;
            right: auto;
            align-self: flex-end;
            margin-bottom: 14px;
          }

          .donation-language-btn {
            min-width: 68px;
            padding: 8px 11px;
            font-size: 11px;
          }

          .donation-banner-content {
            width: 100%;
            max-width: 100%;
          }

          .donation-campaign-label {
            margin-bottom: 14px;
            padding: 7px 14px;
            font-size: 12px;
            white-space: nowrap;
            max-width: 100%;
          }

          .donation-main-heading {
            font-size: clamp(26px, 7.5vw, 30px);
            line-height: 1.35;
            margin-bottom: 12px;
            word-break: normal;
            overflow-wrap: normal;
            hyphens: none;
            text-shadow: 0 2px 10px rgba(0, 0, 0, 0.55);
          }

          .donation-description {
            font-size: 14.5px;
            line-height: 1.6;
            margin-bottom: 16px;
            text-shadow: 0 2px 8px rgba(0, 0, 0, 0.55);
          }

          .donation-cta-area {
            width: 100%;
            gap: 12px;
          }

          .donation-cta-btn {
            width: auto;
            min-width: 0;
            padding: 12px 22px;
            font-size: 15px;
            white-space: nowrap;
          }

          .donation-tagline {
            font-size: 12.5px;
          }

          .donation-floating-slogans {
            position: static;
            inset: auto;
            display: grid;
            width: fit-content;
            max-width: 100%;
            gap: 8px;
            justify-items: stretch;
            align-self: flex-start;
            margin-top: 18px;
            pointer-events: auto;
          }

          .donation-slogan,
          .donation-slogan-one,
          .donation-slogan-two,
          .donation-slogan-three {
            position: static;
            top: auto;
            right: auto;
            bottom: auto;
            left: auto;
            transform: none;
            max-width: 100%;
            box-sizing: border-box;
            padding: 8px 12px;
            font-size: 12.5px;
            line-height: 1.4;
            white-space: normal;
            animation: none;
          }

          .donation-coming-soon {
            font-size: 12px;
          }
        }

        @media (max-width: 360px) {
          .donation-campaign-label {
            font-size: 11px;
            padding: 6px 12px;
          }

          .donation-cta-btn {
            width: 100%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .donation-cta-btn,
          .donation-slogan {
            animation: none !important;
          }
        }
      `}</style>

      <div className="donation-banner-inner">

        {/* Top Right Language Switch */}

        <div
          className="donation-language-switch"
          role="group"
          aria-label="Select language"
        >
          <button
            type="button"
            className={`donation-language-btn ${isHindi ? "active" : ""
              }`}
            onClick={() => setLanguage("hi")}
            aria-pressed={isHindi}
          >
            हिंदी
          </button>

          <button
            type="button"
            className={`donation-language-btn ${!isHindi ? "active" : ""
              }`}
            onClick={() => setLanguage("en")}
            aria-pressed={!isHindi}
          >
            ENGLISH
          </button>
        </div>

        {/* Main Content */}

        <div className="donation-banner-content">

          <div className="donation-campaign-label">
            <span className="donation-label-dot" />
            <span>{text.campaign}</span>
          </div>

          <h2 className="donation-main-heading">
            {text.heading1}
            <br />
            <span>{text.headingHighlight}</span>{" "}
            {text.heading2}
          </h2>

          <p className="donation-description">
            {text.description}
          </p>

          <div className="donation-cta-area">

            <button
              type="button"
              className="donation-cta-btn"
              onClick={handleDonateClick}
            >
              <span>{text.donate}</span>
              <span aria-hidden="true">➜</span>
            </button>

            <div className="donation-tagline">
              <span>♥</span>
              <span>{text.tagline}</span>
            </div>

            {showNotice && (
              <div
                className="donation-coming-soon"
                role="status"
              >
                <span>{text.notice}</span>

                <button
                  type="button"
                  className="donation-notice-close"
                  onClick={() => setShowNotice(false)}
                  aria-label="Close notification"
                >
                  ×
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Animated Slogans */}

        <div className="donation-floating-slogans">

          <div className="donation-slogan donation-slogan-one">
            {text.slogan1}
          </div>

          <div className="donation-slogan donation-slogan-two">
            {text.slogan2}
          </div>

          <div className="donation-slogan donation-slogan-three">
            {text.slogan3}
          </div>

        </div>

      </div>
    </section>
  );
}
