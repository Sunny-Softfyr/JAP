import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2, Award, ShieldCheck } from "lucide-react";

const RAW_API = import.meta.env?.VITE_API_URL || "/api";
const API_BASE = (() => {
  const b = String(RAW_API || "").trim().replace(/\/+$/, "");
  if (!b) return "/api";
  return /^https?:\/\//i.test(b) && !/\/api$/i.test(b) ? `${b}/api` : b;
})();

export default function CertificateVerify() {
  const { certificateNumber } = useParams();
  const [loading, setLoading] = useState(true);
  const [cert, setCert] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `${API_BASE}/donations/verify-certificate/${encodeURIComponent(certificateNumber || "")}`
        );
        const data = await res.json();
        if (!active) return;
        if (res.ok && data?.success && data?.verified && data?.data) {
          setCert(data.data);
        } else {
          setError(data?.error || "Certificate could not be verified.");
        }
      } catch {
        if (active) setError("Unable to reach verification server.");
      } finally {
        if (active) setLoading(false);
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [certificateNumber]);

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

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-sm border border-[#E6EAF0] overflow-hidden">
        <div className="bg-[#0b5d1e] text-white px-6 py-5 flex items-center gap-3">
          <ShieldCheck className="w-7 h-7 shrink-0" />
          <div>
            <h1 className="text-lg font-extrabold tracking-tight">Certificate Verification</h1>
            <p className="text-xs text-emerald-100">Jan Kalyan Education and Health Council (Jan Arogya Pariyojana)</p>
          </div>
        </div>

        <div className="p-6">
          {loading && (
            <div className="py-10 flex flex-col items-center text-center">
              <Loader2 className="w-9 h-9 text-[#159447] animate-spin mb-3" />
              <p className="text-sm font-semibold text-gray-600">Verifying certificate...</p>
            </div>
          )}

          {!loading && error && (
            <div className="py-8 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <XCircle className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Invalid or Unverified Certificate</h2>
              <p className="text-sm text-gray-600">{error}</p>
            </div>
          )}

          {!loading && !error && cert && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <CheckCircle2 className="w-6 h-6 text-[#159447] shrink-0" />
                <div>
                  <div className="text-sm font-extrabold text-[#0b5d1e]">
                    {cert.isTestMode ? "Valid Test Preview Certificate" : "Verified Active Certificate"}
                  </div>
                  <div className="text-xs text-emerald-800">
                    Issued by {cert.organizationName} ({cert.projectName})
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-xl divide-y divide-gray-100 text-sm">
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-gray-500 font-medium">Certificate No.</span>
                  <span className="font-mono font-bold text-gray-900">{cert.certificateNumber}</span>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-gray-500 font-medium">Contributor Name</span>
                  <span className="font-bold text-gray-900 text-right">{cert.applicantName}</span>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-gray-500 font-medium">Acknowledged Amount</span>
                  <span className="font-extrabold text-[#159447]">
                    ₹{Number(cert.acknowledgedAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-gray-500 font-medium">Issue Date</span>
                  <span className="font-semibold text-gray-800">{formatDate(cert.issuedAt)}</span>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-gray-500 font-medium">Status</span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#159447] text-xs font-bold uppercase">
                    <Award className="w-3.5 h-3.5" /> {cert.status} (v{cert.version})
                  </span>
                </div>
              </div>

              <div className="pt-2 text-center">
                <Link to="/" className="text-xs font-bold text-[#159447] hover:underline">
                  Return to Home
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
