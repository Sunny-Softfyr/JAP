
import React from "react";

const sections = [
  {
    title: "1. About Jan Arogya Pariyojana",
    content: [
      "Jan Arogya Pariyojana is a public-welfare health awareness and assistance initiative. Our objective is to help citizens access health-related information, basic health awareness, guidance and available healthcare facilities.",
      "Jan Arogya Pariyojana is owned by JAN KALYAN EDUCATION AND HEALTH COUNCIL.",
      "This Privacy Policy explains how information may be collected, used, stored and protected when you visit or use our website and its services."
    ],
  },
  {
    title: "2. Information We May Collect",
    content: [
      "Depending on the services you use, we may collect personal information such as your name, email address, mobile number, date of birth, gender and address.",
      "When you apply for membership, employment opportunities, assessments or other services, we may collect the information and supporting documents that you submit through the relevant forms.",
      "We may also collect basic technical information such as your IP address, browser type, device information and website usage data for security and operational purposes."
    ],
  },
  {
    title: "3. How We Use Your Information",
    content: [
      "The information provided by users may be used for:",
      "• Processing membership and registration requests.",
      "• Managing applications, recruitment and assessment-related activities.",
      "• Communicating important updates and service-related information.",
      "• Providing information about health awareness programmes and available services.",
      "• Verifying submitted information and maintaining website security.",
      "• Improving our website, services and user experience."
    ],
  },
  {
    title: "4. Documents and Uploaded Information",
    content: [
      "If you submit identity documents, photographs, certificates or other supporting files through our website, those files may be processed for the specific registration, verification or service purpose for which they were requested.",
      "Users should submit only the documents and information required by the relevant form. Please avoid uploading unnecessary sensitive personal information."
    ],
  },
  {
    title: "5. Cookies and Login Information",
    content: [
      "Our website may use cookies and similar technologies to support essential website functionality, maintain login sessions, improve security and remember user preferences.",
      "Authentication cookies may be used when users access their accounts or portals. These cookies help maintain secure sessions and may expire after a defined period.",
      "You can manage or disable cookies through your browser settings. However, some website features may not function properly if essential cookies are disabled."
    ],
  },
  {
    title: "6. Sharing of Information",
    content: [
      "We do not intend to sell users' personal information.",
      "Information may be shared with authorised personnel or service providers only when reasonably necessary for operating the website, processing requests, providing services, maintaining security or complying with applicable legal requirements.",
      "We may disclose information when required by law or by a lawful request from an appropriate authority."
    ],
  },
  {
    title: "7. Data Storage and Retention",
    content: [
      "Personal information may be retained for as long as necessary to fulfil the purpose for which it was collected, manage membership or service records, maintain operational records and meet applicable legal requirements.",
      "The retention period may vary depending on the type of information and the purpose for which it is processed."
    ],
  },
  {
    title: "8. Data Security",
    content: [
      "We aim to use appropriate technical and organisational measures to protect information against unauthorised access, alteration, disclosure or loss.",
      "However, no method of internet transmission or electronic storage can be guaranteed to be completely secure. Users should protect their login credentials and avoid sharing passwords or OTPs with anyone."
    ],
  },
  {
    title: "9. Your Privacy Rights",
    content: [
      "Subject to applicable laws, users may request access to their personal information, correction of inaccurate information or deletion of information where deletion is legally and operationally permitted.",
      "Certain information may need to be retained for legal, administrative, security or legitimate operational purposes.",
      "For privacy-related requests, users may contact us using the email address provided below."
    ],
  },
  {
    title: "10. Third-Party Websites and Services",
    content: [
      "Our website may contain links to external websites or services. These third-party websites operate under their own privacy policies and practices.",
      "We are not responsible for the privacy practices or content of external websites. Users are encouraged to review the privacy policies of those websites before sharing personal information."
    ],
  },
  {
    title: "11. Children's Privacy",
    content: [
      "Our website is not intended to knowingly collect personal information directly from children without appropriate authorisation or consent where required by applicable law.",
      "If you believe that a child has submitted personal information without appropriate permission, please contact us so that the matter can be reviewed."
    ],
  },
  {
    title: "12. Changes to This Privacy Policy",
    content: [
      "We may update this Privacy Policy from time to time to reflect changes in our website, services or applicable legal requirements.",
      "Any updated version will be published on this page. Users are encouraged to review this page periodically."
    ],
  },
  {
    title: "13. Contact Us",
    content: [
      "If you have questions, concerns or requests regarding this Privacy Policy or the handling of your personal information, you may contact us:",
      "Organisation: Jan Arogya Pariyojana",
      "Email: support@janarogyapariyojana.com",
      "Website: https://janarogyapariyojana.com/"
    ],
  },
];

export default function PrivacyPolicy() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#ffffff",
        fontFamily: "'Segoe UI', Arial, sans-serif",
      }}
    >
      <style>{`
        .policy-wrap {
          max-width: 1200px;
          margin: 0 auto;
          padding: 45px 48px 70px;
        }

        .policy-title {
          color: #14532d;
          font-size: 34px;
          font-weight: 800;
          margin: 0 0 12px;
          line-height: 1.3;
        }

        .policy-intro {
          color: #64748b;
          font-size: 16px;
          line-height: 1.8;
          margin-bottom: 35px;
        }

        .policy-section {
          margin-bottom: 30px;
        }

        .policy-heading {
          font-size: 21px;
          font-weight: 750;
          color: #14532d;
          margin: 0 0 12px;
          line-height: 1.4;
        }

        .policy-para {
          color: #263445;
          font-size: 16px;
          line-height: 1.85;
          margin: 0 0 12px;
          overflow-wrap: anywhere;
        }

        .policy-contact {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-left: 4px solid #15803d;
          border-radius: 10px;
          padding: 18px 22px;
        }

        .policy-contact a {
          color: #166534;
          text-decoration: none;
          font-weight: 600;
        }

        .policy-contact a:hover {
          text-decoration: underline;
        }

        @media (max-width: 768px) {
          .policy-wrap {
            padding: 28px 18px 45px;
          }

          .policy-title {
            font-size: 27px;
          }

          .policy-intro {
            font-size: 15px;
          }

          .policy-heading {
            font-size: 18px;
          }

          .policy-para {
            font-size: 14px;
            line-height: 1.8;
          }

          .policy-section {
            margin-bottom: 25px;
          }
        }
      `}</style>

      <div className="policy-wrap">
        <h1 className="policy-title">Privacy Policy</h1>

        <p className="policy-intro">
          Your privacy matters to us. Please read this policy to understand
          how Jan Arogya Pariyojana may collect, use and protect your
          information when you use our website and services.
        </p>

        {sections.map((section, index) => (
          <div key={index} className="policy-section">
            <h2 className="policy-heading">{section.title}</h2>

            {section.content.map((para, i) => {
              const isContact = section.title === "13. Contact Us";

              return (
                <p
                  key={i}
                  className={`policy-para ${isContact ? "policy-contact" : ""
                    }`}
                >
                  {para.startsWith("Email: ") ? (
                    <>
                      Email:{" "}
                      <a href="mailto:support@janarogyapariyojana.com">
                        support@janarogyapariyojana.com
                      </a>
                    </>
                  ) : para.startsWith("Website: ") ? (
                    <>
                      Website:{" "}
                      <a
                        href="https://janarogyapariyojana.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        https://janarogyapariyojana.com/
                      </a>
                    </>
                  ) : (
                    para
                  )}
                </p>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
