import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import GlobalLoader from "../components/GlobalLoader";
import {
  FileText,
  ArrowRight,
  PlusCircle,
  CheckCircle,
  XCircle,
  AlertCircle,
  Users,
  ClipboardList,
  TrendingUp,
  Calendar,
  Eye,
  Bell,
  Briefcase,
  BookOpen,
  UserCheck,
  Award,
  CheckCircle2,
  ChevronRight,
  Loader2,
  HeartHandshake,
  Zap,
  LayoutGrid,
  UploadCloud,
  BarChart3,
} from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { dashboardAPI, applicationsAPI, notificationsAPI, createPaperAPI, noticesAPI } from "../utils/api";
import ScrollerCarousel from "../components/Scroller/ScrollerCarousel";

const BRAND_GREEN = "#159447";
const BRAND_BLUE = "#1762B5";
const BRAND_SAFFRON = "#F28C16";
const BRAND_RED = "#D92D32";

export default function ApplicantDashboard() {
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const navigate = useNavigate();
  const { identifier } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [recentApplications, setRecentApplications] = useState([]);
  const [appsPage, setAppsPage] = useState(1);
  const [appsPagination, setAppsPagination] = useState({ total: 0, page: 1, limit: 6, pages: 1 });
  const [appsLoading, setAppsLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [assignedTests, setAssignedTests] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch dashboard stats
        const statsResponse = await dashboardAPI.getStats();
        if (statsResponse.success && statsResponse.data) {
          setDashboardData(statsResponse.data);
        }

        // Fetch assigned tests
        try {
          const testsResponse = await createPaperAPI.getAssigned();
          if (testsResponse.success && testsResponse.data) {
            setAssignedTests(testsResponse.data.tests || []);
          }
        } catch (err) {
          console.error("Error fetching assigned tests:", err);
        }

        // Fetch paginated applications (page 1 initially)
        const appsResponse = await applicationsAPI.getAll({ page: 1, limit: 6 });
        if (appsResponse.success && appsResponse.data) {
          const transformed = appsResponse.data.applications.map((app) => ({
            id: app._id,
            applicationNumber: app.applicationNumber || null,
            candidateName: app.candidateName,
            district: app.district,
            status: app.status || "Pending",
            paymentStatus: app.paymentStatus || "pending",
            createdAt: app.createdAt,
            jobPosting: app.jobPostingId
              ? app.jobPostingId.post?.en || app.jobPostingId.post || app.jobPostingId.title || "General"
              : "General",
            jobPostingId: app.jobPostingId?._id || app.jobPostingId,
          }));
          setRecentApplications(transformed);
          if (appsResponse.data.pagination) {
            setAppsPagination(appsResponse.data.pagination);
          }
        }

        // Fetch notifications and notices
        try {
          const [notifResponse, noticesResponse] = await Promise.all([
            notificationsAPI.getAll(true),
            noticesAPI.getAll(true)
          ]);

          let combined = [];

          if (notifResponse.success && notifResponse.data) {
            const notifs = (notifResponse.data.notifications || notifResponse.data || []).map(n => ({
              ...n,
              type: 'notification',
              displayTitle: n.title,
              displayLink: n.url || n.link
            }));
            combined = [...combined, ...notifs];
          }

          if (noticesResponse.success && noticesResponse.data) {
            const notices = (noticesResponse.data.notices || noticesResponse.data || []).map(n => ({
              ...n,
              type: 'notice',
              displayTitle: n.noticeEnglish && n.noticeHindi
                ? `${n.noticeEnglish} / ${n.noticeHindi}`
                : (n.noticeEnglish || n.noticeHindi || n.importantNotice),
              displayLink: null
            }));
            combined = [...combined, ...notices];
          }

          combined.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          setNotifications(combined);
        } catch (err) {
          console.error("Error fetching notifications/notices:", err);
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

  // Application flow stages - Preserving exact original structure
  const applicationFlow = [
    {
      stage: "Application Fill",
      icon: FileText,
      description: "Submit your application form",
      color: "bg-[#1762B5]",
      lightColor: "bg-blue-50",
      textColor: "text-[#1762B5]",
    },
    {
      stage: "Exam",
      icon: BookOpen,
      description: "Complete the assessment exam",
      color: "bg-[#159447]",
      lightColor: "bg-emerald-50",
      textColor: "text-[#159447]",
    },
    {
      stage: "MoU",
      icon: ClipboardList,
      description: "MoU verification",
      color: "bg-[#159447]",
      lightColor: "bg-emerald-50",
      textColor: "text-[#159447]",
    },
    {
      stage: "Employment",
      icon: Award,
      description: "Final employment",
      color: "bg-[#172033]",
      lightColor: "bg-slate-100",
      textColor: "text-[#172033]",
    },
  ];

  // Loading state - Preserving exact original size
  if (loading) {
    return (
      <DashboardLayout>
        <GlobalLoader visible message="Loading dashboard..." />
      </DashboardLayout>
    );
  }

  const handleAppsPageChange = async (nextPage) => {
    if (nextPage < 1 || nextPage > (appsPagination.pages || 1) || nextPage === appsPage) return;
    setAppsLoading(true);
    try {
      const appsResponse = await applicationsAPI.getAll({ page: nextPage, limit: 6 });
      if (appsResponse.success && appsResponse.data) {
        const transformed = appsResponse.data.applications.map((app) => ({
          id: app._id,
          applicationNumber: app.applicationNumber || null,
          candidateName: app.candidateName,
          district: app.district,
          status: app.status || "Pending",
          paymentStatus: app.paymentStatus || "pending",
          createdAt: app.createdAt,
          jobPosting: app.jobPostingId
            ? app.jobPostingId.post?.en || app.jobPostingId.post || app.jobPostingId.title || "General"
            : "General",
          jobPostingId: app.jobPostingId?._id || app.jobPostingId,
        }));
        setRecentApplications(transformed);
        setAppsPage(nextPage);
        if (appsResponse.data.pagination) {
          setAppsPagination(appsResponse.data.pagination);
        }
      }
    } catch (err) {
      console.error("Error fetching applications page:", err);
    } finally {
      setAppsLoading(false);
    }
  };

  // Error state - Preserving exact original size
  if (error) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-[#F7F9FC] p-4">
          <div className="max-w-[99rem] mx-auto">
            <div className="text-center py-12 bg-white rounded-2xl border border-[#E6EAF0] shadow-sm p-8">
              <AlertCircle className="w-16 h-16 text-[#D92D32] mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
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
    <DashboardLayout>
      <div className="min-h-screen bg-[#F7F9FC] p-4 sm:p-6">
        <div className="max-w-[99rem] mx-auto space-y-6">
          {/* Scroller Carousel */}
          <ScrollerCarousel />

          {/* Welcome Header */}
          <div className="bg-gradient-to-r from-white via-[#F6FDF7] to-[#E6F7E9] border border-[#CFEBD3] rounded-2xl px-5 py-4 sm:px-6 sm:py-5 shadow-sm relative overflow-hidden flex items-center justify-between gap-4">
            {/* Subtle soft-green curved backdrop */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 120"
              preserveAspectRatio="none"
              className="pointer-events-none absolute right-0 top-0 h-full w-2/3 opacity-60"
            >
              <path
                d="M120 120 C190 40, 290 10, 400 0 L400 120 Z"
                fill="#DCFCE7"
              />
            </svg>

            <div className="flex items-center gap-4 relative z-10 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] flex items-center justify-center shrink-0 shadow-xs">
                <LayoutGrid className="w-6 h-6 sm:w-7 sm:h-7 text-[#16A34A]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B4619] tracking-tight">
                  Applicant Dashboard
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-snug">
                  Welcome{identifier ? `, ${identifier}` : ""}! Track your applications, scheduled exams, and career opportunities.
                </p>
                <div className="mt-2.5 flex items-center gap-1" aria-hidden="true">
                  <span className="h-1 w-10 rounded-full bg-[#16A34A]" />
                  <span className="h-1 w-10 rounded-full bg-[#F59E0B]" />
                </div>
              </div>
            </div>

            {/* Right Healthcare Illustration: Clipboard, Medical Shield & Green Leaves */}
            <div className="hidden sm:flex items-center justify-end relative z-10 shrink-0 pr-1" aria-hidden="true">
              <svg width="142" height="94" viewBox="0 0 142 94" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Left leaves */}
                <path d="M24 84 C12 72, 10 54, 22 44 C30 56, 32 72, 24 84 Z" fill="#22C55E" opacity="0.85" />
                <path d="M32 86 C16 80, 8 68, 10 56 C22 60, 30 72, 32 86 Z" fill="#16A34A" opacity="0.75" />
                {/* Right leaves */}
                <path d="M114 82 C126 70, 128 50, 118 38 C108 50, 106 68, 114 82 Z" fill="#22C55E" opacity="0.85" />
                <path d="M118 84 C132 78, 138 66, 134 54 C122 58, 116 70, 118 84 Z" fill="#16A34A" opacity="0.75" />

                {/* Tilted Clipboard */}
                <g transform="rotate(8 72 48)">
                  <rect x="42" y="12" width="54" height="72" rx="7" fill="#1E4E68" />
                  <rect x="46" y="16" width="46" height="64" rx="4" fill="#FFFFFF" />
                  {/* Clip */}
                  <rect x="59" y="8" width="20" height="9" rx="3.5" fill="#153B50" />
                  <circle cx="69" cy="11.5" r="1.8" fill="#BAE6FD" />
                  {/* Checklist Rows */}
                  <rect x="52" y="25" width="9" height="9" rx="2" fill="#DCFCE7" stroke="#22C55E" strokeWidth="1.4" />
                  <path d="M54.5 29.5 L56.5 31.5 L59.5 27.5" stroke="#15803D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  <rect x="65" y="27.5" width="21" height="3" rx="1.5" fill="#CBD5E1" />

                  <rect x="52" y="40" width="9" height="9" rx="2" fill="#DCFCE7" stroke="#22C55E" strokeWidth="1.4" />
                  <path d="M54.5 44.5 L56.5 46.5 L59.5 42.5" stroke="#15803D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  <rect x="65" y="42.5" width="18" height="3" rx="1.5" fill="#CBD5E1" />

                  <rect x="52" y="55" width="9" height="9" rx="2" fill="#DCFCE7" stroke="#22C55E" strokeWidth="1.4" />
                  <path d="M54.5 59.5 L56.5 61.5 L59.5 57.5" stroke="#15803D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  <rect x="65" y="57.5" width="16" height="3" rx="1.5" fill="#CBD5E1" />
                </g>

                {/* Medical Shield */}
                <path
                  d="M104 38 L124 44.5 V60.5 C124 72.5 115.5 82 104 86.5 C92.5 82 84 72.5 84 60.5 V44.5 L104 38 Z"
                  fill="#16A34A"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <path
                  d="M104 42 L120 47.2 V60.2 C120 70 113.2 77.8 104 81.8 C94.8 77.8 88 70 88 60.2 V47.2 L104 42 Z"
                  fill="#22C55E"
                />
                {/* White Medical Cross */}
                <rect x="101" y="52.5" width="6" height="17" rx="1.5" fill="#FFFFFF" />
                <rect x="95.5" y="58" width="17" height="6" rx="1.5" fill="#FFFFFF" />
              </svg>
            </div>
          </div>

          {/* Exam Alert Strip - Preserving exact original scale */}
          {assignedTests.some(test => test.windowStatus === "active" || test.windowStatus === "upcoming") && (
            <div className="bg-[#159447] text-white px-5 py-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2.5 rounded-lg">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-sm sm:text-base leading-none">
                    Exam Alert!
                  </p>
                  <p className="text-[11px] sm:text-xs text-emerald-100 mt-1">
                    You have active or upcoming exams. Please check your schedule and start on time.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate("/my-exam")}
                className="bg-white text-[#159447] px-5 py-2.5 rounded-lg text-xs font-extrabold hover:bg-emerald-50 transition-colors whitespace-nowrap shadow-sm"
              >
                Go to My Exam →
              </button>
            </div>
          )}

          {/* Application Flow - Preserving exact original node dimensions: w-14 h-14 sm:w-16 sm:h-16 */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-[#E6EAF0]">
            <style>{`
              .jap-flow-line-active {
                background: linear-gradient(
                  90deg,
                  #15803d 0%,
                  #16a34a 35%,
                  #4ade80 50%,
                  #16a34a 65%,
                  #15803d 100%
                );
                background-size: 200% 100%;
                animation: japFlowGradientLtr 2.2s linear infinite;
                box-shadow: 0 0 10px rgba(22, 163, 74, 0.28);
                will-change: background-position;
              }
              .jap-flow-particle {
                position: absolute;
                top: 50%;
                width: 6px;
                height: 6px;
                border-radius: 9999px;
                background: #ffffff;
                box-shadow: 0 0 6px #ffffff, 0 0 10px #4ade80;
                transform: translateY(-50%);
                animation: japFlowParticleMove 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
                will-change: left, opacity;
              }
              .jap-flow-particle--delay-1 {
                animation-delay: 0.72s;
              }
              .jap-flow-particle--delay-2 {
                animation-delay: 1.44s;
              }
              .jap-flow-chevrons {
                position: absolute;
                inset: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                color: rgba(255, 255, 255, 0.9);
                font-size: 10px;
                font-weight: 900;
                letter-spacing: 1px;
                line-height: 1;
                animation: japFlowChevronSlide 1.5s linear infinite;
                pointer-events: none;
              }
              .jap-flow-circle-pulse {
                animation: japFlowCircleGlow 2.4s ease-in-out infinite;
              }
              @keyframes japFlowGradientLtr {
                0% { background-position: 100% 0; }
                100% { background-position: -100% 0; }
              }
              @keyframes japFlowParticleMove {
                0% { left: 10%; opacity: 0; }
                18% { opacity: 1; }
                82% { opacity: 1; }
                100% { left: 88%; opacity: 0; }
              }
              @keyframes japFlowChevronSlide {
                0% { transform: translateX(-8px); opacity: 0.55; }
                50% { opacity: 1; }
                100% { transform: translateX(8px); opacity: 0.55; }
              }
              @keyframes japFlowCircleGlow {
                0%, 100% {
                  box-shadow: 0 4px 12px rgba(21, 148, 71, 0.25), 0 0 0 0 rgba(34, 197, 94, 0.36);
                }
                50% {
                  box-shadow: 0 4px 16px rgba(21, 148, 71, 0.34), 0 0 0 10px rgba(34, 197, 94, 0);
                }
              }
              @media (prefers-reduced-motion: reduce) {
                .jap-flow-line-active,
                .jap-flow-particle,
                .jap-flow-chevrons,
                .jap-flow-circle-pulse {
                  animation: none !important;
                }
              }
            `}</style>
            <h2 className="text-xl font-bold text-[#172033] mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#159447]" />
              Application Process Flow
            </h2>
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              {applicationFlow.map((step, index) => {
                const Icon = step.icon;

                // Detailed Completion logic
                const isAppPaid = recentApplications.some(app => app.paymentStatus === 'paid');
                const isExamAssigned = assignedTests.length > 0;

                const isExamPassed = assignedTests.some(t => {
                  const score = t.userAttempt?.score || 0;
                  const passing = t.passingMarks || 40;
                  return t.userAttempt && score >= passing;
                });
                const isExamCompleted = isExamPassed || assignedTests.some(t => Boolean(t.userAttempt));

                const isMOUDone = assignedTests.some(t => t.userAttempt?.mouStatus === 'verified' || t.userAttempt?.mouStatus === 'submitted');
                const isEmployed = assignedTests.some(t => t.userAttempt?.employmentStatus === 'Active');

                let status = 'upcoming';

                if (index === 0) {
                  if (isAppPaid) status = 'completed';
                  else status = 'current';
                } else if (index === 1) {
                  if (isExamCompleted) status = 'completed';
                  else if (isAppPaid || isExamAssigned) status = 'current';
                } else if (index === 2) {
                  if (isMOUDone) status = 'completed';
                } else if (index === 3) {
                  if (isEmployed) status = 'completed';
                  else if (isMOUDone) status = 'current';
                }

                const isFirstConnector = index === 0;
                const isFirstConnectorActive = isFirstConnector && status !== 'upcoming';
                const isNodePulsing = index <= 1 && status !== 'upcoming';

                const getBgColor = () => {
                  if (status === 'completed') return 'bg-[#159447]';
                  if (status === 'current') return step.color;
                  return 'bg-gray-200';
                };

                const handleStageClick = () => {
                  if (index === 0) navigate("/application-form");
                  if (index === 1 || index === 2) navigate("/my-exam");
                  if (index === 3 && isEmployed) navigate("/employee/dashboard");
                };

                return (
                  <div key={step.stage} className="relative flex flex-col items-center flex-1 min-w-[120px] z-10">
                    {/* Connecting Line between stage centers (MD+ screens) */}
                    {index < applicationFlow.length - 1 && (
                      <div
                        aria-hidden="true"
                        className={`absolute top-7 sm:top-8 -translate-y-1/2 left-1/2 w-full hidden md:block z-0 rounded-full overflow-hidden ${
                          isFirstConnectorActive
                            ? 'h-2 jap-flow-line-active'
                            : 'h-1 bg-gray-200'
                        }`}
                      >
                        {isFirstConnectorActive && (
                          <>
                            <span className="jap-flow-chevrons">
                              <span>&raquo;</span>
                              <span>&raquo;</span>
                              <span>&raquo;</span>
                            </span>
                            <span className="jap-flow-particle" />
                            <span className="jap-flow-particle jap-flow-particle--delay-1" />
                            <span className="jap-flow-particle jap-flow-particle--delay-2" />
                          </>
                        )}
                      </div>
                    )}

                    <div
                      onClick={handleStageClick}
                      className={`${getBgColor()} ${
                        isNodePulsing ? 'jap-flow-circle-pulse' : ''
                      } relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-white shadow-lg mb-3 transition-all duration-500 border-4 border-white cursor-pointer hover:scale-110 active:scale-95`}
                    >
                      <Icon className="w-7 h-7 sm:w-8 sm:h-8" />
                      {status === 'completed' && (
                        <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-md border border-emerald-100">
                          <CheckCircle2 className="w-5 h-5 text-[#159447]" />
                        </div>
                      )}
                    </div>

                    <div className="text-center px-1">
                      <h3 className={`font-black text-[13px] uppercase tracking-tight mb-1 ${status === 'upcoming' ? 'text-gray-400' : 'text-[#172033]'}`}>
                        {step.stage}
                      </h3>
                      <p className={`text-[10px] font-bold leading-tight ${status === 'upcoming' ? 'text-gray-350' : 'text-gray-500'}`}>
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TEMPORARILY DISABLED: YouTube Video Section for Paid Applicants - Preserving exact original scale: max-w-3xl mx-auto */}
          {/* {recentApplications.some(app => app.paymentStatus === "paid") && (
            <div className="max-w-3xl mx-auto w-full">
              <div className="bg-white rounded-2xl shadow-sm border border-[#E6EAF0] overflow-hidden">
                <div className="bg-[#172033] px-6 py-4 flex items-center gap-3 border-b border-gray-800">
                  <Eye className="w-5 h-5 text-[#159447] animate-pulse" />
                  <h3 className="text-white font-black text-base capitalize">
                    MOU Form Fill Guidance Video
                  </h3>
                </div>
                <div className="p-1 bg-black">
                  <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-900">
                    {isVideoLoading && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 z-10">
                        <Loader2 className="w-10 h-10 text-[#159447] animate-spin mb-3" />
                        <p className="text-white font-bold text-xs uppercase tracking-widest animate-pulse">Loading Guidance Video...</p>
                      </div>
                    )}
                    <iframe
                      className="absolute inset-0 w-full h-full"
                      src="https://drive.google.com/file/d/1nxQeJJaO0yLYOMlNKvZDyHbg2JWdjbQH/preview"
                      title="MOU Form Fill Guidance Video"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      onLoad={() => setIsVideoLoading(false)}
                    ></iframe>
                  </div>
                </div>
              </div>
            </div>
          )} */}

          {/* Quick Links (4 Equal Cards in One Row on Desktop) */}
          <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-6 border border-[#E6EAF0]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base sm:text-lg font-extrabold text-[#172033] flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#159447]" />
                Quick Links
              </h2>
              <button
                type="button"
                onClick={() => navigate("/applicant/jobs")}
                className="text-[#159447] text-xs sm:text-sm font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>View All</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "My Applications", icon: FileText, onClick: () => navigate("/application-form") },
                { label: "Browse Jobs", icon: Briefcase, onClick: () => navigate("/applicant/jobs") },
                { label: "Upload Documents", icon: UploadCloud, onClick: () => navigate("/application-form") },
                { label: "My Donations", icon: HeartHandshake, onClick: () => navigate("/applicant/donations") },
              ].map((item) => {
                const QuickIcon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className="group flex flex-col items-center justify-center text-center p-4 rounded-xl bg-[#F2F9F4] hover:bg-[#E4F4E9] border border-emerald-200/70 hover:border-emerald-400/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm cursor-pointer min-h-[104px]"
                  >
                    <QuickIcon
                      className="w-6 h-6 text-[#159447] mb-2.5 group-hover:scale-105 transition-transform"
                      strokeWidth={1.9}
                    />
                    <span className="text-xs sm:text-sm font-bold text-[#172033] leading-snug">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Stats (4 Equal Cards in One Row on Desktop) */}
          {dashboardData && (
            <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-6 border border-[#E6EAF0]">
              <h2 className="text-base sm:text-lg font-extrabold text-[#172033] mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#159447]" />
                Quick Stats
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <span className="text-xs sm:text-sm font-semibold text-gray-700">
                    Total Applications
                  </span>
                  <span className="text-lg font-extrabold text-[#159447]">
                    {(dashboardData.stats?.totalApplications || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-blue-50/70 border border-blue-200">
                  <span className="text-xs sm:text-sm font-semibold text-gray-700">
                    Paid Applications
                  </span>
                  <span className="text-lg font-extrabold text-[#1762B5]">
                    {(dashboardData.stats?.totalPaidApplications ?? (dashboardData.statusDistribution?.paid || 0)).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                  <span className="text-xs sm:text-sm font-semibold text-gray-700">
                    Pending Applications
                  </span>
                  <span className="text-lg font-extrabold text-[#D97706]">
                    {(dashboardData.statusDistribution?.pending || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-red-50/70 border border-red-200">
                  <span className="text-xs sm:text-sm font-semibold text-gray-700">
                    Failed Applications
                  </span>
                  <span className="text-lg font-extrabold text-[#D92D32]">
                    {(dashboardData.statusDistribution?.failed || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Two-Column Layout: All Notifications & My Applications */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left: All Notifications */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-[#E6EAF0] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[#172033] flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#159447]" />
                  All Notifications
                </h2>
                <button
                  onClick={() => navigate("/notifications")}
                  className="text-[#159447] text-sm font-semibold hover:underline cursor-pointer"
                >
                  View All →
                </button>
              </div>
              <div className="space-y-3 max-h-96 overflow-y-auto flex-1">
                {notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <div
                      key={notif._id}
                      className="p-4 bg-[#F7F9FC] rounded-xl border border-[#E6EAF0] hover:bg-emerald-50/50 transition-colors cursor-pointer"
                      onClick={() => {
                        if (notif.displayLink) {
                          if (notif.displayLink.startsWith('http')) {
                            window.open(notif.displayLink, '_blank');
                          } else {
                            navigate(notif.displayLink);
                          }
                        }
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${notif.type === 'notice' ? 'bg-emerald-50 text-[#159447] border border-emerald-200' : 'bg-blue-50 text-[#1762B5] border border-blue-200'
                          }`}>
                          <Bell className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-[#172033] text-sm mb-1">
                            {notif.displayTitle || "Notification"}
                          </h3>
                          {notif.message || notif.description ? (
                            <p className="text-xs text-gray-600 line-clamp-2">
                              {notif.message || notif.description}
                            </p>
                          ) : null}
                          {notif.createdAt && (
                            <p className="text-[10px] text-gray-400 mt-2 font-medium">
                              {new Date(notif.createdAt).toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric'
                              })}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">No notifications available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right: My Applications */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-[#E6EAF0] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[#172033] flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#159447]" />
                  My Applications
                </h2>
                <button
                  onClick={() => navigate("/application-form")}
                  className="text-[#159447] text-sm font-semibold hover:underline cursor-pointer"
                >
                  View All →
                </button>
              </div>
              <div className="space-y-3 flex-1">
                {appsLoading ? (
                  <div className="flex items-center justify-center py-8 text-gray-500 text-sm gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#159447]" />
                    Loading applications...
                  </div>
                ) : recentApplications.length > 0 ? (
                  <>
                    {recentApplications.map((app) => {
                      const payStatus = String(app.paymentStatus || "pending").toLowerCase();
                      const formattedDate = app.createdAt
                        ? new Date(app.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                        : "N/A";
                      return (
                        <div
                          key={app.id}
                          className="p-4 bg-[#F7F9FC] rounded-xl border border-[#E6EAF0] hover:bg-emerald-50/50 transition-colors cursor-pointer"
                          onClick={() => navigate(`/applications/view/${app.id}`)}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <h3 className="font-bold text-[#172033] text-sm">
                                  {app.candidateName}
                                </h3>
                                <span className="text-[11px] font-semibold text-gray-600 bg-white px-2 py-0.5 rounded border border-gray-200">
                                  {app.applicationNumber ? `App No: ${app.applicationNumber}` : "App No: N/A"}
                                </span>
                              </div>
                              <p className="text-xs font-medium text-gray-700 mb-1 truncate">
                                {app.jobPosting}
                              </p>
                              <p className="text-[11px] text-gray-500 mb-2">
                                ID: {app.id} • Applied: {formattedDate}
                              </p>
                              <div className="flex flex-wrap items-center gap-2">
                                {payStatus === "paid" && (
                                  <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-[#159447] border border-emerald-200">
                                    Payment Done
                                  </span>
                                )}
                                {payStatus === "pending" && (
                                  <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-amber-50 text-[#F28C16] border border-amber-200">
                                    Payment Pending
                                  </span>
                                )}
                                {payStatus === "failed" && (
                                  <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-red-50 text-[#D92D32] border border-red-200">
                                    Payment Failed
                                  </span>
                                )}
                                {payStatus === "refunded" && (
                                  <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
                                    Refunded
                                  </span>
                                )}
                                {payStatus === "refund processing" && (
                                  <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                                    Refund Processing
                                  </span>
                                )}
                                <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-[#1762B5] border border-blue-200">
                                  Status: {app.status || "Pending"}
                                </span>
                              </div>
                            </div>
                            <Eye className="w-5 h-5 text-gray-400 flex-shrink-0" />
                          </div>
                        </div>
                      );
                    })}
                    {(appsPagination.pages || 1) > 1 && (
                      <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs text-gray-600">
                        <span>
                          Page {appsPage} of {appsPagination.pages} ({appsPagination.total} total)
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAppsPageChange(appsPage - 1)}
                            disabled={appsPage <= 1 || appsLoading}
                            className="px-2.5 py-1 rounded border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50"
                          >
                            Prev
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAppsPageChange(appsPage + 1)}
                            disabled={appsPage >= (appsPagination.pages || 1) || appsLoading}
                            className="px-2.5 py-1 rounded border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm mb-4">
                      No applications yet. Start by applying for a job!
                    </p>
                    <button
                      onClick={() => navigate("/job-postings")}
                      className="bg-[#159447] text-white px-6 py-2.5 rounded-lg hover:bg-[#117a3a] transition-colors text-sm font-semibold shadow-sm cursor-pointer"
                    >
                      Create Application
                    </button>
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
