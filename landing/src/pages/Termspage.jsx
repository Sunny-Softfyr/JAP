
import React, { useEffect } from "react";

const membershipTerms = [
  "The applicant must be at least 18 years old and should not have any criminal background.",
  "The member should be physically and mentally capable of participating in organisational activities, individually or as part of a group, and should be willing to travel at their own expense.",
  "The Chairman and Core Group reserve the authority to take appropriate action, including removal from membership, in cases involving incorrect information, misconduct, misbehaviour or indiscipline.",
  "Members are expected to work in accordance with the organisation's objectives and follow the directions of the Chairman and Core Group.",
  "Members should make their best efforts to fulfil the objectives and tasks assigned to them.",
  "Members are expected to attend meetings and participate actively. If unable to attend, they must submit a written application at least three days before the meeting.",
  "Meetings may be organised at different locations as required by the organisation.",
  "Meetings will be conducted under the guidance of the Chairman, Core Group and members.",
  "The Chairman has the authority to form or dissolve the Core Group and make decisions regarding membership.",
  "Members are expected to respect and follow the organisational guidelines established by the Chairman and Core Group.",
  "The membership fee must be submitted along with the application form. The membership fee is non-refundable."
];

const workingTerms = [
  "The applicant must be between 19 and 40 years of age and should not have any criminal background.",
  "The applicant should be physically and mentally capable of performing the assigned responsibilities, working individually or in a group, and travelling at their own expense.",
  "The Chairman and Core Group reserve the authority to take appropriate action, including removal from the selection process or engagement, in cases involving incorrect information, misconduct, misbehaviour or indiscipline.",
  "Applicants are expected to work in accordance with the organisation's objectives and follow the directions of the Chairman and Core Group.",
  "Applicants should make their best efforts to fulfil the objectives and responsibilities assigned to them.",
  "The Chairman has the authority to accept or reject an application at any stage of the selection process.",
  "Applicants are expected to maintain discipline and respect the Chairman and Core Group.",
  "The application fee must be submitted along with the application form. The application fee is non-refundable.",
  "The application and agreement fees must be submitted along with the agreement document. These fees are non-refundable."
];

function TermsSection({ number, title, subtitle, terms }) {
  return (
    <section className="terms-section">
      <div className="terms-section-heading">
        <span className="terms-number">{number}</span>
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="terms-list">
        {terms.map((term, index) => (
          <div className="terms-item" key={index}>
            <span className="terms-item-number">
              {String(index + 1).padStart(2, "0")}
            </span>
            <p>{term}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function TermsPage({ onNavigate }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="terms-page">
      <style>{`
        .terms-page {
          min-height: 100vh;
          background: #ffffff;
          font-family: 'Segoe UI', Arial, sans-serif;
          color: #1f2937;
        }

        .terms-wrap {
          max-width: 1150px;
          margin: 0 auto;
          padding: 48px 40px 75px;
        }

        .terms-header {
          margin-bottom: 42px;
          padding-bottom: 25px;
          border-bottom: 1px solid #e5e7eb;
        }

        .terms-eyebrow {
          color: #15803d;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
          margin-bottom: 12px;
        }

        .terms-main-title {
          color: #14532d;
          font-size: 34px;
          font-weight: 800;
          line-height: 1.3;
          margin: 0 0 12px;
        }

        .terms-intro {
          max-width: 850px;
          color: #64748b;
          font-size: 16px;
          line-height: 1.8;
          margin: 0;
        }

        .terms-section {
          margin-bottom: 45px;
        }

        .terms-section-heading {
          display: flex;
          align-items: center;
          gap: 17px;
          padding: 18px 20px;
          background: #f0fdf4;
          border: 1px solid #dcfce7;
          border-left: 4px solid #15803d;
          border-radius: 10px;
          margin-bottom: 20px;
        }

        .terms-number {
          width: 42px;
          height: 42px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background: #15803d;
          color: #ffffff;
          font-size: 16px;
          font-weight: 800;
        }

        .terms-section-heading h2 {
          color: #14532d;
          font-size: 21px;
          font-weight: 800;
          margin: 0 0 4px;
          line-height: 1.4;
        }

        .terms-section-heading > div > p {
          color: #64748b;
          font-size: 13px;
          margin: 0;
        }

        .terms-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .terms-item {
          display: flex;
          align-items: flex-start;
          gap: 15px;
          padding: 17px 19px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 9px;
          transition: border-color 0.2s, background 0.2s;
        }

        .terms-item:hover {
          border-color: #86c99b;
          background: #fbfefb;
        }

        .terms-item-number {
          color: #15803d;
          font-size: 14px;
          font-weight: 800;
          min-width: 25px;
          padding-top: 2px;
        }

        .terms-item p {
          color: #374151;
          font-size: 15px;
          line-height: 1.8;
          margin: 0;
        }

        .terms-footer-note {
          padding: 20px 22px;
          border: 1px solid #bbf7d0;
          border-radius: 10px;
          background: #f0fdf4;
          color: #166534;
          font-size: 14px;
          line-height: 1.8;
        }

        @media (max-width: 768px) {
          .terms-wrap {
            padding: 30px 17px 45px;
          }

          .terms-header {
            margin-bottom: 28px;
          }

          .terms-main-title {
            font-size: 27px;
          }

          .terms-intro {
            font-size: 14px;
          }

          .terms-section {
            margin-bottom: 32px;
          }

          .terms-section-heading {
            padding: 14px;
            gap: 12px;
          }

          .terms-section-heading h2 {
            font-size: 17px;
          }

          .terms-section-heading > div > p {
            font-size: 11px;
          }

          .terms-number {
            width: 36px;
            height: 36px;
            font-size: 14px;
          }

          .terms-item {
            padding: 14px;
            gap: 10px;
          }

          .terms-item p {
            font-size: 14px;
            line-height: 1.75;
          }

          .terms-item-number {
            font-size: 12px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .terms-item {
            transition: none;
          }
        }
      `}</style>

      <div className="terms-wrap">
        <header className="terms-header">
          <div className="terms-eyebrow">
            JAN AROGYA PARIYOJANA
          </div>

          <h1 className="terms-main-title">
            Terms &amp; Conditions
          </h1>

          <p className="terms-intro">
            Please read these terms and conditions carefully before
            applying for membership or working with Jan Arogya Pariyojana.
            These guidelines explain the expectations and responsibilities
            associated with participation in the organisation.
          </p>
        </header>

        <TermsSection
          number="01"
          title="Terms & Conditions for Joining Us"
          subtitle="Membership Rules & Responsibilities"
          terms={membershipTerms}
        />

        <TermsSection
          number="02"
          title="Terms & Conditions for Working With Us"
          subtitle="Applicant Rules & Responsibilities"
          terms={workingTerms}
        />

        <div className="terms-footer-note">
          By submitting a membership or application form, applicants
          acknowledge that they have read and understood the applicable
          terms and conditions.
        </div>
      </div>
    </div>
  );
}
