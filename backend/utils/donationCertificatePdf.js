import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import puppeteer from "puppeteer";
import { generateQrDataUri } from "./qrCode.js";
import { getCertificateOrgConfig } from "./certificateConfig.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");

/**
 * Strictly gates test-mode certificate preview to local development with explicit opt-in flag.
 */
export function isCertificateTestPreviewEnabled() {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.CERTIFICATE_TEST_PREVIEW === "true"
  );
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readAssetAsDataUri(relativePathFromRepoRoot) {
  try {
    const fullPath = path.join(REPO_ROOT, relativePathFromRepoRoot);
    if (!fs.existsSync(fullPath)) return null;
    const ext = path.extname(fullPath).toLowerCase().replace(".", "") || "png";
    const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;
    const base64 = fs.readFileSync(fullPath).toString("base64");
    return `data:${mime};base64,${base64}`;
  } catch {
    return null;
  }
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function twoDigitsToWords(n) {
  if (n < 20) return ONES[n];
  const tensPart = TENS[Math.floor(n / 10)];
  const onesPart = ONES[n % 10];
  return onesPart ? `${tensPart} ${onesPart}` : tensPart;
}

function threeDigitsToWords(n) {
  if (n === 0) return "";
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts = [];
  if (hundreds > 0) parts.push(`${ONES[hundreds]} Hundred`);
  if (rest > 0) parts.push(twoDigitsToWords(rest));
  return parts.join(" ");
}

function amountToIndianWordsRaw(n) {
  if (n < 100) return twoDigitsToWords(n);
  if (n < 1000) return threeDigitsToWords(n);
  return String(n);
}

export function amountToIndianWords(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num < 0) return "Rupees Zero Only";

  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);

  if (rupees === 0 && paise === 0) return "Rupees Zero Only";

  const parts = [];
  let rem = rupees;

  const crores = Math.floor(rem / 10000000);
  rem %= 10000000;
  if (crores > 0) parts.push(`${amountToIndianWordsRaw(crores)} Crore`);

  const lakhs = Math.floor(rem / 100000);
  rem %= 100000;
  if (lakhs > 0) parts.push(`${twoDigitsToWords(lakhs)} Lakh`);

  const thousands = Math.floor(rem / 1000);
  rem %= 1000;
  if (thousands > 0) parts.push(`${twoDigitsToWords(thousands)} Thousand`);

  if (rem > 0) parts.push(threeDigitsToWords(rem));

  let result = parts.length > 0 ? `Rupees ${parts.join(" ")}` : "Rupees Zero";
  if (paise > 0) {
    result += ` and ${twoDigitsToWords(paise)} Paise`;
  }
  return `${result} Only`;
}

function formatIndianCurrency(amount) {
  const num = Number(amount || 0);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("en-IN", {
    maximumFractionDigits: Number.isInteger(num) ? 0 : 2,
  });
}

