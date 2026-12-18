import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import { questionBankPdfAPI } from "../../utils/api";

const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function getJobDisplayTitle(job) {
  return (
    job?.post?.en ||
    job?.title ||
    job?.post?.hi ||
    "Untitled Job Posting"
  );
}

export default function QuestionBankPdf() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [banner, setBanner] = useState(null); // { type: "success" | "error", text: string }

  const [uploadingJobId, setUploadingJobId] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [busyActionId, setBusyActionId] = useState(null);

  const [pendingReplace, setPendingReplace] = useState(null); // { job, file }
  const [pendingDelete, setPendingDelete] = useState(null); // { job, pdf }

  const fileInputsRef = useRef({});
  const activeModeRef = useRef({}); // { [jobId]: "upload" | "replace" }

  const loadList = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await questionBankPdfAPI.getAdminList();
      if (res?.success && Array.isArray(res.data)) {
        setItems(res.data);
      } else {
        setError(res?.error || "Failed to load job postings.");
      }
    } catch (err) {
      setError(err?.message || "Failed to load job postings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(({ job, pdf }) => {
      if (statusFilter === "uploaded" && !pdf) return false;
      if (statusFilter === "missing" && pdf) return false;
      if (!q) return true;
      const title = getJobDisplayTitle(job).toLowerCase();
      const advt = String(job?.advtNo || "").toLowerCase();
      const loc = String(job?.location?.en || "").toLowerCase();
      const fname = String(pdf?.originalFilename || "").toLowerCase();
      return title.includes(q) || advt.includes(q) || loc.includes(q) || fname.includes(q);
    });
  }, [items, search, statusFilter]);

  const validatePdfFile = (file) => {
    if (!file) return "No file selected.";
    const isPdfExt = file.name.toLowerCase().endsWith(".pdf");
    const isPdfMime = !file.type || file.type === "application/pdf";
    if (!isPdfExt || !isPdfMime) {
      return "Only PDF (.pdf) files are allowed.";
    }
    if (file.size > MAX_PDF_BYTES) {
      return "PDF size exceeds the 20 MB limit.";
    }
    return null;
  };

  const performUpload = async (jobId, file, isReplace) => {
    setBanner(null);
    setUploadingJobId(jobId);
    setUploadProgress(0);
    try {
      const res = isReplace
        ? await questionBankPdfAPI.replacePdf(jobId, file, setUploadProgress)
        : await questionBankPdfAPI.uploadPdf(jobId, file, setUploadProgress);
      setBanner({
        type: "success",
        text: res?.message || (isReplace ? "Question Bank PDF replaced." : "Question Bank PDF uploaded."),
      });
      await loadList();
    } catch (err) {
      setBanner({
        type: "error",
        text: err?.message || "PDF upload failed.",
      });
    } finally {
      setUploadingJobId(null);
      setUploadProgress(0);
    }
  };

  const handleFileChange = (job, hasExistingPdf, e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validatePdfFile(file);
    if (validationError) {
      setBanner({ type: "error", text: validationError });
      return;
    }

    const mode = activeModeRef.current[job._id] || (hasExistingPdf ? "replace" : "upload");
    if (mode === "replace" && hasExistingPdf) {
      setPendingReplace({ job, file });
      return;
    }
    performUpload(job._id, file, hasExistingPdf);
  };

  const handleTriggerFilePicker = (jobId, mode) => {
    activeModeRef.current[jobId] = mode;
    fileInputsRef.current[jobId]?.click();
  };

  const handleViewOrDownload = async (jobId, pdf, download) => {
    setBanner(null);
    setBusyActionId(`${jobId}:${download ? "dl" : "view"}`);
    try {
      const blob = await questionBankPdfAPI.fetchAdminPdfBlob(jobId, download);
      const blobUrl = URL.createObjectURL(blob);
      if (download) {
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = pdf?.originalFilename || `question-bank-${jobId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      } else {
        window.open(blobUrl, "_blank", "noopener,noreferrer");
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      }
    } catch (err) {
      setBanner({ type: "error", text: err?.message || "Unable to open PDF." });
    } finally {
      setBusyActionId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete?.job?._id) return;
    const jobId = pendingDelete.job._id;
    setPendingDelete(null);
    setBusyActionId(`${jobId}:del`);
    setBanner(null);
    try {
      const res = await questionBankPdfAPI.deletePdf(jobId);
      setBanner({
        type: "success",
        text: res?.message || "Question Bank PDF deleted.",
      });
      await loadList();
    } catch (err) {
      setBanner({ type: "error", text: err?.message || "Failed to delete PDF." });
    } finally {
      setBusyActionId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-3 sm:p-6 max-w-7xl mx-auto overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
              Question Bank PDF Management
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Upload, replace, preview, or remove one Question Bank PDF per Job Posting.
            </p>
          </div>
          <button
            type="button"
            onClick={loadList}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50 w-full sm:w-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Status Banner */}
        {banner && (
          <div
            role="alert"
            className={`mb-4 p-3 rounded-lg border flex items-start gap-2.5 text-sm ${
              banner.type === "success"
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            {banner.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#3AB000]" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            )}
            <span className="break-words">{banner.text}</span>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="bg-white border border-gray-200 rounded-xl p-3 sm:p-4 mb-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by job title, advt no., location, or PDF filename..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3AB000]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#3AB000]"
          >
            <option value="all">All Job Postings</option>
            <option value="uploaded">PDF Uploaded</option>
            <option value="missing">No PDF Uploaded</option>
          </select>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-sm text-gray-500">
            Loading job postings...
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center text-sm text-red-700">
            {error}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-sm text-gray-500">
            No matching job postings found.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map(({ job, pdf }) => {
              const isUploading = uploadingJobId === job._id;
              const isBusy =
                isUploading ||
                busyActionId?.startsWith(`${job._id}:`);

              return (
                <div
                  key={job._id}
                  className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-gray-900 break-words">
                        {getJobDisplayTitle(job)}
                      </h2>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          job.status === "Active"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {job.status || "Active"}
                      </span>
                      {pdf ? (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200">
                          PDF Uploaded
                        </span>
                      ) : (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                          Not Uploaded
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-gray-500 flex flex-wrap gap-x-4 gap-y-1">
                      <span>Advt No: {job.advtNo || "—"}</span>
                      <span>Designation: {job.post?.en || job.title || "—"}</span>
                      {job.location?.en && <span>Location: {job.location.en}</span>}
                    </div>

                    {pdf && (
                      <div className="text-xs text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="inline-flex items-center gap-1.5 font-medium text-gray-900 break-all">
                          <FileText className="w-3.5 h-3.5 text-[#3AB000] shrink-0" />
                          {pdf.originalFilename}
                        </span>
                        <span>Size: {formatBytes(pdf.fileSize)}</span>
                        <span>Uploaded: {formatDate(pdf.uploadedAt)}</span>
                      </div>
                    )}

                    {isUploading && (
                      <div className="pt-1">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Uploading PDF...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#3AB000] transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Hidden file input per job */}
                  <input
                    ref={(el) => {
                      fileInputsRef.current[job._id] = el;
                    }}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => handleFileChange(job, Boolean(pdf), e)}
                  />

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!pdf ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTriggerFilePicker(job._id, "upload")}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3AB000] hover:bg-[#2d8a00] text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload PDF</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleViewOrDownload(job._id, pdf, false)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs sm:text-sm font-medium cursor-pointer disabled:opacity-50"
                        >
                          <Eye className="w-4 h-4" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleViewOrDownload(job._id, pdf, true)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs sm:text-sm font-medium cursor-pointer disabled:opacity-50"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleTriggerFilePicker(job._id, "replace")}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#3AB000] hover:bg-[#2d8a00] text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <Upload className="w-4 h-4" />
                          <span>Replace PDF</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setPendingDelete({ job, pdf })}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Replace Confirmation Modal */}
        {pendingReplace && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Replace Question Bank PDF?
              </h3>
              <p className="text-sm text-gray-600 mb-4 break-words">
                Replace the existing PDF for{" "}
                <strong>{getJobDisplayTitle(pendingReplace.job)}</strong> with{" "}
                <strong>{pendingReplace.file.name}</strong>? The previous file will be removed after replacement.
              </p>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingReplace(null)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const { job, file } = pendingReplace;
                    setPendingReplace(null);
                    performUpload(job._id, file, true);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#3AB000] hover:bg-[#2d8a00] text-white text-sm font-semibold cursor-pointer"
                >
                  Confirm Replace
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {pendingDelete && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Delete Question Bank PDF?
              </h3>
              <p className="text-sm text-gray-600 mb-4 break-words">
                Are you sure you want to permanently delete{" "}
                <strong>{pendingDelete.pdf.originalFilename}</strong> for{" "}
                <strong>{getJobDisplayTitle(pendingDelete.job)}</strong>?
              </p>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
