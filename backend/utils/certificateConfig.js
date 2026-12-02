/**
 * Centralized statutory & organization metadata for Donation / Contribution Certificates.
 * Never hardcode unverified 80G / 12A tax-deduction claims; keep them configurable via env.
 */
export function getCertificateOrgConfig() {
  const eightyGVerified = process.env.CERT_80G_VERIFIED === "true";
  const eightyGIncludesAppFee = process.env.CERT_80G_INCLUDES_APP_FEE === "true";

  const eightyGNumber = (process.env.CERT_80G_NUMBER || "").trim();
  const eightyGValidTill = (process.env.CERT_80G_VALID_TILL || "").trim();
  const twelveANumber = (process.env.CERT_12A_NUMBER || "").trim();

  return {
    organizationName:
      (process.env.CERT_ORG_NAME || "").trim() ||
      "JAN KALYAN EDUCATION AND HEALTH COUNCIL",
    organizationNameTitleCase:
      (process.env.CERT_ORG_NAME_TITLE || "").trim() ||
      "Jan Kalyan Education and Health Council",
    projectName:
      (process.env.CERT_PROJECT_NAME || "").trim() ||
      "JAN AROGYA PARIYOJANA",
    orgSubtitle:
      (process.env.CERT_ORG_SUBTITLE || "").trim() ||
      "A Registered Non-Profit Social Welfare Organization",
    regType:
      (process.env.CERT_REG_TYPE || "").trim() ||
      "Section 8 Company",
    panNumber:
      (process.env.CERT_PAN_NUMBER || "").trim() ||
      "AAHCJ6450B",
    eightyGNumber: eightyGNumber || "Pending Official Approval",
    eightyGValidTill: eightyGValidTill || "Subject to CA / IT Approval",
    twelveANumber: twelveANumber || "Pending Official Approval",
    eightyGVerified,
    eightyGIncludesAppFee,
    signatoryTitle: "Authorized Signatory",
    publicVerifyBaseUrl: (
      process.env.CERT_VERIFY_BASE_URL ||
      process.env.FRONTEND_URL ||
      "http://localhost:5173"
    )
      .trim()
      .replace(/\/+$/, ""),
  };
}