function formatLongDate(dateValue) {
  const d = dateValue ? new Date(dateValue) : new Date();
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatPaymentMode(method) {
  const raw = String(method || "").trim().toLowerCase();
  if (!raw || raw === "online" || raw === "razorpay") return "Online Payment";
  if (raw === "upi") return "UPI";
  if (raw === "card") return "Card";
  if (raw === "netbanking") return "NetBanking";
  if (raw === "wallet") return "Wallet";
  return String(method).trim();
}

function buildAshokaWatermarkSvg() {
  const spokes = [];
  for (let i = 0; i < 24; i++) {
    const angle = (i * 15 * Math.PI) / 180;
    const x2 = (100 + 82 * Math.cos(angle)).toFixed(2);
    const y2 = (100 + 82 * Math.sin(angle)).toFixed(2);
    spokes.push(`<line x1="100" y1="100" x2="${x2}" y2="${y2}" stroke="#14532d" stroke-width="2"/>`);
  }
  return `<svg viewBox="0 0 200 200" width="240" height="240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="100" cy="100" r="88" fill="none" stroke="#14532d" stroke-width="5"/>
    <circle cx="100" cy="100" r="78" fill="none" stroke="#14532d" stroke-width="1.5"/>
    <circle cx="100" cy="100" r="14" fill="none" stroke="#14532d" stroke-width="3"/>
    ${spokes.join("")}
  </svg>`;
}

/**
 * Unified landscape certificate template shared across Normal Donations,
 * Application Form Payments, and Consolidated Certificates (Admin & Applicant portals).
 * Never displays a category-wise breakup of Application Fee vs Normal Donation.
 */
export function buildDonationCertificateHtml(certData, options = {}) {
  const isTestPreview = Boolean(options.isTestPreview);
  const orgConfig = getCertificateOrgConfig();

  const signatureDataUri =
    readAssetAsDataUri("backend/assets/authorized_signature.png") ||
    readAssetAsDataUri("admin/src/assets/bKumari.png") ||
    readAssetAsDataUri("admin/src/assets/mainSign.png");

  const applicantName = String(
    certData?.applicantName || certData?.donorName || "Valued Contributor"
  ).trim();
  const amount = Number(
    certData?.acknowledgedAmount ?? certData?.amount ?? 0
  );
  const amountFormatted = formatIndianCurrency(amount);
  const amountWords = amountToIndianWords(amount);

  const paymentDate = formatLongDate(
    certData?.latestPaymentDate || certData?.verifiedAt || certData?.createdAt
  );
  const paymentMode = formatPaymentMode(
    certData?.latestPaymentMode || certData?.paymentMethod
  );
  const transactionId = String(
    certData?.latestTransactionId ||
      certData?.razorpayPaymentId ||
      certData?.donationReference ||
      "N/A"
  );

  const rawCertNo = String(
    certData?.certificateNumber || certData?.donationReference || "PREVIEW"
  ).trim();
  const certificateNo =
    isTestPreview && !rawCertNo.startsWith("TEST-")
      ? `TEST-${rawCertNo}`
      : rawCertNo;

  const verifyUrl =
    options.verifyUrl ||
    `${orgConfig.publicVerifyBaseUrl}/verify-certificate/${encodeURIComponent(certificateNo)}`;
  const qrDataUri = generateQrDataUri(verifyUrl, { pixelSize: 128, quietZone: 2 });

  // Strict 80G wording: never claim 80G tax deduction unless explicitly verified & permitted
  const hasMandatoryAppFee = Number(certData?.applicationFeeTotal || 0) > 0;
  const eightyGEligibleForCert =
    orgConfig.eightyGVerified &&
    (!hasMandatoryAppFee || orgConfig.eightyGIncludesAppFee);

  const bannerTitle = eightyGEligibleForCert
    ? "DONATION & TAX DEDUCTION CERTIFICATE"
    : "CONTRIBUTION & ACKNOWLEDGEMENT CERTIFICATE";
  const bannerSubtitle = eightyGEligibleForCert
    ? "(Under Section 80G of the Income Tax Act, 1961)"
    : "(Official Contribution & Acknowledgement Receipt)";
  const contributionVerb = eightyGEligibleForCert
    ? "has made a generous donation of"
    : "has made a verified contribution of";
  const detailsBoxHeading = eightyGEligibleForCert
    ? "Donation Details"
    : "Contribution Details";
  const eligibleDeductionText = eightyGEligibleForCert
    ? "50% of the donated amount (u/s 80G)"
    : "Subject to CA / IT 80G Verification";

  const nameFontSize =
    applicantName.length > 48
      ? "24px"
      : applicantName.length > 32
      ? "28px"
      : "34px";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Contribution Certificate - ${escapeHtml(certificateNo)}</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 8mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      width: 100%;
      height: 100%;
      background: #ffffff;
      font-family: Georgia, "Times New Roman", "Noto Serif", serif;
      color: #111827;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .cert-outer {
      position: relative;
      width: 100%;
      min-height: 193mm;
      max-height: 193mm;
      border: 2.5px solid #14532d;
      padding: 5px;
      background: #ffffff;
      overflow: hidden;
    }
    .cert-inner {
      position: relative;
      width: 100%;
      height: 189mm;
      border: 1px solid #86b87a;
      background: linear-gradient(180deg, #ffffff 0%, #f9fcf7 55%, #ffffff 100%);
      padding: 14px 28px 12px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .ashoka-watermark {
      position: absolute;
      right: 18px;
      top: 46%;
      transform: translateY(-50%);
      opacity: 0.08;
      pointer-events: none;
      z-index: 1;
    }
    .test-watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-24deg);
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 56px;
      font-weight: 800;
      letter-spacing: 5px;
      color: rgba(185, 28, 28, 0.14);
      border: 4px solid rgba(185, 28, 28, 0.16);
      padding: 8px 28px;
      border-radius: 10px;
      white-space: nowrap;
      pointer-events: none;
      z-index: 30;
    }
    .content-layer {
      position: relative;
      z-index: 10;
      display: flex;
      flex-direction: column;
      height: 100%;
      justify-content: space-between;
    }
    .org-header {
      text-align: center;
    }
    .org-name {
      font-size: 23px;
      font-weight: 700;
      color: #0b3b1e;
      letter-spacing: 0.6px;
      line-height: 1.15;
    }
    .project-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-top: 3px;
    }
    .project-line {
      width: 90px;
      height: 1px;
      background: #4b5563;
    }
    .project-name {
      font-size: 13.5px;
      font-weight: 700;
      letter-spacing: 2.2px;
      color: #1f2937;
    }
    .org-sub {
      font-size: 12.5px;
      font-weight: 600;
      color: #1f2937;
      margin-top: 3px;
    }
    .reg-strip {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 10.5px;
      color: #1f2937;
      margin-top: 4px;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .reg-sep {
      color: #6b7280;
    }
    .banner-wrap {
      text-align: center;
      margin-top: 6px;
    }
    .banner-pill {
      display: inline-block;
      min-width: 72%;
      padding: 6px 32px;
      background: linear-gradient(90deg, rgba(226,239,219,0.2) 0%, #dbead3 18%, #dbead3 82%, rgba(226,239,219,0.2) 100%);
      border-top: 1px solid #b5d2a8;
      border-bottom: 1px solid #b5d2a8;
      font-size: 20px;
      font-weight: 700;
      color: #0b3b1e;
      letter-spacing: 0.8px;
    }
    .banner-sub-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      margin-top: 4px;
    }
    .banner-sub-line {
      width: 120px;
      height: 1px;
      background: #9ca3af;
    }
    .banner-sub {
      font-size: 12px;
      font-weight: 700;
      color: #1f2937;
    }
    .certify-block {
      text-align: center;
      margin-top: 4px;
    }
    .certify-italic {
      font-style: italic;
      font-size: 13.5px;
      color: #1f2937;
    }
    .donor-name-wrap {
      display: inline-block;
      min-width: 48%;
      max-width: 86%;
      border-bottom: 1.5px solid #4b5563;
      padding: 2px 24px 3px;
      margin: 2px auto 4px;
    }
    .donor-name {
      font-size: ${nameFontSize};
      font-weight: 700;
      font-style: italic;
      color: #0b3b1e;
      line-height: 1.15;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .amount-pill {
      display: inline-block;
      background: #e2efdb;
      border-radius: 8px;
      padding: 4px 28px;
      margin: 5px auto 3px;
      font-family: "Kohinoor Devanagari", "Arial Unicode MS", "Helvetica Neue", Arial, sans-serif;
      font-size: 26px;
      font-weight: 800;
      color: #0b3b1e;
      letter-spacing: 0.5px;
    }
    .amount-words {
      font-style: italic;
      font-size: 13px;
      font-weight: 600;
      color: #111827;
      margin-bottom: 3px;
    }
    .purpose-note {
      font-style: italic;
      font-size: 12.5px;
      color: #1f2937;
      max-width: 78%;
      margin: 0 auto;
      line-height: 1.35;
    }
    .boxes-grid {
      display: flex;
      gap: 18px;
      margin-top: 8px;
      align-items: stretch;
    }
    .info-box {
      flex: 1;
      border: 1px solid #96bf8a;
      border-radius: 10px;
      background: #ffffff;
      overflow: hidden;
    }
    .info-box-header {
      background: #e2efdb;
      border-bottom: 1px solid #96bf8a;
      text-align: center;
      padding: 4px 10px;
      font-size: 13px;
      font-weight: 700;
      color: #0b3b1e;
    }
    .info-table {
      width: 100%;
      border-collapse: collapse;
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 11px;
    }
    .info-table tr:not(:last-child) td {
      border-bottom: 1px solid #eef3ea;
    }
    .info-table td {
      padding: 4.5px 10px;
      vertical-align: middle;
    }
    .info-table td.lbl {
      width: 39%;
      font-weight: 700;
      color: #111827;
    }
    .info-table td.col {
      width: 4%;
      text-align: center;
      font-weight: 700;
      padding: 4px 0;
    }
    .info-table td.val {
      width: 57%;
      color: #1f2937;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .footer-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 6px;
      padding: 0 6px;
    }
    .qr-block {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .qr-img {
      width: 66px;
      height: 66px;
      border: 1px solid #d1d5db;
      padding: 2px;
      background: #ffffff;
    }
    .qr-divider {
      width: 1px;
      height: 50px;
      background: #6b7280;
    }
    .qr-caption {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 11px;
      color: #1f2937;
      line-height: 1.35;
    }
    .sign-block {
      width: 240px;
      text-align: center;
    }
    .sign-img-wrap {
      height: 44px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      margin-bottom: 2px;
    }
    .sign-img-wrap img {
      max-height: 42px;
      max-width: 190px;
      object-fit: contain;
      mix-blend-mode: multiply;
      filter: contrast(1.45) brightness(1.12);
    }
    .sign-line {
      border-top: 1px solid #374151;
      padding-top: 3px;
    }
    .sign-title {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 11.5px;
      font-weight: 700;
      color: #111827;
    }
    .sign-org {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 10.5px;
      color: #374151;
    }
  </style>
</head>
<body>
  <div class="cert-outer">
    <div class="cert-inner">
      <div class="ashoka-watermark">${buildAshokaWatermarkSvg()}</div>
      ${isTestPreview ? `<div class="test-watermark">TEST – NOT VALID</div>` : ""}

      <div class="content-layer">
        <div>
          <div class="org-header">
            <div class="org-name">${escapeHtml(orgConfig.organizationName)}</div>
            <div class="project-row">
              <span class="project-line"></span>
              <span class="project-name">(${escapeHtml(orgConfig.projectName)})</span>
              <span class="project-line"></span>
            </div>
            <div class="org-sub">${escapeHtml(orgConfig.orgSubtitle)}</div>
            <div class="reg-strip">
              <span><strong>Reg. Type :</strong> ${escapeHtml(orgConfig.regType)}</span>
              <span class="reg-sep">|</span>
              <span><strong>PAN :</strong> ${escapeHtml(orgConfig.panNumber)}</span>
              <span class="reg-sep">|</span>
              <span><strong>80G Reg. No. :</strong> ${escapeHtml(orgConfig.eightyGNumber)}</span>
              <span class="reg-sep">|</span>
              <span><strong>12A Reg. No. :</strong> ${escapeHtml(orgConfig.twelveANumber)}</span>
            </div>
          </div>

          <div class="banner-wrap">
            <div class="banner-pill">${escapeHtml(bannerTitle)}</div>
            <div class="banner-sub-row">
              <span class="banner-sub-line"></span>
              <span class="banner-sub">${escapeHtml(bannerSubtitle)}</span>
              <span class="banner-sub-line"></span>
            </div>
          </div>

          <div class="certify-block">
            <div class="certify-italic">This is to certify that</div>
            <div>
              <div class="donor-name-wrap">
                <div class="donor-name">${escapeHtml(applicantName)}</div>
              </div>
            </div>
            <div class="certify-italic">${escapeHtml(contributionVerb)}</div>
            <div>
              <div class="amount-pill">₹ ${escapeHtml(amountFormatted)}/-</div>
            </div>
            <div class="amount-words">(${escapeHtml(amountWords)})</div>
            <div class="purpose-note">
              to ${escapeHtml(orgConfig.organizationNameTitleCase)} in support of its social welfare, healthcare<br />
              and community development initiatives.
            </div>
          </div>
        </div>

        <div class="boxes-grid">
          <div class="info-box">
            <div class="info-box-header">${escapeHtml(detailsBoxHeading)}</div>
            <table class="info-table">
              <tr>
                <td class="lbl">Payment Date</td>
                <td class="col">:</td>
                <td class="val">${escapeHtml(paymentDate)}</td>
              </tr>
              <tr>
                <td class="lbl">Payment Mode</td>
                <td class="col">:</td>
                <td class="val">${escapeHtml(paymentMode)}</td>
              </tr>
              <tr>
                <td class="lbl">Transaction ID</td>
                <td class="col">:</td>
                <td class="val">${escapeHtml(transactionId)}</td>
              </tr>
              <tr>
                <td class="lbl">Certificate No.</td>
                <td class="col">:</td>
                <td class="val">${escapeHtml(certificateNo)}</td>
              </tr>
            </table>
          </div>

          <div class="info-box">
            <div class="info-box-header">Tax Deduction Information</div>
            <table class="info-table">
              <tr>
                <td class="lbl">80G Approval No.</td>
                <td class="col">:</td>
                <td class="val">${escapeHtml(orgConfig.eightyGNumber)}</td>
              </tr>
              <tr>
                <td class="lbl">Approval Valid Till</td>
                <td class="col">:</td>
                <td class="val">${escapeHtml(orgConfig.eightyGValidTill)}</td>
              </tr>
              <tr>
                <td class="lbl">12A Registration No.</td>
                <td class="col">:</td>
                <td class="val">${escapeHtml(orgConfig.twelveANumber)}</td>
              </tr>
              <tr>
                <td class="lbl">Eligible Deduction</td>
                <td class="col">:</td>
                <td class="val">${escapeHtml(eligibleDeductionText)}</td>
              </tr>
            </table>
          </div>
        </div>

        <div class="footer-row">
          <div class="qr-block">
            <img class="qr-img" src="${qrDataUri}" alt="Verify Certificate QR" />
            <div class="qr-divider"></div>
            <div class="qr-caption">
              Scan to Verify<br />this Certificate
            </div>
          </div>

          <div class="sign-block">
            <div class="sign-img-wrap">
              ${signatureDataUri ? `<img src="${signatureDataUri}" alt="Authorized Signatory" />` : ""}
            </div>
            <div class="sign-line">
              <div class="sign-title">${escapeHtml(orgConfig.signatoryTitle)}</div>
              <div class="sign-org">${escapeHtml(orgConfig.organizationNameTitleCase)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Renders the certificate HTML to a single-page landscape A4 PDF buffer via Puppeteer.
 * JavaScript execution and external network requests are strictly disabled.
 */
export async function generateDonationCertificatePdf(certData, options = {}) {
  const html = buildDonationCertificateHtml(certData, options);

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on("request", (req) => {
      const url = req.url();
      if (url.startsWith("data:") || url === "about:blank") {
        req.continue();
      } else {
        req.abort();
      }
    });

    await page.setContent(html, { waitUntil: "domcontentloaded" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      landscape: true,
      printBackground: true,
      preferCSSPageSize: true,
      pageRanges: "1",
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
