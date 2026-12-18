import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Download,
  Eye,
  FileText,
  MapPin,
  RefreshCw,
} from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import { questionBankPdfAPI } from "../../utils/api";

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function getJobTitle(job) {
  return job?.post?.en || job?.title || job?.post?.hi || "Job Posting";
}

export default function QuestionBankPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyKey, setBusyKey] = useState(null);

  const loadList = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await questionBankPdfAPI.getApplicantList();
      if (res?.success && Array.isArray(res.data)) {
        setItems(res.data);
      } else {
        setError(res?.error || "Unable to load Question Bank PDFs.");
      }
    } catch (err) {
      setError(err?.message || "Unable to load Question Bank PDFs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleOpenPdf = async (job, pdf, download) => {
    if (!job?._id || !pdf) return;
    setActionError("");
    setBusyKey(`${job._id}:${download ? "dl" : "view"}`);
    try {
      const blob = await questionBankPdfAPI.fetchApplicantPdfBlob(job._id, download);
      const blobUrl = URL.createObjectURL(blob);
      if (download) {
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = pdf.originalFilename || `question-bank-${job._id}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      } else {
        window.open(blobUrl, "_blank", "noopener,noreferrer");
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      }
    } catch (err) {
      setActionError(err?.message || "Unable to open PDF.");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-6xl mx-auto px-2 sm:px-6 py-3 sm:py-6 overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-[#3AB000] shrink-0" />
              <span>Question Bank</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              View and download official Question Bank PDFs for active job postings.
            </p>
          </div>
          <button
            type="button"
            onClick={loadList}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-gray-300 bg-white text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50 w-full sm:w-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 flex items-start gap-2 text-xs sm:text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span className="break-words">{actionError}</span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-gray-200 rounded-xl p-4 animate-pulse space-y-3"
              >
                <div className="h-5 bg-gray-200 rounded w-3/4" />
                <div className="h-3.5 bg-gray-200 rounded w-1/2" />
                <div className="h-9 bg-gray-100 rounded w-full mt-4" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
            <p className="text-sm font-semibold text-red-800">{error}</p>
            <button
              type="button"
              onClick={loadList}
              className="mt-3 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-[#f0fce8] border border-[#b5e08a] rounded-xl p-8 text-center">
            <FileText className="w-9 h-9 text-[#3AB000] mx-auto mb-2 opacity-80" />
            <p className="text-sm sm:text-base font-bold text-[#1a5000]">
              No active job postings available right now.
            </p>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Please check back soon for updated Question Bank PDFs.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map(({ job, pdf }) => {
              const isViewing = busyKey === `${job._id}:view`;
              const isDownloading = busyKey === `${job._id}:dl`;
              const isBusy = isViewing || isDownloading;

              return (
                <div
                  key={job._id}
                  className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs flex flex-col justify-between gap-4 min-w-0"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-bold text-gray-900 leading-snug break-words">
                        {getJobTitle(job)}
                      </h2>
                      <span
                        className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          pdf
                            ? "bg-[#f0fce8] text-[#1a5000] border border-[#b5e08a]"
                            : "bg-gray-100 text-gray-600 border border-gray-200"
                        }`}
                      >
                        {pdf ? "PDF Available" : "Not Available Yet"}
                      </span>
                    </div>

                    {job.post?.hi && job.post.hi !== getJobTitle(job) && (
                      <p className="text-xs text-gray-600 break-words">
                        {job.post.hi}
                      </p>
                    )}

                    <div className="text-xs text-gray-500 space-y-1 pt-1">
                      {job.advtNo && <div>Advt. No: {job.advtNo}</div>}
                      {job.location?.en && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                          <span className="break-words">{job.location.en}</span>
                        </div>
                      )}
                      {pdf?.uploadedAt && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                          <span>Updated: {formatDate(pdf.uploadedAt)}</span>
                        </div>
                      )}
                    </div>

                    {pdf && (
                      <div className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-2 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-gray-800 font-medium truncate">
                          <FileText className="w-3.5 h-3.5 text-[#3AB000] shrink-0" />
                          <span className="truncate">{pdf.originalFilename}</span>
                        </span>
                        {pdf.fileSize > 0 && (
                          <span className="text-[11px] text-gray-500 shrink-0">
                            {formatBytes(pdf.fileSize)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {pdf ? (
                    <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-100">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleOpenPdf(job, pdf, false)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#3AB000] text-[#1a5000] bg-[#f0fce8] hover:bg-[#e1f9d2] text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
                      >
                        <Eye className="w-4 h-4" />
                        <span>{isViewing ? "Opening..." : "View PDF"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleOpenPdf(job, pdf, true)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#3AB000] hover:bg-[#2d8a00] text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
                      >
                        <Download className="w-4 h-4" />
                        <span>{isDownloading ? "Downloading..." : "Download PDF"}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-gray-100 text-xs font-medium text-gray-500 text-center py-2 bg-gray-50 rounded-lg">
                      Not Available Yet
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
