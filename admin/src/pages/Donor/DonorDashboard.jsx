import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import {
  HeartHandshake,
  IndianRupee,
  Award,
  Calendar,
  Phone,
  User,
  Download,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { donorAPI } from "../../utils/api";

export default function DonorDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await donorAPI.getDashboard();
      if (res?.success && res.data) {
        setData(res.data);
      } else {
        setError(res?.message || res?.error || "Failed to load donor dashboard.");
      }
    } catch (err) {
      setError(err?.message || "Unable to load donor dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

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

  const handleDownloadCertificate = async (donationId) => {
    setDownloadingId(donationId);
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
      alert(err?.message || "Failed to download certificate.");
    } finally {
      setDownloadingId(null);
    }
  };

  const donor = data?.donor || {};
  const stats = data?.stats || {};
  const recentDonations = data?.recentDonations || [];

  return (
    <DashboardLayout activePath="/donor/dashboard">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
        {/* Top Banner with Donate Again CTA */}
        <div className="bg-white rounded-2xl border border-[#E6EAF0] shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-[#159447] text-xs font-bold border border-emerald-200">
              <HeartHandshake className="w-3.5 h-3.5" />
              Donor Portal — Jan Arogya Pariyojana
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#172033] flex items-center gap-2">
              <User className="w-5 h-5 text-[#159447]" />
              {loading ? "Loading..." : donor.name || "Valued Donor"}
            </h1>
            <p className="text-sm text-[#687386] flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-[#159447]" />
              Registered Mobile:{" "}
              <span className="font-semibold text-[#172033]">
                {donor.phone ? `+91 ${donor.phone}` : "—"}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/donor/donate")}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#159447] hover:bg-[#117a3a] text-white font-bold text-sm shadow-md shadow-[#159447]/20 transition-all active:scale-[0.98]"
          >
            <HeartHandshake className="w-4 h-4" />
            Donate Again
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-[#E6EAF0] p-12 flex flex-col items-center justify-center text-[#687386]">
            <Loader2 className="w-8 h-8 animate-spin text-[#159447] mb-3" />
            <p className="text-sm font-medium">Loading your donor overview...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 flex flex-col items-center text-center gap-3">
            <AlertCircle className="w-8 h-8 text-red-500" />
            <p className="text-sm text-red-700 font-medium">{error}</p>
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-[#E6EAF0] p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#687386]">
                    Total Donation Amount
                  </span>
                  <div className="p-2 rounded-lg bg-emerald-50 text-[#159447]">
                    <IndianRupee className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold text-[#172033]">
                  ₹{Number(stats.totalDonationAmount || 0).toLocaleString("en-IN")}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E6EAF0] p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#687386]">
                    Successful Donations
                  </span>
                  <div className="p-2 rounded-lg bg-blue-50 text-[#1762B5]">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold text-[#172033]">
                  {Number(stats.totalSuccessfulDonations || 0).toLocaleString("en-IN")}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E6EAF0] p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#687386]">
                    Available Certificates
                  </span>
                  <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                    <Award className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold text-[#172033]">
                  {Number(stats.totalAvailableCertificates || 0).toLocaleString("en-IN")}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E6EAF0] p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#687386]">
                    Last Donation Date
                  </span>
                  <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
                    <Calendar className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-xl font-extrabold text-[#172033]">
                  {formatDate(stats.lastDonationDate)}
                </p>
              </div>
            </div>

            {/* Recent Donation Activity */}
            <div className="bg-white rounded-2xl border border-[#E6EAF0] shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E6EAF0] flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-[#172033] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#159447]" />
                  Recent Donation Activity
                </h2>
                <button
                  type="button"
                  onClick={() => navigate("/donor/donations")}
                  className="text-xs font-bold text-[#159447] hover:underline"
                >
                  View All Donations →
                </button>
              </div>

              {recentDonations.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#687386]">
                  No verified donations found yet.
                </div>
              ) : (
                <div className="divide-y divide-[#E6EAF0]">
                  {recentDonations.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-gray-50/60"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#172033]">
                            {item.purposeTitle || "General Donation"}
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-[#159447] border border-emerald-200">
                            {item.donationReference}
                          </span>
                        </div>
                        <p className="text-xs text-[#687386]">
                          {formatDate(item.verifiedAt || item.createdAt)} · Txn:{" "}
                          <span className="font-mono">{item.razorpayPaymentId || "—"}</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <span className="text-base font-extrabold text-[#172033]">
                          ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                        </span>
                        {item.canDownloadCertificate ? (
                          <button
                            type="button"
                            disabled={downloadingId === item.id}
                            onClick={() => handleDownloadCertificate(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#159447] hover:bg-[#117a3a] text-white text-xs font-bold disabled:opacity-60"
                          >
                            {downloadingId === item.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                            Certificate
                          </button>
                        ) : (
                          <span className="text-xs text-[#687386] font-medium">
                            Pending Approval
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
