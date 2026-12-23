import React from "react";

// ── Import logo from assets ───────────────────────────────────────────────────
import logo from "../assets/img0.png";
// ─────────────────────────────────────────────────────────────────────────────

const ApplicationSlip = ({
  applicationData = {},
  jobPosting = {},
  photoSrc = null,
  signatureSrc = null
}) => {
  const Row = ({ label, value }) => (
    <tr>
      <td style={styles.tdLabel}>{label}</td>
      <td style={styles.tdValue}>{value}</td>
    </tr>
  );

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "numeric",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
    } catch {
      return dateString;
    }
  };

  // Format DOB
  const formatDOB = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const formData = applicationData || {};
  const applicationNumber = formData.applicationNumber || "";
  const advtNo = jobPosting?.advtNo || jobPosting?.advtNo || "JAP/REQ/01/2025/P-III";
  const postTitle = jobPosting?.postTitle?.en || jobPosting?.post?.en || "District Manager";
  const currentDate = formatDate(new Date());

  return (
    <div style={styles.page} id="application-slip-pdf">
      {/* ── Browser print header bar ──────────────────────────────────── */}
      <div style={styles.printBar}>
        <span>{currentDate}</span>
        <span>Application Slip - {postTitle} Recruitment 2024</span>
      </div>

      {/* ── LOGO only — big, full width ───────────────────────────────── */}
      <div style={styles.logoWrapper}>
        <img
          src={logo}
          alt="Jan Arogya Pariyojana"
          style={styles.logo}
        />
      </div>

      {/* ── Organization Coordination Disclaimer ───────────────────────── */}
      <div style={styles.disclaimer}>
        संस्था केवल परियोजना की सह-समन्वयक मात्र है।
      </div>

      {/* ── Dark Green Application Title Section ──────────────────────── */}
      <div style={styles.titleSection}>
        <div style={styles.banner}>{postTitle} Recruitment</div>
        <div style={styles.strip}>
          <span>
            <strong>Advt. No.:</strong> {advtNo}
          </span>
          <span style={styles.stripCenter}>Application Slip</span>
          <span>
            <strong>Date:</strong> {currentDate}
          </span>
        </div>
      </div>

      {/* ── Post applied + Prominent Application number ───────────────── */}
      <div style={styles.postRow}>
        <span style={{ color: "#24352B" }}>
          <strong style={{ color: "#176B3A" }}>Post Applied for:</strong> {postTitle}
        </span>
        <span style={styles.appNoBadge}>
          <strong>Application No.:</strong> {applicationNumber}
        </span>
      </div>

      {/* ── Personal Details heading ──────────────────────────────────── */}
      <div style={styles.sectionHead}>&nbsp;Personal Details</div>

      {/* ── Personal Details table + blank photo box ─────────────────── */}
      <div style={styles.detailsRow} data-pdf-keep="true">
        <table style={styles.table}>
          <tbody>
            <Row label="Name:" value={(formData.candidateName || "").toUpperCase()} />
            <Row label="Father's Name:" value={(formData.fatherName || "").toUpperCase()} />
            <Row label="Mother's Name:" value={(formData.motherName || "").toUpperCase()} />
            <Row label="Date of Birth:" value={formatDOB(formData.dob)} />
            <Row label="Gender:" value={formData.gender ? formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1) : ""} />
            <Row label="Nationality:" value={formData.nationality ? formData.nationality.charAt(0).toUpperCase() + formData.nationality.slice(1) : "Indian"} />
            <Row label="Category:" value={(formData.category || "").toUpperCase()} />
            <Row label="Mobile Number:" value={formData.mobile || ""} />
            <Row label="Email ID:" value={formData.email || ""} />
            <Row
              label="Permanent Address:"
              value={(formData.address || "").toUpperCase()}
            />
            <Row label="State:" value={formData.state || ""} />
          </tbody>
        </table>

        {/* Photo box */}
        <div style={styles.photoBox}>
          {photoSrc ? (
            <img
              src={photoSrc}
              alt="Applicant Photo"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : null}
        </div>
      </div>

      {/* Pincode row */}
      <table style={{ ...styles.table, marginBottom: "14px" }}>
        <tbody>
          <Row label="Pincode:" value={formData.pincode || ""} />
        </tbody>
      </table>

      {/* ── Educational Details heading ───────────────────────────────── */}
      <div style={styles.sectionHead}>&nbsp;Educational Details</div>

      <table style={{ ...styles.table, marginBottom: "18px" }}>
        <tbody>
          <Row label="Higher Education:" value={formData.higherEducation || ""} />
          <Row
            label="Board/University:"
            value={formData.board || ""}
          />
          <Row label="Total Marks:" value={formData.marks || ""} />
          <Row label="Marks in Percentage:" value={formData.markPercentage || ""} />
        </tbody>
      </table>

      {/* ── Declaration checkboxes ────────────────────────────────────── */}
      <div style={styles.checkRow} data-pdf-keep="true">
        <input type="checkbox" defaultChecked style={styles.checkbox} />
        <span>I have read and agree to the Terms and Conditions.</span>
      </div>

      <div
        data-pdf-keep="true"
        style={{ ...styles.checkRow, marginBottom: "24px", lineHeight: "1.65" }}
      >
        <input type="checkbox" defaultChecked style={styles.checkbox} />
        <span>
          I declare that all the information given in this application form is
          correct to the best of my knowledge and belief. If any information
          provided is found false, my candidature may be rejected at any point
          of time. I have read and understood the conditions which I would abide
          by. Thus, I have given the above declaration in my full consciousness
          without any pressure.
        </span>
      </div>

      {/* ── BLANK static signature box ────────────────────────────────── */}
      <div style={styles.sigWrapper} data-pdf-keep="true">
        <div style={styles.sigBlock}>
          <div style={styles.sigBox}>
            {signatureSrc ? (
              <img
                src={signatureSrc}
                alt="Signature"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                }}
              />
            ) : null}
          </div>
          <div style={styles.sigLabel}>Candidate's Signature</div>
        </div>
      </div>

      {/* ── Bottom summary table ──────────────────────────────────────── */}
      <table style={styles.summaryTable} data-pdf-keep="true">
        <thead>
          <tr>
            {["Application No.:", "Email:", "Payment Status:", "Date:"].map(
              (h) => (
                <th key={h} style={styles.th}>
                  {h}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={styles.td}>{applicationNumber}</td>
            <td style={styles.td}>{formData.email || ""}</td>
            <td style={styles.td}>
              {(() => {
                const rawStatus = String(
                  applicationData?.paymentStatus || "",
                )
                  .trim()
                  .toLowerCase();
                if (rawStatus === "paid") return "Complete";
                if (rawStatus === "pending") return "Pending";
                if (rawStatus === "failed") return "Failed";
                if (rawStatus === "refunded") return "Refunded";
                if (rawStatus === "refund processing") return "Refund Processing";
                return "Pending / Unknown";
              })()}
            </td>
            <td style={styles.td}>{currentDate}</td>
          </tr>
        </tbody>
      </table>

      {/* ── Footer URL ────────────────────────────────────────────────── */}
      <div style={styles.footer} data-pdf-keep="true">
        <span>
          <strong style={{ color: "#176B3A" }}>Jan Arogya Pariyojana</strong> ·{" "}
          https://janarogyapariyojana.com/fill_application_print?oid={formData._id || formData.id || applicationNumber}
        </span>
        <span style={{ fontWeight: 700, color: "#176B3A" }}>1/1</span>
      </div>
    </div>
  );
};

/* ── Styles ───────────────────────────────────────────────────────────────── */
const styles = {
  page: {
    background: "#FFFFFF",
    fontFamily: "'Segoe UI', 'Noto Sans', Arial, sans-serif",
    color: "#24352B",
    maxWidth: "900px",
    margin: "0 auto",
    padding: "18px 44px 24px 44px",
    boxSizing: "border-box",
    fontSize: "13px",
  },
  printBar: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "11px",
    color: "#64756A",
    paddingBottom: "6px",
    marginBottom: "12px",
    borderBottom: "1px solid #CDE8D2",
  },

  /* Big logo — full width, no text beside it */
  logoWrapper: {
    width: "100%",
    marginBottom: "8px",
  },
  logo: {
    width: "100%",
    height: "auto",
    objectFit: "contain",
    display: "block",
  },
  disclaimer: {
    textAlign: "center",
    fontFamily: "'Noto Sans Devanagari', 'Kohinoor Devanagari', 'Mangal', Arial, sans-serif",
    fontSize: "13px",
    fontWeight: 600,
    color: "#176B3A",
    paddingBottom: "10px",
    marginBottom: "12px",
    borderBottom: "2px solid #CDE8D2",
    lineHeight: 1.4,
  },

  titleSection: {
    background: "#176B3A",
    color: "#FFFFFF",
    borderRadius: "6px",
    overflow: "hidden",
    marginBottom: "10px",
    border: "1px solid #176B3A",
  },
  banner: {
    textAlign: "center",
    padding: "8px 14px",
    fontWeight: 700,
    fontSize: "15px",
    letterSpacing: "0.3px",
    borderBottom: "1px solid rgba(255,255,255,0.22)",
    color: "#FFFFFF",
  },
  strip: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 14px",
    fontSize: "12.5px",
    background: "#238B45",
    color: "#FFFFFF",
  },
  stripCenter: {
    fontWeight: 800,
    fontSize: "15px",
    letterSpacing: "0.4px",
    textTransform: "uppercase",
  },
  postRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "8px",
    padding: "10px 14px",
    marginBottom: "14px",
    fontSize: "13.5px",
    background: "#F0F8F1",
    border: "1px solid #CDE8D2",
    borderLeft: "4px solid #176B3A",
    borderRadius: "4px",
  },
  appNoBadge: {
    background: "#FFFFFF",
    color: "#176B3A",
    border: "1.5px solid #35A853",
    padding: "4px 10px",
    borderRadius: "4px",
    fontSize: "13px",
  },
  sectionHead: {
    fontWeight: 700,
    fontSize: "14px",
    color: "#176B3A",
    paddingBottom: "5px",
    marginBottom: "8px",
    borderBottom: "2px solid #35A853",
    pageBreakAfter: "avoid",
    breakAfter: "avoid",
  },
  detailsRow: {
    display: "flex",
    gap: "16px",
    marginBottom: "6px",
    alignItems: "flex-start",
    pageBreakInside: "avoid",
    breakInside: "avoid",
  },
  table: {
    borderCollapse: "collapse",
    tableLayout: "fixed",
    flex: 1,
    width: "100%",
    minWidth: 0,
  },
  tdLabel: {
    fontWeight: 600,
    color: "#64756A",
    paddingRight: "14px",
    paddingTop: "4px",
    paddingBottom: "4px",
    verticalAlign: "top",
    whiteSpace: "normal",
    overflowWrap: "break-word",
    width: "165px",
    fontSize: "12.5px",
    borderBottom: "1px solid #F0F8F1",
  },
  tdValue: {
    paddingTop: "4px",
    paddingBottom: "4px",
    verticalAlign: "top",
    fontSize: "13px",
    color: "#24352B",
    fontWeight: 500,
    lineHeight: "1.45",
    wordBreak: "normal",
    overflowWrap: "anywhere",
    borderBottom: "1px solid #F0F8F1",
  },
  photoBox: {
    flexShrink: 0,
    width: "132px",
    height: "158px",
    border: "2px solid #35A853",
    borderRadius: "6px",
    background: "#F0F8F1",
    overflow: "hidden",
  },
  checkRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "8px",
    marginBottom: "10px",
    fontSize: "12.5px",
    color: "#24352B",
  },
  checkbox: {
    marginTop: "2px",
    flexShrink: 0,
    width: "14px",
    height: "14px",
    accentColor: "#176B3A",
  },
  sigWrapper: {
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "18px",
    pageBreakInside: "avoid",
    breakInside: "avoid",
  },
  sigBlock: {
    textAlign: "center",
  },
  sigBox: {
    border: "1.5px solid #CDE8D2",
    borderRadius: "4px",
    width: "150px",
    height: "64px",
    background: "#F0F8F1",
    marginBottom: "4px",
    overflow: "hidden",
  },
  sigLabel: {
    fontSize: "12px",
    fontWeight: 600,
    color: "#176B3A",
  },
  summaryTable: {
    width: "100%",
    tableLayout: "fixed",
    borderCollapse: "collapse",
    fontSize: "12.5px",
    textAlign: "center",
    marginBottom: "14px",
    pageBreakInside: "avoid",
    breakInside: "avoid",
  },
  th: {
    border: "1px solid #176B3A",
    padding: "8px 10px",
    fontWeight: 700,
    background: "#176B3A",
    color: "#FFFFFF",
  },
  td: {
    border: "1px solid #CDE8D2",
    padding: "8px 10px",
    background: "#F0F8F1",
    color: "#24352B",
    fontWeight: 500,
    wordBreak: "normal",
    overflowWrap: "anywhere",
  },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "11px",
    color: "#64756A",
    borderTop: "1.5px solid #CDE8D2",
    background: "#F0F8F1",
    padding: "8px 12px",
    borderRadius: "4px",
  },
};

export default ApplicationSlip;
