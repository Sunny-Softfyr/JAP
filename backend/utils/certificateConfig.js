
/**
 * Centralized statutory & organization metadata
 * for Donation / Contribution Certificates.
 *
 * 80G / 12A details are maintained directly in this file.
 * Displaying registration details does not itself guarantee
 * tax deduction eligibility.
 */

export function getCertificateOrgConfig() {
  // ==========================================
  // 80G & 12A REGISTRATION DETAILS
  // ==========================================

  const eightyGVerified = true; // Only if actual 80G approval is verified
  const eightyGIncludesAppFee = false;

  const eightyGNumber = "AAHCJ6450BF20261";
  const eightyGValidTill = "From TY 2026-27 to TY 2028-29";
  const twelveANumber = "YOUR_ACTUAL_12A_REGISTRATION_NUMBER";

  const eligibleDeduction =
    "IT 80G Verification";

  // ==========================================
  // ORGANIZATION DETAILS
  // ==========================================

  return {
    organizationName:
      "JAN KALYAN EDUCATION AND HEALTH COUNCIL",

    organizationNameTitleCase:
      "Jan Kalyan Education and Health Council",

    projectName:
      "JAN AROGYA PARIYOJANA",

    orgSubtitle:
      "A Registered Non-Profit Social Welfare Organization",

    regType:
      "Section 8 Company",

    panNumber:
      "AAHCJ6450B",

    // ==========================================
    // 80G / 12A CERTIFICATE DETAILS
    // ==========================================

    eightyGNumber:
      eightyGNumber,

    eightyGValidTill:
      eightyGValidTill,

    twelveANumber:
      twelveANumber,

    eightyGVerified:
      eightyGVerified,

    eightyGIncludesAppFee:
      eightyGIncludesAppFee,

    eligibleDeduction:
      eligibleDeduction,

    // ==========================================
    // CERTIFICATE SIGNATORY
    // ==========================================

    signatoryTitle:
      "Authorized Signatory",

    // ==========================================
    // PUBLIC CERTIFICATE VERIFICATION URL
    // ==========================================

    publicVerifyBaseUrl:
      (
        process.env.CERT_VERIFY_BASE_URL ||
        process.env.FRONTEND_URL ||
        (
          process.env.NODE_ENV === "production"
            ? "https://janarogyapariyojana.com"
            : "http://localhost:5173"
        )
      )
        .trim()
        .replace(/\/+$/, ""),
  };
}
