import {
  AwarenessIcon,
  ScreeningCampIcon,
  WomensHealthIcon,
  ChildNutritionIcon,
  SanitationShieldIcon,
  SupportCenterIcon,
  RuralOutreachIcon,
} from "../assets/activityIcons";

const GREEN = "#16803D";
const DARK_GREEN = "#14532D";
const NAVY = "#1a2a4a";
const SAFFRON = "#FF9933";

const checkupPackages = [
  { en: "Full Body CheckUp", hi: "सम्पूर्ण शरीर स्वास्थ्य जांच" },
  { en: "Immunity Profile", hi: "रोग प्रतिरोधक क्षमता प्रोफाइल" },
  { en: "Covid Antibody Packages", hi: "कोविड एंटीबॉडी पैकेज" },
  { en: "D-DIMER", hi: "डी-डाइमर जांच" },
  { en: "Infection Checkup Profile", hi: "संक्रमण जांच प्रोफाइल" },
  { en: "Post Covid Checkup Packages", hi: "पोस्ट कोविड रिकवरी जांच" },
  { en: "C-REACTIVE PROTEIN (CRP)", hi: "सी-रिएक्टिव प्रोटीन जांच" },
  { en: "CBC-CRP COMBO", hi: "सीबीसी - सीआरपी कॉम्बो" },
  { en: "Women Health Checkup Packages", hi: "महिला स्वास्थ्य जांच पैकेज" },
  { en: "KIDNEY PROFILE", hi: "किडनी (वृक्क) स्वास्थ्य प्रोफाइल" },
  { en: "CRP-CBC-D-DIMER COMBO", hi: "सीआरपी-सीबीसी-डी-डाइमर कॉम्बो" },
  { en: "HealthyLife Packages", hi: "हेल्दीलाइफ वेलनेस पैकेज" },
  { en: "CBC / HEMOGRAM", hi: "कम्प्लीट ब्लड काउंट (हीमोग्राम)" },
  { en: "CBC-CRP-LDH-FERR-D-DIMER-IL6", hi: "विशेष इन्फ्लेमेटरी मार्कर प्रोफाइल" },
  { en: "Wellness Packages", hi: "संपूर्ण वेलनेस पैकेज" },
  { en: "LIVER FUNCTION TESTS (LFT)", hi: "लिवर (यकृत) फंक्शन टेस्ट" },
  { en: "Woman Wellness Profile", hi: "विमेन वेलनेस प्रोफाइल" },
  { en: "Full Body Health Checkup", hi: "समग्र शरीर स्वास्थ्य मूल्यांकन" },
  { en: "FERRITIN", hi: "सीरम फेरिटिन टेस्ट" },
  { en: "Food Intolerance Profile", hi: "फूड इनटॉलेरेंस प्रोफाइल" },
  { en: "Senior Citizen Health Checkup", hi: "वरिष्ठ नागरिक स्वास्थ्य जांच" },
  { en: "Master Health Checkup", hi: "मास्टर हेल्थ चेकअप" },
  { en: "Complete Vitamins Profile", hi: "संपूर्ण विटामिन प्रोफाइल जांच" },
  { en: "and, More Other Checkups", hi: "एवं अन्य विशिष्ट जांच सेवाएँ" },
];

const diseases = [
  { en: "Heart Disease", hi: "हृदय रोग" },
  { en: "Liver Problem", hi: "लिवर (यकृत) संबंधी समस्याएँ" },
  { en: "Cancer", hi: "कैंसर जागरूकता" },
  { en: "Allergies", hi: "एलर्जी एवं अतिसंवेदनशीलता" },
  { en: "Unintentional Injuries", hi: "आकस्मिक चोटें एवं प्राथमिक उपचार" },
  { en: "Colds and Flu", hi: "सामान्य सर्दी-जुकाम एवं फ्लू" },
  { en: "Chronic Lower Respiratory Disease", hi: "श्वसन तंत्र संबंधी दीर्घकालिक रोग" },
  { en: "Conjunctivitis (Pink Eye)", hi: "कंजंक्टिवाइटिस (आंख आना)" },
  { en: "Stroke and Cerebrovascular Diseases", hi: "स्ट्रोक एवं सेरेब्रोवास्कुलर रोग" },
  { en: "Diarrhea", hi: "डायरिया (दस्त) एवं डिहाइड्रेशन" },
  { en: "Alzheimer's Disease", hi: "अल्जाइमर एवं डिमेंशिया" },
  { en: "Headaches", hi: "सिरदर्द एवं माइग्रेन" },
  { en: "Diabetes", hi: "मधुमेह (डायबिटीज)" },
  { en: "Mononucleosis", hi: "मोनोन्यूक्लिओसिस" },
  { en: "Influenza and Pneumonia", hi: "इन्फ्लुएंजा एवं निमोनिया" },
  { en: "Stomach Aches", hi: "पेट दर्द एवं अपच" },
  { en: "Kidney Disease", hi: "गुर्दा (किडनी) संबंधी रोग" },
  { en: "Covid 19", hi: "कोविड-19" },
  { en: "Stomach Problems", hi: "उदर एवं पाचन संबंधी विकार" },
  { en: "and, More Other Diseases", hi: "एवं अन्य सामान्य स्वास्थ्य समस्याएँ" },
];

const Dot = () => (
  <span
    style={{
      marginTop: 7,
      flexShrink: 0,
      width: 6,
      height: 6,
      borderRadius: "50%",
      background: GREEN,
      display: "inline-block",
    }}
  />
);

