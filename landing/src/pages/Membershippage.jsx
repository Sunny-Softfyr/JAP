import React from "react";

export default function MembershipPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8faf8",
        fontFamily: "'Segoe UI', 'Noto Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        color: "#1a2a4a",
        paddingBottom: 64,
      }}
    >
      <style>{`
        * { box-sizing: border-box; }

        .mem-page-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 32px 24px 48px;
        }

        .mem-hero {
          background: linear-gradient(135deg, #14532D 0%, #166534 60%, #15803D 100%);
          border-radius: 16px;
          padding: 36px 32px;
          color: #ffffff;
          margin-bottom: 32px;
          box-shadow: 0 10px 25px -5px rgba(20, 83, 45, 0.25);
          position: relative;
          overflow: hidden;
        }

        .mem-hero::after {
          content: "";
          position: absolute;
          top: -50px;
          right: -50px;
          width: 220px;
          height: 220px;
          background: radial-gradient(circle, rgba(255, 153, 51, 0.2) 0%, rgba(255, 255, 255, 0) 70%);
          border-radius: 50%;
          pointer-events: none;
        }

        .mem-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(8px);
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 600;
          color: #fef08a;
          border: 1px solid rgba(254, 240, 138, 0.35);
          margin-bottom: 16px;
          letter-spacing: 0.02em;
        }

        .mem-hero-title {
          font-size: 32px;
          font-weight: 900;
          line-height: 1.25;
          margin: 0 0 12px;
          color: #ffffff;
          letter-spacing: -0.01em;
        }

        .mem-hero-subtitle {
          font-size: 16px;
          line-height: 1.6;
          color: #e2e8f0;
          margin: 0;
          max-width: 820px;
        }

        .mem-card {
          background: #ffffff;
          border-radius: 14px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 16px -2px rgba(0, 0, 0, 0.04);
          padding: 28px 30px;
          margin-bottom: 24px;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .mem-card:hover {
          box-shadow: 0 8px 24px -4px rgba(20, 83, 45, 0.08);
        }

        .mem-card-highlight {
          border-left: 5px solid #16803D;
        }

        .mem-card-accent {
          border-left: 5px solid #FF9933;
        }

        .mem-section-title {
          font-size: 20px;
          font-weight: 800;
          color: #14532D;
          margin: 0 0 16px;
          display: flex;
          align-items: center;
          gap: 10px;
          border-bottom: 2px solid #f0fdf4;
          padding-bottom: 10px;
        }

        .mem-section-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #dcfce7;
          color: #16803D;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          flex-shrink: 0;
        }

        .mem-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 24px;
        }

        .mem-grid-4 {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
        }

        .mem-benefit-box {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 12px;
          padding: 20px 22px;
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .mem-benefit-title {
          font-size: 16px;
          font-weight: 800;
          color: #14532D;
          margin: 0 0 14px;
          line-height: 1.4;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .mem-benefit-title span {
          font-size: 14px;
          font-weight: 700;
          color: #166534;
        }

        .mem-list {
          margin: 0;
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .mem-list li {
          font-size: 14px;
          line-height: 1.6;
          color: #1a2a4a;
        }

        .mem-list-sub {
          color: #475569;
          font-size: 13px;
          display: block;
        }

        .mem-badge-box {
          background: #f8faf8;
          border: 1px solid #dcfce7;
          border-radius: 10px;
          padding: 16px 20px;
          margin-bottom: 16px;
        }

        .mem-stat-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px dashed #cbd5e1;
          font-size: 15px;
        }

        .mem-stat-row:last-child {
          border-bottom: none;
        }

        .mem-pill-age {
          background: #dcfce7;
          color: #14532D;
          font-weight: 800;
          padding: 4px 12px;
          border-radius: 6px;
          font-size: 14px;
          display: inline-block;
          border: 1px solid #86efac;
        }

        .mem-pill-fee {
          background: #ffedd5;
          color: #c2410c;
          font-weight: 800;
          padding: 4px 12px;
          border-radius: 6px;
          font-size: 15px;
          display: inline-block;
          border: 1px solid #fed7aa;
        }

        .mem-note-card {
          background: #fffbeb;
          border: 1px solid #fde68a;
          border-left: 5px solid #d97706;
          border-radius: 12px;
          padding: 24px 26px;
          box-shadow: 0 4px 12px rgba(217, 119, 6, 0.06);
        }

        .mem-note-title {
          font-size: 18px;
          font-weight: 800;
          color: #92400e;
          margin: 0 0 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .mem-bilingual-block {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        @media (max-width: 768px) {
          .mem-page-container {
            padding: 18px 14px 36px;
          }
          .mem-hero {
            padding: 24px 20px;
            border-radius: 12px;
            margin-bottom: 20px;
          }
          .mem-hero-title {
            font-size: 22px;
          }
          .mem-hero-subtitle {
            font-size: 14px;
          }
          .mem-card {
            padding: 20px 16px;
            border-radius: 10px;
            margin-bottom: 18px;
          }
          .mem-section-title {
            font-size: 17px;
          }
          .mem-grid-2 {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .mem-grid-4 {
            grid-template-columns: 1fr;
            gap: 14px;
          }
          .mem-bilingual-block {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .mem-stat-row {
            font-size: 13px;
          }
          .mem-pill-age, .mem-pill-fee {
            font-size: 12px;
            padding: 3px 8px;
          }
        }
      `}</style>

      <div className="mem-page-container">
        {/* ── HERO BANNER ── */}
        <div className="mem-hero">
          <div className="mem-tag">
            <span>●</span>
            <span>आधिकारिक सदस्यता विवरण / Official Membership Details</span>
          </div>
          <h1 className="mem-hero-title">
            Membership &amp; Benefits / सदस्यता एवं सुविधाएँ
          </h1>
          <p className="mem-hero-subtitle">
            जन आरोग्य परियोजना स्वास्थ्य कार्ड सदस्यता की विस्तृत जानकारी, नियम, पात्रता एवं कल्याणकारी सुविधाएँ।
            <br />
            Comprehensive details on Jan Arogya Pariyojana Health Card Membership, eligibility guidelines, benefits, and welfare support provisions.
          </p>
        </div>

        {/* ── SECTION: INTRO ── */}
        <div className="mem-card mem-card-highlight">
          <h2 className="mem-section-title">
            <span className="mem-section-icon">❖</span>
            Jan Arogya Pariyojana Health Card Membership
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <p style={{ fontSize: 15, lineHeight: 1.8, margin: 0, color: "#1a2a4a" }}>
              The <strong>Jan Arogya Pariyojana Health Card Membership</strong> is designed to connect beneficiaries with healthcare awareness programs, wellness initiatives, community outreach activities, and eligible healthcare assistance services conducted under organizational guidelines.
            </p>
            <p style={{ fontSize: 15, lineHeight: 1.8, margin: 0, color: "#1a2a4a" }}>
              <strong>Jan Arogya Pariyojana membership</strong> aims to encourage preventive healthcare practices and promote health awareness among individuals and families.
            </p>
            <div style={{ background: "#f0fdf4", padding: "14px 18px", borderRadius: 8, border: "1px solid #bbf7d0", marginTop: 4 }}>
              <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0, color: "#166534" }}>
                <strong>जन आरोग्य परियोजना हेल्थ कार्ड सदस्यता</strong> का उद्देश्य लाभार्थियों को स्वास्थ्य जागरूकता कार्यक्रमों, वेलनेस गतिविधियों, सामुदायिक अभियानों और संगठनात्मक दिशा-निर्देशों के तहत संचालित स्वास्थ्य सहायता सेवाओं से जोड़ना है।
              </p>
            </div>
          </div>
        </div>

        {/* ── SECTION: ELIGIBILITY & FEE (2-COLUMN GRID) ── */}
        <div className="mem-grid-2">
          {/* Card A: Membership Eligibility */}
          <div className="mem-card mem-card-highlight" style={{ marginBottom: 0 }}>
            <h2 className="mem-section-title">
              <span className="mem-section-icon">✓</span>
              Membership Eligibility / सदस्यता पात्रता
            </h2>

            <div className="mem-badge-box">
              <div className="mem-stat-row">
                <span style={{ fontWeight: 600, color: "#14532D" }}>Minimum Age (न्यूनतम आयु)</span>
                <span className="mem-pill-age">5 Years / 5 वर्ष</span>
              </div>
              <div className="mem-stat-row">
                <span style={{ fontWeight: 600, color: "#14532D" }}>Maximum Age (अधिकतम आयु)</span>
                <span className="mem-pill-age">60 Years / 60 वर्ष</span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0, color: "#1a2a4a" }}>
                <strong>English:</strong> Only individuals between 5 and 60 years of age are eligible for Jan Arogya Pariyojana Health Card membership.
              </p>
              <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0, color: "#475569" }}>
                <strong>हिंदी:</strong> केवल 5 से 60 वर्ष आयु के व्यक्ति जन आरोग्य परियोजना हेल्थ कार्ड सदस्यता के लिए पात्र हैं।
              </p>
            </div>
          </div>

          {/* Card B: Membership Fee */}
          <div className="mem-card mem-card-accent" style={{ marginBottom: 0 }}>
            <h2 className="mem-section-title" style={{ color: "#c2410c", borderBottomColor: "#ffedd5" }}>
              <span className="mem-section-icon" style={{ background: "#ffedd5", color: "#c2410c" }}>₹</span>
              Membership Fee / सदस्यता शुल्क
            </h2>

            <div className="mem-badge-box" style={{ background: "#fffaf5", borderColor: "#fed7aa" }}>
              <div className="mem-stat-row">
                <span style={{ fontWeight: 600, color: "#9a3412" }}>Membership Contribution (सदस्यता शुल्क)</span>
                <span className="mem-pill-fee">₹150</span>
              </div>
              <div className="mem-stat-row">
                <span style={{ fontWeight: 600, color: "#9a3412" }}>Validity (वैधता)</span>
                <span className="mem-pill-age" style={{ background: "#fed7aa", color: "#9a3412", borderColor: "#fdba74" }}>
                  1 Year / 1 वर्ष
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0, color: "#1a2a4a" }}>
                The membership fee supports healthcare awareness activities, health camps, wellness programs, E-Clinic support, beneficiary coordination, and community outreach initiatives conducted by Jan Arogya Pariyojana.
              </p>
              <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0, color: "#475569" }}>
                यह सदस्यता शुल्क स्वास्थ्य जागरूकता कार्यक्रमों, स्वास्थ्य शिविरों, वेलनेस गतिविधियों, ई-क्लिनिक सहायता, लाभार्थी समन्वय एवं सामुदायिक जागरूकता गतिविधियों के संचालन में उपयोग किया जाता है।
              </p>
            </div>
          </div>
        </div>

        {/* ── SECTION: BENEFITS ── */}
        <div className="mem-card">
          <h2 className="mem-section-title">
            <span className="mem-section-icon">★</span>
            Membership Benefits / सदस्यता लाभ
          </h2>

          <div className="mem-grid-4">
            {/* Box 1 */}
            <div className="mem-benefit-box">
              <div className="mem-benefit-title">
                Healthcare Awareness Programs
                <span>स्वास्थ्य जागरूकता कार्यक्रम</span>
              </div>
              <ul className="mem-list">
                <li>
                  Health Awareness Sessions
                  <span className="mem-list-sub">(स्वास्थ्य जागरूकता सत्र)</span>
                </li>
                <li>
                  Preventive Healthcare Education
                  <span className="mem-list-sub">(निवारक स्वास्थ्य शिक्षा)</span>
                </li>
                <li>
                  Public Health Campaigns
                  <span className="mem-list-sub">(जन स्वास्थ्य अभियान)</span>
                </li>
              </ul>
            </div>

            {/* Box 2 */}
            <div className="mem-benefit-box">
              <div className="mem-benefit-title">
                Health Camps
                <span>स्वास्थ्य शिविर</span>
              </div>
              <ul className="mem-list">
                <li>
                  General Health Camps
                  <span className="mem-list-sub">(सामान्य स्वास्थ्य शिविर)</span>
                </li>
                <li>
                  Eye Check-up Camps
                  <span className="mem-list-sub">(नेत्र जांच शिविर)</span>
                </li>
                <li>
                  Wellness Camps
                  <span className="mem-list-sub">(वेलनेस शिविर)</span>
                </li>
                <li>
                  Community Health Activities
                  <span className="mem-list-sub">(सामुदायिक स्वास्थ्य गतिविधियाँ)</span>
                </li>
              </ul>
            </div>

            {/* Box 3 */}
            <div className="mem-benefit-box">
              <div className="mem-benefit-title">
                Yoga &amp; Wellness Activities
                <span>योग एवं वेलनेस गतिविधियाँ</span>
              </div>
              <ul className="mem-list">
                <li>
                  Yoga Camps
                  <span className="mem-list-sub">(योग शिविर)</span>
                </li>
                <li>
                  Wellness Awareness Programs
                  <span className="mem-list-sub">(वेलनेस जागरूकता कार्यक्रम)</span>
                </li>
                <li>
                  Healthy Lifestyle Guidance
                  <span className="mem-list-sub">(स्वस्थ जीवनशैली मार्गदर्शन)</span>
                </li>
              </ul>
            </div>

            {/* Box 4 */}
            <div className="mem-benefit-box">
              <div className="mem-benefit-title">
                E-Clinic Support
                <span>ई-क्लिनिक सहायता</span>
              </div>
              <ul className="mem-list">
                <li>
                  Basic Healthcare Guidance
                  <span className="mem-list-sub">(बुनियादी स्वास्थ्य मार्गदर्शन)</span>
                </li>
                <li>
                  Healthcare Coordination Support
                  <span className="mem-list-sub">(स्वास्थ्य समन्वय सहायता)</span>
                </li>
                <li>
                  Beneficiary Assistance
                  <span className="mem-list-sub">(लाभार्थी सहायता)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* ── SECTION: CLAIM ASSISTANCE ── */}
        <div className="mem-card mem-card-highlight">
          <h2 className="mem-section-title">
            <span className="mem-section-icon">📋</span>
            Claim Assistance Eligibility / दावा सहायता पात्रता
          </h2>

          <div className="mem-bilingual-block">
            {/* English Column */}
            <div style={{ background: "#f8fafc", padding: "20px 22px", borderRadius: 10, border: "1px solid #e2e8f0" }}>
              <p style={{ fontSize: 14, lineHeight: 1.7, fontWeight: 600, color: "#14532D", margin: "0 0 12px" }}>
                Eligible beneficiaries may apply for healthcare assistance as per Jan Arogya Pariyojana Claim Policy, subject to:
              </p>
              <ul className="mem-list">
                <li>Eligibility Verification</li>
                <li>Document Verification</li>
                <li>Medical Assessment</li>
                <li>Organizational Guidelines</li>
                <li>Management Approval</li>
              </ul>
            </div>

            {/* Hindi Column */}
            <div style={{ background: "#f8fafc", padding: "20px 22px", borderRadius: 10, border: "1px solid #e2e8f0" }}>
              <p style={{ fontSize: 14, lineHeight: 1.7, fontWeight: 600, color: "#14532D", margin: "0 0 12px" }}>
                पात्र लाभार्थी जन आरोग्य परियोजना दावा नीति के अनुसार सहायता हेतु आवेदन कर सकते हैं, जो निम्न के अधीन होगी:
              </p>
              <ul className="mem-list">
                <li>पात्रता सत्यापन</li>
                <li>दस्तावेज सत्यापन</li>
                <li>चिकित्सा मूल्यांकन</li>
                <li>संगठनात्मक दिशा-निर्देश</li>
                <li>प्रबंधन स्वीकृति</li>
              </ul>
            </div>
          </div>
        </div>

        {/* ── SECTION: SPECIAL ASSISTANCE ── */}
        <div className="mem-card mem-card-highlight">
          <h2 className="mem-section-title">
            <span className="mem-section-icon">🤝</span>
            Special Assistance Provision / विशेष सहायता प्रावधान
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ background: "#f0fdf4", padding: "16px 20px", borderRadius: 10, border: "1px solid #bbf7d0" }}>
              <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0, color: "#14532D", fontWeight: 600 }}>
                In deserving cases involving EWS, BPL, financial hardship, or critical medical situations, additional assistance may be considered subject to verification and approval.
              </p>
            </div>
            <div style={{ background: "#f8fafc", padding: "16px 20px", borderRadius: 10, border: "1px solid #e2e8f0" }}>
              <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0, color: "#475569" }}>
                EWS, BPL, आर्थिक रूप से कमजोर अथवा गंभीर चिकित्सा परिस्थितियों वाले मामलों में सत्यापन एवं स्वीकृति के उपरांत अतिरिक्त सहायता पर विचार किया जा सकता है।
              </p>
            </div>
          </div>
        </div>

        {/* ── SECTION: IMPORTANT NOTE / DISCLAIMER ── */}
        <div className="mem-note-card">
          <div className="mem-note-title">
            <span style={{ fontSize: 20 }}>⚠️</span>
            Important Note / महत्वपूर्ण सूचना
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0, color: "#92400e" }}>
              The <strong>Jan Arogya Pariyojana Health Card</strong> is a welfare-support membership facility and not an insurance policy.
              <br />
              Membership does not guarantee claim approval, financial assistance, or any specific benefit. All assistance and services are subject to applicable policies, eligibility criteria, document verification, operational guidelines, and management approval.
            </p>
            <div style={{ borderTop: "1px solid #fde68a", paddingTop: 12 }}>
              <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0, color: "#78350f" }}>
                <strong>जन आरोग्य परियोजना हेल्थ कार्ड</strong> एक जनकल्याणकारी सदस्यता सुविधा है, यह कोई बीमा पॉलिसी नहीं है।
                <br />
                सदस्यता प्राप्त होने मात्र से दावा स्वीकृति, वित्तीय सहायता या किसी विशेष लाभ की गारंटी नहीं मिलती। सभी सहायता एवं सेवाएँ संगठन की नीतियों, पात्रता मानदंडों, दस्तावेज सत्यापन, संचालन दिशा-निर्देशों एवं प्रबंधन स्वीकृति के अधीन होंगी।
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
