import React, { useState, useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import {
  Target,
  Users,
  UserCheck,
  Clock,
  MapPin,
  TrendingUp,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  CreditCard,
  RefreshCw,
  Video,
  Youtube,
  FileText,
  Calendar,
  X,
  History,
} from "lucide-react";
import { toast } from "react-hot-toast";
import ZoneLockEmptyState from "../../components/ZoneLockEmptyState";
import { useAuth } from "../../auth/AuthProvider";
import { useNavigate } from "react-router-dom";
import { apiRequest, blogAPI, meetingAPI } from "../../utils/api";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const BRAND_GREEN = "#159447";
const BRAND_GREEN_DARK = "#117a3a";
const BRAND_BLUE = "#1762B5";
const BRAND_SAFFRON = "#F28C16";
const BRAND_RED = "#D92D32";

const MainDashboard = () => {
  const { isZoneLocked, employeeProfile, refreshProfile } = useAuth();
  const [data, setData] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [ongoingSessions, setOngoingSessions] = useState([]);
  const [recentBlogs, setRecentBlogs] = useState([]);

  // Target History States
  const [showHistory, setShowHistory] = useState(false);
  const [historyData, setHistoryData] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Wallet History States
  const [isWalletHistoryOpen, setIsWalletHistoryOpen] = useState(false);
  const [walletHistoryData, setWalletHistoryData] = useState([]);
  const [walletHistoryLoading, setWalletHistoryLoading] = useState(false);

  const navigate = useNavigate();

  const fetchHistory = async () => {
    try {
      setHistoryLoading(true);
      const res = await apiRequest("/goal-config/target-history", { method: "GET" });
      if (res?.success) {
        setHistoryData(res.data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load history");
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchWalletHistory = async () => {
    try {
      setWalletHistoryLoading(true);
      const res = await apiRequest("/wallet/history?page=1&limit=20&type=WALLET", { method: "GET" });
      if (res?.success) {
        setWalletHistoryData(res.data);
      }
    } catch (err) {
      console.error("Error fetching wallet history:", err);
      toast.error("Failed to load wallet history");
    } finally {
      setWalletHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (showHistory && historyData.length === 0) {
      fetchHistory();
    }
  }, [showHistory]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshProfile();
    await fetchInvitations();
    setRefreshing(false);
  };

  const handleInviteAction = async (inviteId, status, roomId) => {
    try {
      setActionLoading(true);
      await meetingAPI.updateInvitationStatus({ invitationId: inviteId, status });

      if (status === 'accepted') {
        const invite = invitations.find(inv => inv._id === inviteId);
        const meeting = invite?.meetingId;

        if ((meeting?.platform === 'gmeet' || meeting?.platform === 'youtube') && meeting?.externalUrl) {
          window.open(meeting.externalUrl.startsWith('http') ? meeting.externalUrl : `https://${meeting.externalUrl}`, '_blank');
          setInvitations(invitations.filter(inv => inv._id !== inviteId));
        } else {
          navigate(`/meeting/${roomId}`);
        }
      } else {
        setInvitations(invitations.filter(inv => inv._id !== inviteId));
        toast.success("Invitation dismissed");
      }
    } catch (_error) {
      toast.error("Action failed");
    } finally {
      setActionLoading(false);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);

      const requests = [
        apiRequest("/goal-config/my-stats"),
        apiRequest("/goal-config/attendance/status"),
        meetingAPI.getInvitations(),
        blogAPI.getAll().catch(() => ({ success: false })),
        apiRequest("/goal-config/rm-stats").catch(() => null),
        apiRequest("/goal-config/employee-configs").catch(() => null)
      ];

      const [configRes, attendanceRes, inviteRes, blogsRes, rmStatsRes, rmConfigRes] = await Promise.all(requests);

      if (configRes && configRes.success) {
        const dashboardData = configRes.data;
        if (rmStatsRes?.success) {
          dashboardData.rmStats = rmStatsRes.data;
        }
        if (rmConfigRes?.success && Array.isArray(rmConfigRes.data)) {
          const rmConf = rmConfigRes.data.find(c => c.role === 'RM');
          if (rmConf) {
            let salary = rmConf.baseSalary || 35500;
            const empState = employeeProfile?.workingState || employeeProfile?.jobPostingId?.state || '';
            if (empState && rmConf.stateSalaries && rmConf.stateSalaries.length > 0) {
              const cleanState = empState.split(" / ")[0].trim();
              const stateObj = rmConf.stateSalaries.find(s => s.state?.toLowerCase() === cleanState.toLowerCase());
              if (stateObj && stateObj.salary) {
                salary = stateObj.salary;
              }
            }
            dashboardData.rmBaseSalary = salary;
          }
        }
        setData(dashboardData);
      } else if (configRes && !configRes.success) {
        throw new Error(configRes.error || configRes.message || "Failed to load dashboard statistics");
      }

      if (attendanceRes && attendanceRes.success) {
        setAttendance(attendanceRes.data);
      }
      if (inviteRes && inviteRes.success && Array.isArray(inviteRes.data)) {
        setInvitations(inviteRes.data);
        setPendingInvitations(inviteRes.data.filter(inv => inv.status === 'pending'));
        setOngoingSessions(inviteRes.data.filter(inv => inv.status === 'accepted'));
      }
      if (blogsRes && blogsRes.success && Array.isArray(blogsRes.data)) {
        setRecentBlogs(blogsRes.data.slice(0, 5));
      }
    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
      toast.error("Failed to load dashboard statistics");
    } finally {
      setLoading(false);
    }
  };

  const fetchInvitations = async () => {
    try {
      const res = await meetingAPI.getInvitations();
      if (res && res.success && Array.isArray(res.data)) {
        if (res.data.data.filter(i => i.status === 'pending').length > pendingInvitations.length) {
          toast.success("New Meeting Invitation Received!", {
            icon: '📞',
            style: {
              borderRadius: '8px',
              background: '#172033',
              color: '#fff',
              fontWeight: '900',
              textTransform: 'uppercase',
              fontSize: '11px',
              letterSpacing: '0.1em'
            }
          });
        }
        const inviteList = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setInvitations(inviteList);
        setPendingInvitations(inviteList.filter(inv => inv.status === 'pending'));
        setOngoingSessions(inviteList.filter(inv => inv.status === 'accepted'));
      }
    } catch (error) {
      console.error("Fetch Invitations Error:", error);
    }
  };

  useEffect(() => {
    fetchData();

    const handleStatusChange = () => {
      fetchData();
    };
    window.addEventListener("attendance_status_changed", handleStatusChange);

    const interval = setInterval(fetchInvitations, 30000);
    return () => {
      clearInterval(interval);
      window.removeEventListener("attendance_status_changed", handleStatusChange);
    };
  }, []);

  const handleAttendanceAction = async (type) => {
    try {
      setActionLoading(true);

      let location = null;
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });
        location = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
      } catch (_err) {
        console.warn("Location access denied");
      }

      const endpoint = type === "check-in" ? "check-in" : "check-out";
      const res = await apiRequest(`/goal-config/attendance/${endpoint}`, {
        method: "POST",
        body: JSON.stringify({ location }),
      });

      if (res && res.success) {
        toast.success(res.message);
        setAttendance(res.data);
      } else {
        toast.error(res?.error || res?.message || "Attendance action failed");
      }
    } catch (error) {
      toast.error(error.message || "Attendance action failed");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <Loader2 size={40} className="animate-spin text-[#159447]" />
          <p className="text-xs font-black text-gray-500 uppercase tracking-widest">Synchronizing Dashboard...</p>
        </div>
      </DashboardLayout>
    );
  }

  const { config, stats, role, rmStats, rmBaseSalary } = data || {};
  const isRM = role === 'RM' || employeeProfile?.jobPostingId?.post?.en?.toLowerCase() === "regional manager";

  const progress = (current, target) => {
    if (!target || target === 0) return 100;
    return Math.min(Math.round((current / target) * 100), 100);
  };

  let globalPR = 0;
  let dynamicSalaryWallet = employeeProfile?.salaryWallet || 0;

  if (isRM && rmStats?.teamBreakdown) {
    let totalTarget = 0;
    let totalAchieved = 0;
    ['dm', 'bs', 'pe'].forEach(key => {
      const item = rmStats.teamBreakdown[key];
      if (item) {
        totalTarget += item.totalTarget;
        totalAchieved += item.achieved;
      }
    });
    if (totalTarget > 0) {
      globalPR = Math.min(Math.round((totalAchieved / totalTarget) * 100), 100);
    }

    if (rmStats?.salaryWallet !== undefined) {
      dynamicSalaryWallet = rmStats.salaryWallet;
    }
  }

  return (
    <DashboardLayout activePath="/employee/dashboard">
      <div className="p-6 space-y-6 w-full max-w-[99rem] mx-auto bg-[#F7F9FC]">
        {!isZoneLocked ? (
          <div className="py-10">
            <ZoneLockEmptyState
              title="Dashboard Performance Locked"
              description="Your statistics and performance goals will be activated once your working jurisdiction is confirmed and locked."
            />
          </div>
        ) : (
          <>
            {/* Active Meeting Invitations - Preserving exact spacious size & visual impact */}
            {pendingInvitations.length > 0 && (
              (() => {
                const inv = pendingInvitations[0];
                const isYouTube = inv.meetingId?.platform === 'youtube';

                return (
                  <div className="mb-8 relative group">
                    <div className={`relative ${isYouTube ? 'bg-[#D92D32]' : 'bg-[#159447]'} p-0 rounded-2xl shadow-xl flex flex-col md:flex-row items-stretch border border-white/20 overflow-hidden`}>
                      {/* Left Accent Bar */}
                      <div className="w-2.5 bg-white/40 hidden md:block" />

                      <div className="flex-1 p-6 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
                        {/* Background Decorative Icon */}
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none transform translate-x-1/4">
                          {isYouTube ? <Youtube size={240} strokeWidth={1} className="text-white" /> : <Video size={240} strokeWidth={1} className="text-white" />}
                        </div>

                        <div className="flex items-center gap-6 relative z-10">
                          <div className="relative">
                            <div className={`w-20 h-20 rounded-2xl bg-white ${isYouTube ? 'text-[#D92D32]' : 'text-[#159447]'} flex items-center justify-center shadow-md`}>
                              {isYouTube ? <Youtube size={44} strokeWidth={2.5} className="animate-pulse" /> : <Video size={36} strokeWidth={2.5} className="animate-pulse" />}
                            </div>
                            {pendingInvitations.length > 1 && (
                              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#172033] text-white border-2 border-white flex items-center justify-center font-black text-[10px]">
                                {pendingInvitations.length}
                              </div>
                            )}
                          </div>

                          <div className="text-center md:text-left">
                            <div className="inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full mb-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                              <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">
                                {isYouTube ? 'LIVE STREAM PROTOCOL' : 'Incoming Call Protocol'}
                              </span>
                            </div>
                            <h3 className="text-2xl font-black text-white uppercase tracking-tight leading-none mb-1">
                              {isYouTube ? 'MANDATORY YOUTUBE LIVE' : 'Session Invitation'}
                            </h3>
                            <p className="text-[11px] font-bold text-white uppercase tracking-widest flex flex-wrap items-center justify-center md:justify-start gap-2">
                              {isYouTube ? (
                                <span className="bg-white text-[#D92D32] px-2.5 py-0.5 rounded font-black">THIS IS A MANDATORY STREAMING SESSION</span>
                              ) : (
                                <>
                                  <span className="bg-white text-[#159447] px-2.5 py-0.5 rounded font-black">{inv.senderId?.name}</span>
                                  <span>INVITED YOU TO</span>
                                  <span className="text-white underline decoration-white/30 underline-offset-4">{inv.meetingId?.title}</span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full md:w-auto relative z-10">
                          <button
                            onClick={() => handleInviteAction(inv._id, 'accepted', inv.meetingId?.roomId)}
                            disabled={actionLoading}
                            className={`w-full md:w-auto h-14 px-12 bg-white ${isYouTube ? 'text-[#D92D32] hover:bg-rose-50' : 'text-[#159447] hover:bg-emerald-50'} font-black uppercase tracking-widest text-[12px] rounded-xl shadow-lg hover:shadow-md transition-all flex items-center justify-center gap-4`}
                          >
                            {actionLoading ? <Loader2 size={20} className="animate-spin" /> : (
                              <>
                                <span>{isYouTube ? 'JOIN LIVE STREAM NOW' : 'JOIN SESSION NOW'}</span>
                                <ArrowRight size={20} strokeWidth={3} />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            )}

            {/* Ongoing Sessions section - Preserving exact original size */}
            {ongoingSessions.length > 0 && (
              <div className="mb-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#D92D32] animate-pulse" />
                  <h3 className="text-[11px] font-black text-gray-500 uppercase tracking-[0.3em]">Ongoing Sessions</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ongoingSessions.map((session) => {
                    const meeting = session.meetingId;
                    if (!meeting) return null;
                    const isExternal = meeting.platform !== 'internal';
                    const isYouTube = meeting.platform === 'youtube';
                    const isGMeet = meeting.platform === 'gmeet';

                    return (
                      <div key={session._id} className="bg-white border border-[#E6EAF0] p-6 rounded-2xl flex items-center justify-between group hover:border-[#159447] transition-all shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white ${isYouTube ? 'bg-[#D92D32]' : (isGMeet ? 'bg-[#1762B5]' : 'bg-[#159447]')}`}>
                            {isYouTube ? <Youtube size={24} /> : <Video size={24} />}
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-[#172033] uppercase truncate max-w-[150px]">{meeting.title}</h4>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Meeting</p>
                          </div>
                        </div>
                        {isExternal ? (
                          <a
                            href={meeting.externalUrl?.startsWith('http') ? meeting.externalUrl : `https://${meeting.externalUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-6 py-3 bg-[#172033] hover:bg-black text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-sm"
                          >
                            Re-join
                          </a>
                        ) : (
                          <button
                            onClick={() => navigate(`/meeting/${meeting.roomId}`)}
                            className="px-6 py-3 bg-[#172033] hover:bg-black text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-sm"
                          >
                            Re-join
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Header Section - Preserving exact original scale: p-8, border-l-8, text-2xl font-black */}
            <div className="bg-white border border-[#E6EAF0] border-l-8 border-l-[#159447] p-8 rounded-2xl flex flex-col xl:flex-row xl:items-center justify-between gap-6 shadow-sm relative overflow-hidden">
              <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8">
                <div>
                  <h1 className="text-2xl font-black text-[#172033] uppercase tracking-tight leading-none">Employee Dashboard</h1>
                  <p className="text-[10px] font-black text-[#159447] uppercase tracking-[0.2em] mt-2">
                    Role: {role} • Hierarchy Performance Tracking
                  </p>
                </div>
              </div>

              {/* Wallet Balance Displays - Preserving exact original dimensions (min-w-[220px] max-w-[300px], text-3xl font-black) */}
              <div className="flex gap-4 lg:ml-auto w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0">
                {/* Recharge Wallet */}
                <div className="flex flex-col justify-center bg-white border-2 border-blue-200 shadow-md shadow-blue-50/50 px-6 py-4 rounded-2xl min-w-[220px] max-w-[300px] hover:border-[#1762B5] transition-colors relative overflow-hidden group">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-[10px] font-black text-[#1762B5] uppercase tracking-[0.2em] z-10 flex items-center gap-2">
                      Recharge
                      <button 
                        onClick={() => {
                          setIsWalletHistoryOpen(true);
                          fetchWalletHistory();
                        }}
                        className="p-1 hover:bg-blue-50 rounded transition-colors text-[#1762B5]"
                        title="View Ledger"
                      >
                        <History size={13} />
                      </button>
                    </p>
                    <CreditCard size={18} className="text-[#1762B5] z-10" />
                  </div>
                  <p className="text-3xl font-black text-[#172033] leading-none z-10 break-all">₹{(employeeProfile?.walletBalance || 0).toLocaleString('en-IN')}</p>
                  <div className="absolute -right-6 -bottom-6 text-[#1762B5] opacity-5 group-hover:scale-110 transition-transform duration-500">
                    <CreditCard size={100} />
                  </div>
                </div>

                {/* Earnings Wallet - Preserving exact original scale */}
                <div className="flex flex-col justify-center bg-gradient-to-br from-[#159447] to-[#117a3a] shadow-xl shadow-[#159447]/20 px-6 py-4 rounded-2xl min-w-[220px] max-w-[300px] hover:shadow-[#159447]/40 transition-shadow relative overflow-hidden group">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-[10px] font-black text-emerald-100 uppercase tracking-[0.2em] z-10 flex items-center gap-2">
                      Earnings
                      <button onClick={handleRefresh} disabled={refreshing} className="p-1 hover:bg-white/20 rounded transition-colors text-white" title="Refresh Wallet">
                        <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
                      </button>
                    </p>
                    <TrendingUp size={18} className="text-emerald-200 z-10" />
                  </div>
                  <p className="text-3xl font-black text-white leading-none z-10 break-all">₹{(dynamicSalaryWallet || 0).toLocaleString('en-IN')}</p>
                  <div className="absolute -right-6 -bottom-6 text-black opacity-10 group-hover:scale-110 transition-transform duration-500">
                    <TrendingUp size={100} />
                  </div>
                </div>
              </div>

              {/* Attendance Widget - Preserving exact original scale */}
              {config?.attendanceEnabled && (
                <div className="bg-[#F7F9FC] border border-[#E6EAF0] p-3.5 rounded-xl flex items-center gap-4 min-w-[300px]">
                  <div className={`p-2.5 rounded-xl ${attendance?.checkIn ? 'bg-emerald-50 text-[#159447] border border-emerald-200' : 'bg-amber-50 text-[#F28C16] border border-amber-200'}`}>
                    <UserCheck size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Attendance Protocol</p>
                    <p className="text-xs font-bold text-gray-800">
                      {attendance?.checkIn ? (
                        attendance?.checkOut ? 'Status: Completed' : `Checked-in: ${new Date(attendance.checkIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                      ) : (
                        'Status: Standby'
                      )}
                    </p>
                  </div>
                  {!attendance?.checkOut && (
                    <button
                      onClick={() => handleAttendanceAction(attendance?.checkIn ? 'check-out' : 'check-in')}
                      disabled={actionLoading}
                      className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${attendance?.checkIn
                        ? 'bg-[#F28C16] hover:bg-amber-600 text-white shadow-md shadow-orange-600/20'
                        : 'bg-[#159447] hover:bg-[#117a3a] text-white shadow-md shadow-[#159447]/20'
                        }`}
                    >
                      {actionLoading ? <Loader2 size={12} className="animate-spin" /> : (attendance?.checkIn ? 'Check-out' : 'Check-in')}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Individual Performance Section - Preserving exact original scale: p-8, text-5xl font-black, w-full h-4 bar */}
            <div className="mb-10 mt-8">
              <h2 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <TrendingUp size={16} className="text-[#159447]" /> My Performance
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Card Creation Progress */}
                {config?.cardTargetEnabled && (
                  <div className="relative group border-2 border-[#159447] rounded-2xl p-8 bg-white transition-all duration-500 overflow-hidden h-full shadow-sm">
                    {/* Background Accent */}
                    <div className="absolute -right-20 -top-20 w-64 h-64 bg-[#159447]/5 rounded-full blur-3xl group-hover:bg-[#159447]/10 transition-all duration-700" />

                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-8">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 rounded-full bg-[#159447] animate-pulse" />
                            <p className="text-[10px] font-black text-[#159447] uppercase tracking-[0.3em]">Monthly Mission</p>
                          </div>
                          <div className="flex items-center gap-4">
                            <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">
                              {role === 'RM' ? 'Team Target Overview' : 'Individual Target'}
                            </h3>
                            <button
                              onClick={() => setShowHistory(true)}
                              className="px-4 py-2 bg-emerald-50 border border-emerald-200 hover:bg-[#159447] hover:border-[#159447] hover:text-white text-[#159447] text-[10px] font-black uppercase tracking-widest rounded-lg transition-all shadow-xs flex items-center gap-2 group"
                            >
                              <Clock size={14} /> View Past Targets
                            </button>
                          </div>
                        </div>
                        <div className="bg-[#159447] text-white p-4 rounded-2xl shadow-lg shadow-[#159447]/30 transform group-hover:scale-110 transition-transform duration-500">
                          <ShieldCheck size={28} />
                        </div>
                      </div>

                      {isRM && data.rmStats ? (
                        <div className="space-y-4">
                          <div className="bg-gradient-to-r from-[#159447] to-[#117a3a] p-4 rounded-xl shadow-md text-white mb-6 border border-[#159447]">
                            <div className="flex justify-between items-center mb-2">
                              <p className="text-[13px] font-black uppercase tracking-tight">Global Performance Ratio</p>
                              <p className="text-xl font-black leading-none">{globalPR}%</p>
                            </div>
                            <div className="relative w-full h-3 bg-black/20 rounded-full overflow-hidden p-0.5">
                              <div
                                className="h-full bg-white transition-all duration-1000 ease-out rounded-full shadow-[0_0_5px_rgba(255,255,255,0.4)]"
                                style={{ width: `${globalPR}%` }}
                              />
                            </div>
                            <p className="text-[10px] font-bold text-white/90 mt-2">
                              {globalPR >= 75
                                ? "🎉 Target Achieved! Base salary added to total earnings."
                                : `Reach 50% to unlock base salary (₹${rmBaseSalary || 35500}).`}
                            </p>
                          </div>
                          {['dm', 'bs', 'pe'].map(key => {
                            const item = data.rmStats.teamBreakdown[key];
                            if (!item) return null;
                            const roleName = key === 'dm' ? 'District Manager' : key === 'bs' ? 'Block Supervisor' : 'Panchayat Executive';
                            const prPercentage = item.totalTarget === 0 ? 0 : progress(item.achieved, item.totalTarget);
                            return (
                              <div key={key} className="bg-gray-50/80 p-4 rounded-xl border border-gray-100 shadow-sm transition-all hover:border-[#159447]/30 hover:shadow-md">
                                <div className="flex justify-between items-center mb-3">
                                  <p className="text-[13px] font-black text-gray-900 uppercase tracking-tight">{roleName}</p>
                                  <p className="text-lg font-black text-[#159447] leading-none">{prPercentage}%</p>
                                </div>
                                <div className="relative w-full h-2.5 bg-gray-200 rounded-full overflow-hidden p-0.5">
                                  <div
                                    className="h-full bg-gradient-to-r from-[#159447] to-[#117a3a] transition-all duration-1000 ease-out rounded-full shadow-[0_0_5px_rgba(21,148,71,0.4)]"
                                    style={{ width: `${prPercentage}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="space-y-6">
                          <div className="flex justify-between items-end">
                            <div>
                              <p className="text-5xl font-black text-gray-900 tracking-tighter">
                                {stats?.individual?.cards || 0} <span className="text-xl text-gray-400 font-bold">/ {config?.monthlyCardTarget || 0}</span>
                              </p>
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Cards Successfully Issued</p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-black text-[#159447]">{progress(stats?.individual?.cards, config?.monthlyCardTarget)}%</p>
                              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Completed</p>
                            </div>
                          </div>

                          <div className="relative w-full h-4 bg-gray-100 rounded-full overflow-hidden p-0.5 border border-gray-100">
                            <div
                              className="h-full bg-gradient-to-r from-[#159447] to-[#117a3a] transition-all duration-1000 ease-out rounded-full shadow-[0_0_10px_rgba(21,148,71,0.4)]"
                              style={{ width: `${progress(stats?.individual?.cards, config?.monthlyCardTarget)}%` }}
                            />
                          </div>

                          <div className="flex justify-between items-center bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 size={16} className="text-[#159447]" />
                              <span className="text-[11px] font-black text-gray-700 uppercase tracking-tight">{stats?.individual?.cards || 0} Completed</span>
                            </div>
                            <div className="w-px h-4 bg-gray-200" />
                            <div className="flex items-center gap-2">
                              <AlertCircle size={16} className="text-[#F28C16]" />
                              <span className="text-[11px] font-black text-gray-700 uppercase tracking-tight">{Math.max(0, (config?.monthlyCardTarget || 0) - (stats?.individual?.cards || 0))} Remaining</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Lead Upload Progress - Preserving exact original scale */}
                {config?.leadTargetEnabled && (
                  <div className="border-2 border-gray-100 hover:border-blue-300 rounded-2xl p-6 bg-white shadow-sm transition-all duration-300 h-full">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Monthly Leads Goal</p>
                        <h3 className="text-xl font-black text-gray-900 uppercase">Leads Target</h3>
                      </div>
                      <div className="bg-blue-50 text-[#1762B5] p-3 rounded-2xl border border-blue-100">
                        <Target size={24} />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <p className="text-3xl font-black text-gray-900">
                          {stats?.individual?.leads || 0} <span className="text-sm text-gray-400">/ {config?.monthlyLeadTarget || 0}</span>
                        </p>
                        <p className={`text-xs font-black uppercase tracking-widest ${progress(stats?.individual?.leads, config?.monthlyLeadTarget) >= 100 ? 'text-[#1762B5]' : 'text-gray-400'}`}>
                          {progress(stats?.individual?.leads, config?.monthlyLeadTarget)}% Done
                        </p>
                      </div>

                      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1762B5] transition-all duration-1000 ease-out rounded-full"
                          style={{ width: `${progress(stats?.individual?.leads, config?.monthlyLeadTarget)}%` }}
                        />
                      </div>

                      <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest pt-2">
                        <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-[#1762B5]" /> {stats?.individual?.leads || 0} Uploaded</span>
                        <span className="flex items-center gap-1"><AlertCircle size={12} className="text-[#F28C16]" /> {Math.max(0, (config?.monthlyLeadTarget || 0) - (stats?.individual?.leads || 0))} Remaining</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Team Performance Section (BS/DM only) - Preserving exact original scale */}
            {(role === "BS" || role === "DM") && config?.teamCardTargetEnabled && (
              <div className="mb-10 animate-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                  <Users size={16} className="text-[#1762B5]" /> Team Performance
                </h2>
                <div className="bg-[#159447] rounded-2xl p-8 text-white shadow-xl shadow-[#159447]/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Users size={200} />
                  </div>

                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                    <div>
                      <p className="text-[10px] font-black text-white/70 uppercase tracking-[0.3em] mb-2">Aggregate District Goal</p>
                      <h3 className="text-3xl font-black uppercase tracking-tight mb-6">Collective Team Target</h3>

                      <div className="flex items-end gap-2 mb-2">
                        <span className="text-5xl font-black">{stats?.team?.cards || 0}</span>
                        <span className="text-lg font-bold text-white/70 pb-1">/ {config?.monthlyTeamCardTarget || 0} CARDS</span>
                      </div>

                      <p className="text-sm font-bold text-white/90">
                        Team has completed {progress(stats?.team?.cards, config?.monthlyTeamCardTarget)}% of the monthly goal.
                      </p>
                    </div>

                    <div className="space-y-6">
                      <div className="w-full h-4 bg-white/20 rounded-full overflow-hidden border border-white/30 p-0.5">
                        <div
                          className="h-full bg-white transition-all duration-1000 ease-out rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                          style={{ width: `${progress(stats?.team?.cards, config?.monthlyTeamCardTarget)}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/10 backdrop-blur-md p-4 border border-white/20 rounded-xl">
                          <p className="text-[9px] font-black text-white/70 uppercase tracking-widest mb-1">Remaining</p>
                          <p className="text-xl font-black">{Math.max(0, (config?.monthlyTeamCardTarget || 0) - (stats?.team?.cards || 0))}</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md p-4 border border-white/20 rounded-xl">
                          <p className="text-[9px] font-black text-white/70 uppercase tracking-widest mb-1">Team Size</p>
                          <p className="text-xl font-black flex items-center gap-2">Managed <ArrowRight size={16} /></p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions / Links - Preserving exact original scale: p-6, w-14 h-14 icon box, text-[15px] font-black */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { icon: Users, label: "Upload Leads", type: "Action", path: "/employee/leads", color: "text-[#1762B5]" },
                { icon: MapPin, label: "Working Zone", type: "System", path: "/employee/working-zone", color: "text-[#159447]" },
                { icon: UserCheck, label: "View Profile", type: "Account", path: "/employee/profile", color: "text-[#F28C16]" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => navigate(item.path)}
                  className="group relative bg-white border border-[#E6EAF0] p-6 rounded-2xl cursor-pointer hover:border-[#159447] hover:shadow-lg transition-all duration-300 shadow-sm"
                >
                  <div className="flex flex-col gap-5">
                    <div className="w-14 h-14 bg-[#F7F9FC] border border-[#E6EAF0] text-gray-600 rounded-2xl flex items-center justify-center group-hover:bg-[#159447] group-hover:text-white transition-all duration-300 shadow-xs">
                      <item.icon size={28} className={item.color + " group-hover:text-white"} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.25em] mb-1 group-hover:text-[#159447] transition-colors">
                        {item.type}
                      </p>
                      <h4 className="text-[15px] font-black text-gray-900 uppercase tracking-tight leading-none">
                        {item.label}
                      </h4>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Blogs Swiper */}
            {recentBlogs.length > 0 && (
              <div className="mb-10 pt-4">
                <style>{`
                .small-swiper-nav .swiper-button-next:after,
                .small-swiper-nav .swiper-button-prev:after {
                  font-size: 16px !important;
                  font-weight: 900;
                  color: #159447;
                }
                .small-swiper-nav .swiper-button-next,
                .small-swiper-nav .swiper-button-prev {
                  width: 30px;
                  height: 30px;
                  background-color: white;
                  border-radius: 50%;
                  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                  border: 1px solid #e5e7eb;
                }
              `}</style>
                <h2 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                  <FileText size={16} className="text-[#159447]" /> Recent Articles
                </h2>
                <Swiper
                  modules={[Navigation, Pagination, Autoplay]}
                  spaceBetween={24}
                  slidesPerView={1}
                  breakpoints={{
                    640: { slidesPerView: 2 },
                    1024: { slidesPerView: 3 },
                    1280: { slidesPerView: 4 }
                  }}
                  autoplay={{ delay: 3500, disableOnInteraction: false }}
                  navigation
                  pagination={{ clickable: true }}
                  className="pb-12 small-swiper-nav"
                >
                  {recentBlogs.map((blog) => (
                    <SwiperSlide key={blog._id} className="h-auto">
                      <div
                        onClick={() => navigate(`/blog/${blog._id}`)}
                        className="group cursor-pointer bg-white border border-[#E6EAF0] rounded-2xl h-full flex flex-col hover:border-[#159447] hover:shadow-lg transition-all duration-300 overflow-hidden shadow-xs"
                      >
                        <div className="h-44 w-full overflow-hidden relative border-b border-gray-100 bg-gray-50">
                          <img
                            src={blog.image}
                            alt={blog.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="text-[10px] font-black text-[#159447] uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Calendar size={12} />
                            {new Date(blog.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric", month: "short", year: "numeric"
                            })}
                          </div>
                          <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight leading-tight mb-2 line-clamp-2 group-hover:text-[#159447] transition-colors">
                            {blog.title}
                          </h3>
                          <p className="text-sm text-gray-500 font-medium leading-snug line-clamp-2">
                            {blog.description}
                          </p>
                          <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-100">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest group-hover:text-[#159447] transition-colors">
                              Read Article
                            </span>
                            <div className="w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-[#159447] group-hover:text-white transition-colors text-gray-400">
                              <ArrowRight size={12} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            )}
          </>
        )}
      </div>

      {/* Target History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-[10000] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-[#E6EAF0]">
            <div className="bg-[#172033] text-white p-6 flex justify-between items-center shadow-md">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[#159447] rounded-xl text-white">
                  <Target size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Past Target History</h2>
                  <p className="text-emerald-400 text-[10px] font-black tracking-[0.2em] uppercase mt-1">
                    Review your previous monthly missions
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowHistory(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#F7F9FC]">
              <div className="max-w-4xl mx-auto space-y-4">
                {historyLoading ? (
                  <div className="flex justify-center py-16">
                    <Loader2 size={36} className="animate-spin text-[#159447]" />
                  </div>
                ) : historyData.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 font-bold uppercase tracking-widest text-xs">
                    No historical data found.
                  </div>
                ) : (
                  historyData.map((item, index) => (
                    <div key={index} className="bg-white p-6 rounded-2xl border border-[#E6EAF0] shadow-sm">
                      <div className="flex justify-between items-end mb-4">
                        <div>
                          <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">{item.month}</h3>
                          <p className="text-[10px] font-bold text-[#159447] tracking-widest uppercase mt-1">Target vs Achieved</p>
                        </div>
                        <div className="text-right">
                          <span className="text-3xl font-black text-[#159447]">{item.percentage}%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mb-3 text-sm font-black text-gray-700 bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-100">
                        <span className="flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-[#159447]" /> {item.achieved} Cards Made
                        </span>
                        <span>Target: {item.target}</span>
                      </div>
                      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#159447] to-[#117a3a] rounded-full"
                          style={{ width: `${Math.min(item.percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Wallet History Modal */}
      {isWalletHistoryOpen && (
        <div className="fixed inset-0 z-[10000] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-[#E6EAF0]">
            <div className="px-6 py-5 bg-white border-b border-[#E6EAF0] flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#1762B5]">
                  <History size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Full Audit History</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-[10px] font-black text-[#159447] uppercase tracking-widest">Wallet Activity Log</p>
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{walletHistoryData.length} Records Found</p>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsWalletHistoryOpen(false)}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#172033] text-white font-black text-[11px] uppercase tracking-wider rounded-xl hover:bg-black transition-colors"
              >
                <X size={16} />
                Exit Audit
              </button>
            </div>

            <div className="flex-1 overflow-auto bg-gray-50/40">
              {walletHistoryLoading ? (
                <div className="h-64 flex flex-col items-center justify-center gap-4">
                  <Loader2 size={36} className="animate-spin text-[#159447]" />
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Loading Ledger...</p>
                </div>
              ) : walletHistoryData.length > 0 ? (
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 z-[115] bg-[#F7F9FC] border-b border-[#E6EAF0]">
                    <tr>
                      <th className="px-6 py-4 font-black text-[#172033] uppercase tracking-wider">Date & Time</th>
                      <th className="px-6 py-4 font-black text-[#172033] uppercase tracking-wider">Reference ID</th>
                      <th className="px-6 py-4 font-black text-[#172033] uppercase tracking-wider">Category</th>
                      <th className="px-6 py-4 font-black text-[#172033] uppercase tracking-wider">Remarks</th>
                      <th className="px-6 py-4 font-black text-[#172033] uppercase tracking-wider text-center">Status</th>
                      <th className="px-6 py-4 font-black text-[#172033] uppercase tracking-wider text-right">Flow</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6EAF0] bg-white">
                    {walletHistoryData.map((log) => (
                      <tr key={log._id} className="hover:bg-[#F7F9FC] transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-900">
                            {new Date(log.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </p>
                          <p className="text-[10px] text-[#159447] font-semibold mt-0.5">
                            {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
                          </p>
                        </td>
                        <td className="px-6 py-4 font-mono text-gray-600">
                          {log.razorpay_order_id || log._id.toString().slice(-10).toUpperCase()}
                        </td>
                        <td className="px-6 py-4 font-bold text-gray-800 uppercase">
                          {log.type.replace(/_/g, ' ')}
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {log.remarks || 'Standard Transaction'}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`text-[10px] font-bold px-3 py-1 rounded-full border ${
                            log.status === 'SUCCESS' ? 'bg-emerald-50 text-[#159447] border-emerald-200' : 
                            log.status === 'FAILED' ? 'bg-rose-50 text-[#D92D32] border-rose-200' : 
                            'bg-amber-50 text-[#F28C16] border-amber-200'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-sm">
                          <span className={log.type.startsWith('CREDIT') ? 'text-[#159447]' : 'text-[#D92D32]'}>
                            {log.type.startsWith('CREDIT') ? '+' : '-'} ₹{log.amount.toLocaleString()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="py-20 text-center text-gray-400 font-bold uppercase text-xs">
                  No transaction activities found in this account
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-white border-t border-[#E6EAF0] flex items-center justify-between text-xs text-gray-600">
              <span>Account: <strong>{employeeProfile?.employeeName || 'Authorized Officer'}</strong></span>
              <span>Organization Audit Standard Compliant</span>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default MainDashboard;
