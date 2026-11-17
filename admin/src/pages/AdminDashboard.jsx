import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { dashboardAPI } from "../utils/api";
import ScrollerCarousel from "../components/Scroller/ScrollerCarousel";
import {
  Users,
  FileText,
  Briefcase,
  Settings,
  PlusCircle,
  Eye,
  Edit,
  TrendingUp,
  Calendar,
  Clock,
  ArrowRight,
  CreditCard,
  BarChart3,
  Activity,
  CheckCircle,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ShieldCheck,
  Building2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await dashboardAPI.getStats();
        if (response.success && response.data) {
          setDashboardData(response.data);
        }
      } catch (err) {
        setError(err.message || "Failed to load dashboard data");
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Format stats for display - Preserving exact original scale
  const stats = dashboardData
    ? [
        {
          title: "Total Applications",
          value: Math.floor(dashboardData.stats.totalApplications / 10).toLocaleString(),
          change: `+${dashboardData.stats.todayChange}%`,
          isPositive: true,
          icon: FileText,
          iconBg: "bg-blue-50",
          iconColor: "text-[#1762B5]",
          badgeBg: "bg-blue-50 text-[#1762B5] border border-blue-200",
          link: "/application-form",
        },
        {
          title: "Applications Today",
          value: Math.floor(dashboardData.stats.applicationsToday / 10).toString(),
          change: `+${dashboardData.stats.todayChange}%`,
          isPositive: parseInt(dashboardData.stats.todayChange) >= 0,
          icon: TrendingUp,
          iconBg: "bg-emerald-50",
          iconColor: "text-[#159447]",
          badgeBg: "bg-emerald-50 text-[#159447] border border-emerald-200",
          link: "/application-form",
        },
        {
          title: "Active Job Postings",
          value: dashboardData.stats.activeJobPostings.toString(),
          change: "Live Vacancies",
          isPositive: true,
          icon: Briefcase,
          iconBg: "bg-amber-50",
          iconColor: "text-[#F28C16]",
          badgeBg: "bg-amber-50 text-[#F28C16] border border-amber-200",
          link: "/job-postings",
        },
        {
          title: "Paid Applications",
          value: Math.floor((dashboardData.stats.totalPaidApplications || 0) / 10).toLocaleString(),
          change: "Fee Settled",
          isPositive: true,
          icon: CheckCircle2,
          iconBg: "bg-teal-50",
          iconColor: "text-[#0f766e]",
          badgeBg: "bg-teal-50 text-[#0f766e] border border-teal-200",
          link: "/application-form",
        },
      ]
    : [];

  const enrollmentData = dashboardData?.enrollmentData || [];
  const recentApplicants = dashboardData?.recentApplications || [];

  // Quick Actions - Preserving exact original dimensions (p-6, w-12 h-12 icon box, text-lg font-bold)
  const quickActions = [
    {
      title: "Add Job Posting",
      description: "Create a new role vacancy",
      icon: PlusCircle,
      iconBg: "bg-emerald-50",
      iconColor: "text-[#159447]",
      action: () => {
        const event = new CustomEvent("openJobPostingModal");
        window.dispatchEvent(event);
        navigate("/job-postings");
      },
    },
    {
      title: "View Applications",
      description: "Manage candidate pipeline",
      icon: Eye,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1762B5]",
      action: () => navigate("/application-form"),
    },
    {
      title: "Payment Settings",
      description: "Razorpay credentials & sync",
      icon: CreditCard,
      iconBg: "bg-amber-50",
      iconColor: "text-[#F28C16]",
      action: () => navigate("/settings"),
    },
    {
      title: "Manage Settings",
      description: "Configure system settings",
      icon: Settings,
      iconBg: "bg-slate-100",
      iconColor: "text-[#172033]",
      action: () => navigate("/settings"),
    },
  ];

  // Status distribution for pie chart
  const pieColors = ["#159447", "#F28C16", "#1762B5", "#D92D32", "#6366f1"];
  const categoryData = dashboardData?.statusDistribution
    ? Object.entries(dashboardData.statusDistribution)
        .map(([name, value], index) => {
          return {
            name: name || "Pending",
            value: Math.floor(value / 10),
            color: pieColors[index % pieColors.length],
          };
        })
        .filter((item) => item.value > 0)
    : [];

  // District distribution
  const districtData = dashboardData?.districtDistribution
    ? dashboardData.districtDistribution.map((item) => ({
        district: item._id || "Unknown",
        count: item.count,
      }))
    : [];

  // Loading state - Preserving exact original size & layout
  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-[#F7F9FC] p-6">
          <div className="max-w-[99rem] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl shadow-sm p-6 border border-[#E6EAF0] animate-pulse"
                >
                  <div className="h-8 bg-gray-100 rounded mb-4"></div>
                  <div className="h-12 bg-gray-100 rounded"></div>
                </div>
              ))}
            </div>
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#159447]"></div>
              <p className="mt-4 text-gray-600 font-medium">Loading dashboard...</p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Error state - Preserving exact original layout
  if (error) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-[#F7F9FC] p-6">
          <div className="max-w-[99rem] mx-auto">
            <div className="text-center py-12 bg-white rounded-xl border border-[#E6EAF0] shadow-sm p-8">
              <AlertCircle className="w-16 h-16 text-[#D92D32] mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-[#172033] mb-2">
                Failed to Load Dashboard
              </h2>
              <p className="text-gray-600 mb-6">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="bg-[#159447] text-white px-6 py-2.5 rounded-lg hover:bg-[#117a3a] font-semibold transition-colors shadow-sm"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activePath="/admin/dashboard">
      <div className="min-h-screen bg-[#F7F9FC] p-6">
        <div className="max-w-[99rem] mx-auto">
          {/* Scroller Carousel */}
          <ScrollerCarousel />

          {/* Executive Header Banner - Preserving exact original size */}
          <div className="mb-6 bg-white rounded-xl border border-[#E6EAF0] p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#159447] via-[#F28C16] to-[#1762B5]" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-[#172033] mb-1">
                  Admin Dashboard
                </h1>
                <p className="text-gray-600 text-sm">
                  Manage applications, job postings, candidate evaluations, and system settings
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/job-postings")}
                  className="px-5 py-2.5 bg-[#159447] hover:bg-[#117a3a] text-white text-sm font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Post Vacancy</span>
                </button>
              </div>
            </div>
          </div>

          {/* Stats Cards - Preserving exact original scale: p-6, text-3xl font-bold */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  onClick={() => stat.link && navigate(stat.link)}
                  className="bg-white rounded-xl shadow-sm p-6 hover:shadow-lg transition-all duration-300 border border-[#E6EAF0] cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`${stat.iconBg} p-3 rounded-xl border border-[#E6EAF0] group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                    </div>
                    <span
                      className={`flex items-center text-xs font-semibold px-2.5 py-1 rounded-full ${stat.badgeBg}`}
                    >
                      {stat.change}
                    </span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">
                    {stat.title}
                  </h3>
                  <p className="text-3xl font-bold text-[#172033]">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Quick Actions - Preserving exact original scale: p-6, w-12 h-12 icon, text-lg font-bold */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#172033] mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <button
                    key={index}
                    onClick={action.action}
                    className="bg-white rounded-xl p-6 text-left hover:shadow-lg transition-all duration-300 border border-[#E6EAF0] hover:border-emerald-300 group shadow-sm"
                  >
                    <div className={`w-12 h-12 rounded-xl ${action.iconBg} border border-[#E6EAF0] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className={`w-6 h-6 ${action.iconColor}`} />
                    </div>
                    <h3 className="text-lg font-bold text-[#172033] mb-1 group-hover:text-[#159447] transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-sm text-gray-600">{action.description}</p>
                    <ArrowRight className="w-5 h-5 text-gray-400 mt-3 group-hover:translate-x-1 group-hover:text-[#159447] transition-all" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Charts Row - Preserving exact original height={280} and p-6 container */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            {/* Application Growth Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-[#E6EAF0]">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-[#172033] mb-1">
                  Application Growth
                </h2>
                <p className="text-sm text-gray-600">
                  Monthly candidate registration trends
                </p>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={enrollmentData.length > 0 ? enrollmentData : [{ month: "No Data", applicants: 0 }]}>
                  <defs>
                    <linearGradient id="brandGreenGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#159447" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#159447" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F3F7" />
                  <XAxis
                    dataKey="month"
                    stroke="#9ca3af"
                    style={{ fontSize: "12px" }}
                  />
                  <YAxis stroke="#9ca3af" style={{ fontSize: "12px" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #E6EAF0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="applicants"
                    stroke="#159447"
                    strokeWidth={3}
                    fill="url(#brandGreenGrad)"
                    dot={{ fill: "#159447", r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Status Distribution Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-[#E6EAF0]">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-[#172033] mb-1">
                  Payment Status Distribution
                </h2>
                <p className="text-sm text-gray-600">
                  Distribution of candidate fee payments
                </p>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={categoryData.length > 0 ? categoryData : [{ name: "No Data", value: 1, color: "#E6EAF0" }]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name.toUpperCase()}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={90}
                    dataKey="value"
                  >
                    {(categoryData.length > 0 ? categoryData : [{ name: "No Data", value: 1, color: "#E6EAF0" }]).map((entry, index) => {
                      let fillColor = entry.color;
                      const status = (entry.name || "").toLowerCase();
                      if (status === 'paid') fillColor = '#159447';
                      if (status === 'pending') fillColor = '#F28C16';
                      if (status === 'failed') fillColor = '#D92D32';
                      
                      return <Cell key={`cell-${index}`} fill={fillColor} />;
                    })}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #E6EAF0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Payment Management Section - Preserving exact original scale */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-[#E6EAF0] mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#1762B5]">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#172033]">
                    Payment Gateway Management
                  </h2>
                  <p className="text-sm text-gray-600">
                    Manage Razorpay payment gateway credentials & disbursal state
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate("/settings")}
                className="flex items-center gap-2 px-4 py-2 bg-[#159447] hover:bg-[#117a3a] text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
              >
                <Settings className="w-4 h-4" />
                <span>Manage Credentials</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-[#F7F9FC] rounded-xl border border-[#E6EAF0]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    Payment Gateway
                  </span>
                  <CheckCircle className="w-5 h-5 text-[#159447]" />
                </div>
                <p className="text-2xl font-bold text-[#172033]">Razorpay</p>
                <p className="text-xs text-gray-600 mt-1">
                  Payment processing enabled
                </p>
              </div>

              <div className="p-4 bg-[#F7F9FC] rounded-xl border border-[#E6EAF0]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    Gateway Status
                  </span>
                  <AlertCircle className="w-5 h-5 text-[#F28C16]" />
                </div>
                <p className="text-2xl font-bold text-[#172033]">Active</p>
                <p className="text-xs text-gray-600 mt-1">
                  Webhook listening & collection enabled
                </p>
              </div>

              <div className="p-4 bg-[#F7F9FC] rounded-xl border border-[#E6EAF0]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    Quick Actions
                  </span>
                  <ArrowRight className="w-5 h-5 text-[#1762B5]" />
                </div>
                <button
                  onClick={() => navigate("/settings")}
                  className="text-sm font-semibold text-[#1762B5] hover:underline"
                >
                  Configure Settings →
                </button>
                <p className="text-xs text-gray-600 mt-1">
                  Update credentials & preferences
                </p>
              </div>
            </div>
          </div>

          {/* District Distribution & Recent Applications - Preserving exact original scale */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            {/* District Distribution */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-[#E6EAF0]">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-[#172033] mb-1">
                  District Distribution
                </h2>
                <p className="text-sm text-gray-600">
                  Applications by native district
                </p>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={districtData.length > 0 ? districtData : [{ district: "No Data", count: 0 }]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F3F7" />
                  <XAxis
                    dataKey="district"
                    stroke="#9ca3af"
                    style={{ fontSize: "12px" }}
                  />
                  <YAxis stroke="#9ca3af" style={{ fontSize: "12px" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #E6EAF0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Bar dataKey="count" fill="#1762B5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Recent Applications */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-[#E6EAF0]">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-xl font-bold text-[#172033] mb-1">
                    Recent Applications
                  </h2>
                  <p className="text-sm text-gray-600">
                    Latest submissions received
                  </p>
                </div>
                <button
                  onClick={() => navigate("/application-form")}
                  className="text-[#159447] text-sm font-semibold hover:text-[#117a3a] inline-flex items-center gap-1"
                >
                  View All →
                </button>
              </div>
              <div className="space-y-3">
                {recentApplicants.length > 0 ? (
                  recentApplicants.slice(0, 5).map((app) => (
                    <div
                      key={app.id}
                      onClick={() => navigate(`/applications/view/${app.id}`)}
                      className="flex items-center justify-between p-3 rounded-xl border border-[#E6EAF0] hover:bg-[#F7F9FC] cursor-pointer transition-colors shadow-2xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1762B5]">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#172033]">
                            {app.name}
                          </p>
                          <p className="text-xs text-gray-600">{app.district || "District Unassigned"}</p>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                          app.paymentStatus === "paid"
                            ? "bg-emerald-50 text-[#159447] border border-emerald-200"
                            : app.paymentStatus === "pending"
                              ? "bg-amber-50 text-[#F28C16] border border-amber-200"
                              : "bg-rose-50 text-[#D92D32] border border-rose-200"
                        }`}
                      >
                        {app.paymentStatus || "Pending"}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No recent applications recorded
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
