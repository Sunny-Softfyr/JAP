import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import {
  HeartHandshake,
  IndianRupee,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  Target,
  Calendar,
  TrendingUp,
  Search,
  Filter,
  Plus,
  Edit3,
  Trash2,
  Power,
  Eye,
  X,
  RefreshCw,
  ShieldCheck,
  FileWarning,
  Upload,
  ChevronLeft,
  ChevronRight,
  PieChart as PieIcon,
  CreditCard,
  History,
  Download,
  Award,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import { donationsAPI } from "../../utils/api";
import { useAuth } from "../../auth/AuthProvider";

const PIE_COLORS = ["#15803D", "#CA8A04", "#1D4ED8", "#0F766E", "#7C3AED", "#DB2777", "#EA580C"];

const TAB_ROUTES = [
  { id: "overview", label: "Donation Overview", path: "/admin/donations", icon: HeartHandshake },
  { id: "purposes", label: "Donation Purposes", path: "/admin/donations/purposes", icon: Target },
  { id: "donations", label: "All Donations", path: "/admin/donations/list", icon: Users },
  { id: "transactions", label: "Transactions", path: "/admin/donations/transactions", icon: CreditCard },
  { id: "analytics", label: "Analytics", path: "/admin/donations/analytics", icon: PieIcon },
];

const StatusPill = ({ status }) => {
  const s = String(status || "").toLowerCase();
  const map = {
    paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
    completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
    verified: "bg-emerald-100 text-emerald-800 border-emerald-200",
    pending: "bg-amber-100 text-amber-800 border-amber-200",
    created: "bg-slate-100 text-slate-700 border-slate-200",
    initiated: "bg-slate-100 text-slate-700 border-slate-200",
    failed: "bg-red-100 text-red-800 border-red-200",
    cancelled: "bg-orange-100 text-orange-800 border-orange-200",
    refunded: "bg-purple-100 text-purple-800 border-purple-200",
    exception_refunded: "bg-purple-100 text-purple-800 border-purple-200",
    active: "bg-emerald-100 text-emerald-800 border-emerald-200",
    inactive: "bg-gray-100 text-gray-600 border-gray-200",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${map[s] || "bg-gray-100 text-gray-700 border-gray-200"}`}>
      {s.replace(/_/g, " ")}
    </span>
  );
};

const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString("en-IN")}`;
const formatDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

const DonationManagement = ({ defaultTab = "overview" }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { role } = useAuth();

  const activeTab = (() => {
    const p = location.pathname;
    if (p.includes("/purposes")) return "purposes";
    if (p.includes("/list")) return "donations";
    if (p.includes("/transactions")) return "transactions";
    if (p.includes("/analytics")) return "analytics";
    if (p === "/admin/donations") return "overview";
    return defaultTab;
  })();

  const [toast, setToast] = useState(null);
  const showToast = useCallback((type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Overview state
  const [overview, setOverview] = useState(null);
  const [rzpStatus, setRzpStatus] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  // Purposes state
  const [purposes, setPurposes] = useState([]);
  const [loadingPurposes, setLoadingPurposes] = useState(false);
  const [purposeModalOpen, setPurposeModalOpen] = useState(false);
  const [editingPurpose, setEditingPurpose] = useState(null);
  const [purposeForm, setPurposeForm] = useState({
    title: "",
    titleHi: "",
    description: "",
    descriptionHi: "",
    image: "",
    startDate: "",
    endDate: "",
    status: "active",
    minAmount: 10,
    maxAmount: 500000,
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingPurpose, setSavingPurpose] = useState(false);

  // Donations & Transactions filters
  const [donationsList, setDonationsList] = useState([]);
  const [donationsPagination, setDonationsPagination] = useState({ totalCount: 0, totalPages: 1, currentPage: 1 });
  const [loadingDonations, setLoadingDonations] = useState(false);

  const [transactionsList, setTransactionsList] = useState([]);
  const [txPagination, setTxPagination] = useState({ totalCount: 0, totalPages: 1, currentPage: 1 });
  const [loadingTx, setLoadingTx] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterSourceType, setFilterSourceType] = useState("all");
  const [filterPurposeId, setFilterPurposeId] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [downloadingCertUserId, setDownloadingCertUserId] = useState(null);

  // Analytics state
  const [analytics, setAnalytics] = useState(null);
  const [analyticsYear, setAnalyticsYear] = useState(new Date().getFullYear());
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Transaction / Donation Detail Modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailData, setDetailData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [reconciling, setReconciling] = useState(false);

  // Exception Handling form inside detail modal
  const [exceptionOpen, setExceptionOpen] = useState(false);
  const [exceptionForm, setExceptionForm] = useState({
    exceptionType: "duplicate_charge",
    reason: "",
    gatewayReference: "",
    amountAffected: "",
    markRefunded: false,
  });
  const [savingException, setSavingException] = useState(false);

  // Audit logs modal
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);

  const fetchOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const [ovRes, rzpRes] = await Promise.all([
        donationsAPI.getOverview(),
        donationsAPI.getRazorpayStatus(),
      ]);
      if (ovRes?.success) setOverview(ovRes.data);
      if (rzpRes?.success) setRzpStatus(rzpRes.data);
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  const fetchPurposes = useCallback(async () => {
    setLoadingPurposes(true);
    try {
      const res = await donationsAPI.getPurposes();
      if (res?.success) setPurposes(res.data.purposes || []);
    } finally {
      setLoadingPurposes(false);
    }
  }, []);

  const fetchDonations = useCallback(
    async (page = 1) => {
      setLoadingDonations(true);
      try {
        const res = await donationsAPI.getDonations({
          page,
          limit: 12,
          search: searchTerm,
          sourceType: filterSourceType,
          purposeId: filterPurposeId,
          paymentStatus: filterStatus,
          startDate: filterStartDate,
          endDate: filterEndDate,
        });
        if (res?.success) {
          setDonationsList(res.data.donations || []);
          setDonationsPagination(res.data.pagination || { totalCount: 0, totalPages: 1, currentPage: page });
        }
      } finally {
        setLoadingDonations(false);
      }
    },
    [searchTerm, filterSourceType, filterPurposeId, filterStatus, filterStartDate, filterEndDate]
  );

  const handleDownloadApplicantCertificate = async (sourceType, recordId) => {
    if (!recordId || downloadingCertUserId) return;
    setDownloadingCertUserId(recordId);
    try {
      const { blob, filename } = await donationsAPI.downloadAdminIndividualCertificate(
        sourceType || "NORMAL_DONATION",
        recordId
      );
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showToast("error", err?.message || "Failed to download certificate");
    } finally {
      setDownloadingCertUserId(null);
    }
  };

  const fetchTransactions = useCallback(
    async (page = 1) => {
      setLoadingTx(true);
      try {
        const res = await donationsAPI.getTransactions({
          page,
          limit: 12,
          search: searchTerm,
          purposeId: filterPurposeId,
          paymentStatus: filterStatus,
          startDate: filterStartDate,
          endDate: filterEndDate,
        });
        if (res?.success) {
          setTransactionsList(res.data.transactions || []);
          setTxPagination(res.data.pagination || { totalCount: 0, totalPages: 1, currentPage: page });
        }
      } finally {
        setLoadingTx(false);
      }
    },
    [searchTerm, filterPurposeId, filterStatus, filterStartDate, filterEndDate]
  );

  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const res = await donationsAPI.getAnalytics({ year: analyticsYear, days: 30 });
      if (res?.success) setAnalytics(res.data);
    } finally {
      setLoadingAnalytics(false);
    }
  }, [analyticsYear]);

  useEffect(() => {
    fetchPurposes();
  }, [fetchPurposes]);

  useEffect(() => {
    if (activeTab === "overview") fetchOverview();
    else if (activeTab === "purposes") fetchPurposes();
    else if (activeTab === "donations") fetchDonations(1);
    else if (activeTab === "transactions") fetchTransactions(1);
    else if (activeTab === "analytics") fetchAnalytics();
  }, [activeTab, fetchOverview, fetchPurposes, fetchDonations, fetchTransactions, fetchAnalytics]);

  // Purpose Modal Actions
  const openCreatePurposeModal = () => {
    const today = new Date().toISOString().split("T")[0];
    const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    setEditingPurpose(null);
    setPurposeForm({
      title: "",
      titleHi: "",
      description: "",
      descriptionHi: "",
      image: "",
      startDate: today,
      endDate: nextYear,
      status: "active",
      minAmount: 10,
      maxAmount: 500000,
    });
    setPurposeModalOpen(true);
  };

  const openEditPurposeModal = (p) => {
    setEditingPurpose(p);
    setPurposeForm({
      title: p.title || "",
      titleHi: p.titleHi || "",
      description: p.description || "",
      descriptionHi: p.descriptionHi || "",
      image: p.image || "",
      startDate: p.startDate ? new Date(p.startDate).toISOString().split("T")[0] : "",
      endDate: p.endDate ? new Date(p.endDate).toISOString().split("T")[0] : "",
      status: p.status || "active",
      minAmount: p.minAmount || 10,
      maxAmount: p.maxAmount || 500000,
    });
    setPurposeModalOpen(true);
  };

  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast("error", "Image size must be 5 MB or less");
      return;
    }
    setUploadingImage(true);
    try {
      const res = await donationsAPI.uploadPurposeImage(file);
      if (res?.success && res.data?.url) {
        setPurposeForm((prev) => ({ ...prev, image: res.data.url }));
        showToast("success", "Campaign image uploaded successfully");
      } else {
        showToast("error", res?.error || "Failed to upload image");
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSavePurpose = async (e) => {
    e.preventDefault();
    if (!purposeForm.title.trim() || !purposeForm.description.trim()) {
      showToast("error", "Title and description are required");
      return;
    }
    if (!purposeForm.startDate || !purposeForm.endDate) {
      showToast("error", "Start date and end date are required");
      return;
    }
    if (new Date(purposeForm.endDate) < new Date(purposeForm.startDate)) {
      showToast("error", "End date cannot precede start date");
      return;
    }

    setSavingPurpose(true);
    try {
      const res = editingPurpose
        ? await donationsAPI.updatePurpose(editingPurpose._id, purposeForm)
        : await donationsAPI.createPurpose(purposeForm);
      if (res?.success) {
        showToast("success", editingPurpose ? "Donation purpose updated" : "Donation purpose created");
        setPurposeModalOpen(false);
        fetchPurposes();
      } else {
        showToast("error", res?.error || "Failed to save donation purpose");
      }
    } finally {
      setSavingPurpose(false);
    }
  };

  const handleTogglePurposeStatus = async (p) => {
    const nextStatus = p.status === "active" ? "inactive" : "active";
    const res = await donationsAPI.togglePurposeStatus(p._id, nextStatus);
    if (res?.success) {
      showToast("success", `Purpose marked ${nextStatus}`);
      fetchPurposes();
    } else {
      showToast("error", res?.error || "Failed to update status");
    }
  };

  const handleArchiveOrDeletePurpose = async (p) => {
    const ok = window.confirm(
      `Archive or remove "${p.title}"? If it has existing donations, it will be safely deactivated & archived to preserve history.`
    );
    if (!ok) return;
    const res = await donationsAPI.deleteOrArchivePurpose(p._id);
    if (res?.success) {
      showToast("success", res.message || "Done");
      fetchPurposes();
    } else {
      showToast("error", res?.error || "Action failed");
    }
  };

  const openTransactionDetail = async (id) => {
    setDetailModalOpen(true);
    setLoadingDetail(true);
    setExceptionOpen(false);
    try {
      const res = await donationsAPI.getTransactionDetail(id);
      if (res?.success) setDetailData(res.data);
      else showToast("error", res?.error || "Unable to load detail");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleReconcileDonation = async (donationId) => {
    setReconciling(true);
    try {
      const res = await donationsAPI.reconcileDonation(donationId);
      if (res?.success) {
        showToast("success", res.message || "Reconciliation check complete");
        await openTransactionDetail(donationId);
        if (activeTab === "donations") fetchDonations(donationsPagination.currentPage);
        if (activeTab === "transactions") fetchTransactions(txPagination.currentPage);
      } else {
        showToast("error", res?.error || "Reconciliation failed");
      }
    } finally {
      setReconciling(false);
    }
  };

  const handleSubmitException = async (e) => {
    e.preventDefault();
    if (!detailData?.donation?._id) return;
    if (exceptionForm.reason.trim().length < 10) {
      showToast("error", "Written reason must be at least 10 characters");
      return;
    }
    setSavingException(true);
    try {
      const res = await donationsAPI.recordException(detailData.donation._id, {
        ...exceptionForm,
        amountAffected: Number(exceptionForm.amountAffected || detailData.donation.amount),
      });
      if (res?.success) {
        showToast("success", "Auditable exception recorded");
        setExceptionOpen(false);
        await openTransactionDetail(detailData.donation._id);
        if (activeTab === "donations") fetchDonations(donationsPagination.currentPage);
        if (activeTab === "transactions") fetchTransactions(txPagination.currentPage);
      } else {
        showToast("error", res?.error || "Failed to record exception");
      }
    } finally {
      setSavingException(false);
    }
  };

  const openAuditLogsModal = async () => {
    setAuditModalOpen(true);
    const res = await donationsAPI.getAuditLogs(50);
    if (res?.success) setAuditLogs(res.data.logs || []);
  };

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        {/* Toast Banner */}
        {toast && (
          <div
            className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-lg shadow-lg border font-semibold text-sm flex items-center gap-2 ${
              toast.type === "error"
                ? "bg-red-50 text-red-800 border-red-200"
                : "bg-emerald-50 text-emerald-800 border-emerald-200"
            }`}
          >
            {toast.type === "error" ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
            <span>{toast.msg}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700">
                <HeartHandshake size={22} />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                  Donation Management System
                </h1>
                <p className="text-xs sm:text-sm text-gray-500">
                  Jan Arogya Pariyojana — Purpose Campaigns, Donor Ledger & Verified Razorpay Reconciliation
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openAuditLogsModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700"
            >
              <History size={15} />
              Audit Trail
            </button>
            <button
              type="button"
              onClick={openCreatePurposeModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3AB000] hover:bg-[#2d8a00] text-white text-xs sm:text-sm font-bold shadow-sm"
            >
              <Plus size={16} />
              New Purpose
            </button>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl border border-gray-200 shadow-sm">
          {TAB_ROUTES.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.path)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                  isActive
                    ? "bg-[#3AB000] text-white shadow-sm"
                    : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-800"
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ================================================================
         * TAB 1: DONATION OVERVIEW
         * ==============================================================*/}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Gateway Status Banner */}
            {rzpStatus && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={20} className={rzpStatus.configured ? "text-emerald-600" : "text-red-600"} />
                  <div className="text-xs sm:text-sm">
                    <span className="font-bold text-gray-800">Razorpay Gateway Status: </span>
                    <span className={rzpStatus.isTestMode ? "text-amber-700 font-bold" : "text-emerald-700 font-bold"}>
                      {rzpStatus.isTestMode ? "TEST MODE ACTIVE" : "LIVE MODE"}
                    </span>
                    <span className="text-gray-500 ml-2">
                      (Key: {rzpStatus.keyIdMasked || "Not configured"} • Webhook Secret:{" "}
                      {rzpStatus.hasWebhookSecret ? "Configured" : "Missing"})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={fetchOverview}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
                >
                  <RefreshCw size={14} /> Refresh Stats
                </button>
              </div>
            )}

            {loadingOverview && !overview ? (
              <div className="bg-white p-12 rounded-xl border text-center text-gray-500 font-medium">
                Loading live donation metrics...
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-emerald-200 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase">
                      <span>Combined Acknowledged</span>
                      <IndianRupee size={18} className="text-emerald-600" />
                    </div>
                    <div className="mt-2 text-2xl font-black text-emerald-700">
                      {formatCurrency(overview?.combinedAcknowledgedAmount ?? overview?.totalVerifiedAmount)}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {overview?.totalSuccessfulPayments ?? overview?.totalSuccessfulDonations ?? 0} total successful payments
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase">
                      <span>Normal Donations</span>
                      <HeartHandshake size={18} className="text-emerald-600" />
                    </div>
                    <div className="mt-2 text-2xl font-black text-gray-900">
                      {formatCurrency(overview?.totalNormalDonationAmount ?? overview?.totalVerifiedAmount)}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {overview?.totalSuccessfulDonations || 0} donations • {overview?.totalUniqueDonors || 0} unique donors
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-blue-200 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase">
                      <span>Application Form Payments</span>
                      <CreditCard size={18} className="text-blue-600" />
                    </div>
                    <div className="mt-2 text-2xl font-black text-blue-700">
                      {formatCurrency(overview?.totalApplicationPaymentAmount || 0)}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {overview?.applicationSuccessfulCount || 0} paid • {overview?.applicationPendingCount || 0} pending
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase">
                      <span>Monthly / Yearly Donations</span>
                      <TrendingUp size={18} className="text-emerald-700" />
                    </div>
                    <div className="mt-2 text-xl font-black text-gray-900">
                      {formatCurrency(overview?.monthlyCollection)} / {formatCurrency(overview?.yearlyCollection)}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {overview?.monthlyCount || 0} this month • {overview?.yearlyCount || 0} this year
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase text-amber-800">Pending Payments</div>
                      <div className="text-2xl font-black text-amber-900 mt-1">{overview?.pendingPayments || 0}</div>
                    </div>
                    <Clock size={26} className="text-amber-600" />
                  </div>
                  <div className="bg-red-50 p-4 rounded-xl border border-red-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase text-red-800">Failed / Cancelled</div>
                      <div className="text-2xl font-black text-red-900 mt-1">{overview?.failedPayments || 0}</div>
                    </div>
                    <AlertCircle size={26} className="text-red-600" />
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase text-emerald-800">Active Purposes</div>
                      <div className="text-2xl font-black text-emerald-900 mt-1">{overview?.activePurposesCount || 0}</div>
                    </div>
                    <Target size={26} className="text-emerald-600" />
                  </div>
                </div>

                {/* Recent Donations Table */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="font-bold text-gray-900">Recent Donation Activity</h2>
                    <button
                      type="button"
                      onClick={() => navigate("/admin/donations/list")}
                      className="text-xs font-bold text-[#3AB000] hover:underline"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                          <th className="px-4 py-3">Ref No.</th>
                          <th className="px-4 py-3">Donor</th>
                          <th className="px-4 py-3">Purpose</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Payment Status</th>
                          <th className="px-4 py-3">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {(overview?.recentDonations || []).length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                              No donations recorded yet.
                            </td>
                          </tr>
                        ) : (
                          overview.recentDonations.map((d) => (
                            <tr key={d._id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 font-mono text-xs font-bold text-gray-800">
                                {d.donationReference}
                              </td>
                              <td className="px-4 py-3 font-semibold text-gray-900">{d.donorName}</td>
                              <td className="px-4 py-3 text-gray-600">{d.purposeSnapshot?.title || "—"}</td>
                              <td className="px-4 py-3 font-bold text-emerald-700">{formatCurrency(d.amount)}</td>
                              <td className="px-4 py-3">
                                <StatusPill status={d.paymentStatus} />
                              </td>
                              <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(d.createdAt)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ================================================================
         * TAB 2: DONATION PURPOSES MANAGEMENT
         * ==============================================================*/}
        {activeTab === "purposes" && (
          <div className="space-y-4">
            {loadingPurposes && purposes.length === 0 ? (
              <div className="bg-white p-12 rounded-xl border text-center text-gray-500">
                Loading donation purposes...
              </div>
            ) : purposes.length === 0 ? (
              <div className="bg-white p-12 rounded-xl border text-center space-y-3">
                <Target size={36} className="mx-auto text-emerald-600" />
                <div className="font-bold text-gray-800">No Donation Purposes Created Yet</div>
                <p className="text-sm text-gray-500 max-w-md mx-auto">
                  Create your first active donation campaign purpose so public visitors can contribute on the Donation Page.
                </p>
                <button
                  type="button"
                  onClick={openCreatePurposeModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3AB000] text-white text-sm font-bold"
                >
                  <Plus size={16} /> Create Donation Purpose
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {purposes.map((p) => (
                  <div
                    key={p._id}
                    className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col"
                  >
                    <div className="h-40 bg-emerald-50 relative overflow-hidden">
                      {p.image ? (
                        <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-emerald-700/40">
                          <HeartHandshake size={48} />
                        </div>
                      )}
                      <div className="absolute top-3 right-3 flex gap-1.5">
                        <StatusPill status={p.status} />
                        {p.isExpired && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700 border border-red-200">
                            EXPIRED
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col space-y-3">
                      <div>
                        <h3 className="font-extrabold text-gray-900 text-base">{p.title}</h3>
                        {p.titleHi && <div className="text-xs font-semibold text-emerald-700">{p.titleHi}</div>}
                        <p className="text-xs text-gray-600 mt-1.5 line-clamp-2">{p.description}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 bg-gray-50 p-2.5 rounded-lg text-xs">
                        <div>
                          <span className="text-gray-500 block">Collected</span>
                          <span className="font-extrabold text-emerald-700">
                            {formatCurrency(p.stats?.totalAmount || 0)}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500 block">Donors / Count</span>
                          <span className="font-bold text-gray-800">
                            {p.stats?.donorCount || 0} / {p.stats?.donationCount || 0}
                          </span>
                        </div>
                      </div>

                      <div className="text-[11px] text-gray-500 flex items-center justify-between">
                        <span>Start: {new Date(p.startDate).toLocaleDateString("en-IN")}</span>
                        <span>End: {new Date(p.endDate).toLocaleDateString("en-IN")}</span>
                      </div>

                      <div className="pt-2 border-t border-gray-100 flex flex-wrap gap-2 mt-auto">
                        <button
                          type="button"
                          onClick={() => openEditPurposeModal(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold"
                        >
                          <Edit3 size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePurposeStatus(p)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-bold ${
                            p.status === "active"
                              ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          <Power size={13} /> {p.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFilterPurposeId(p._id);
                            navigate("/admin/donations/list");
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bold"
                        >
                          <Eye size={13} /> Donations
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchiveOrDeletePurpose(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold ml-auto"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================
         * TAB 3 & 4: ALL DONATIONS & TRANSACTIONS FILTER BAR
         * ==============================================================*/}
        {(activeTab === "donations" || activeTab === "transactions") && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div className="lg:col-span-2 relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search donor, email, phone, order/payment ID..."
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm"
                />
              </div>

              <select
                value={filterSourceType}
                onChange={(e) => setFilterSourceType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white"
              >
                <option value="all">All Payment Sources</option>
                <option value="NORMAL_DONATION">Normal Donations</option>
                <option value="APPLICATION_FEE">Application Form Payments</option>
              </select>

              <select
                value={filterPurposeId}
                onChange={(e) => setFilterPurposeId(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white"
              >
                <option value="all">All Purposes</option>
                {purposes.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white"
              >
                <option value="all">All Payment Status</option>
                <option value="paid">Paid (Verified)</option>
                <option value="pending">Pending</option>
                <option value="created">Created / Initiated</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded (Exception)</option>
              </select>

              <input
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm"
                title="From Date"
              />
              <div className="flex gap-2">
                <input
                  type="date"
                  value={filterEndDate}
                  onChange={(e) => setFilterEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm"
                  title="To Date"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (activeTab === "donations") fetchDonations(1);
                    else fetchTransactions(1);
                  }}
                  className="px-3 py-2 rounded-lg bg-[#3AB000] text-white text-xs font-bold shrink-0"
                  title="Apply Filters"
                >
                  <Filter size={15} />
                </button>
              </div>
            </div>

            {activeTab === "donations" && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-4 py-3">Source &amp; Ref</th>
                        <th className="px-4 py-3">Applicant / Donor</th>
                        <th className="px-4 py-3">IDs (User / App / Txn)</th>
                        <th className="px-4 py-3">Purpose / Post</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Certificate</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {loadingDonations ? (
                        <tr>
                          <td colSpan={9} className="px-4 py-10 text-center text-gray-400">
                            Loading payments...
                          </td>
                        </tr>
                      ) : donationsList.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="px-4 py-10 text-center text-gray-400">
                            No payment records match the selected filters.
                          </td>
                        </tr>
                      ) : (
                        donationsList.map((d) => {
                          const isAppFee = d.sourceType === "APPLICATION_FEE";
                          return (
                            <tr key={`${d.sourceType || "DON"}_${d._id}`} className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 ${
                                    isAppFee
                                      ? "bg-blue-100 text-blue-800"
                                      : "bg-emerald-100 text-emerald-800"
                                  }`}
                                >
                                  {isAppFee ? "Application Fee" : "Normal Donation"}
                                </span>
                                <div className="font-mono text-xs font-bold text-gray-800">{d.donationReference}</div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-bold text-gray-900">{d.applicantName || d.donorName}</div>
                                <div className="text-xs text-gray-500">{d.donorEmail || "—"}</div>
                                <div className="text-xs text-gray-500">{d.donorPhone || "—"}</div>
                              </td>
                              <td className="px-4 py-3 font-mono text-[11px] text-gray-600 space-y-0.5">
                                {d.applicantUserId && <div>User: {d.applicantUserId.slice(-8)}</div>}
                                {d.applicationId && <div>App: {d.applicationId.slice(-8)}</div>}
                                <div>Txn: {d.transactionId || "—"}</div>
                              </td>
                              <td className="px-4 py-3 text-xs font-semibold text-gray-800">
                                {d.purposeSnapshot?.title || "—"}
                              </td>
                              <td className="px-4 py-3 font-extrabold text-emerald-700">{formatCurrency(d.amount)}</td>
                              <td className="px-4 py-3">
                                <StatusPill status={d.paymentStatus} />
                              </td>
                              <td className="px-4 py-3 text-xs">
                                {d.certificateNumber ? (
                                  <div>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold text-[10px] uppercase border border-emerald-200">
                                      <Award size={11} /> Issued
                                    </span>
                                    <div className="font-mono text-[10px] text-gray-500 mt-0.5">{d.certificateNumber}</div>
                                  </div>
                                ) : (
                                  <StatusPill status={d.certificateStatus || "not_eligible"} />
                                )}
                              </td>
                              <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(d.paymentDate || d.createdAt)}</td>
                              <td className="px-4 py-3">
                                <div className="flex flex-col gap-1.5">
                                  {!isAppFee && (
                                    <button
                                      type="button"
                                      onClick={() => openTransactionDetail(d._id)}
                                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold"
                                    >
                                      <Eye size={13} /> Details
                                    </button>
                                  )}
                                  {d.canDownloadCertificate && (
                                    <button
                                      type="button"
                                      disabled={downloadingCertUserId === d._id}
                                      onClick={() => handleDownloadApplicantCertificate(d.sourceType || "NORMAL_DONATION", d._id)}
                                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded bg-[#159447] text-white hover:bg-[#127a3b] disabled:opacity-50 text-xs font-bold"
                                    >
                                      <Download size={12} />
                                      {downloadingCertUserId === d._id ? "..." : "Certificate"}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="p-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
                  <span>
                    Total: <strong>{donationsPagination.totalCount}</strong> records (Page{" "}
                    {donationsPagination.currentPage} of {donationsPagination.totalPages})
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={donationsPagination.currentPage <= 1}
                      onClick={() => fetchDonations(donationsPagination.currentPage - 1)}
                      className="px-2.5 py-1 border rounded disabled:opacity-40"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      disabled={donationsPagination.currentPage >= donationsPagination.totalPages}
                      onClick={() => fetchDonations(donationsPagination.currentPage + 1)}
                      className="px-2.5 py-1 border rounded disabled:opacity-40"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "transactions" && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-4 py-3">Order / Payment ID</th>
                        <th className="px-4 py-3">Donor</th>
                        <th className="px-4 py-3">Purpose</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Sig / Webhook</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">View</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {loadingTx ? (
                        <tr>
                          <td colSpan={8} className="px-4 py-10 text-center text-gray-400">
                            Loading transactions...
                          </td>
                        </tr>
                      ) : transactionsList.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-4 py-10 text-center text-gray-400">
                            No transactions found.
                          </td>
                        </tr>
                      ) : (
                        transactionsList.map((tx) => (
                          <tr key={tx._id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-mono text-xs">
                              <div className="font-bold text-gray-900">{tx.razorpayOrderId}</div>
                              <div className="text-gray-500">{tx.razorpayPaymentId || "No payment ID yet"}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-gray-900">{tx.donation?.donorName || "—"}</div>
                              <div className="text-xs text-gray-500">{tx.donation?.donationReference}</div>
                            </td>
                            <td className="px-4 py-3 text-xs text-gray-700">
                              {tx.donation?.purposeSnapshot?.title || "—"}
                            </td>
                            <td className="px-4 py-3 font-extrabold text-emerald-700">{formatCurrency(tx.amount)}</td>
                            <td className="px-4 py-3">
                              <StatusPill status={tx.paymentStatus} />
                            </td>
                            <td className="px-4 py-3 text-xs space-y-1">
                              <div>Sig: <StatusPill status={tx.signatureVerificationStatus} /></div>
                              <div>WH: <StatusPill status={tx.webhookVerificationStatus} /></div>
                            </td>
                            <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(tx.createdAt)}</td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => openTransactionDetail(tx._id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold"
                              >
                                <Eye size={13} /> Inspect
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
                  <span>
                    Total: <strong>{txPagination.totalCount}</strong> transactions (Page {txPagination.currentPage} of{" "}
                    {txPagination.totalPages})
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={txPagination.currentPage <= 1}
                      onClick={() => fetchTransactions(txPagination.currentPage - 1)}
                      className="px-2.5 py-1 border rounded disabled:opacity-40"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      disabled={txPagination.currentPage >= txPagination.totalPages}
                      onClick={() => fetchTransactions(txPagination.currentPage + 1)}
                      className="px-2.5 py-1 border rounded disabled:opacity-40"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================
         * TAB 5: ANALYTICS CHARTS (Recharts)
         * ==============================================================*/}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-200">
              <div className="font-bold text-gray-900">Donation Collection & Distribution Analytics</div>
              <select
                value={analyticsYear}
                onChange={(e) => setAnalyticsYear(Number(e.target.value))}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-semibold"
              >
                {[0, 1, 2].map((offset) => {
                  const y = new Date().getFullYear() - offset;
                  return (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  );
                })}
              </select>
            </div>

            {loadingAnalytics && !analytics ? (
              <div className="bg-white p-12 rounded-xl border text-center text-gray-500">
                Calculating real-time analytics...
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Purpose-wise Pie Chart */}
                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-900 mb-4">Purpose-Wise Verified Collection (₹)</h3>
                    {(analytics?.purposeBreakdown || []).length === 0 ? (
                      <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
                        No verified purpose collections yet.
                      </div>
                    ) : (
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={analytics.purposeBreakdown}
                              dataKey="totalAmount"
                              nameKey="purposeTitle"
                              cx="50%"
                              cy="50%"
                              outerRadius={95}
                              label={({ name, value }) => `${name}: ₹${value}`}
                            >
                              {analytics.purposeBreakdown.map((_, idx) => (
                                <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(v) => formatCurrency(v)} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  {/* Transaction Status Distribution */}
                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-900 mb-4">Transaction Status Distribution</h3>
                    {(analytics?.transactionDistribution || []).every((x) => x.value === 0) ? (
                      <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
                        No payment attempts recorded yet.
                      </div>
                    ) : (
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={analytics.transactionDistribution}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={95}
                              label
                            >
                              {analytics.transactionDistribution.map((entry, idx) => (
                                <Cell key={idx} fill={entry.color || PIE_COLORS[idx % PIE_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                </div>

                {/* Monthly Collection Bar Chart */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <h3 className="font-bold text-gray-900 mb-4">Monthly Verified Collection ({analyticsYear})</h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics?.monthlyCollection || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(v) => formatCurrency(v)} />
                        <Bar dataKey="amount" name="Collection (₹)" fill="#15803D" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Date-wise Collection Line Chart + Purpose Donor Table */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-900 mb-4">Date-Wise Collection (Last 30 Days)</h3>
                    {(analytics?.dailyCollection || []).length === 0 ? (
                      <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
                        No verified donations in the last 30 days.
                      </div>
                    ) : (
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={analytics.dailyCollection}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip formatter={(v) => formatCurrency(v)} />
                            <Line type="monotone" dataKey="amount" name="Amount (₹)" stroke="#CA8A04" strokeWidth={2.5} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-900 mb-4">Purpose-Wise Donor Count</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                          <tr>
                            <th className="px-3 py-2">Purpose</th>
                            <th className="px-3 py-2">Unique Donors</th>
                            <th className="px-3 py-2">Donations</th>
                            <th className="px-3 py-2">Total Verified</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {(analytics?.purposeBreakdown || []).length === 0 ? (
                            <tr>
                              <td colSpan={4} className="px-3 py-8 text-center text-gray-400">
                                No data available
                              </td>
                            </tr>
                          ) : (
                            analytics.purposeBreakdown.map((row) => (
                              <tr key={String(row._id)}>
                                <td className="px-3 py-2.5 font-semibold text-gray-900">{row.purposeTitle}</td>
                                <td className="px-3 py-2.5 font-bold">{row.donorCount}</td>
                                <td className="px-3 py-2.5">{row.donationCount}</td>
                                <td className="px-3 py-2.5 font-extrabold text-emerald-700">
                                  {formatCurrency(row.totalAmount)}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ================================================================
         * MODAL: CREATE / EDIT PURPOSE
         * ==============================================================*/}
        {purposeModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-8">
              <div className="px-6 py-4 bg-[#3AB000] text-white flex items-center justify-between">
                <h3 className="font-extrabold text-lg">
                  {editingPurpose ? "Edit Donation Purpose" : "Create New Donation Purpose"}
                </h3>
                <button type="button" onClick={() => setPurposeModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSavePurpose} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Title (English) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={purposeForm.title}
                      onChange={(e) => setPurposeForm((p) => ({ ...p, title: e.target.value }))}
                      placeholder="e.g. Rural Health Camp Support"
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Title (Hindi - Optional)
                    </label>
                    <input
                      type="text"
                      value={purposeForm.titleHi}
                      onChange={(e) => setPurposeForm((p) => ({ ...p, titleHi: e.target.value }))}
                      placeholder="जैसे ग्रामीण स्वास्थ्य शिविर सहयोग"
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Description (English) <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={purposeForm.description}
                      onChange={(e) => setPurposeForm((p) => ({ ...p, description: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Description (Hindi - Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={purposeForm.descriptionHi}
                      onChange={(e) => setPurposeForm((p) => ({ ...p, descriptionHi: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>

                {/* Campaign Image Upload */}
                <div className="border rounded-xl p-3 bg-gray-50 space-y-2">
                  <label className="block text-xs font-bold text-gray-700">Campaign Image (JPEG/PNG/WEBP, max 5MB)</label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-300 text-xs font-bold cursor-pointer hover:bg-gray-100">
                      <Upload size={14} />
                      <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleImageFileUpload} />
                    </label>
                    <input
                      type="text"
                      value={purposeForm.image}
                      onChange={(e) => setPurposeForm((p) => ({ ...p, image: e.target.value }))}
                      placeholder="Or paste image URL..."
                      className="flex-1 min-w-[200px] px-3 py-1.5 border rounded-lg text-xs bg-white"
                    />
                  </div>
                  {purposeForm.image && (
                    <img src={purposeForm.image} alt="Preview" className="h-24 w-40 object-cover rounded-lg border" />
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={purposeForm.startDate}
                      onChange={(e) => setPurposeForm((p) => ({ ...p, startDate: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={purposeForm.endDate}
                      onChange={(e) => setPurposeForm((p) => ({ ...p, endDate: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Status</label>
                    <select
                      value={purposeForm.status}
                      onChange={(e) => setPurposeForm((p) => ({ ...p, status: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-lg text-sm bg-white"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setPurposeModalOpen(false)}
                    className="px-4 py-2 rounded-lg border text-sm font-bold text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingPurpose || uploadingImage}
                    className="px-5 py-2 rounded-lg bg-[#3AB000] hover:bg-[#2d8a00] text-white text-sm font-bold disabled:opacity-50"
                  >
                    {savingPurpose ? "Saving..." : editingPurpose ? "Update Purpose" : "Create Purpose"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================================================================
         * MODAL: TRANSACTION & DONOR DETAIL + RECONCILE + AUDITABLE EXCEPTION
         * ==============================================================*/}
        {detailModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-8">
              <div className="px-6 py-4 bg-gray-900 text-white flex items-center justify-between">
                <h3 className="font-extrabold text-base sm:text-lg">
                  Donation & Transaction Details
                </h3>
                <button type="button" onClick={() => setDetailModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              {loadingDetail || !detailData ? (
                <div className="p-10 text-center text-gray-500">Loading transaction details...</div>
              ) : (
                <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border">
                    <div>
                      <div className="text-xs text-gray-500">Donation Reference</div>
                      <div className="font-mono font-bold text-gray-900">
                        {detailData.donation?.donationReference}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Verified Amount & Status</div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-emerald-700 text-base">
                          {formatCurrency(detailData.donation?.amount)}
                        </span>
                        <StatusPill status={detailData.donation?.paymentStatus} />
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Donor Name</div>
                      <div className="font-bold text-gray-900">{detailData.donation?.donorName}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Email / Phone</div>
                      <div className="text-gray-800">{detailData.donation?.donorEmail}</div>
                      <div className="text-gray-600 text-xs">{detailData.donation?.donorPhone}</div>
                    </div>
                    <div className="sm:col-span-2">
                      <div className="text-xs text-gray-500">Permanent Address</div>
                      <div className="text-gray-800">{detailData.donation?.permanentAddress}</div>
                    </div>
                    <div className="sm:col-span-2">
                      <div className="text-xs text-gray-500">Purpose Snapshot (Preserved History)</div>
                      <div className="font-bold text-emerald-800">
                        {detailData.donation?.purposeSnapshot?.title}
                      </div>
                    </div>
                  </div>

                  {/* Payment Attempts */}
                  <div>
                    <h4 className="font-bold text-gray-900 mb-2">Gateway Payment Attempts</h4>
                    <div className="space-y-2">
                      {(detailData.allAttempts || []).map((att) => (
                        <div key={att._id} className="p-3 rounded-lg border bg-white text-xs space-y-1">
                          <div className="flex flex-wrap justify-between gap-2">
                            <span className="font-mono font-bold">Order: {att.razorpayOrderId}</span>
                            <StatusPill status={att.paymentStatus} />
                          </div>
                          <div>Payment ID: <span className="font-mono">{att.razorpayPaymentId || "—"}</span></div>
                          <div className="flex flex-wrap gap-3 text-gray-600">
                            <span>Method: {att.paymentMethod || "—"}</span>
                            <span>Sig: {att.signatureVerificationStatus}</span>
                            <span>Webhook: {att.webhookVerificationStatus}</span>
                            <span>Mode: {att.isTestMode ? "Test" : "Live"}</span>
                          </div>
                          {att.failureReason && (
                            <div className="text-red-600 font-semibold">Reason: {att.failureReason}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons: Reconcile or Record Auditable Exception */}
                  <div className="flex flex-wrap gap-3 pt-2 border-t">
                    {["created", "pending", "failed"].includes(detailData.donation?.paymentStatus) && (
                      <button
                        type="button"
                        disabled={reconciling}
                        onClick={() => handleReconcileDonation(detailData.donation._id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                      >
                        <RefreshCw size={14} />
                        {reconciling ? "Checking Razorpay..." : "Reconcile via Razorpay API"}
                      </button>
                    )}

                    {(role === "admin" || role === "superadmin") && (
                      <button
                        type="button"
                        onClick={() => setExceptionOpen((s) => !s)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-purple-300 bg-purple-50 text-purple-800 text-xs font-bold"
                      >
                        <FileWarning size={14} />
                        {exceptionOpen ? "Hide Exception Form" : "Record Auditable Exception"}
                      </button>
                    )}
                  </div>

                  {/* Auditable Exception Form (Phase 8) */}
                  {exceptionOpen && (
                    <form onSubmit={handleSubmitException} className="p-4 rounded-xl bg-purple-50 border border-purple-200 space-y-3">
                      <div className="text-xs font-bold text-purple-900">
                        Auditable Exception Process (Legal Refund / Duplicate Charge / Gateway Correction)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <select
                          value={exceptionForm.exceptionType}
                          onChange={(e) => setExceptionForm((f) => ({ ...f, exceptionType: e.target.value }))}
                          className="px-3 py-2 border rounded-lg text-xs bg-white"
                        >
                          <option value="duplicate_charge">Duplicate Charge</option>
                          <option value="gateway_correction">Gateway Technical Correction</option>
                          <option value="legal_refund">Legally Required Refund</option>
                        </select>
                        <input
                          type="text"
                          value={exceptionForm.gatewayReference}
                          onChange={(e) => setExceptionForm((f) => ({ ...f, gatewayReference: e.target.value }))}
                          placeholder="Gateway Refund / Ticket Ref (Optional)"
                          className="px-3 py-2 border rounded-lg text-xs bg-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        required
                        value={exceptionForm.reason}
                        onChange={(e) => setExceptionForm((f) => ({ ...f, reason: e.target.value }))}
                        placeholder="Detailed mandatory written reason for audit log..."
                        className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                      />
                      <label className="flex items-center gap-2 text-xs font-semibold text-purple-900">
                        <input
                          type="checkbox"
                          checked={exceptionForm.markRefunded}
                          onChange={(e) => setExceptionForm((f) => ({ ...f, markRefunded: e.target.checked }))}
                        />
                        Mark Donation Status as Exception Refunded
                      </label>
                      <button
                        type="submit"
                        disabled={savingException}
                        className="px-4 py-1.5 rounded-lg bg-purple-700 text-white text-xs font-bold"
                      >
                        {savingException ? "Saving Audit Record..." : "Save Exception Record"}
                      </button>
                    </form>
                  )}

                  {/* Recorded Exceptions History */}
                  {(detailData.donation?.exceptionRecords || []).length > 0 && (
                    <div>
                      <h4 className="font-bold text-gray-900 mb-2">Exception History</h4>
                      <div className="space-y-2">
                        {detailData.donation.exceptionRecords.map((ex, i) => (
                          <div key={i} className="p-2.5 rounded-lg bg-purple-50 border border-purple-200 text-xs">
                            <div className="font-bold uppercase text-purple-900">{ex.exceptionType}</div>
                            <div className="text-gray-700 mt-0.5">{ex.reason}</div>
                            <div className="text-gray-500 mt-1">
                              By: {ex.recordedByEmail || "Admin"} • {formatDateTime(ex.recordedAt)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
         * MODAL: AUDIT LOGS
         * ==============================================================*/}
        {auditModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden">
              <div className="px-6 py-4 bg-gray-900 text-white flex items-center justify-between">
                <h3 className="font-extrabold">Donation System Audit Trail</h3>
                <button type="button" onClick={() => setAuditModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="p-4 max-h-[70vh] overflow-y-auto divide-y divide-gray-100 text-xs">
                {auditLogs.length === 0 ? (
                  <div className="py-10 text-center text-gray-400">No audit entries yet.</div>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log._id} className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <div>
                        <span className="font-bold text-emerald-800">{log.action}</span>{" "}
                        <span className="text-gray-500">({log.entityType})</span>
                        <div className="text-gray-600">
                          Actor: {log.actorRole} {log.actorEmail ? `(${log.actorEmail})` : ""}
                        </div>
                      </div>
                      <div className="text-gray-400 shrink-0">{formatDateTime(log.createdAt)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DonationManagement;

