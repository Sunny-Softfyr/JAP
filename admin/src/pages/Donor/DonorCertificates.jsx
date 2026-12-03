import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import {
  Award,
  Download,
  Loader2,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Lock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { donorAPI } from "../../utils/api";

export default function DonorCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalCount: 0, totalPages: 1, currentPage: 1, limit: 10 });
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadError, setDownloadError] = useState("");

  const fetchCertificates = async (targetPage = page) => {
    setLoading(true);
    setError("");
    try {
      const res = await donorAPI.getCertificates({ page: targetPage, limit: 10 });
      if (res?.success && res.data) {
        setCertificates(res.data.certificates || []);
        if (res.data.pagination) setPagination(res.data.pagination);
      } else {
        setError(res?.message || res?.error || "Failed to load certificates.");
      }
    } catch (err) {
      setError(err?.message || "Unable to load certificates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates(page);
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
    <DashboardLayout activePath="/donor/certificates">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#172033] flex items-center gap-2">
              <Award className="w-6 h-6 text-[#159447]" />
              My Certificates
            </h1>
            <p className="text-sm text-[#687386] mt-0.5">
              Official donation certificates issued for your verified successful contributions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fetchCertificates(page)}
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
            <p className="text-sm font-medium">Loading your certificates...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
            <p className="text-sm text-red-700 font-medium">{error}</p>
            <button
              type="button"
              onClick={() => fetchCertificates(page)}
              className="px-4 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100"
            >
              Try Again
            </button>
          </div>
        ) : certificates.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E6EAF0] p-12 text-center space-y-2">
            <Award className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="text-base font-bold text-[#172033]">No Certificates Available</p>
            <p className="text-sm text-[#687386]">
              Certificates are generated automatically for verified successful donations.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="bg-white rounded-2xl border border-[#E6EAF0] shadow-sm p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#159447]">
                        {cert.certificateNumber || cert.donationReference}
                      </span>
                      <h3 className="text-base font-extrabold text-[#172033] mt-0.5">
                        {cert.purposeTitle || "Jan Arogya Pariyojana Contribution"}
                      </h3>
                    </div>
                    {cert.canDownloadCertificate ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-[#159447] border border-emerald-200 shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        Ready
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                        <Lock className="w-3 h-3" />
                        Unavailable
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-[#687386] pt-1">
                    <div>
                      <span className="block text-[10px] uppercase font-bold">Amount</span>
                      <span className="text-sm font-extrabold text-[#172033]">
                        ₹{Number(cert.amount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold">Donation Date</span>
                      <span className="text-sm font-semibold text-[#172033]">
                        {formatDate(cert.verifiedAt || cert.createdAt)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold">Receipt Ref</span>
                      <span className="font-mono text-[#172033]">{cert.donationReference}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold">Payment ID</span>
                      <span className="font-mono text-[#172033] truncate block">
                        {cert.razorpayPaymentId || "—"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E6EAF0] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#687386]">
                    Donor: <strong className="text-[#172033]">{cert.donorName}</strong>
                  </span>
                  {cert.canDownloadCertificate ? (
                    <button
                      type="button"
                      disabled={downloadingId === cert.id}
                      onClick={() => handleDownload(cert.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#159447] hover:bg-[#117a3a] text-white text-xs font-bold disabled:opacity-60"
                    >
                      {downloadingId === cert.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      Download PDF
                    </button>
                  ) : (
                    <span className="text-xs text-amber-700 font-medium">
                      {cert.certificateReason || "Pending verification"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between text-xs text-[#687386] bg-white rounded-xl border border-[#E6EAF0] px-4 py-3">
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
    </DashboardLayout>
  );
}
