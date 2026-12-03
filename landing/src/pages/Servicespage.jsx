const GREEN = "#16803D";
const DARK_GREEN = "#14532D";
const NAVY = "#1a2a4a";
const SAFFRON = "#FF9933";

const servicesData = [
  {
    num: "01",
    titleHi: "स्वास्थ्य जागरूकता कार्यक्रम",
    titleEn: "Health Awareness Programs",
    descHi: "ग्रामीण एवं शहरी क्षेत्रों में लोगों को स्वास्थ्य के प्रति जागरूक करना और स्वस्थ जीवनशैली अपनाने के लिए प्रेरित करना।",
    descEn: "Promoting health awareness among people in rural and urban areas and encouraging them to adopt a healthy lifestyle.",
    activities: [
      {
        hi: "ग्रामीण एवं शहरी स्वास्थ्य जागरूकता अभियान।",
        en: "Rural and urban health awareness campaigns.",
      },
      {
        hi: "बीमारियों से बचाव की जानकारी।",
        en: "Information about disease prevention.",
      },
      {
        hi: "स्वस्थ जीवनशैली के प्रति जागरूकता।",
        en: "Awareness about adopting a healthy lifestyle.",
      },
    ],
  },
  {
    num: "02",
    titleHi: "स्वास्थ्य जांच शिविर",
    titleEn: "Health Check-up Camps",
    descHi: "आम नागरिकों को सामान्य स्वास्थ्य जांच एवं प्राथमिक स्वास्थ्य संबंधी जानकारी उपलब्ध कराने में सहयोग करना।",
    descEn: "Supporting access to general health check-ups and basic health-related information for citizens.",
    activities: [
      {
        hi: "सामान्य स्वास्थ्य जांच शिविर।",
        en: "General health check-up camps.",
      },
      {
        hi: "ब्लड प्रेशर जांच।",
        en: "Blood pressure screening.",
      },
      {
        hi: "ब्लड शुगर जांच।",
        en: "Blood sugar screening.",
      },
      {
        hi: "BMI एवं वजन जांच।",
        en: "BMI and weight assessment.",
      },
    ],
  },
  {
    num: "03",
    titleHi: "महिला स्वास्थ्य सेवाएँ",
    titleEn: "Women's Health Services",
    descHi: "महिलाओं को स्वास्थ्य, मातृ देखभाल, स्वच्छता एवं पोषण संबंधी जानकारी प्रदान करने के लिए जागरूकता बढ़ाना।",
    descEn: "Promoting awareness among women about health, maternal care, hygiene and nutrition.",
    activities: [
      {
        hi: "महिला स्वास्थ्य जागरूकता।",
        en: "Women's health awareness.",
      },
      {
        hi: "मातृ स्वास्थ्य संबंधी जानकारी।",
        en: "Information about maternal health.",
      },
      {
        hi: "मासिक धर्म स्वच्छता जागरूकता।",
        en: "Menstrual hygiene awareness.",
      },
      {
        hi: "पोषण संबंधी मार्गदर्शन।",
        en: "Nutritional guidance.",
      },
    ],
  },
  {
    num: "04",
    titleHi: "बाल स्वास्थ्य एवं पोषण",
    titleEn: "Child Health & Nutrition",
    descHi: "बच्चों के बेहतर स्वास्थ्य, पोषण एवं टीकाकरण के प्रति अभिभावकों और समुदाय को जागरूक करना।",
    descEn: "Creating awareness among parents and communities about children's health, nutrition and vaccination.",
    activities: [
      {
        hi: "बच्चों के पोषण की जानकारी।",
        en: "Information about child nutrition.",
      },
      {
        hi: "टीकाकरण जागरूकता।",
        en: "Vaccination awareness.",
      },
      {
        hi: "बाल स्वास्थ्य संबंधी मार्गदर्शन।",
        en: "Guidance related to child health.",
      },
    ],
  },
  {
    num: "05",
    titleHi: "ग्रामीण स्वास्थ्य सहायता",
    titleEn: "Rural Health Assistance",
    descHi: "ग्रामीण क्षेत्रों में स्वास्थ्य संबंधी जानकारी पहुँचाने और लोगों को उपलब्ध स्वास्थ्य सुविधाओं तक पहुँचने में सहयोग करना।",
    descEn: "Promoting health-related information in rural areas and helping people access available healthcare facilities.",
    activities: [
      {
        hi: "ग्रामीण क्षेत्रों में स्वास्थ्य जागरूकता शिविर।",
        en: "Health awareness camps in rural areas.",
      },
      {
        hi: "नजदीकी स्वास्थ्य केंद्रों की जानकारी।",
        en: "Information about nearby healthcare centres.",
      },
      {
        hi: "जरूरतमंद लोगों को स्वास्थ्य सेवाओं तक पहुँचने में सहयोग।",
        en: "Supporting people in need in accessing healthcare services.",
      },
    ],
  },
  {
    num: "06",
    titleHi: "स्वास्थ्य योजना मार्गदर्शन",
    titleEn: "Healthcare Scheme Guidance",
    descHi: "लोगों को उपलब्ध सरकारी स्वास्थ्य योजनाओं एवं स्वास्थ्य सुविधाओं के बारे में सही जानकारी प्रदान करने में सहयोग करना।",
    descEn: "Helping people understand available government healthcare schemes and public healthcare facilities.",
    activities: [
      {
        hi: "आयुष्मान भारत योजना की जानकारी।",
        en: "Information about the Ayushman Bharat scheme.",
      },
      {
        hi: "सरकारी अस्पतालों की जानकारी।",
        en: "Information about government hospitals.",
      },
      {
        hi: "उपलब्ध सरकारी स्वास्थ्य सुविधाओं के बारे में मार्गदर्शन।",
        en: "Guidance about available government healthcare facilities.",
      },
    ],
  },
  {
    num: "07",
    titleHi: "डिजिटल स्वास्थ्य जागरूकता",
    titleEn: "Digital Health Awareness",
    descHi: "डिजिटल माध्यमों के माध्यम से स्वास्थ्य संबंधी उपयोगी जानकारी और जागरूकता सामग्री आम नागरिकों तक पहुँचाना।",
    descEn: "Sharing useful health-related information and awareness materials with citizens through digital platforms.",
    activities: [
      {
        hi: "ऑनलाइन स्वास्थ्य जागरूकता।",
        en: "Online health awareness.",
      },
      {
        hi: "स्वास्थ्य संबंधी सूचना एवं सामग्री।",
        en: "Health-related information and educational materials.",
      },
      {
        hi: "डिजिटल माध्यम से स्वास्थ्य मार्गदर्शन।",
        en: "Health guidance through digital platforms.",
      },
    ],
  },
  {
    num: "08",
    titleHi: "स्वच्छता एवं रोग नियंत्रण जागरूकता",
    titleEn: "Hygiene & Disease Prevention Awareness",
    descHi: "स्वच्छता, सुरक्षित पेयजल और संक्रामक बीमारियों से बचाव के प्रति लोगों को जागरूक करना।",
    descEn: "Creating awareness about hygiene, safe drinking water and the prevention of communicable diseases.",
    activities: [
      {
        hi: "स्वच्छ पेयजल जागरूकता।",
        en: "Safe drinking water awareness.",
      },
      {
        hi: "साफ-सफाई अभियान।",
        en: "Cleanliness and sanitation campaigns.",
      },
      {
        hi: "मच्छर जनित बीमारियों से बचाव की जानकारी।",
        en: "Information about preventing mosquito-borne diseases.",
      },
    ],
  },
];

