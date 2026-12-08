import React from "react";
import { UserCheck, ArrowRight } from "lucide-react";

const APPLICANT_LOGIN_URL = `${
  import.meta.env.VITE_ACCOUNT_LOGIN_URL ||
  (import.meta.env.DEV
    ? "http://localhost:5174/login"
    : "https://profile.janarogyapariyojana.com/login")
}?role=applicant`;

export default function ApplicantDashboardNotice({ style = {} }) {
  return (
    <>
      <style>{`
        .jap-applicant-notice {
          width: 100%;
          box-sizing: border-box;
          background: #F0FDF4;
          border: 1px solid #86EFAC;
          border-radius: 10px;
          padding: 13px 18px;
          min-height: 76px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          font-family: 'Inter', 'Segoe UI', 'Noto Sans', system-ui, sans-serif;
        }
        .jap-applicant-notice-left {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 0;
        }
        .jap-applicant-notice-icon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: #DCFCE7;
          border: 1px solid #BBF7D0;
          color: #15803D;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .jap-applicant-notice-text {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }
        .jap-applicant-notice-en {
          margin: 0;
          font-size: 13.5px;
          font-weight: 600;
          line-height: 1.38;
          color: #14532D;
        }
        .jap-applicant-notice-hi {
          margin: 0;
          font-size: 12.5px;
          font-weight: 500;
          line-height: 1.4;
          color: #1E293B;
          font-family: 'Noto Sans Devanagari', 'Segoe UI', system-ui, sans-serif;
        }
        .jap-applicant-notice-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          background: #15803D;
          color: #FFFFFF;
          text-decoration: none;
          font-size: 13.5px;
          font-weight: 700;
          padding: 9px 16px;
          border-radius: 8px;
          white-space: nowrap;
          flex-shrink: 0;
          transition: background 0.18s ease, transform 0.15s ease;
        }
        .jap-applicant-notice-btn:hover {
          background: #166534;
        }
        .jap-applicant-notice-btn:active {
          transform: scale(0.98);
        }
        @media (max-width: 768px) {
          .jap-applicant-notice {
            flex-direction: column;
            align-items: stretch;
            padding: 12px 14px;
            min-height: auto;
            gap: 10px;
          }
          .jap-applicant-notice-left {
            align-items: flex-start;
            gap: 10px;
          }
          .jap-applicant-notice-icon {
            width: 32px;
            height: 32px;
          }
          .jap-applicant-notice-en {
            font-size: 13px;
          }
          .jap-applicant-notice-hi {
            font-size: 12px;
          }
          .jap-applicant-notice-btn {
            align-self: flex-start;
            padding: 8px 14px;
            font-size: 13px;
          }
        }
      `}</style>
      <div className="jap-applicant-notice" style={style}>
        <div className="jap-applicant-notice-left">
          <div className="jap-applicant-notice-icon" aria-hidden="true">
            <UserCheck size={18} />
          </div>
          <div className="jap-applicant-notice-text">
            <p className="jap-applicant-notice-en">
              After submitting the application form, log in to the Applicant Dashboard using your registered mobile number to check your application status.
            </p>
            <p className="jap-applicant-notice-hi">
              आवेदन फॉर्म भरने के बाद, अपने पंजीकृत मोबाइल नंबर से Applicant Dashboard में लॉगिन करके आवेदन की स्थिति देख सकते हैं।
            </p>
          </div>
        </div>
        <a href={APPLICANT_LOGIN_URL} className="jap-applicant-notice-btn">
          <span>Login</span>
          <ArrowRight size={15} aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