export default function AboutPage() {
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
      <div
        style={{ maxWidth: 1300, margin: "0 auto", padding: "40px 80px" }}
        className="about-inner"
      >
        {/* ══════════════════════════════════════════════════════
            TOP ORGANIZATION IDENTITY SECTION
            ══════════════════════════════════════════════════════ */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          {/* 1. जन आरोग्य परियोजना & 2. JAN AROGYA PARIYOJNA */}
          <h1
            style={{
              color: DARK_GREEN,
              fontWeight: 900,
              fontSize: 32,
              marginBottom: 12,
              lineHeight: 1.3,
            }}
          >
            <span style={{ display: "block", fontSize: 32, color: DARK_GREEN, marginBottom: 4 }}>
              जन आरोग्य परियोजना
            </span>
            <span style={{ display: "block", fontSize: 26, fontWeight: 800, color: NAVY, letterSpacing: "0.03em" }}>
              JAN AROGYA PARIYOJNA
            </span>
          </h1>
          
          {/* 3. Jan Kalyan Health Board & 4. जन कल्याण स्वास्थ्य बोर्ड */}
          <div style={{ margin: "16px 0 10px" }}>
            <p style={{ fontSize: 18, color: NAVY, margin: "0 0 4px 0", fontWeight: 800, lineHeight: 1.5 }}>
              Jan Kalyan Health Board
            </p>
            <p style={{ fontSize: 17, color: DARK_GREEN, margin: 0, fontWeight: 700, lineHeight: 1.5 }}>
              जन कल्याण स्वास्थ्य बोर्ड
            </p>
          </div>
          
          {/* 5. Registration No.: 088619 & 6. पंजीकरण संख्या: 088619 */}
          <div style={{ margin: "14px 0 6px" }}>
            <p style={{ fontSize: 16, color: NAVY, margin: "0 0 3px 0", fontWeight: 700, lineHeight: 1.5, letterSpacing: "0.02em" }}>
              Registration No.: 088619
            </p>
            <p style={{ fontSize: 15.5, color: "#475569", margin: 0, fontWeight: 700, lineHeight: 1.5 }}>
              पंजीकरण संख्या: 088619
            </p>
          </div>
        </div>

        {/* 7. LEGAL NOTICE BOX — SECTION 8 COMPANY (BILINGUAL) */}
        <div
          style={{
            background: "#f0fde8",
            border: "1px solid #c6edb0",
            borderRadius: 6,
            padding: "18px 24px",
            marginBottom: 44,
            textAlign: "center",
          }}
        >
          <div style={{ marginBottom: 10 }}>
            <strong style={{ fontSize: 16, color: DARK_GREEN, display: "block", marginBottom: 3 }}>
              Section 8 Company
            </strong>
            <span style={{ fontSize: 14.5, color: "#1e293b", lineHeight: 1.6 }}>
              A non-profit company incorporated under Section 8 of the Companies Act, 2013.
            </span>
          </div>

          <div style={{ borderTop: "1px dashed #bbf7d0", paddingTop: 10, marginTop: 10 }}>
            <strong style={{ fontSize: 15.5, color: DARK_GREEN, display: "block", marginBottom: 3 }}>
              धारा 8 कंपनी
            </strong>
            <span style={{ fontSize: 14, color: "#334155", lineHeight: 1.6 }}>
              कंपनी अधिनियम, 2013 की धारा 8 के अंतर्गत पंजीकृत एक गैर-लाभकारी कंपनी।
            </span>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════
            SECTION 1: About Jan Arogya Pariyojna / हमारे बारे में (Bilingual)
            ══════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: 44 }}>
          <h2 style={{ color: NAVY, fontWeight: 900, fontSize: 24, marginBottom: 18, borderBottom: `2.5px solid ${GREEN}`, paddingBottom: 8 }}>
            हमारे बारे में / About Jan Arogya Pariyojna
          </h2>
          
          <div style={{ background: "#FBFDFB", border: "1px solid #E2ECE2", borderRadius: 10, padding: "24px 28px", marginBottom: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}>
            {/* Paragraph 1 */}
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 15.5, lineHeight: 1.9, color: "#1e293b", fontWeight: 600, margin: "0 0 6px 0" }}>
                जन आरोग्य परियोजना एक जनहित आधारित स्वास्थ्य जागरूकता एवं सहायता पहल है, जिसका मुख्य उद्देश्य आम नागरिकों को स्वास्थ्य संबंधी जानकारी, प्राथमिक स्वास्थ्य जागरूकता तथा उपलब्ध स्वास्थ्य सुविधाओं तक पहुँचने में सहयोग प्रदान करना है।
              </p>
              <p style={{ fontSize: 13.5, lineHeight: 1.8, color: "#475569", margin: 0, fontStyle: "normal" }}>
                Jan Arogya Pariyojana is a public welfare-based health awareness and support initiative whose primary objective is to provide citizens with health-related information, primary healthcare awareness, and support in accessing available healthcare facilities.
              </p>
            </div>

            {/* Paragraph 2 */}
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 14.5, lineHeight: 1.85, color: "#1e293b", margin: "0 0 6px 0" }}>
                जन आरोग्य परियोजना का उद्देश्य समाज के प्रत्येक वर्ग तक स्वास्थ्य जागरूकता पहुँचाना और लोगों को स्वस्थ जीवनशैली अपनाने के लिए प्रेरित करना है। परियोजना के माध्यम से ग्रामीण एवं शहरी क्षेत्रों में स्वास्थ्य जागरूकता कार्यक्रम, स्वास्थ्य शिविर, सामान्य स्वास्थ्य जांच हेतु सहयोग, पोषण जागरूकता तथा स्वास्थ्य संबंधी मार्गदर्शन जैसी गतिविधियाँ संचालित करने की परिकल्पना है।
              </p>
              <p style={{ fontSize: 13.5, lineHeight: 1.8, color: "#475569", margin: 0 }}>
                The objective of Jan Arogya Pariyojana is to extend health awareness to every segment of society and motivate individuals to adopt healthy lifestyles. Through this initiative, programs such as health awareness campaigns, health camps, support for basic health screenings, nutritional guidance, and healthcare assistance in both rural and urban areas are envisioned.
              </p>
            </div>

            {/* Paragraph 3 */}
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 14.5, lineHeight: 1.85, color: "#1e293b", margin: "0 0 6px 0" }}>
                हमारा प्रयास है कि कोई भी व्यक्ति जानकारी के अभाव में स्वास्थ्य सुविधाओं से वंचित न रहे।
              </p>
              <p style={{ fontSize: 13.5, lineHeight: 1.8, color: "#475569", margin: 0 }}>
                Our constant endeavor is to ensure that no individual is deprived of healthcare facilities due to a lack of awareness or information.
              </p>
            </div>

            {/* Callout */}
            <div style={{ borderLeft: `4px solid ${GREEN}`, background: "rgba(22, 128, 61, 0.04)", padding: "14px 18px", borderRadius: "0 8px 8px 0", marginTop: 14 }}>
              <p style={{ fontSize: 14.5, lineHeight: 1.7, color: DARK_GREEN, fontWeight: 700, margin: "0 0 4px 0" }}>
                हम मानते हैं कि सही स्वास्थ्य जानकारी, समय पर मार्गदर्शन और सामुदायिक सहभागिता बेहतर एवं स्वस्थ समाज के निर्माण में महत्वपूर्ण भूमिका निभाते हैं।
              </p>
              <p style={{ fontSize: 13, lineHeight: 1.7, color: "#334155", margin: 0 }}>
                We believe that accurate health information, timely guidance, and community engagement play a vital role in building a healthier, stronger society.
              </p>
            </div>
          </div>

          {/* Context & Perspective Info Cards (Bilingual) */}
          <div className="about-three-col" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
            <div style={{ background: "#ffffff", border: "1px solid #E2ECE2", borderRadius: 8, padding: "18px 20px", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
              <h3 style={{ color: DARK_GREEN, fontSize: 15, fontWeight: 800, margin: "0 0 2px 0" }}>
                स्वास्थ्य जागरूकता क्यों आवश्यक है?
              </h3>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.03em" }}>
                Why Health Awareness Matters
              </div>
              <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "#1e293b", margin: "0 0 6px 0" }}>
                स्वास्थ्य के प्रति जागरूकता लोगों को अपनी दिनचर्या, खानपान, स्वच्छता और सामान्य स्वास्थ्य संबंधी सावधानियों के बारे में बेहतर समझ विकसित करने में सहायता करती है।
              </p>
              <p style={{ fontSize: 12.5, lineHeight: 1.6, color: "#475569", margin: 0 }}>
                Health awareness helps individuals develop a better understanding of daily routines, balanced nutrition, personal hygiene, and essential preventive health measures.
              </p>
            </div>
            
            <div style={{ background: "#ffffff", border: "1px solid #E2ECE2", borderRadius: 8, padding: "18px 20px", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
              <h3 style={{ color: DARK_GREEN, fontSize: 15, fontWeight: 800, margin: "0 0 2px 0" }}>
                समुदाय की भागीदारी
              </h3>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.03em" }}>
                Community Participation
              </div>
              <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "#1e293b", margin: "0 0 6px 0" }}>
                स्वस्थ समाज के निर्माण में नागरिकों, परिवारों और स्थानीय समुदायों की भागीदारी महत्वपूर्ण है। सामूहिक जागरूकता और सहयोग से स्वास्थ्य संबंधी जानकारी अधिक लोगों तक पहुँचाई जा सकती है।
              </p>
              <p style={{ fontSize: 12.5, lineHeight: 1.6, color: "#475569", margin: 0 }}>
                Active participation of citizens, families, and local communities is fundamental to fostering a healthy society. Collective awareness and cooperation ensure health guidance reaches a wider population.
              </p>
            </div>

            <div style={{ background: "#ffffff", border: "1px solid #E2ECE2", borderRadius: 8, padding: "18px 20px", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
              <h3 style={{ color: DARK_GREEN, fontSize: 15, fontWeight: 800, margin: "0 0 2px 0" }}>
                हमारा कार्य दृष्टिकोण
              </h3>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.03em" }}>
                Our Working Approach
              </div>
              <ul style={{ paddingLeft: 18, margin: 0, fontSize: 13, lineHeight: 1.6, color: "#1e293b" }}>
                <li style={{ marginBottom: 6 }}>
                  <div>जनहित एवं सामाजिक सहभागिता</div>
                  <div style={{ fontSize: 11.5, color: "#64748b" }}>Public welfare and social engagement</div>
                </li>
                <li style={{ marginBottom: 6 }}>
                  <div>स्वास्थ्य संबंधी सही जानकारी का प्रसार</div>
                  <div style={{ fontSize: 11.5, color: "#64748b" }}>Dissemination of accurate healthcare information</div>
                </li>
                <li style={{ marginBottom: 6 }}>
                  <div>ग्रामीण एवं शहरी क्षेत्रों तक जागरूकता</div>
                  <div style={{ fontSize: 11.5, color: "#64748b" }}>Outreach across rural and urban communities</div>
                </li>
                <li style={{ marginBottom: 6 }}>
                  <div>स्वास्थ्य सुविधाओं के प्रति मार्गदर्शन</div>
                  <div style={{ fontSize: 11.5, color: "#64748b" }}>Guidance on accessing healthcare facilities</div>
                </li>
                <li>
                  <div>महिला एवं बाल स्वास्थ्य जागरूकता</div>
                  <div style={{ fontSize: 11.5, color: "#64748b" }}>Awareness for women and children</div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════
            SECTION 2: Our Mission / हमारा उद्देश्य (Bilingual)
            ══════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: 44 }}>
          <h2 style={{ color: NAVY, fontWeight: 900, fontSize: 24, marginBottom: 18, borderBottom: `2.5px solid ${GREEN}`, paddingBottom: 8 }}>
            हमारा उद्देश्य / Our Mission
          </h2>

          <div className="about-two-col" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
            {[
              {
                num: "01",
                hi: "आम नागरिकों में स्वास्थ्य जागरूकता बढ़ाना।",
                en: "To increase health awareness among citizens.",
              },
              {
                num: "02",
                hi: "ग्रामीण क्षेत्रों में स्वास्थ्य संबंधी जानकारी पहुँचाना।",
                en: "To make reliable health information accessible to rural communities.",
              },
              {
                num: "03",
                hi: "निःशुल्क एवं सुलभ स्वास्थ्य जागरूकता शिविर आयोजित करने में सहयोग।",
                en: "To facilitate and support free, accessible health awareness camps.",
              },
              {
                num: "04",
                hi: "महिलाओं एवं बच्चों के स्वास्थ्य और पोषण पर जागरूकता।",
                en: "To promote awareness on maternal and child health, wellness, and nutrition.",
              },
              {
                num: "05",
                hi: "स्वच्छता एवं स्वस्थ जीवनशैली को प्रोत्साहित करना।",
                en: "To encourage community hygiene, sanitation, and healthy daily lifestyles.",
              },
              {
                num: "06",
                hi: "सरकारी स्वास्थ्य योजनाओं की सही जानकारी उपलब्ध कराना।",
                en: "To provide accurate information regarding public healthcare programs and government schemes.",
              },
            ].map((obj, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  background: "#FAFDF9",
                  border: "1px solid #E2ECE2",
                  borderRadius: 8,
                  padding: "16px 20px",
                  boxShadow: "0 2px 5px rgba(0,0,0,0.02)",
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: DARK_GREEN,
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: 14,
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  {obj.num}
                </div>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 700, color: "#1e293b", lineHeight: 1.5, marginBottom: 4 }}>
                    {obj.hi}
                  </div>
                  <div style={{ fontSize: 12.5, color: "#475569", lineHeight: 1.5 }}>
                    {obj.en}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 18, padding: "14px 20px", background: "rgba(22, 128, 61, 0.05)", borderRadius: 8, borderLeft: `4px solid ${GREEN}` }}>
            <p style={{ fontSize: 14.5, color: DARK_GREEN, fontWeight: 700, margin: "0 0 4px 0" }}>
              हमारा उद्देश्य स्वास्थ्य संबंधी जानकारी को सरल और सुलभ बनाना तथा लोगों को उपलब्ध स्वास्थ्य सेवाओं के प्रति जागरूक करना है।
            </p>
            <p style={{ fontSize: 13, color: "#334155", margin: 0 }}>
              Our mission is to make health information simple and accessible while empowering communities to utilize available healthcare services.
            </p>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════
            SECTION 3: Our Vision / हमारा विजन (Bilingual)
            ══════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: 44 }}>
          <h2 style={{ color: NAVY, fontWeight: 900, fontSize: 24, marginBottom: 18, borderBottom: `2.5px solid ${GREEN}`, paddingBottom: 8 }}>
            हमारा विजन / Our Vision
          </h2>

          <div
            style={{
              background: "linear-gradient(135deg, #FAFDF9 0%, #F4F8F4 100%)",
              border: "1.5px solid #E2ECE2",
              borderRadius: 10,
              padding: "26px 32px",
              boxShadow: "0 4px 12px rgba(20, 83, 45, 0.04)",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  background: DARK_GREEN,
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                  flexShrink: 0,
                }}
              >
                👁
              </div>
              <div>
                <p style={{ fontSize: 16.5, fontWeight: 800, color: DARK_GREEN, lineHeight: 1.8, margin: "0 0 6px 0" }}>
                  "एक स्वस्थ, जागरूक एवं सशक्त भारत का निर्माण, जहाँ प्रत्येक नागरिक को स्वास्थ्य संबंधी सही जानकारी और उपलब्ध स्वास्थ्य सुविधाओं तक पहुँचने का अवसर मिले।"
                </p>
                <p style={{ fontSize: 14, color: "#334155", lineHeight: 1.7, margin: "0 0 12px 0", fontStyle: "italic" }}>
                  "To build a healthy, informed, and empowered India where every citizen has access to accurate health information and the opportunity to connect with available healthcare facilities."
                </p>
                <div style={{ borderTop: "1px dashed #CBD5E1", paddingTop: 10 }}>
                  <p style={{ fontSize: 14, color: "#1e293b", fontWeight: 600, margin: "0 0 4px 0" }}>
                    हम ऐसा समाज बनाने की दिशा में प्रयासरत हैं जहाँ स्वास्थ्य जागरूकता केवल एक सुविधा नहीं, बल्कि प्रत्येक नागरिक के जीवन का महत्वपूर्ण हिस्सा बने।
                  </p>
                  <p style={{ fontSize: 12.5, color: "#64748b", margin: 0 }}>
                    We strive towards creating a society where health awareness is not merely a privilege, but an integral part of every citizen's life.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════
            SECTION 4: Our Key Activities / हमारी प्रमुख गतिविधियाँ (Bilingual)
            ══════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: 44 }}>
          <h2 style={{ color: NAVY, fontWeight: 900, fontSize: 24, marginBottom: 18, borderBottom: `2.5px solid ${GREEN}`, paddingBottom: 8 }}>
            हमारी प्रमुख गतिविधियाँ / Our Key Activities
          </h2>

          <div className="about-four-col" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
            {[
              { hi: "जन स्वास्थ्य जागरूकता अभियान", en: "Public Health Awareness Campaigns", icon: <AwarenessIcon />, bg: "#FFF1EB" },
              { hi: "स्वास्थ्य जांच शिविर", en: "Health Screening Camps", icon: <ScreeningCampIcon />, bg: "#EDF6FF" },
              { hi: "महिला स्वास्थ्य जागरूकता", en: "Women's Health & Wellness Initiatives", icon: <WomensHealthIcon />, bg: "#F8EEFA" },
              { hi: "बाल स्वास्थ्य एवं पोषण जागरूकता", en: "Child Health & Nutrition Programs", icon: <ChildNutritionIcon />, bg: "#FFF8E6" },
              { hi: "स्वच्छता एवं रोग बचाव अभियान", en: "Sanitation & Disease Prevention Drives", icon: <SanitationShieldIcon />, bg: "#ECFBF2" },
              { hi: "स्वास्थ्य मार्गदर्शन एवं सहायता केंद्र", en: "Healthcare Guidance & Support Centers", icon: <SupportCenterIcon />, bg: "#EDF6FF" },
              { hi: "ग्रामीण स्वास्थ्य जागरूकता कार्यक्रम", en: "Rural Health Outreach Programs", icon: <RuralOutreachIcon />, bg: "#EEF9EC" },
            ].map((act, i) => (
              <div
                key={i}
                style={{
                  background: "#ffffff",
                  border: "1px solid #E2ECE2",
                  borderRadius: 8,
                  padding: "16px 18px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 12,
                  boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
                }}
              >
                <span
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: act.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {act.icon}
                </span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#1e293b", lineHeight: 1.4, marginBottom: 3 }}>
                    {act.hi}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.4 }}>
                    {act.en}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 14, padding: "12px 18px", background: "#f8fafc", borderRadius: 6, borderLeft: `3px solid ${GREEN}` }}>
            <p style={{ fontSize: 14, color: "#1e293b", fontWeight: 600, margin: "0 0 4px 0" }}>
              इन गतिविधियों के माध्यम से आम नागरिकों, परिवारों और समुदायों तक स्वास्थ्य संबंधी उपयोगी जानकारी पहुँचाने तथा जागरूकता बढ़ाने का प्रयास किया जाता है।
            </p>
            <p style={{ fontSize: 12.5, color: "#64748b", margin: 0 }}>
              Through these dedicated activities, we strive to deliver useful health knowledge and strengthen awareness across families, citizens, and local communities.
            </p>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════
            SECTION 5: Our Services / हमारी प्रमुख सेवाएँ (Bilingual)
            ══════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: 44 }}>
          <h2 style={{ color: NAVY, fontWeight: 900, fontSize: 24, marginBottom: 12, borderBottom: `2.5px solid ${GREEN}`, paddingBottom: 8 }}>
            हमारी प्रमुख सेवाएँ / Our Services
          </h2>

          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: "#1e293b", fontWeight: 600, margin: "0 0 4px 0" }}>
              जन आरोग्य परियोजना का उद्देश्य आम नागरिकों को स्वास्थ्य जागरूकता, स्वास्थ्य संबंधी मार्गदर्शन एवं उपलब्ध स्वास्थ्य सुविधाओं तक पहुँचने में सहयोग प्रदान करना है।
            </p>
            <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "#64748b", margin: 0 }}>
              The objective of Jan Arogya Pariyojana is to support citizens through health awareness, wellness guidance, and assistance in accessing available healthcare facilities.
            </p>
          </div>

          <div className="about-two-col" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 18 }}>
            {[
              {
                id: "01",
                titleHi: "स्वास्थ्य जागरूकता कार्यक्रम",
                titleEn: "Health Awareness Programs",
                points: [
                  { hi: "ग्रामीण एवं शहरी स्वास्थ्य जागरूकता अभियान।", en: "Rural and urban healthcare awareness campaigns." },
                  { hi: "बीमारियों से बचाव की जानकारी।", en: "Education on disease prevention and seasonal illnesses." },
                  { hi: "स्वस्थ जीवनशैली के प्रति जागरूकता।", en: "Guidance on adopting healthy daily habits and lifestyle wellness." },
                ],
              },
              {
                id: "02",
                titleHi: "स्वास्थ्य जांच शिविर",
                titleEn: "Health Screening Camps",
                points: [
                  { hi: "सामान्य स्वास्थ्य जांच शिविर।", en: "General health checkup and screening camps." },
                  { hi: "ब्लड प्रेशर जांच।", en: "Blood pressure monitoring and awareness." },
                  { hi: "ब्लड शुगर जांच।", en: "Blood glucose testing and screening assistance." },
                  { hi: "BMI एवं वजन जांच।", en: "Body Mass Index (BMI) and healthy weight assessments." },
                ],
              },
              {
                id: "03",
                titleHi: "महिला स्वास्थ्य सेवाएँ",
                titleEn: "Women's Health Services",
                points: [
                  { hi: "महिला स्वास्थ्य जागरूकता।", en: "Specialized women's healthcare awareness." },
                  { hi: "मातृ स्वास्थ्य संबंधी जानकारी।", en: "Maternal health and prenatal/postnatal guidance." },
                  { hi: "मासिक धर्म स्वच्छता जागरूकता।", en: "Menstrual hygiene awareness and education." },
                  { hi: "पोषण संबंधी मार्गदर्शन।", en: "Nutritional counseling for adolescent girls and mothers." },
                ],
              },
              {
                id: "04",
                titleHi: "बाल स्वास्थ्य एवं पोषण",
                titleEn: "Child Health & Nutrition",
                points: [
                  { hi: "बच्चों के पोषण की जानकारी।", en: "Dietary and nutrition guidance for growing children." },
                  { hi: "टीकाकरण जागरूकता।", en: "Routine immunization and vaccination awareness." },
                  { hi: "बाल स्वास्थ्य संबंधी मार्गदर्शन।", en: "Preventive healthcare education for infant and child well-being." },
                ],
              },
              {
                id: "05",
                titleHi: "ग्रामीण स्वास्थ्य सहायता",
                titleEn: "Rural Health Assistance",
                points: [
                  { hi: "ग्रामीण क्षेत्रों में स्वास्थ्य जागरूकता शिविर।", en: "Dedicated health awareness camps in underserved rural villages." },
                  { hi: "नजदीकी स्वास्थ्य केंद्रों की जानकारी।", en: "Information regarding nearest primary and community health centers." },
                  { hi: "जरूरतमंद लोगों को स्वास्थ्य सेवाओं तक पहुँचने में सहयोग।", en: "Community facilitation to help needy families access healthcare facilities." },
                ],
              },
              {
                id: "06",
                titleHi: "स्वास्थ्य योजना मार्गदर्शन",
                titleEn: "Healthcare Schemes Guidance",
                points: [
                  { hi: "आयुष्मान भारत योजना की जानकारी।", en: "Guidance and eligibility information for Ayushman Bharat PM-JAY." },
                  { hi: "सरकारी अस्पतालों की जानकारी।", en: "Information about government hospital networks and public services." },
                  { hi: "उपलब्ध सरकारी स्वास्थ्य सुविधाओं के बारे में मार्गदर्शन।", en: "Assistance on navigating available public health entitlements and subsidies." },
                ],
              },
              {
                id: "07",
                titleHi: "डिजिटल स्वास्थ्य जागरूकता",
                titleEn: "Digital Health Awareness",
                points: [
                  { hi: "ऑनलाइन स्वास्थ्य जागरूकता।", en: "Digital healthcare education and social media campaigns." },
                  { hi: "स्वास्थ्य संबंधी सूचना एवं सामग्री।", en: "Informative healthcare literature, infographics, and advisories." },
                  { hi: "डिजिटल माध्यम से स्वास्थ्य मार्गदर्शन।", en: "Digital channels for healthcare guidance and wellness queries." },
                ],
              },
              {
                id: "08",
                titleHi: "स्वच्छता एवं रोग नियंत्रण जागरूकता",
                titleEn: "Hygiene & Disease Control Awareness",
                points: [
                  { hi: "स्वच्छ पेयजल जागरूकता।", en: "Safe drinking water and waterborne disease prevention." },
                  { hi: "साफ-सफाई अभियान।", en: "Cleanliness and environmental sanitation drives." },
                  { hi: "मच्छर जनित बीमारियों से बचाव की जानकारी।", en: "Vector control education against dengue, malaria, and chikungunya." },
                ],
              },
            ].map((srv) => (
              <div
                key={srv.id}
                style={{
                  background: "#ffffff",
                  border: "1px solid #E2ECE2",
                  borderRadius: 10,
                  padding: "20px 22px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
                  <span
                    style={{
                      background: "rgba(20, 83, 45, 0.1)",
                      color: DARK_GREEN,
                      fontWeight: 800,
                      fontSize: 12,
                      padding: "3px 8px",
                      borderRadius: 4,
                      marginTop: 2,
                    }}
                  >
                    {srv.id}
                  </span>
                  <div>
                    <h3 style={{ color: DARK_GREEN, fontSize: 16, fontWeight: 800, margin: "0 0 2px 0" }}>
                      {srv.titleHi}
                    </h3>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: "#64748b" }}>
                      {srv.titleEn}
                    </div>
                  </div>
                </div>
                <ul style={{ paddingLeft: 18, margin: 0, fontSize: 13.5, lineHeight: 1.8, color: "#334155" }}>
                  {srv.points.map((pt, pIdx) => (
                    <li key={pIdx} style={{ marginBottom: 8 }}>
                      <div style={{ color: "#1e293b", fontWeight: 600 }}>{pt.hi}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{pt.en}</div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 18, padding: "14px 20px", background: "rgba(22, 128, 61, 0.05)", borderRadius: 8, borderLeft: `4px solid ${GREEN}` }}>
            <p style={{ fontSize: 14.5, color: DARK_GREEN, fontWeight: 700, margin: "0 0 4px 0" }}>
              हमारी सेवाओं का मुख्य उद्देश्य स्वास्थ्य संबंधी जानकारी को आम लोगों तक पहुँचाना और उपलब्ध स्वास्थ्य सुविधाओं के बारे में सही मार्गदर्शन प्रदान करना है।
            </p>
            <p style={{ fontSize: 13, color: "#334155", margin: 0 }}>
              The central objective of our services is to make healthcare information accessible to all and offer appropriate guidance on utilizing healthcare facilities.
            </p>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════
            SECTION 6: Membership & Benefits / सदस्यता एवं सुविधाएँ (Bilingual)
            ══════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: 44 }}>
          <h2 style={{ color: NAVY, fontWeight: 900, fontSize: 24, marginBottom: 18, borderBottom: `2.5px solid ${GREEN}`, paddingBottom: 8 }}>
            सदस्यता एवं सुविधाएँ / Membership &amp; Benefits
          </h2>

          <div className="about-two-col" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 20 }}>
            {/* Membership Box */}
            <div
              style={{
                background: "#FAFDF9",
                border: "1px solid #E2ECE2",
                borderRadius: 10,
                padding: "22px 24px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
              }}
            >
              <h3 style={{ color: DARK_GREEN, fontSize: 17, fontWeight: 800, margin: "0 0 2px 0" }}>
                सदस्यता
              </h3>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#64748b", marginBottom: 14, textTransform: "uppercase" }}>
                Membership Information
              </div>

              <div style={{ marginBottom: 12 }}>
                <p style={{ fontSize: 14, lineHeight: 1.8, color: "#1e293b", margin: "0 0 4px 0", fontWeight: 600 }}>
                  जन आरोग्य परियोजना के अंतर्गत सदस्यता प्राप्त करने के लिए नागरिकों को संस्था द्वारा निर्धारित पात्रता एवं प्रक्रिया का पालन करना होगा।
                </p>
                <p style={{ fontSize: 12.5, lineHeight: 1.7, color: "#64748b", margin: 0 }}>
                  To obtain membership under Jan Arogya Pariyojna, citizens are required to fulfill the eligibility criteria and procedures defined by the organization.
                </p>
              </div>

              <div style={{ marginBottom: 12 }}>
                <p style={{ fontSize: 14, lineHeight: 1.8, color: "#1e293b", margin: "0 0 4px 0", fontWeight: 600 }}>
                  देश का कोई भी नागरिक जिसकी न्यूनतम आयु 18 वर्ष है, वह निर्धारित नियमों एवं शर्तों के अनुसार सदस्यता के लिए आवेदन कर सकता है।
                </p>
                <p style={{ fontSize: 12.5, lineHeight: 1.7, color: "#64748b", margin: 0 }}>
                  Any Indian citizen aged 18 years or above may apply for membership in accordance with the prescribed terms and conditions.
                </p>
              </div>

              <div>
                <p style={{ fontSize: 14, lineHeight: 1.8, color: "#1e293b", margin: "0 0 4px 0", fontWeight: 600 }}>
                  सदस्यता के लिए आवश्यक दस्तावेजों में आधार कार्ड, PAN कार्ड तथा अन्य आवश्यक दस्तावेज शामिल हो सकते हैं। वास्तविक दस्तावेजों एवं शुल्क की जानकारी आधिकारिक सदस्यता प्रक्रिया के अनुसार दिखाई जाए।
                </p>
                <p style={{ fontSize: 12.5, lineHeight: 1.7, color: "#64748b", margin: 0 }}>
                  Required documentation for membership may include an Aadhaar card, PAN card, and other relevant verification documents. Actual document requirements and fees are governed by the official membership onboarding process.
                </p>
              </div>
            </div>

            {/* Membership Card & Benefits Box */}
            <div
              style={{
                background: "#FAFDF9",
                border: "1px solid #E2ECE2",
                borderRadius: 10,
                padding: "22px 24px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
              }}
            >
              <h3 style={{ color: DARK_GREEN, fontSize: 17, fontWeight: 800, margin: "0 0 2px 0" }}>
                सदस्यता कार्ड एवं सुविधाएँ
              </h3>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#64748b", marginBottom: 14, textTransform: "uppercase" }}>
                Membership Card &amp; Provisions
              </div>

              <div style={{ marginBottom: 12 }}>
                <p style={{ fontSize: 14, lineHeight: 1.8, color: "#1e293b", margin: "0 0 4px 0", fontWeight: 600 }}>
                  परियोजना के अंतर्गत जुड़े सदस्यों को संस्था की लागू नीति के अनुसार जन आरोग्य कार्ड उपलब्ध कराया जा सकता है।
                </p>
                <p style={{ fontSize: 12.5, lineHeight: 1.7, color: "#64748b", margin: 0 }}>
                  Registered members associated with the initiative may be issued a Jan Arogya Card in accordance with prevailing organizational policy.
                </p>
              </div>

              <div style={{ marginBottom: 12 }}>
                <p style={{ fontSize: 14, lineHeight: 1.8, color: "#1e293b", margin: "0 0 4px 0", fontWeight: 600 }}>
                  इस कार्ड के माध्यम से संस्था द्वारा आयोजित स्वास्थ्य शिविरों, उपलब्ध स्वास्थ्य संबंधी मार्गदर्शन, जांच एवं अन्य सुविधाओं की जानकारी प्राप्त की जा सकती है।
                </p>
                <p style={{ fontSize: 12.5, lineHeight: 1.7, color: "#64748b", margin: 0 }}>
                  Through this card, members can access information regarding organization-conducted health camps, guidance sessions, basic screenings, and community wellness facilities.
                </p>
              </div>

              <div>
                <p style={{ fontSize: 14, lineHeight: 1.8, color: "#1e293b", margin: "0 0 4px 0", fontWeight: 600 }}>
                  किसी भी आर्थिक सहायता अथवा विशेष सुविधा को पात्रता, दस्तावेज सत्यापन, लागू नियमों और प्रबंधन की स्वीकृति के अधीन ही प्रदर्शित किया जाए।
                </p>
                <p style={{ fontSize: 12.5, lineHeight: 1.7, color: "#64748b", margin: 0 }}>
                  Any financial assistance or specialized benefit remains strictly subject to eligibility criteria, document verification, operational guidelines, and management approval.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════
            SECTION 7: Health Checkup Packages / स्वास्थ्य जांच पैकेज (Bilingual)
            ══════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: 44 }}>
          <h2
            style={{
              color: NAVY,
              fontWeight: 900,
              fontSize: 20,
              textAlign: "center",
              letterSpacing: "0.02em",
              marginBottom: 4,
            }}
          >
            HEALTH CHECKUP PACKAGES / स्वास्थ्य जांच पैकेज
          </h2>
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <p style={{ fontSize: 13, color: "#475569", fontStyle: "italic", margin: "0 0 2px 0" }}>
              जांच पैकेजों की वास्तविक उपलब्धता, जांच का दायरा एवं शुल्क संबंधित अधिकृत स्वास्थ्य सेवा प्रदाता से पुष्टि के अधीन होंगे।
            </p>
            <p style={{ fontSize: 12, color: "#475569", fontStyle: "italic", margin: 0 }}>
              Actual availability, test parameters, and fees of health packages remain subject to confirmation from authorized healthcare service providers.
            </p>
          </div>

          <div
            style={{
              borderTop: `2px solid ${GREEN}`,
              borderBottom: `2px solid ${GREEN}`,
              padding: "20px 0",
              background: "#FAFDF9",
              borderRadius: 6,
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "12px 24px",
                padding: "0 16px",
              }}
              className="pkg-grid"
            >
              {checkupPackages.map((pkg, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    fontSize: 13,
                    color: "#1e293b",
                  }}
                >
                  <Dot />
                  <div>
                    <div style={{ fontWeight: 700, color: "#1e293b" }}>{pkg.en}</div>
                    <div style={{ fontSize: 11.5, color: "#64748b" }}>{pkg.hi}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════
            SECTION 8: Health Information & Doctor Consultation (Bilingual)
            ══════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: 44 }}>
          <h2
            style={{
              color: NAVY,
              fontWeight: 900,
              fontSize: 20,
              textAlign: "center",
              marginBottom: 4,
            }}
          >
            Health Information &amp; Doctor Consultation
          </h2>
          <h3
            style={{
              color: DARK_GREEN,
              fontWeight: 800,
              fontSize: 16,
              textAlign: "center",
              marginBottom: 10,
            }}
          >
            स्वास्थ्य जानकारी एवं चिकित्सकीय परामर्श
          </h3>

          <div style={{ textAlign: "center", maxWidth: 840, margin: "0 auto 14px" }}>
            <p style={{ fontSize: 14, color: "#1e293b", margin: "0 0 4px 0", lineHeight: 1.7, fontWeight: 600 }}>
              विभिन्न सामान्य स्वास्थ्य समस्याओं के संबंध में जागरूकता, उपलब्ध स्वास्थ्य सेवाओं की जानकारी और चिकित्सकीय परामर्श तक पहुँचने में मार्गदर्शन प्रदान करने का प्रयास किया जाता है।
            </p>
            <p style={{ fontSize: 12.5, color: "#64748b", margin: 0, lineHeight: 1.6 }}>
              We endeavor to provide awareness, health education, and guidance on accessing doctor consultations for common health conditions.
            </p>
          </div>

          <div
            style={{
              background: "#FEF2F2",
              border: "1px solid #FECACA",
              borderRadius: 6,
              padding: "12px 18px",
              textAlign: "center",
              marginBottom: 18,
            }}
          >
            <div style={{ fontSize: 13, color: "#991B1B", fontWeight: 700, marginBottom: 3 }}>
              ⚠️ यह जानकारी चिकित्सकीय निदान या उपचार का विकल्प नहीं है। बीमारी की जांच, निदान और उपचार के लिए योग्य चिकित्सक से सलाह लेना आवश्यक है।
            </div>
            <div style={{ fontSize: 11.5, color: "#B91C1C" }}>
              This information is not a substitute for professional medical diagnosis or treatment. Consult a qualified medical practitioner for diagnosis and treatment of any health condition.
            </div>
          </div>

          <div style={{ borderTop: `2px solid ${GREEN}`, paddingTop: 20 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "12px 48px",
              }}
              className="disease-grid"
            >
              {diseases.map((d, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    fontSize: 13.5,
                    color: "#1e293b",
                  }}
                >
                  <Dot />
                  <div>
                    <span style={{ fontWeight: 700, color: "#1e293b" }}>{d.en}</span>
                    <span style={{ color: "#94a3b8", margin: "0 6px" }}>•</span>
                    <span style={{ fontSize: 12.5, color: "#64748b" }}>{d.hi}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════
            SECTION 9: Our Service Commitment / हमारा सेवा संकल्प (Bilingual)
            ══════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: 44 }}>
          <div
            className="commitment-banner"
            style={{
              background: `linear-gradient(135deg, ${DARK_GREEN} 0%, #0F3E22 100%)`,
              color: "#ffffff",
              borderRadius: 12,
              padding: "36px 36px",
              textAlign: "center",
              boxShadow: "0 6px 20px rgba(20, 83, 45, 0.15)",
              border: `2px solid ${SAFFRON}`,
            }}
          >
            <h2
              style={{
                color: "#ffffff",
                fontWeight: 900,
                fontSize: 26,
                letterSpacing: "0.02em",
                margin: "0 0 4px 0",
              }}
            >
              हमारा सेवा संकल्प
            </h2>
            <div style={{ fontSize: 14, color: "#A7F3D0", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 14 }}>
              Our Service Commitment
            </div>

            {/* Main National Slogan */}
            <div
              style={{
                display: "inline-flex",
                flexDirection: "column",
                alignItems: "center",
                background: "rgba(255, 255, 255, 0.1)",
                padding: "10px 24px",
                borderRadius: 24,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: "0.03em",
                  flexWrap: "wrap",
                  justifyContent: "center",
                }}
              >
                <span style={{ color: SAFFRON }}>स्वस्थ नागरिक</span>
                <span style={{ color: "rgba(255,255,255,0.7)" }}>–</span>
                <span style={{ color: "#ffffff" }}>सशक्त समाज</span>
                <span style={{ color: "rgba(255,255,255,0.7)" }}>–</span>
                <span style={{ color: "#86EFAC" }}>स्वस्थ भारत</span>
              </div>
              <div style={{ fontSize: 12, color: "#E2E8F0", marginTop: 4, letterSpacing: "0.02em" }}>
                Healthy Citizens – Strong Society – Healthy India
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: SAFFRON, letterSpacing: "0.02em" }}>
                स्वास्थ्य सबका अधिकार • सेवा • जागरूकता • सहयोग
              </div>
              <div style={{ fontSize: 12.5, color: "#E2E8F0", marginTop: 2 }}>
                Health for All • Service • Awareness • Cooperation
              </div>
            </div>

            <div style={{ maxWidth: 820, margin: "0 auto 12px" }}>
              <p style={{ fontSize: 14.5, lineHeight: 1.8, margin: "0 0 4px 0", color: "#F1F5F9" }}>
                जन आरोग्य परियोजना का उद्देश्य सेवा, जागरूकता और सामाजिक सहभागिता के माध्यम से स्वास्थ्य के प्रति सकारात्मक बदलाव लाना है।
              </p>
              <p style={{ fontSize: 12.5, color: "#CBD5E1", margin: 0 }}>
                The mission of Jan Arogya Pariyojana is to bring positive health transformations through dedicated service, education, and community involvement.
              </p>
            </div>

            <div style={{ maxWidth: 820, margin: "0 auto" }}>
              <p style={{ fontSize: 14.5, fontWeight: 700, color: "#86EFAC", margin: "0 0 2px 0" }}>
                एक स्वस्थ समाज के निर्माण की दिशा में हमारा प्रयास।
              </p>
              <p style={{ fontSize: 12.5, color: "#CBD5E1", margin: 0 }}>
                Our dedicated endeavor towards building a healthier, empowered society.
              </p>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════
            SECTION 10: Disclaimer / अस्वीकरण (Bilingual)
            ══════════════════════════════════════════════════════ */}
        <section style={{ marginBottom: 20 }}>
          <h2 style={{ color: NAVY, fontWeight: 900, fontSize: 20, marginBottom: 14, borderBottom: "2px solid #CBD5E1", paddingBottom: 6 }}>
            अस्वीकरण / Disclaimer
          </h2>

          <div
            style={{
              background: "#F8FAF8",
              padding: "20px 24px",
              borderRadius: 8,
              border: "1px solid #E2ECE2",
              borderLeft: `5px solid ${SAFFRON}`,
            }}
          >
            {/* Paragraph 1 */}
            <div style={{ marginBottom: 14 }}>
              <p style={{ fontSize: 13.5, lineHeight: 1.85, color: "#1e293b", margin: "0 0 4px 0", fontWeight: 600 }}>
                जन आरोग्य परियोजना स्वास्थ्य जागरूकता, स्वास्थ्य संबंधी जानकारी, सामुदायिक सहयोग और उपलब्ध स्वास्थ्य सुविधाओं तक पहुँचने में मार्गदर्शन प्रदान करने के उद्देश्य से कार्य करती है।
              </p>
              <p style={{ fontSize: 12.5, lineHeight: 1.7, color: "#64748b", margin: 0 }}>
                Jan Arogya Pariyojana operates with the primary intent of promoting health awareness, disseminating health information, encouraging community cooperation, and facilitating access to healthcare amenities.
              </p>
            </div>

            {/* Paragraph 2 */}
            <div style={{ marginBottom: 14 }}>
              <p style={{ fontSize: 13.5, lineHeight: 1.85, color: "#1e293b", margin: "0 0 4px 0", fontWeight: 600 }}>
                यह जानकारी चिकित्सकीय निदान या उपचार का विकल्प नहीं है। किसी भी बीमारी, जांच या उपचार के लिए योग्य चिकित्सक अथवा अधिकृत स्वास्थ्य सेवा प्रदाता से सलाह लें।
              </p>
              <p style={{ fontSize: 12.5, lineHeight: 1.7, color: "#64748b", margin: 0 }}>
                The information provided does not constitute medical diagnosis, advice, or treatment. For any illness, diagnostic test, or clinical treatment, always seek counsel from a registered medical practitioner or authorized health facility.
              </p>
            </div>

            {/* Paragraph 3 */}
            <div>
              <p style={{ fontSize: 13.5, lineHeight: 1.85, color: "#1e293b", margin: "0 0 4px 0", fontWeight: 600 }}>
                किसी भी सहायता, सेवा या लाभ का प्रावधान संस्था की लागू नीतियों, पात्रता मानदंडों, दस्तावेज सत्यापन, उपलब्ध संसाधनों तथा प्रबंधन की स्वीकृति के अधीन होगा।
              </p>
              <p style={{ fontSize: 12.5, lineHeight: 1.7, color: "#64748b", margin: 0 }}>
                The provision of any assistance, program service, or community benefit is strictly governed by applicable organizational bylaws, eligibility norms, document verification, available resources, and administrative approval.
              </p>
            </div>
          </div>
        </section>

      </div>

      <style>{`
        @media (max-width: 992px) {
          .about-inner { padding: 30px 24px !important; }
          .about-four-col { grid-template-columns: repeat(2, 1fr) !important; }
          .about-three-col { grid-template-columns: 1fr !important; }
          .pkg-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .about-inner { padding: 20px 14px !important; }
          .about-inner h1 { font-size: 20px !important; }
          .about-inner h2 { font-size: 18px !important; }
          .about-two-col { grid-template-columns: 1fr !important; gap: 14px !important; }
          .about-three-col { grid-template-columns: 1fr !important; gap: 14px !important; }
          .about-four-col { grid-template-columns: 1fr !important; gap: 10px !important; }
          .pkg-grid { grid-template-columns: 1fr !important; gap: 8px !important; }
          .disease-grid { grid-template-columns: 1fr !important; gap: 8px !important; }
          .commitment-banner { padding: 24px 16px !important; }
        }
      `}</style>
    </div>
  );
}
