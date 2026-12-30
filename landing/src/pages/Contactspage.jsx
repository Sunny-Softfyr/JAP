import { useState } from "react";
import { useLandingConfig } from "../context/LandingConfigContext";
import contactImg from "../assets/contact.png";
import japServiceMask from "../assets/jap-service-mask.png";
import japInjectionIcon from "../assets/jap-injection-icon.png";

export default function ContactsPage() {
  const [form, setForm] = useState({
    name: "",
    contact: "",
    email: "",
    address: "",
    state: "",
    city: "",
    zip: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const { landingConfig, loadingConfig: loading } = useLandingConfig();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.name || !form.contact || !form.email) {
      setErrorMsg("Please fill out Name, Contact Number and Email Id.");
      return;
    }
    setErrorMsg("");
    setLoadingSubmit(true);

    try {
      const BASE_URL = import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "")
        : (import.meta.env.DEV ? "http://localhost:3005" : "https://api.janarogyapariyojana.com");

      const response = await fetch(`${BASE_URL}/api/enquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      let data;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        throw new Error("server_error");
      }

      if (!response.ok || (data && data.success === false)) {
        throw new Error((data && data.message) || "server_error");
      }

      setSubmitted(true);
      setForm({
        name: "",
        contact: "",
        email: "",
        address: "",
        state: "",
        city: "",
        zip: "",
        message: "",
      });
    } catch (err) {
      console.error("Submit error:", err);
      let userFriendlyMsg = "Oops! Something went wrong on our end. Please try submitting again in a few moments.";

      if (err.message && err.message !== "server_error" && err.message !== "Failed to fetch") {
        userFriendlyMsg = err.message;
      }

      setErrorMsg(userFriendlyMsg);
    } finally {
      setLoadingSubmit(false);
    }
  };

  // Default fallbacks in case API data is still loading or empty
  const defaultBranches = [
    {
      name: "Corporate Office - Delhi",
      address: "1, Red Cross Road,New Delhi – 110001, India.",
    },
    // {
    //   name: "Corporate Office - Bihar",
    //   address: "Riding Road, Sheikhpura, New Capital, Patna–800014, Bihar.",
    // },
    // {
    //   name: "Branch Office",
    //   address: "Ranchi (Jharkhand), Lucknow (Uttar Pradesh), Bhopal (Madhya Pradesh), Mumbai (Maharashtra)",
    // },
  ];

  const branches = landingConfig?.branches && landingConfig.branches.length > 0
    ? landingConfig.branches
    : defaultBranches;

  return (
    <div className="contact-page-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

        .contact-page-root {
          font-family: 'Mukta', sans-serif;
          background: #f7faf7;
          min-height: 100vh;
          color: #1e293b;
          padding-bottom: 60px;
        }

        .contact-page-root * {
          box-sizing: border-box;
        }

        /* ── TOP SECTION: GET IN TOUCH ── */
        .touch-container {
          max-width: 1320px;
          margin: 0 auto;
          padding: 44px 24px 28px;
        }

        .touch-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .touch-eyebrow {
          display: inline-block;
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #15803d;
          background: #dcfce7;
          border: 1px solid #bbf7d0;
          padding: 4px 14px;
          border-radius: 999px;
          margin-bottom: 10px;
        }

        .touch-title {
          font-size: 2rem;
          font-weight: 800;
          color: #14532d;
          letter-spacing: -0.01em;
          line-height: 1.25;
        }

        .touch-header {
          text-align: center;
          margin-bottom: 26px;
        }

        .touch-title-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          width: 100%;
          max-width: 100%;
          margin: 4px auto 0;
        }

        .touch-deco-circle {
          width: 62px;
          height: 62px;
          border-radius: 50%;
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
          border: 1.5px solid #86efac;
          box-shadow: 0 6px 16px rgba(22, 163, 74, 0.14);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 8px;
          box-sizing: border-box;
          flex-shrink: 0;
          overflow: hidden;
        }

        .touch-deco-circle-injection {
          padding: 2px;
          background: #ffffff;
        }

        .touch-deco-injection {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transform: scale(1.12);
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }

        .touch-deco-mask {
          width: 100%;
          height: auto;
          object-fit: contain;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }

        .touch-subtitle {
          font-size: 0.98rem;
          color: #475569;
          margin-top: 6px;
          font-weight: 500;
        }

        /* ── OFFICES GRID ── */
        .offices-grid {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 22px;
          margin-bottom: 0;
        }

        .office-card {
          width: 100%;
          max-width: 460px;
          flex: 1 1 320px;
          background: linear-gradient(180deg, #ffffff 0%, #f6fbf7 100%);
          border-radius: 14px;
          padding: 20px 24px;
          border: 1.5px solid #bbf7d0;
          box-shadow: 0 8px 24px rgba(20, 83, 45, 0.07);
          display: flex;
          gap: 14px;
          align-items: flex-start;
          box-sizing: border-box;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }

        .office-card:hover {
          transform: translateY(-2px);
          border-color: #16a34a;
          box-shadow: 0 8px 24px rgba(22, 163, 74, 0.1);
        }

        .pin-badge {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: #f0fdf4;
          border: 1.5px solid #bbf7d0;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .pin-svg {
          width: 18px;
          height: 18px;
          fill: none;
          stroke: #15803d;
          stroke-width: 2.2;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .office-body {
          flex: 1;
        }

        .office-name {
          font-size: 1.02rem;
          font-weight: 800;
          color: #14532d;
          margin-bottom: 4px;
          line-height: 1.3;
        }

        .office-address {
          font-size: 0.88rem;
          color: #475569;
          line-height: 1.55;
          font-weight: 500;
        }

        /* ── CONTACT INFO STRIP ── */
        .contact-strip {
          background: #ffffff;
          border: 1px solid #e2ece2;
          border-radius: 12px;
          padding: 16px 28px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 36px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
        }

        .contact-strip-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .contact-strip-icon {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #ecfdf5;
          border: 1.5px solid #a7f3d0;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .contact-strip-icon svg {
          width: 16px;
          height: 16px;
          stroke: #047857;
          fill: none;
          stroke-width: 2.2;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .contact-strip-text {
          font-size: 0.95rem;
          font-weight: 700;
          color: #1e293b;
        }

        .contact-strip-label {
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #64748b;
          font-weight: 700;
          display: block;
          line-height: 1.2;
        }

        /* ── MAIN TWO-COLUMN SECTION ── */
        .contact-main-wrapper {
          max-width: 1320px;
          margin: 0 auto;
          padding: 0 24px;
        }

        /* EQUAL HEIGHT GRID ON DESKTOP */
        .contact-columns-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
          align-items: stretch; /* STRICT EQUAL HEIGHT */
        }

        /* ── LEFT COLUMN: CONTACT FORM CARD ── */
        .form-card {
          background: #ffffff;
          border: 1.5px solid #e2ece2;
          border-radius: 16px;
          padding: 36px 36px 32px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: 100%;
        }

        .form-card-header {
          margin-bottom: 24px;
          border-bottom: 1.5px solid #f1f5f1;
          padding-bottom: 16px;
        }

        .form-card-eyebrow {
          font-size: 0.74rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #15803d;
          display: block;
          margin-bottom: 4px;
        }

        .form-card-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: #14532d;
          line-height: 1.3;
        }

        .form-card-subtitle {
          font-size: 0.88rem;
          color: #64748b;
          font-weight: 500;
          margin-top: 4px;
        }

        .form-fields-container {
          display: flex;
          flex-direction: column;
          gap: 16px;
          flex: 1;
        }

        .input-group {
          display: flex;
          flex-direction: column;
        }

        .grid-2-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .grid-3-fields {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 14px;
        }

        .input-label {
          font-size: 0.85rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 6px;
          display: flex;
          align-items: center;
          gap: 3px;
        }

        .input-label .required-star {
          color: #dc2626;
          font-weight: 800;
        }

        .custom-input {
          width: 100%;
          padding: 11px 14px;
          font-size: 0.92rem;
          font-family: 'Mukta', sans-serif;
          font-weight: 500;
          color: #1e293b;
          background: #ffffff;
          border: 1.5px solid #d1d9d1;
          border-radius: 8px;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        }

        .custom-input:focus {
          border-color: #15803d;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.12);
        }

        .custom-input::placeholder {
          color: #94a3b8;
          font-weight: 400;
        }

        .custom-textarea {
          width: 100%;
          padding: 12px 14px;
          font-size: 0.92rem;
          font-family: 'Mukta', sans-serif;
          font-weight: 500;
          color: #1e293b;
          background: #ffffff;
          border: 1.5px solid #d1d9d1;
          border-radius: 8px;
          outline: none;
          resize: vertical;
          min-height: 120px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .custom-textarea:focus {
          border-color: #15803d;
          box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.12);
        }

        .form-action-row {
          margin-top: 24px;
          display: flex;
          justify-content: flex-start;
          align-items: center;
        }

        .btn-submit-premium {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          background: linear-gradient(135deg, #15803d 0%, #14532d 100%);
          color: #ffffff;
          padding: 13px 28px;
          border: none;
          border-radius: 8px;
          font-size: 0.95rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          font-family: 'Mukta', sans-serif;
          transition: transform 0.15s ease, box-shadow 0.2s ease, background 0.2s ease;
          box-shadow: 0 4px 14px rgba(20, 83, 45, 0.25);
        }

        .btn-submit-premium:hover:not(:disabled) {
          background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
          box-shadow: 0 6px 20px rgba(20, 83, 45, 0.35);
          transform: translateY(-1px);
        }

        .btn-submit-premium:active:not(:disabled) {
          transform: translateY(1px);
        }

        .btn-submit-premium:disabled {
          opacity: 0.75;
          cursor: not-allowed;
          box-shadow: none;
        }

        /* ── RIGHT COLUMN: IMAGE & BRANDING PANEL ── */
        .image-brand-card {
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          background: #0f2212;
          border: 1.5px solid #d9e6d9;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: 100%; /* MATCHES FORM HEIGHT EXACTLY */
          min-height: 580px;
        }

        .brand-bg-image {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: auto;
          object-position: center top;
          transform: none;
          z-index: 1;
          transition: transform 0.6s ease;
        }

        .image-brand-card:hover .brand-bg-image {
          transform: scale(1.02);
          transform-origin: center top;
        }

        .brand-overlay-gradient {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(
            180deg,
            rgba(15, 34, 18, 0.45) 0%,
            rgba(12, 38, 20, 0.72) 45%,
            rgba(8, 26, 14, 0.94) 100%
          );
          z-index: 2;
        }

        .brand-panel-top {
          position: relative;
          z-index: 3;
          padding: 32px 32px 20px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 14px;
        }

        .brand-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(8px);
          padding: 6px 14px;
          border-radius: 999px;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
        }

        .brand-badge-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #16a34a;
          box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.2);
        }

        .brand-badge-text {
          font-size: 0.78rem;
          font-weight: 800;
          color: #14532d;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .brand-status-pill {
          background: rgba(16, 185, 129, 0.2);
          border: 1px solid rgba(167, 243, 208, 0.5);
          color: #ecfdf5;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 999px;
          backdrop-filter: blur(6px);
        }

        .brand-panel-bottom {
          position: relative;
          z-index: 3;
          padding: 24px 32px 32px;
          color: #ffffff;
        }

        .slogan-banner {
          background: rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.25);
          border-radius: 12px;
          padding: 16px 20px;
          margin-bottom: 20px;
        }

        .slogan-primary {
          font-size: 1.25rem;
          font-weight: 800;
          color: #ffffff;
          line-height: 1.4;
          letter-spacing: 0.01em;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
        }

        .slogan-secondary {
          font-size: 0.95rem;
          font-weight: 700;
          color: #86efac;
          letter-spacing: normal;
          margin-top: 4px;
          text-transform: uppercase;
        }

        .brand-info-desc {
          font-size: 0.9rem;
          color: #e2e8f0;
          line-height: 1.6;
          font-weight: 500;
          margin-bottom: 20px;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
        }

        .brand-highlights-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding-top: 14px;
          border-top: 1px solid rgba(255, 255, 255, 0.15);
        }

        .brand-highlight-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.86rem;
          color: #f1f5f9;
          font-weight: 600;
        }

        .brand-highlight-check {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #16a34a;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .brand-highlight-check svg {
          width: 12px;
          height: 12px;
          stroke: #ffffff;
          stroke-width: 3;
          fill: none;
        }

        /* ── MODALS ── */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(10, 25, 15, 0.7);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          animation: fadeInOverlay 0.25s ease;
          padding: 20px;
        }

        @keyframes fadeInOverlay {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .modal-box {
          background: #ffffff;
          padding: 38px 32px 32px;
          border-radius: 16px;
          max-width: 440px;
          width: 100%;
          text-align: center;
          box-shadow: 0 20px 45px rgba(0, 0, 0, 0.22);
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          border: 1px solid #e2ece2;
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .modal-icon {
          width: 68px;
          height: 68px;
          margin: 0 auto 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal-icon.success {
          background: #ecfdf5;
          color: #15803d;
          border: 3px solid #16a34a;
        }

        .modal-icon.error {
          background: #fef2f2;
          color: #dc2626;
          border: 3px solid #ef4444;
        }

        .modal-title {
          font-size: 1.45rem;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 10px;
        }

        .modal-message {
          font-size: 0.95rem;
          color: #475569;
          margin-bottom: 26px;
          font-weight: 500;
          line-height: 1.55;
        }

        .modal-btn {
          width: 100%;
          background: #15803d;
          color: #ffffff;
          padding: 12px 28px;
          border: none;
          border-radius: 8px;
          font-size: 0.95rem;
          font-weight: 800;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
          letter-spacing: 0.05em;
          font-family: 'Mukta', sans-serif;
        }

        .modal-btn:hover {
          background: #166534;
        }

        .modal-btn.error-btn {
          background: #dc2626;
        }

        .modal-btn.error-btn:hover {
          background: #b91c1c;
        }

        .loader-spinner {
          border: 4px solid #e2ece2;
          border-top: 4px solid #15803d;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 0.8s linear infinite;
          margin: 40px auto;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        /* ── RESPONSIVE ADAPTATIONS ── */
        @media (max-width: 1024px) {
          .offices-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 14px;
          }
          .form-card {
            padding: 28px 24px;
          }
        }

        @media (max-width: 900px) {
          .touch-container {
            padding: 30px 16px 20px;
          }
          .touch-header {
            margin-bottom: 20px;
          }
          .touch-title-row {
            gap: 10px;
          }
          .touch-deco-circle {
            width: 44px;
            height: 44px;
            padding: 5px;
          }
          .touch-deco-circle-injection {
            padding: 1px;
          }
          .touch-title {
            font-size: 1.4rem;
          }
          .offices-grid {
            gap: 14px;
          }
          .office-card {
            max-width: 100%;
            flex: 1 1 100%;
            padding: 16px 18px;
          }
          .contact-main-wrapper {
            padding: 0 16px;
          }
          /* ON MOBILE/TABLET: STACK VERTICALLY */
          .contact-columns-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .form-card {
            padding: 24px 18px;
          }
          .grid-2-fields, .grid-3-fields {
            grid-template-columns: 1fr;
            gap: 14px;
          }
          .image-brand-card {
            min-height: 460px;
          }
          .brand-panel-top {
            padding: 20px 20px 16px;
          }
          .brand-panel-bottom {
            padding: 20px 20px 24px;
          }
          .slogan-primary {
            font-size: 1.1rem;
          }
        }
      `}</style>

      {/* ── TOP SECTION: GET IN TOUCH & OFFICES ── */}
      <div className="touch-container">
        <div className="touch-header">
          <span className="touch-eyebrow">Get In Touch • <span style={{ letterSpacing: "normal" }}>संपर्क करें</span></span>

          <div className="touch-title-row">
            <div className="touch-deco-circle touch-deco-circle-injection" aria-hidden="true">
              <img
                src={japInjectionIcon}
                alt=""
                width={300}
                height={200}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="touch-deco-injection"
              />
            </div>

            <h1 className="touch-title">Our Offices & Administrative Reach</h1>

            <div className="touch-deco-circle" aria-hidden="true">
              <img
                src={japServiceMask}
                alt=""
                width={800}
                height={400}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="touch-deco-mask"
              />
            </div>
          </div>

          <p className="touch-subtitle">
            Reach out to our offices across India for assistance, program enquiries, or official communications.
          </p>
        </div>

        {loading ? (
          <div className="loader-spinner"></div>
        ) : (
          <>
            <div className="offices-grid">
              {branches.map((branch, idx) => (
                <div className="office-card" key={branch._id || `branch-${idx}`}>
                  <div className="pin-badge">
                    <svg className="pin-svg" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                      <circle cx="12" cy="9" r="2.5" />
                    </svg>
                  </div>
                  <div className="office-body">
                    <div className="office-name">{branch.name}</div>
                    <div className="office-address">{branch.address}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── MAIN SECTION: EQUAL TWO-COLUMN LAYOUT ── */}
      <div className="contact-main-wrapper">
        <div className="contact-columns-grid">

          {/* LEFT COLUMN: CONTACT FORM */}
          <div className="form-card">
            <div>
              <div className="form-card-header">
                <span className="form-card-eyebrow">Online Enquiry Portal</span>
                <h2 className="form-card-title">Send Us a Message / हमें संदेश भेजें</h2>
                <p className="form-card-subtitle">
                  Fill in your information and message below. Our dedicated support team will review and respond promptly.
                </p>
              </div>

              <div className="form-fields-container">
                {/* Name */}
                <div className="input-group">
                  <label className="input-label">
                    Your Name <span className="required-star">*</span>
                  </label>
                  <input
                    className="custom-input"
                    name="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                  />
                </div>

                {/* Contact Number & Email */}
                <div className="grid-2-fields">
                  <div className="input-group">
                    <label className="input-label">
                      Contact Number <span className="required-star">*</span>
                    </label>
                    <input
                      className="custom-input"
                      name="contact"
                      placeholder="10-digit mobile number"
                      value={form.contact}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">
                      Email Id <span className="required-star">*</span>
                    </label>
                    <input
                      className="custom-input"
                      name="email"
                      type="email"
                      placeholder="name@example.com"
                      value={form.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Full Address */}
                <div className="input-group">
                  <label className="input-label">
                    Full Address <span className="required-star">*</span>
                  </label>
                  <input
                    className="custom-input"
                    name="address"
                    placeholder="House/Street, Area, Landmark"
                    value={form.address}
                    onChange={handleChange}
                  />
                </div>

                {/* State, City/District, Zip */}
                <div className="grid-3-fields">
                  <div className="input-group">
                    <label className="input-label">
                      State <span className="required-star">*</span>
                    </label>
                    <input
                      className="custom-input"
                      name="state"
                      placeholder="State"
                      value={form.state}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">
                      City/District <span className="required-star">*</span>
                    </label>
                    <input
                      className="custom-input"
                      name="city"
                      placeholder="City or District"
                      value={form.city}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">
                      Zip/Postal Code <span className="required-star">*</span>
                    </label>
                    <input
                      className="custom-input"
                      name="zip"
                      placeholder="Pin Code"
                      value={form.zip}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="input-group">
                  <label className="input-label">
                    Your Message <span className="required-star">*</span>
                  </label>
                  <textarea
                    className="custom-textarea"
                    name="message"
                    placeholder="Write your query, suggestion or message here..."
                    value={form.message}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="form-action-row">
              <button
                className="btn-submit-premium"
                onClick={handleSubmit}
                disabled={loadingSubmit}
              >
                {loadingSubmit ? (
                  <>
                    <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid #fff', borderTop: '2px solid transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }}></span>
                    SUBMITTING...
                  </>
                ) : (
                  <>
                    <span>SUBMIT ENQUIRY</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="22" y1="2" x2="11" y2="13"></line>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: HEALTHCARE BRANDING & IMAGE PANEL */}
          <div className="image-brand-card">
            {/* Background Image */}
            <img
              src={contactImg}
              alt="JAP Healthcare Outreach & Support"
              className="brand-bg-image"
            />

            {/* Dark Gradient Overlay for Readability */}
            <div className="brand-overlay-gradient" />

            {/* Top Brand Badges */}
            <div className="brand-panel-top">
              <div className="brand-badge">
                <span className="brand-badge-dot" />
                <span className="brand-badge-text">जन आरोग्य परियोजना</span>
              </div>
              <span className="brand-status-pill">Official Portal</span>
            </div>

            {/* Bottom Content & Slogans */}
            <div className="brand-panel-bottom">
              <div className="slogan-banner">
                <div className="slogan-primary">
                  स्वस्थ नागरिक – सशक्त समाज – स्वस्थ भारत
                </div>
                <div className="slogan-secondary">
                  सेवा • जागरूकता • सहयोग
                </div>
              </div>

              <p className="brand-info-desc">
                A Project of Healthcare Research & Development Board (HRDB) and  . Dedicated to delivering accessible preventive health services and awareness nationwide.
              </p>

              <div className="brand-highlights-list">
                <div className="brand-highlight-item">
                  <div className="brand-highlight-check">
                    <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                  </div>
                  <span>Direct Citizen Assistance & Healthcare Support</span>
                </div>
                <div className="brand-highlight-item">
                  <div className="brand-highlight-check">
                    <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                  </div>
                  <span>Nationwide Branch Coordination & Verification</span>
                </div>
                <div className="brand-highlight-item">
                  <div className="brand-highlight-check">
                    <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                  </div>
                  <span>Transparent Public Enquiries & Feedback Redressal</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ── SUCCESS MODAL ── */}
      {submitted && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-icon success">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <div className="modal-title">Success!</div>
            <div className="modal-message">
              Thank you for getting in touch. Your enquiry has been sent successfully and our team will contact you soon.
            </div>
            <button className="modal-btn" onClick={() => setSubmitted(false)}>
              OKAY
            </button>
          </div>
        </div>
      )}

      {/* ── ERROR MODAL ── */}
      {errorMsg && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-icon error">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </div>
            <div className="modal-title">Oops!</div>
            <div className="modal-message">{errorMsg}</div>
            <button className="modal-btn error-btn" onClick={() => setErrorMsg("")}>
              TRY AGAIN
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