export default function ServicesPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#ffffff",
        fontFamily: "'Segoe UI', 'Noto Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        color: "#1e293b",
        borderLeft: "5px solid #0d9aa0",
      }}
    >
      <style>{`
        .services-inner {
          max-width: 1300px;
          margin: 0 auto;
          padding: 44px 60px 60px;
        }

        .services-two-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 26px;
        }

        .service-card {
          background: #fbfdfb;
          border: 1.5px solid #e2ece2;
          border-radius: 12px;
          padding: 26px 28px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }

        .service-card:hover {
          transform: translateY(-2px);
          border-color: #16a34a;
          box-shadow: 0 8px 24px rgba(22, 163, 74, 0.08);
        }

        .service-badge {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: #eaf8ea;
          color: #14532d;
          font-weight: 900;
          font-size: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid #bbf7d0;
          flex-shrink: 0;
        }

        .activity-bullet-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #16803d;
          flex-shrink: 0;
          margin-top: 7px;
        }

        @media (max-width: 992px) {
          .services-inner {
            padding: 30px 24px 44px;
          }
          .services-two-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        @media (max-width: 768px) {
          .services-inner {
            padding: 20px 14px 32px;
          }
          .service-card {
            padding: 20px 18px;
          }
          .service-badge {
            width: 32px;
            height: 32px;
            font-size: 0.88rem;
          }
        }
      `}</style>

      <div className="services-inner">

        {/* ══════════════════════════════════════════════════════
            1. SERVICES PAGE INTRODUCTION (BILINGUAL)
            ══════════════════════════════════════════════════════ */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div
            style={{
              display: "inline-block",
              background: "#dcfce7",
              border: "1px solid #bbf7d0",
              color: DARK_GREEN,
              padding: "4px 16px",
              borderRadius: 999,
              fontSize: "0.8rem",
              fontWeight: 800,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            <span style={{ letterSpacing: "normal" }}>जन आरोग्य परियोजना</span> • OFFICIAL HEALTH SERVICES
          </div>

          <h1
            style={{
              color: DARK_GREEN,
              fontWeight: 900,
              fontSize: 32,
              margin: "0 0 6px 0",
              lineHeight: 1.3,
            }}
          >
            हमारी प्रमुख सेवाएँ
          </h1>

          <h2
            style={{
              color: NAVY,
              fontWeight: 800,
              fontSize: 24,
              margin: "0 0 16px 0",
              letterSpacing: "0.02em",
            }}
          >
            Our Key Services
          </h2>

          <div
            style={{
              maxWidth: 960,
              margin: "0 auto",
              background: "#f8faf8",
              border: "1.5px solid #e2ece2",
              borderRadius: 10,
              padding: "18px 24px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
            }}
          >
            <p
              style={{
                fontSize: 16,
                lineHeight: 1.8,
                color: "#1e293b",
                fontWeight: 600,
                margin: "0 0 8px 0",
              }}
            >
              जन आरोग्य परियोजना का उद्देश्य आम नागरिकों को स्वास्थ्य जागरूकता, स्वास्थ्य संबंधी मार्गदर्शन एवं उपलब्ध स्वास्थ्य सुविधाओं तक पहुँचने में सहयोग प्रदान करना है।
            </p>
            <p
              style={{
                fontSize: 14.5,
                lineHeight: 1.7,
                color: "#475569",
                margin: 0,
                fontWeight: 500,
              }}
            >
              The objective of JAN AROGYA PARIYOJANA is to support citizens by promoting health awareness, providing health-related guidance, and helping them access available healthcare facilities.
            </p>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════
            2. EIGHT APPROVED SERVICES (TWO-COLUMN GRID)
            ══════════════════════════════════════════════════════ */}
        <div className="services-two-grid" style={{ marginBottom: 44 }}>
          {servicesData.map((svc) => (
            <div className="service-card" key={svc.num}>
              <div>
                {/* Header: Badge & Titles */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 14 }}>
                  <div className="service-badge">{svc.num}</div>
                  <div style={{ flex: 1 }}>
                    <h3
                      style={{
                        margin: "0 0 2px 0",
                        color: DARK_GREEN,
                        fontSize: 19,
                        fontWeight: 900,
                        lineHeight: 1.35,
                      }}
                    >
                      {svc.titleHi}
                    </h3>
                    <div
                      style={{
                        color: NAVY,
                        fontSize: 15,
                        fontWeight: 700,
                        letterSpacing: "0.01em",
                      }}
                    >
                      {svc.titleEn}
                    </div>
                  </div>
                </div>

                {/* Description (Bilingual) */}
                <div style={{ marginBottom: 16 }}>
                  <p
                    style={{
                      fontSize: 14.5,
                      lineHeight: 1.8,
                      color: "#1e293b",
                      margin: "0 0 4px 0",
                      fontWeight: 600,
                    }}
                  >
                    {svc.descHi}
                  </p>
                  <p
                    style={{
                      fontSize: 13,
                      lineHeight: 1.7,
                      color: "#64748b",
                      margin: 0,
                      fontWeight: 500,
                    }}
                  >
                    {svc.descEn}
                  </p>
                </div>

                {/* Activities Container */}
                <div
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e2ece2",
                    borderRadius: 8,
                    padding: "16px 18px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 12,
                      borderBottom: "1px solid #f1f5f1",
                      paddingBottom: 8,
                    }}
                  >
                    <span style={{ width: 4, height: 16, background: GREEN, borderRadius: 2 }} />
                    <span style={{ fontSize: 13.5, fontWeight: 800, color: DARK_GREEN, textTransform: "uppercase" }}>
                      प्रमुख गतिविधियाँ / Key Activities
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {svc.activities.map((act, idx) => (
                      <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                        <span className="activity-bullet-dot" />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13.5, fontWeight: 600, color: "#1e293b", lineHeight: 1.5 }}>
                            {act.hi}
                          </div>
                          <div style={{ fontSize: 12.5, color: "#64748b", lineHeight: 1.5, marginTop: 1 }}>
                            {act.en}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ══════════════════════════════════════════════════════
            3. SERVICE COMMITMENT SECTION (BILINGUAL)
            ══════════════════════════════════════════════════════ */}
        <section
          style={{
            background: "linear-gradient(180deg, #f0fdf4 0%, #ffffff 100%)",
            border: "1.5px solid #bbf7d0",
            borderRadius: 16,
            padding: "36px 36px 32px",
            marginBottom: 36,
            boxShadow: "0 6px 24px rgba(22, 128, 61, 0.06)",
            textAlign: "center",
          }}
        >
          {/* Top Pill */}
          <div
            style={{
              display: "inline-block",
              background: "#15803d",
              color: "#ffffff",
              padding: "5px 18px",
              borderRadius: 999,
              fontSize: "0.82rem",
              fontWeight: 800,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            <span style={{ letterSpacing: "normal" }}>स्वास्थ्य सबका अधिकार</span> • HEALTH IS EVERYONE'S RIGHT
          </div>

          {/* Heading */}
          <h2
            style={{
              color: DARK_GREEN,
              fontWeight: 900,
              fontSize: 28,
              margin: "0 0 4px 0",
              lineHeight: 1.3,
            }}
          >
            हमारा सेवा संकल्प
          </h2>
          <div
            style={{
              color: NAVY,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: "0.02em",
              marginBottom: 16,
            }}
          >
            Our Commitment to Service
          </div>

          {/* Core Pillars */}
          <div
            style={{
              display: "inline-flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              background: "#ffffff",
              border: "1px solid #bbf7d0",
              padding: "10px 24px",
              borderRadius: 999,
              marginBottom: 20,
              boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            }}
          >
            <span style={{ fontSize: 16, fontWeight: 800, color: DARK_GREEN }}>
              सेवा • जागरूकता • सहयोग
            </span>
            <span style={{ color: "#94a3b8" }}>|</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: NAVY }}>
              Service • Awareness • Cooperation
            </span>
          </div>

          {/* Description */}
          <div style={{ maxWidth: 840, margin: "0 auto 22px" }}>
            <p
              style={{
                fontSize: 15.5,
                lineHeight: 1.85,
                color: "#1e293b",
                fontWeight: 600,
                margin: "0 0 6px 0",
              }}
            >
              एक स्वस्थ समाज के निर्माण की दिशा में हमारा प्रयास। जन आरोग्य परियोजना का उद्देश्य सेवा, जागरूकता और सामाजिक सहभागिता के माध्यम से स्वास्थ्य के प्रति सकारात्मक बदलाव लाना है।
            </p>
            <p
              style={{
                fontSize: 14,
                lineHeight: 1.7,
                color: "#475569",
                margin: 0,
                fontWeight: 500,
              }}
            >
              Our effort towards building a healthier society. JAN AROGYA PARIYOJANA aims to bring positive change in health awareness through service, awareness and community participation.
            </p>
          </div>

          {/* Main Slogan Highlight Box */}
          <div
            style={{
              background: "linear-gradient(135deg, #14532d 0%, #166534 100%)",
              color: "#ffffff",
              borderRadius: 12,
              padding: "16px 24px",
              maxWidth: 720,
              margin: "0 auto",
              boxShadow: "0 4px 16px rgba(20, 83, 45, 0.2)",
            }}
          >
            <div
              style={{
                fontSize: 18,
                fontWeight: 900,
                letterSpacing: "0.02em",
                marginBottom: 4,
                color: "#ffffff",
              }}
            >
              स्वस्थ नागरिक – सशक्त समाज – स्वस्थ भारत
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: "#86efac",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              Healthy Citizens – Empowered Society – Healthy India
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════
            4. DISCLAIMER SECTION (BILINGUAL)
            ══════════════════════════════════════════════════════ */}
        <div
          style={{
            background: "#fffbeb",
            borderLeft: `4px solid ${SAFFRON}`,
            borderTop: "1px solid #fef3c7",
            borderRight: "1px solid #fef3c7",
            borderBottom: "1px solid #fef3c7",
            borderRadius: "0 8px 8px 0",
            padding: "20px 24px",
          }}
        >
          <h3
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: "#92400e",
              margin: "0 0 10px 0",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            Disclaimer / अस्वीकरण
          </h3>
          <p style={{ fontSize: 13.5, lineHeight: 1.8, color: "#78350f", marginBottom: 8, fontWeight: 500 }}>
            सभी सेवाएँ, गतिविधियाँ, स्वास्थ्य सहायता, जागरूकता कार्यक्रम, शिविर एवं सहयोगात्मक पहलें संगठन की नीतियों, संचालन दिशानिर्देशों, संसाधनों की उपलब्धता एवं लागू नियमों के अनुसार संचालित की जाती हैं। विभिन्न सेवाओं की उपलब्धता स्थान एवं संचालन आवश्यकताओं के अनुसार भिन्न हो सकती है।
          </p>
          <p style={{ fontSize: 13, lineHeight: 1.7, color: "#92400e", margin: 0 }}>
            All services, activities, healthcare assistance, awareness programs, camps, and support initiatives are conducted as per organizational policies, operational guidelines, resource availability, and applicable regulations. Availability of specific activities may vary by location and operational requirements.
          </p>
        </div>

      </div>
    </div>
  );
}
