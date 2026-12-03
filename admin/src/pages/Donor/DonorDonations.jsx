import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import {
  HeartHandshake,
  Loader2,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Download,
  ChevronLeft,
  ChevronRight,
  Lock,
} from "lucide-react";
import { donorAPI } from "../../utils/api";

export default function DonorDonations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalCount: 0, totalPages: 1, currentPage: 1, limit: 10 });
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadError, setDownloadError] = useState("");

  const fetchDonations = async (targetPage = page) => {
    setLoading(true);
    setError("");
    try {
      const res = await donorAPI.getDonations({ page: targetPage, limit: 10 });
      if (res?.success && res.data) {
        setDonations(res.data.donations || []);
        if (res.data.pagination) setPagination(res.data.pagination);
      } else {
        setError(res?.message || res?.error || "Failed to load donations.");
      }
    } catch (err) {
      setError(err?.message || "Unable to load your donations.");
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

  const handleDownload = async (donationId) => {
    setDownloadingId(donationId);
    setDownloadError("");
    try {
      const { blob, filename } = await donorAPI.downloadCertificate(donationId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(err?.message || "Failed to download certificate.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <DashboardLayout activePath="/donor/donations">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#172033] flex items-center gap-2">
              <HeartHandshake className="w-6 h-6 text-[#159447]" />
              My Donations
            </h1>
            <p className="text-sm text-[#687386] mt-0.5">
              All verified successful donations linked to your registered mobile number.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fetchDonations(page)}
            className="self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6EAF0] bg-white text-xs font-bold text-[#172033] hover:bg-gray-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>

        {downloadError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-sm text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {downloadError}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-[#E6EAF0] p-12 flex flex-col items-center justify-center text-[#687386]">
            <Loader2 className="w-8 h-8 animate-spin text-[#159447] mb-3" />
            <p className="text-sm font-medium">Loading your donation history...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
            <p className="text-sm text-red-700 font-medium">{error}</p>
            <button
              type="button"
              onClick={() => fetchDonations(page)}
              className="px-4 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100"
            >
              Try Again
            </button>
          </div>
        ) : donations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E6EAF0] p-12 text-center space-y-2">
            <HeartHandshake className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="text-base font-bold text-[#172033]">No Successful Donations Found</p>
            <p className="text-sm text-[#687386]">
              Your verified donations will appear here once completed.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E6EAF0] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FC] border-b border-[#E6EAF0] text-[11px] font-bold uppercase tracking-wider text-[#687386]">
                    <th className="py-3.5 px-4">Receipt / Ref</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Donor Name</th>
                    <th className="py-3.5 px-4">Purpose</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Payment Ref</th>
                    <th className="py-3.5 px-4 text-right">Certificate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EAF0] text-sm">
                  {donations.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50/70">
                      <td className="py-3.5 px-4 font-bold text-[#172033] whitespace-nowrap">
                        {d.donationReference}
                      </td>
                      <td className="py-3.5 px-4 text-[#687386] whitespace-nowrap">
                        {formatDate(d.verifiedAt || d.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#172033]">
                        {d.donorName}
                      </td>
                      <td className="py-3.5 px-4 text-[#172033]">
                        {d.purposeTitle || "General Donation"}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-[#172033] whitespace-nowrap">
                        ₹{Number(d.amount || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#159447] border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Paid & Verified
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#687386] whitespace-nowrap">
                        {d.razorpayPaymentId || d.paymentReference || "—"}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {d.canDownloadCertificate ? (
                          <button
                            type="button"
                            disabled={downloadingId === d.id}
                            onClick={() => handleDownload(d.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#159447] hover:bg-[#117a3a] text-white text-xs font-bold disabled:opacity-60"
                          >
                            {downloadingId === d.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                            Download PDF
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-[#687386]">
                            <Lock className="w-3.5 h-3.5" />
                            Unavailable
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <div className="px-4 py-3 border-t border-[#E6EAF0] flex items-center justify-between text-xs text-[#687386]">
                <span>
                  Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalCount} total)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-[#E6EAF0] disabled:opacity-40 hover:bg-gray-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    className="p-1.5 rounded-lg border border-[#E6EAF0] disabled:opacity-40 hover:bg-gray-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
