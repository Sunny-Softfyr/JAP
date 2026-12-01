import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import puppeteer from "puppeteer";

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
    const mime = ext === "jpg" ? "image/jpeg" : `image/${ext}`;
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

function amountToIndianWordsRaw(n) {
  if (n < 100) return twoDigitsToWords(n);
  if (n < 1000) return threeDigitsToWords(n);
  return String(n);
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

function formatShortDate(dateValue) {
  const d = dateValue ? new Date(dateValue) : new Date();
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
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

export function buildDonationCertificateHtml(donation, options = {}) {
  const isTestPreview = Boolean(options.isTestPreview);
  const logoDataUri =
    readAssetAsDataUri("admin/src/assets/JSSAogo.png") ||
    readAssetAsDataUri("admin/src/assets/img0.png");
  const signatureDataUri =
    readAssetAsDataUri("admin/src/assets/bKumari.png") ||
    readAssetAsDataUri("admin/src/assets/mainSign.png");

  const donorName = String(donation?.donorName || "Valued Donor").trim();
  const amount = Number(donation?.amount || 0);
  const amountFormatted = formatIndianCurrency(amount);
  const amountWords = amountToIndianWords(amount);
  const donationDate = formatLongDate(donation?.verifiedAt || donation?.createdAt);
  const issueDate = formatShortDate(
    isTestPreview ? new Date() : donation?.certificateIssuedAt || new Date()
  );
  const certificateNo = isTestPreview
    ? `TEST-${donation?.donationReference || donation?._id || "PREVIEW"}`
    : String(donation?.certificateNumber || donation?.donationReference || "N/A");
  const paymentMode = formatPaymentMode(donation?.paymentMethod);
  const transactionId = String(
    donation?.razorpayPaymentId || donation?.donationReference || "N/A"
  );
  const purposeTitle = String(
    donation?.purposeSnapshot?.title || "General Welfare & Healthcare Initiatives"
  );

  // Scale down donor name font slightly for very long names to avoid clipping or 2-page overflow
  const donorFontSize =
    donorName.length > 48 ? "22px" : donorName.length > 32 ? "26px" : "32px";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Donation Certificate</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm;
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
      font-family: "Kohinoor Devanagari", "Devanagari Sangam MN", "Arial Unicode MS", "Helvetica Neue", Arial, sans-serif;
      color: #111827;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page-frame {
      position: relative;
      width: 100%;
      min-height: 277mm;
      max-height: 277mm;
      border: 2.5px solid #0b5d1e;
      background: linear-gradient(180deg, #ffffff 0%, #f5faf2 50%, #ffffff 100%);
      padding: 18px 22px 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-32deg);
      font-size: 56px;
      font-weight: 800;
      letter-spacing: 5px;
      color: rgba(185, 28, 28, 0.13);
      border: 4px solid rgba(185, 28, 28, 0.14);
      padding: 10px 28px;
      border-radius: 12px;
      white-space: nowrap;
      pointer-events: none;
      z-index: 30;
      user-select: none;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 18px;
      padding-bottom: 10px;
    }
    .logo-wrap {
      width: 88px;
      height: 88px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .logo-wrap img {
      width: 88px;
      height: 88px;
      object-fit: contain;
    }
    .header-divider {
      width: 2px;
      height: 82px;
      background-color: #0b5d1e;
      flex-shrink: 0;
    }
    .org-titles {
      text-align: center;
    }
    .org-hindi {
      font-family: "Kohinoor Devanagari", "Devanagari Sangam MN", "ITF Devanagari", "Arial Unicode MS", sans-serif;
      font-size: 32px;
      font-weight: 700;
      color: #094f19;
      line-height: 1.25;
    }
    .org-english {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 27px;
      font-weight: 700;
      color: #094f19;
      line-height: 1.18;
      margin-top: 2px;
    }
    .org-sub {
      font-size: 13px;
      color: #1f2937;
      margin-top: 4px;
      letter-spacing: 0.2px;
    }
    .info-strip {
      background-color: #e4f1dc;
      border-radius: 8px;
      padding: 7px 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-size: 10.5px;
      color: #1f2937;
      flex-wrap: wrap;
    }
    .info-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .info-sep {
      color: #5b8c51;
      font-weight: 700;
    }
    .banner-section {
      text-align: center;
      margin-top: 14px;
    }
    .main-banner {
      display: inline-block;
      background-color: #084c17;
      color: #ffffff;
      font-size: 24px;
      font-weight: 700;
      padding: 8px 68px;
      border-radius: 12px;
      letter-spacing: 0.5px;
    }
    .sub-banner-wrap {
      margin-top: 8px;
    }
    .sub-banner {
      display: inline-block;
      background-color: #f4faf0;
      border: 1.2px solid #7fb073;
      color: #111827;
      font-size: 14px;
      font-weight: 600;
      padding: 4px 20px;
      border-radius: 8px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-top: 14px;
    }
    .meta-pill {
      background-color: #e4f1dc;
      border-radius: 8px;
      padding: 6px 14px;
      font-size: 12px;
      color: #111827;
    }
    .meta-pill strong {
      font-weight: 700;
    }
    .presented-section {
      text-align: center;
      margin-top: 18px;
    }
    .presented-label-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
    }
    .fade-line-left {
      height: 1px;
      width: 90px;
      background: linear-gradient(90deg, rgba(11,93,30,0) 0%, #6ba368 100%);
    }
    .fade-line-right {
      height: 1px;
      width: 90px;
      background: linear-gradient(90deg, #6ba368 0%, rgba(11,93,30,0) 100%);
    }
    .presented-label {
      font-family: Georgia, "Times New Roman", serif;
      font-style: italic;
      font-size: 15px;
      color: #1f2937;
    }
    .donor-name-box {
      margin: 12px auto 10px;
      padding: 8px 28px;
      max-width: 92%;
      background: linear-gradient(90deg, rgba(255,255,255,0) 0%, #edf6e7 16%, #edf6e7 84%, rgba(255,255,255,0) 100%);
      border-radius: 10px;
    }
    .donor-name {
      font-size: ${donorFontSize};
      font-weight: 700;
      color: #084c17;
      line-height: 1.25;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .appreciation-text {
      font-family: Georgia, "Times New Roman", serif;
      font-style: italic;
      font-size: 13.5px;
      line-height: 1.5;
      color: #1f2937;
      max-width: 88%;
      margin: 0 auto;
    }
    .amount-card {
      margin: 16px auto 0;
      width: 340px;
      max-width: 92%;
      background-color: #e8f4e1;
      border: 1.2px solid #96bf8a;
      border-radius: 16px;
      padding: 12px 24px 14px;
      text-align: center;
    }
    .amount-title {
      font-size: 14px;
      font-weight: 700;
      color: #084c17;
    }
    .amount-figure {
      font-size: 36px;
      font-weight: 800;
      color: #084c17;
      margin: 2px 0 4px;
      line-height: 1.15;
    }
    .amount-words {
      font-size: 13.5px;
      font-weight: 500;
      color: #111827;
      line-height: 1.35;
    }
    .details-table {
      width: 100%;
      margin-top: 18px;
      border-collapse: separate;
      border-spacing: 0;
      border: 1.2px solid #5c9658;
      border-radius: 12px;
      background-color: #f4faf0;
      overflow: hidden;
      table-layout: fixed;
    }
    .details-table td {
      padding: 10px 12px;
      font-size: 12.5px;
      vertical-align: middle;
      border-bottom: 1px solid #9ec494;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .details-table tr:last-child td {
      border-bottom: none;
    }
    .details-table td.label-cell {
      width: 21%;
      font-weight: 700;
      color: #111827;
    }
    .details-table td.colon-cell {
      width: 3%;
      text-align: center;
      font-weight: 700;
      padding-left: 0;
      padding-right: 0;
    }
    .details-table td.value-cell {
      width: 26%;
      color: #1f2937;
    }
    .details-table td.right-border {
      border-right: 1px solid #9ec494;
    }
    .closing-text {
      text-align: center;
      font-family: Georgia, "Times New Roman", serif;
      font-style: italic;
      font-size: 13px;
      line-height: 1.5;
      color: #1f2937;
      margin-top: 14px;
      padding: 0 20px;
    }
    .org-note-group {
      width: 100%;
      margin: 10px auto;
      text-align: center;
    }
    .org-note-divider {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 10px;
    }
    .org-note-line-left {
      height: 1px;
      width: 90px;
      background: linear-gradient(90deg, rgba(134, 184, 122, 0) 0%, #86b87a 100%);
    }
    .org-note-line-right {
      height: 1px;
      width: 90px;
      background: linear-gradient(90deg, #86b87a 0%, rgba(134, 184, 122, 0) 100%);
    }
    .org-note-diamond {
      width: 7px;
      height: 7px;
      background-color: #15803d;
      transform: rotate(45deg);
      flex-shrink: 0;
    }
    .org-note-box {
      width: 75%;
      margin: 0 auto;
      background-color: #e8f4e1;
      border: 1px solid #96bf8a;
      border-radius: 12px;
      padding: 10px 18px;
    }
    .org-note-text {
      font-family: "Kohinoor Devanagari", "Devanagari Sangam MN", "ITF Devanagari", "Arial Unicode MS", sans-serif;
      font-size: 14.5px;
      font-weight: 600;
      color: #084c17;
      line-height: 1.45;
      letter-spacing: normal;
      text-align: center;
    }
    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 36px 4px;
      margin-top: 10px;
    }
    .sign-block {
      width: 200px;
      text-align: center;
    }
    .sign-img-wrap {
      height: 52px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      margin-bottom: 4px;
    }
    .sign-img-wrap img {
      max-height: 50px;
      max-width: 160px;
      object-fit: contain;
    }
    .sign-line {
      border-top: 1.5px solid #4c8c4a;
      padding-top: 5px;
    }
    .sign-title {
      font-size: 13px;
      font-weight: 700;
      color: #084c17;
    }
    .sign-org {
      font-size: 12px;
      color: #111827;
      margin-top: 2px;
    }
    .footer-divider {
      width: 1.5px;
      height: 76px;
      background-color: #79ab75;
    }
    .seal-block {
      width: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .seal-placeholder {
      width: 104px;
      height: 104px;
      border-radius: 50%;
      border: 2px dashed #1e3a8a;
      background: rgba(239, 246, 255, 0.55);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: #1e3a8a;
      font-size: 10px;
      font-weight: 700;
      line-height: 1.3;
      padding: 8px;
    }
  </style>
</head>
<body>
  <div class="page-frame">
    ${isTestPreview ? `<div class="watermark">TEST – NOT VALID</div>` : ""}

    <div>
      <div class="header">
        <div class="logo-wrap">
          ${logoDataUri ? `<img src="${logoDataUri}" alt="Jan Arogya Pariyojana Logo" />` : ""}
        </div>
        <div class="header-divider"></div>
        <div class="org-titles">
          <div class="org-hindi">जन आरोग्य परियोजना</div>
          <div class="org-english">Jan Arogya Pariyojana</div>
          <div class="org-sub">— A Project of Healthcare Research &amp; Development Board -</div>
        </div>
      </div>

      <div class="info-strip">
        <span class="info-item">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="#094f19" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z"/></svg>
          Reg. Off.: 1, Red Cross Road, New Delhi – 110001, India
        </span>
        <span class="info-sep">|</span>
        <span class="info-item">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#094f19" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          www.janarogyapariyojana.com
        </span>
        <span class="info-sep">|</span>
        <span class="info-item">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#094f19" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6"/></svg>
          support@janarogyapariyojana.com
        </span>
      </div>

      <div class="banner-section">
        <div class="main-banner">Donation Certificate</div>
        <div class="sub-banner-wrap">
          <div class="sub-banner">Certificate of Appreciation &amp; Donation Receipt</div>
        </div>
      </div>

      <div class="meta-row">
        <div class="meta-pill"><strong>Certificate No. :</strong> ${escapeHtml(certificateNo)}</div>
        <div class="meta-pill"><strong>Date of Issue :</strong> ${escapeHtml(issueDate)}</div>
      </div>

      <div class="presented-section">
        <div class="presented-label-row">
          <span class="fade-line-left"></span>
          <span class="presented-label">This certificate is proudly presented to</span>
          <span class="fade-line-right"></span>
        </div>

        <div class="donor-name-box">
          <div class="donor-name">${escapeHtml(donorName)}</div>
        </div>

        <p class="appreciation-text">
          In recognition of your valuable contribution and generous donation towards<br />
          the healthcare and community welfare initiatives of Jan Arogya Pariyojana.
        </p>
      </div>

      <div class="amount-card">
        <div class="amount-title">Donation Amount</div>
        <div class="amount-figure">₹ ${escapeHtml(amountFormatted)}/-</div>
        <div class="amount-words">(${escapeHtml(amountWords)})</div>
      </div>

      <table class="details-table">
        <tr>
          <td class="label-cell">Donation Date</td>
          <td class="colon-cell">:</td>
          <td class="value-cell right-border">${escapeHtml(donationDate)}</td>
          <td class="label-cell">Payment Mode</td>
          <td class="colon-cell">:</td>
          <td class="value-cell">${escapeHtml(paymentMode)}</td>
        </tr>
        <tr>
          <td class="label-cell">Transaction ID</td>
          <td class="colon-cell">:</td>
          <td class="value-cell right-border">${escapeHtml(transactionId)}</td>
          <td class="label-cell">Purpose of Donation</td>
          <td class="colon-cell">:</td>
          <td class="value-cell">${escapeHtml(purposeTitle)}</td>
        </tr>
      </table>

      <p class="closing-text">
        We sincerely appreciate your contribution towards supporting our initiatives<br />
        for accessible, affordable and quality healthcare for all.
      </p>
    </div>

    <div class="org-note-group">
      <div class="org-note-divider">
        <span class="org-note-line-left"></span>
        <span class="org-note-diamond"></span>
        <span class="org-note-line-right"></span>
      </div>
      <div class="org-note-box">
        <p class="org-note-text">संस्था केवल परियोजना की सह-समन्वयक मात्र है।</p>
      </div>
    </div>

    <div class="footer">
      <div class="sign-block">
        <div class="sign-img-wrap">
          ${signatureDataUri ? `<img src="${signatureDataUri}" alt="Authorized Signatory" />` : ""}
        </div>
        <div class="sign-line">
          <div class="sign-title">Authorized Signatory</div>
          <div class="sign-org">Jan Arogya Pariyojana</div>
        </div>
      </div>

      <div class="footer-divider"></div>

      <div class="seal-block">
        <div class="seal-placeholder">
          <span>OFFICIAL SEAL</span>
          <span>(PLACEHOLDER)</span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Renders the donation certificate HTML to a single-page PDF buffer via Puppeteer.
 * JavaScript execution and external network requests are strictly disabled.
 */
export async function generateDonationCertificatePdf(donation, options = {}) {
  const html = buildDonationCertificateHtml(donation, options);

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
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
      printBackground: true,
      preferCSSPageSize: true,
      pageRanges: "1",
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
