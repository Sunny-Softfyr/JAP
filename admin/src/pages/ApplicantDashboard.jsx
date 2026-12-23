import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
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
  MapPin,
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
} from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { dashboardAPI, applicationsAPI, jobPostingsAPI, notificationsAPI, createPaperAPI, noticesAPI } from "../utils/api";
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
  const [jobPostings, setJobPostings] = useState([]);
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

        // Fetch active job postings
        try {
          const jobsResponse = await jobPostingsAPI.getAll({ status: "Active", limit: 6 });
          if (jobsResponse.success && jobsResponse.data) {
            setJobPostings(jobsResponse.data.postings || jobsResponse.data || []);
          }
        } catch (err) {
          console.error("Error fetching job postings:", err);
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
      color: "bg-[#F28C16]",
      lightColor: "bg-amber-50",
      textColor: "text-[#F28C16]",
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
        <div className="min-h-screen bg-[#F7F9FC] p-4">
          <div className="max-w-[99rem] mx-auto">
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#159447]"></div>
              <p className="mt-4 text-gray-600 font-medium">Loading dashboard...</p>
            </div>
          </div>
        </div>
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

          {/* Welcome Header - Preserving exact original scale */}
          <div className="bg-white border border-[#E6EAF0] rounded-2xl p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#159447] via-[#F28C16] to-[#1762B5]" />
            <h1 className="text-2xl font-extrabold text-[#172033]">
              Applicant Dashboard
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Welcome{identifier ? `, ${identifier}` : ""}! Track your applications, scheduled exams, and career opportunities.
            </p>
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
            <h2 className="text-xl font-bold text-[#172033] mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#159447]" />
              Application Process Flow
            </h2>
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              {/* Process Line Background */}
              <div className="absolute top-8 left-0 w-full h-1 bg-gray-100 -z-0 hidden md:block" />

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

                const isMOUDone = assignedTests.some(t => t.userAttempt?.mouStatus === 'verified' || t.userAttempt?.mouStatus === 'submitted');
                const isEmployed = assignedTests.some(t => t.userAttempt?.employmentStatus === 'Active');

                let status = 'upcoming';

                if (index === 0) {
                  if (isAppPaid) status = 'completed';
                  else status = 'current';
                } else if (index === 1) {
                  if (isExamPassed) status = 'completed';
                  else if (isAppPaid || isExamAssigned) status = 'current';
                } else if (index === 2) {
                  if (isMOUDone) status = 'completed';
                  else if (isExamPassed) status = 'current';
                } else if (index === 3) {
                  if (isEmployed) status = 'completed';
                  else if (isMOUDone) status = 'current';
                }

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
                    {/* The Connecting Line (for MD+ screens) */}
                    {index < applicationFlow.length - 1 && (
                      <div
                        className={`absolute top-8 left-1/2 w-full h-1 hidden md:block transition-colors duration-500 ${status === 'completed' ? 'bg-[#159447]' : 'bg-gray-150'}`}
                        style={{ width: '100%' }}
                      />
                    )}

                    <div
                      onClick={handleStageClick}
                      className={`${getBgColor()} w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-white shadow-lg mb-3 relative transition-all duration-500 border-4 border-white cursor-pointer hover:scale-110 active:scale-95`}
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

          {/* Main Grid - Preserving exact original grid & card dimensions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Notifications & Applications */}
            <div className="lg:col-span-2 space-y-6">
              {/* Notifications - Preserving exact p-6, max-h-96, p-4 items */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-[#E6EAF0]">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-[#172033] flex items-center gap-2">
                    <Bell className="w-5 h-5 text-[#159447]" />
                    All Notifications
                  </h2>
                  <button
                    onClick={() => navigate("/notifications")}
                    className="text-[#159447] text-sm font-semibold hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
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

              {/* Recent Applications - Preserving exact p-6, p-4 items */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-[#E6EAF0]">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-[#172033] flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#159447]" />
                    My Applications
                  </h2>
                  <button
                    onClick={() => navigate("/application-form")}
                    className="text-[#159447] text-sm font-semibold hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="space-y-3">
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
                        className="bg-[#159447] text-white px-6 py-2.5 rounded-lg hover:bg-[#117a3a] transition-colors text-sm font-semibold shadow-sm"
                      >
                        Create Application
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Vacancies & Quick Actions */}
            <div className="space-y-6">
              {/* All Related Vacancies - Preserving exact p-6, max-h-96, p-4 items */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-[#E6EAF0]">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-[#172033] flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-[#159447]" />
                    All Related Vacancies
                  </h2>
                  <button
                    onClick={() => navigate("/applicant/jobs")}
                    className="text-[#159447] text-sm font-semibold hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {jobPostings.length > 0 ? (
                    jobPostings.map((job) => (
                      <div
                        key={job._id}
                        className="p-4 bg-[#F7F9FC] rounded-xl border border-[#E6EAF0] hover:bg-emerald-50/50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/job-postings/view/${job._id}`)}
                      >
                        <h3 className="font-bold text-[#172033] text-sm mb-1.5">
                          {job.post?.en || job.postTitle?.en || job.post || "Job Posting"}
                        </h3>
                        {job.post?.hi && (
                          <p className="text-xs text-gray-600 mb-2">{job.post.hi}</p>
                        )}
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          {job.advtNo && (
                            <span className="flex items-center gap-1">
                              <FileText className="w-3 h-3 text-[#1762B5]" />
                              {job.advtNo}
                            </span>
                          )}
                          {job.location?.en && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#159447]" />
                              {job.location.en}
                            </span>
                          )}
                        </div>
                        <div className="mt-2.5 flex items-center justify-between">
                          <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-[#159447] border border-emerald-200">
                            {job.status || "Active"}
                          </span>
                          <Eye className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 text-sm">No vacancies available</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions - Preserving exact p-6, p-4 items, w-10 h-10 icon containers */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-[#E6EAF0]">
                <h2 className="text-lg font-bold text-[#172033] mb-4 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-[#159447]" />
                  Quick Actions
                </h2>
                <div className="space-y-3">
                  <button
                    onClick={() => navigate("/application-form")}
                    className="w-full text-left p-4 rounded-xl border border-[#E6EAF0] bg-[#F7F9FC] hover:bg-white hover:border-emerald-300 transition shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#159447]">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-[#172033] text-sm">My Applications</h3>
                          <p className="text-xs text-gray-600">View all applications</p>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </button>

                  <button
                    onClick={() => navigate("/job-postings")}
                    className="w-full text-left p-4 rounded-xl border border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100 transition shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#159447] flex items-center justify-center text-white">
                          <PlusCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-[#172033] text-sm">New Application</h3>
                          <p className="text-xs text-gray-600">Create a new application</p>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-[#159447]" />
                    </div>
                  </button>

                  <button
                    onClick={() => navigate("/applicant/jobs")}
                    className="w-full text-left p-4 rounded-xl border border-[#E6EAF0] bg-[#F7F9FC] hover:bg-white hover:border-blue-300 transition shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1762B5]">
                          <Briefcase className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-[#172033] text-sm">Browse Jobs</h3>
                          <p className="text-xs text-gray-600">Explore opportunities</p>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </button>

                  <button
                    onClick={() => navigate("/applicant/donate")}
                    className="w-full text-left p-4 rounded-xl border border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100 transition shadow-sm hover:shadow-md cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#159447] flex items-center justify-center text-white">
                          <HeartHandshake className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-[#172033] text-sm">Donate Now</h3>
                          <p className="text-xs text-gray-600">Support community health camps</p>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-[#159447]" />
                    </div>
                  </button>

                  <button
                    onClick={() => navigate("/applicant/donations")}
                    className="w-full text-left p-4 rounded-xl border border-[#E6EAF0] bg-[#F7F9FC] hover:bg-white hover:border-emerald-300 transition shadow-sm hover:shadow-md cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#159447]">
                          <Award className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-[#172033] text-sm">My Donations</h3>
                          <p className="text-xs text-gray-600">View donation &amp; payment certificates</p>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </button>
                </div>
              </div>

              {/* Stats Summary - Preserving exact p-6, p-3 items */}
              {dashboardData && (
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-[#E6EAF0]">
                  <h2 className="text-lg font-bold text-[#172033] mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#159447]" />
                    Quick Stats
                  </h2>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                      <span className="text-sm font-semibold text-gray-700">
                        Total Applications
                      </span>
                      <span className="text-lg font-bold text-[#159447]">
                        {(dashboardData.stats?.totalApplications || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-blue-50/60 border border-blue-200">
                      <span className="text-sm font-semibold text-gray-700">
                        Paid Applications
                      </span>
                      <span className="text-lg font-bold text-[#1762B5]">
                        {(dashboardData.stats?.totalPaidApplications ?? (dashboardData.statusDistribution?.paid || 0)).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50/60 border border-amber-200">
                      <span className="text-sm font-semibold text-gray-700">
                        Pending Applications
                      </span>
                      <span className="text-lg font-bold text-[#F28C16]">
                        {(dashboardData.statusDistribution?.pending || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-red-50/60 border border-red-200">
                      <span className="text-sm font-semibold text-gray-700">
                        Failed Applications
                      </span>
                      <span className="text-lg font-bold text-[#D92D32]">
                        {(dashboardData.statusDistribution?.failed || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
