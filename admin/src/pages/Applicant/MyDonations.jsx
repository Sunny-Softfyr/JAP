import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import {
  HeartHandshake,
  Loader2,
  AlertCircle,
  RefreshCw,
  Award,
  CheckCircle2,
  Clock,
  XCircle,
  CreditCard,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Lock,
  Download,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { donationsAPI } from "../../utils/api";

const STATUS_BADGES = {
  paid: { label: "Paid & Verified", cls: "bg-emerald-50 text-[#159447] border-emerald-200", Icon: CheckCircle2 },
  pending: { label: "Pending", cls: "bg-amber-50 text-amber-700 border-amber-200", Icon: Clock },
  created: { label: "Initiated", cls: "bg-slate-100 text-slate-600 border-slate-200", Icon: Clock },
  failed: { label: "Failed", cls: "bg-red-50 text-red-600 border-red-200", Icon: XCircle },
  cancelled: { label: "Cancelled", cls: "bg-gray-100 text-gray-600 border-gray-200", Icon: XCircle },
  refunded: { label: "Refunded", cls: "bg-purple-50 text-purple-700 border-purple-200", Icon: XCircle },
};

export default function MyDonations() {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [applicationPayments, setApplicationPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalCount: 0, totalPages: 1, currentPage: 1, limit: 10 });
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadError, setDownloadError] = useState(null);
  const [panModalApp, setPanModalApp] = useState(null);
  const [panInput, setPanInput] = useState("");
  const [panError, setPanError] = useState("");
  const [savingPan, setSavingPan] = useState(false);

  const fetchDonations = async (targetPage = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await donationsAPI.getMyDonations({ page: targetPage, limit: 10 });
      if (res?.success && res.data) {
        setDonations(res.data.donations || []);
        setApplicationPayments(res.data.applicationPayments || []);
        if (res.data.pagination) setPagination(res.data.pagination);
      } else {
        setError(res?.message || res?.error || "Failed to load your donations.");
      }
    } catch (err) {
      setError(err?.message || "Unable to load your donations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations(page);
  }, [page]);

  const formatDate = (iso) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "—";
    }
  };

  const getCertificateNotice = (item) => {
    if (item.hasRefundOrException) {
      return { text: "Not eligible (Refunded)", isDisabled: true };
    }
    if (item.canDownloadCertificate || item.testCertificatePreviewAvailable) {
      return { text: "Download Certificate", isDisabled: false };
    }
    if (item.isTestMode) {
      return { text: "Test Mode (No Certificate)", isDisabled: true };
    }
    if (item.paymentStatus !== "paid" || item.donationStatus !== "completed") {
      return { text: "Not eligible", isDisabled: true };
    }
    return {
      text: "Certificate Unavailable",
      isDisabled: true,
    };
  };

  const handleDownloadCertificate = async (item, sourceType = "NORMAL_DONATION", skipPanCheck = false) => {
    if (!item?.id || downloadingId) return;
    if (sourceType === "APPLICATION_FEE" && !skipPanCheck && !item.hasPan) {
      setPanModalApp(item);
      setPanInput("");
      setPanError("");
      return;
    }
    setDownloadingId(item.id);
    setDownloadError(null);
    try {
      const { blob, filename } =
        sourceType === "APPLICATION_FEE"
          ? await donationsAPI.downloadApplicationCertificate(item.id)
          : await donationsAPI.downloadCertificate(item.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      if (sourceType === "APPLICATION_FEE" && err?.code === "PAN_REQUIRED") {
        setPanModalApp(item);
        setPanInput("");
        setPanError("");
        return;
      }
      setDownloadError(err?.message || "Unable to download certificate right now.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSavePanAndDownload = async (e) => {
    e.preventDefault();
    if (!panModalApp?.id || savingPan) return;
    const cleanPan = panInput.trim().toUpperCase();
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan)) {
      setPanError("Please enter a valid 10-character PAN number (e.g. ABCDE1234F).");
      return;
    }
    setSavingPan(true);
    setPanError("");
    try {
      const res = await donationsAPI.saveApplicationPan(panModalApp.id, cleanPan);
      if (!res?.success) {
        setPanError(res?.message || res?.error || "Failed to save PAN number.");
        setSavingPan(false);
        return;
      }
      const targetApp = { ...panModalApp, hasPan: true };
      setApplicationPayments((prev) =>
        prev.map((a) => ({
          ...a,
          hasPan: true,
          maskedPan: res?.data?.maskedPan || a.maskedPan,
        }))
      );
      setPanModalApp(null);
      setPanInput("");
      setSavingPan(false);
      await handleDownloadCertificate(targetApp, "APPLICATION_FEE", true);
    } catch (err) {
      setPanError(err?.message || "Unable to save PAN number. Please try again.");
      setSavingPan(false);
    }
  };

  return (
    <DashboardLayout activePath="/applicant/donations">
      <div className="p-4 sm:p-6 lg:p-8 bg-[#F7F9FC] min-h-screen">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-[#E6EAF0] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#159447] text-xs font-bold mb-2">
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>Applicant Portal</span>
              </div>
              <h1 className="text-2xl font-extrabold text-[#172033]">My Donations</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                View your contributions, payment statuses, and donation certificate eligibility.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/applicant/donate")}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#159447] hover:bg-[#127a3b] text-white font-bold text-sm shadow-sm transition cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Donate Now</span>
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="bg-white rounded-2xl shadow-sm border border-[#E6EAF0] p-12 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-10 h-10 text-[#159447] animate-spin mb-3" />
              <p className="text-sm font-semibold text-gray-600">Loading your donations...</p>
            </div>
          )}

          {/* Error State (Distinct from Empty State) */}
          {!loading && error && (
            <div className="bg-white rounded-2xl shadow-sm border border-red-200 p-8 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-600 mb-3">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-gray-900 mb-1">Could not load donations</h2>
              <p className="text-sm text-red-600 mb-4 max-w-md">{error}</p>
              <button
                type="button"
                onClick={() => fetchDonations(page)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Try Again</span>
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && donations.length === 0 && applicationPayments.length === 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-[#E6EAF0] p-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#159447] mb-4">
                <HeartHandshake className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-extrabold text-[#172033] mb-1">No donations found yet</h2>
              <p className="text-sm text-gray-500 max-w-md mb-6">
                Support Jan Arogya Pariyojana’s community health camps and welfare programs. Your donations made while logged in will appear here.
              </p>
              <button
                type="button"
                onClick={() => navigate("/applicant/donate")}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#159447] hover:bg-[#127a3b] text-white font-bold text-sm shadow-sm transition cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>Donate Now</span>
              </button>
            </div>
          )}

          {/* Download Error Banner */}
          {downloadError && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{downloadError}</span>
              </div>
              <button
                type="button"
                onClick={() => setDownloadError(null)}
                className="text-xs font-bold underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Donations List */}
          {!loading && !error && donations.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-[#E6EAF0] overflow-hidden">
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7F9FC] border-b border-[#E6EAF0] text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
                      <th className="py-3.5 px-5">Receipt / Ref ID</th>
                      <th className="py-3.5 px-5">Purpose</th>
                      <th className="py-3.5 px-5">Amount</th>
                      <th className="py-3.5 px-5">Date</th>
                      <th className="py-3.5 px-5">Method</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Certificate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6EAF0] text-sm">
                    {donations.map((d) => {
                      const badge = STATUS_BADGES[d.paymentStatus] || STATUS_BADGES.created;
                      const BadgeIcon = badge.Icon;
                      const cert = getCertificateNotice(d);
                      return (
                        <tr key={d.id} className="hover:bg-gray-50/70 transition-colors">
                          <td className="py-4 px-5 font-mono text-xs font-bold text-[#172033]">
                            <div>{d.donationReference}</div>
                            {d.razorpayPaymentId && (
                              <div className="text-[11px] text-gray-400 font-normal mt-0.5">
                                {d.razorpayPaymentId}
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-5">
                            <div className="font-semibold text-[#172033]">{d.purposeTitle || "General Welfare"}</div>
                            {d.purposeTitleHi && (
                              <div className="text-xs text-gray-500">{d.purposeTitleHi}</div>
                            )}
                          </td>
                          <td className="py-4 px-5 font-extrabold text-[#172033]">
                            ₹{Number(d.amount || 0).toLocaleString("en-IN")}
                          </td>
                          <td className="py-4 px-5 text-xs text-gray-600">
                            {formatDate(d.verifiedAt || d.createdAt)}
                          </td>
                          <td className="py-4 px-5 text-xs font-semibold text-gray-700 uppercase">
                            {d.paymentMethod || "—"}
                          </td>
                          <td className="py-4 px-5">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${badge.cls}`}>
                              <BadgeIcon className="w-3.5 h-3.5" />
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right">
                            {cert.isDisabled ? (
                              <button
                                type="button"
                                disabled
                                title={cert.text}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 text-xs font-semibold cursor-not-allowed"
                              >
                                <Lock className="w-3.5 h-3.5" />
                                <span>{cert.text}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={downloadingId === d.id}
                                onClick={() => handleDownloadCertificate(d)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#159447] hover:bg-[#127a3b] disabled:opacity-60 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                              >
                                {downloadingId === d.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Download className="w-3.5 h-3.5" />
                                )}
                                <span>{downloadingId === d.id ? "Generating..." : cert.text}</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-[#E6EAF0]">
                {donations.map((d) => {
                  const badge = STATUS_BADGES[d.paymentStatus] || STATUS_BADGES.created;
                  const BadgeIcon = badge.Icon;
                  const cert = getCertificateNotice(d);
                  return (
                    <div key={d.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-xs font-bold text-[#172033]">{d.donationReference}</div>
                          <div className="text-sm font-bold text-[#172033] mt-0.5">{d.purposeTitle || "General Welfare"}</div>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${badge.cls}`}>
                          <BadgeIcon className="w-3 h-3" />
                          {badge.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                        <span className="font-extrabold text-[#172033] text-sm">
                          ₹{Number(d.amount || 0).toLocaleString("en-IN")}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {formatDate(d.verifiedAt || d.createdAt)}
                        </span>
                        {d.paymentMethod && (
                          <span className="inline-flex items-center gap-1 uppercase">
                            <CreditCard className="w-3.5 h-3.5 text-gray-400" />
                            {d.paymentMethod}
                          </span>
                        )}
                      </div>
                      {cert.isDisabled ? (
                        <button
                          type="button"
                          disabled
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 text-xs font-semibold cursor-not-allowed"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>{cert.text}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={downloadingId === d.id}
                          onClick={() => handleDownloadCertificate(d)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#159447] hover:bg-[#127a3b] disabled:opacity-60 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                        >
                          {downloadingId === d.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>{downloadingId === d.id ? "Generating..." : cert.text}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="px-5 py-4 border-t border-[#E6EAF0] bg-[#F7F9FC] flex items-center justify-between text-xs font-semibold text-gray-600">
                  <span>
                    Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalCount} total)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={page >= pagination.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Application Form Payments Section */}
          {!loading && !error && applicationPayments.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-[#E6EAF0] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E6EAF0] bg-[#F7F9FC] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#1762B5]" />
                  <h2 className="text-sm font-extrabold text-[#172033]">Application Payments</h2>
                </div>
              </div>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7F9FC] border-b border-[#E6EAF0] text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
                      <th className="py-3 px-5">Application Ref ID</th>
                      <th className="py-3 px-5">Amount</th>
                      <th className="py-3 px-5">Payment Date</th>
                      <th className="py-3 px-5">Method</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5 text-right">Certificate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6EAF0] text-sm">
                    {applicationPayments.map((app) => {
                      const badge = STATUS_BADGES[app.paymentStatus] || STATUS_BADGES.pending;
                      const BadgeIcon = badge.Icon;
                      return (
                        <tr key={app.id} className="hover:bg-gray-50/70">
                          <td className="py-3.5 px-5 font-mono text-xs font-bold text-[#172033]">
                            <div>{app.applicationNumber || "—"}</div>
                            {app.paymentId && (
                              <div className="text-[11px] text-gray-400 font-normal mt-0.5">{app.paymentId}</div>
                            )}
                          </td>
                          <td className="py-3.5 px-5 font-extrabold text-[#172033]">
                            ₹{Number(app.amount || 0).toLocaleString("en-IN")}
                          </td>
                          <td className="py-3.5 px-5 text-xs text-gray-600">
                            {formatDate(app.paymentDate || app.createdAt)}
                          </td>
                          <td className="py-3.5 px-5 text-xs font-semibold text-gray-700 uppercase">
                            {app.paymentMethod || "—"}
                          </td>
                          <td className="py-3.5 px-5">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${badge.cls}`}>
                              <BadgeIcon className="w-3.5 h-3.5" />
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            {app.canDownloadCertificate ? (
                              <button
                                type="button"
                                disabled={downloadingId === app.id}
                                onClick={() => handleDownloadCertificate(app, "APPLICATION_FEE")}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#159447] hover:bg-[#127a3b] disabled:opacity-60 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                              >
                                {downloadingId === app.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Download className="w-3.5 h-3.5" />
                                )}
                                <span>{downloadingId === app.id ? "Generating..." : "Download Certificate"}</span>
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 text-xs font-semibold">
                                <Lock className="w-3.5 h-3.5" />
                                {app.paymentStatus === "paid" ? "Test Mode (No Certificate)" : "Not eligible"}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards for Application Payments */}
              <div className="md:hidden divide-y divide-[#E6EAF0]">
                {applicationPayments.map((app) => {
                  const badge = STATUS_BADGES[app.paymentStatus] || STATUS_BADGES.pending;
                  const BadgeIcon = badge.Icon;
                  return (
                    <div key={app.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-mono text-xs font-bold text-[#172033]">
                          {app.applicationNumber || "—"}
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${badge.cls}`}>
                          <BadgeIcon className="w-3 h-3" />
                          {badge.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                        <span className="font-extrabold text-[#172033] text-sm">
                          ₹{Number(app.amount || 0).toLocaleString("en-IN")}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {formatDate(app.paymentDate || app.createdAt)}
                        </span>
                        {app.paymentMethod && (
                          <span className="inline-flex items-center gap-1 uppercase">
                            <CreditCard className="w-3.5 h-3.5 text-gray-400" />
                            {app.paymentMethod}
                          </span>
                        )}
                      </div>
                      {app.canDownloadCertificate ? (
                        <button
                          type="button"
                          disabled={downloadingId === app.id}
                          onClick={() => handleDownloadCertificate(app, "APPLICATION_FEE")}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#159447] hover:bg-[#127a3b] disabled:opacity-60 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                        >
                          {downloadingId === app.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>{downloadingId === app.id ? "Generating..." : "Download Certificate"}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 text-xs font-semibold cursor-not-allowed"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>{app.paymentStatus === "paid" ? "Test Mode (No Certificate)" : "Not eligible"}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {panModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl border border-[#E6EAF0] shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#172033]">
                  Enter Your PAN Number
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  PAN is required to generate your contribution certificate for application{" "}
                  <span className="font-mono font-semibold text-[#172033]">
                    {panModalApp.applicationNumber || panModalApp.id}
                  </span>.
                </p>
              </div>
            </div>

            <form onSubmit={handleSavePanAndDownload} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Enter Your PAN Number <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={panInput}
                  onChange={(e) => {
                    const clean = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
                    setPanInput(clean);
                    setPanError("");
                  }}
                  placeholder="ABCDE1234F"
                  disabled={savingPan}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-bold uppercase tracking-wider text-[#172033] focus:outline-none focus:border-[#159447]"
                  autoFocus
                />
                {panError && (
                  <p className="text-xs font-semibold text-red-600 mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {panError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={savingPan}
                  onClick={() => {
                    setPanModalApp(null);
                    setPanInput("");
                    setPanError("");
                  }}
                  className="px-4 py-2 rounded-xl border border-gray-300 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPan}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#159447] hover:bg-[#127a3b] text-white text-xs font-bold disabled:opacity-60"
                >
                  {savingPan && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{savingPan ? "Saving..." : "Submit & Download"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
