import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import { clearSession, getSession, setSession, getAllSessions, getRoleFromPath } from "./auth.js";
import { api, applicationsAPI, authAPI } from "../utils/api";

const GREEN = "#3AB000";
const GREEN_DARK = "#2d8a00";

export function AuthProvider({ children }) {
  const [sessions, setSessions] = useState(() => getAllSessions());
  const [currentPath, setCurrentPath] = useState(() => typeof window !== "undefined" ? window.location.pathname : "");
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [applicantPaidStatus, setApplicantPaidStatus] = useState("idle"); // "idle" | "loading" | "paid" | "unpaid" | "error"
  const verifiedApplicantKeyRef = useRef(null);
  const inFlightApplicantKeyRef = useRef(null);

  // Monitor location changes
  useEffect(() => {
    const handleLocationChange = () => {
      if (typeof window !== "undefined" && window.location.pathname !== currentPath) {
        setCurrentPath(window.location.pathname);
      }
    };

    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);

    const interval = setInterval(handleLocationChange, 400);

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
      clearInterval(interval);
    };
  }, [currentPath]);

  // Synchronize multi-session storage changes across tabs and local events
  useEffect(() => {
    const handleAuthChange = () => {
      setSessions(getAllSessions());
    };

    const handleStorage = (e) => {
      if (!e.key || e.key.startsWith("jssa_auth")) {
        setSessions(getAllSessions());
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("jssa_auth_changed", handleAuthChange);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("jssa_auth_changed", handleAuthChange);
    };
  }, []);

  // Resolve active session based on current route context
  const activeRouteRole = getRoleFromPath(currentPath);
  const session = useMemo(() => {
    // 1. If currently on a role-scoped route, bind strictly to that exact role's session
    if (activeRouteRole) {
      if (typeof window !== "undefined" && sessions[activeRouteRole]) {
        try {
          sessionStorage.setItem("jssa_active_role", activeRouteRole);
        } catch (_) {}
      }
      return sessions[activeRouteRole] || null;
    }

    // 2. If on /login with a query param, resolve strictly for that requested role
    if (typeof window !== "undefined" && window.location.pathname === "/login") {
      const qRole = new URLSearchParams(window.location.search).get("role");
      if (qRole) {
        return sessions[qRole] || null;
      }
    }

    // 3. For public/landing routes, never fall back to an arbitrary admin/other session
    const publicPaths = [
      "/",
      "/login",
      "/internal-login",
      "/admin-portal-login",
      "/landing",
      "/about",
      "/membership",
      "/services",
      "/jobs",
      "/notifications",
      "/gallery",
      "/verification",
      "/contacts",
      "/forgot-password",
      "/student-register",
    ];
    if (publicPaths.includes(currentPath) || currentPath.startsWith("/job-postings/view/")) {
      return null;
    }

    // 4. For shared or unscoped routes (e.g. /application-form), check current tab's active role
    if (typeof window !== "undefined") {
      const tabRole = sessionStorage.getItem("jssa_active_role");
      if (tabRole && sessions[tabRole]) {
        return sessions[tabRole];
      }
    }

    // 5. Default fallback: ONLY if there is exactly one active session
    const activeSessions = Object.values(sessions);
    if (activeSessions.length === 1) {
      return activeSessions[0];
    }

    return null;
  }, [activeRouteRole, sessions, currentPath]);

  // Check for role mismatch (e.g., upgraded on another system)
  useEffect(() => {
    let lastChecked = 0;
    const checkRoleSync = async () => {
      if (!session || !session.token || session.role !== "applicant") return;
      
      // Throttle sync checks to once per minute to avoid loops
      const now = Date.now();
      if (now - lastChecked < 60000) return;
      lastChecked = now;

      try {
        const res = await api.auth.getMe();
        if (res.success && res.data.user.role === "employee") {
          setShowUpgradeModal(true);
        }
      } catch (err) {
        console.error("Role sync check failed:", err);
      }
    };

    checkRoleSync();
    window.addEventListener("focus", checkRoleSync);
    
    // Active session polling (30s)
    const pollInterval = setInterval(async () => {
      if (session && session.token) {
        try {
          await api.auth.getMe();
        } catch (err) {
          // Handled by interceptor
        }
      }
    }, 30000); 

    return () => {
      window.removeEventListener("focus", checkRoleSync);
      clearInterval(pollInterval);
    };
  }, [session]);

  const [isZoneLocked, setIsZoneLocked] = useState(true);
  const [employeeProfile, setEmployeeProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const fetchProfileStatus = async () => {
    if (!session) {
      setEmployeeProfile(null);
      setIsZoneLocked(true);
      return;
    }

    if (session.role === "employee") {
      try {
        const { employeesAPI } = await import("../utils/api");
        const res = await employeesAPI.getProfile();
        if (res.success) {
          setIsZoneLocked(res.data.isZoneLocked);
          setEmployeeProfile(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch employee profile status:", err);
      }
    } else if (session.role === "staff") {
      try {
        const { apiRequest } = await import("../utils/api");
        const res = await apiRequest("/administrative-staff/me", { method: "GET" });
        if (res.success) {
          setEmployeeProfile(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch staff profile status:", err);
      }
    } else if (session.role === "pharmacy") {
      try {
        const { pharmaciesAPI } = await import("../utils/api");
        const res = await pharmaciesAPI.getProfile();
        if (res.success && res.pharmacy) {
          setEmployeeProfile(res.pharmacy);
        }
      } catch (err) {
        console.error("Failed to fetch pharmacy profile status:", err);
      }
    } else {
      setEmployeeProfile(null);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      if (!session) {
        setEmployeeProfile(null);
        setIsZoneLocked(true);
        setProfileLoading(false);
        return;
      }

      // Clear stale profile from previous login before fetching fresh status
      setEmployeeProfile(null);
      setProfileLoading(true);

      await fetchProfileStatus();

      if (!cancelled) {
        setProfileLoading(false);
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [session]);

  const applicantSessionKey = useMemo(() => {
    if (session?.role !== "applicant" || !session?.token) return null;
    const uid = session?.user?.id || session?.user?._id || session?.identifier || "";
    return `${uid}:${session.token}`;
  }, [session?.role, session?.token, session?.user?.id, session?.user?._id, session?.identifier]);

  useEffect(() => {
    if (!applicantSessionKey) {
      verifiedApplicantKeyRef.current = null;
      inFlightApplicantKeyRef.current = null;
      setApplicantPaidStatus("idle");
      return;
    }

    if (verifiedApplicantKeyRef.current === applicantSessionKey) {
      return;
    }

    if (inFlightApplicantKeyRef.current === applicantSessionKey) {
      return;
    }

    let cancelled = false;
    inFlightApplicantKeyRef.current = applicantSessionKey;
    setApplicantPaidStatus("loading");

    const verifyPaidStatus = async () => {
      try {
        const res = await applicationsAPI.getAll({
          paymentStatus: "paid",
          limit: 1,
        });

        if (cancelled) return;

        if (!res?.success) {
          inFlightApplicantKeyRef.current = null;
          setApplicantPaidStatus("error");
          return;
        }

        const hasPaidApp =
          (res.data?.pagination?.total || 0) > 0 ||
          (res.data?.applications || []).some(
            (app) => String(app?.paymentStatus || "").toLowerCase() === "paid"
          );

        verifiedApplicantKeyRef.current = applicantSessionKey;
        inFlightApplicantKeyRef.current = null;
        setApplicantPaidStatus(hasPaidApp ? "paid" : "unpaid");
      } catch {
        if (cancelled) return;
        inFlightApplicantKeyRef.current = null;
        setApplicantPaidStatus("error");
      }
    };

    verifyPaidStatus();

    return () => {
      cancelled = true;
      if (inFlightApplicantKeyRef.current === applicantSessionKey) {
        inFlightApplicantKeyRef.current = null;
      }
    };
  }, [applicantSessionKey]);

  const value = useMemo(() => {
    return {
      session,
      sessions,
      getSession: (role) => (role ? sessions[role] || getSession(role) : session),
      isAuthenticated: Boolean(session && session.token),
      role: session?.role,
      identifier: session?.identifier,
      token: session?.token,
      isZoneLocked,
      employeeProfile,
      profileLoading,
      applicantPaidStatus,
      isPaidApplicant: applicantPaidStatus === "paid",
      refreshProfile: async () => {
        setProfileLoading(true);
        setEmployeeProfile(null);
        await fetchProfileStatus();
        setProfileLoading(false);
      },
      login: ({ identifier, email, phone, role, token, isPasswordSet }) => {
        setSession({ identifier, email, phone, role, token, isPasswordSet });
      },
      logout: async (targetRole) => {
        const roleToLogout = targetRole || session?.role || activeRouteRole || (typeof window !== "undefined" ? sessionStorage.getItem("jssa_active_role") : null) || "admin";
        setEmployeeProfile(null);
        setProfileLoading(false);
        verifiedApplicantKeyRef.current = null;
        inFlightApplicantKeyRef.current = null;
        setApplicantPaidStatus("idle");
        try {
          if (typeof window !== "undefined" && sessionStorage.getItem("jssa_active_role") === roleToLogout) {
            sessionStorage.removeItem("jssa_active_role");
          }
        } catch (_) {}
        await authAPI.logout(roleToLogout);
      },
    };
  }, [session, sessions, isZoneLocked, employeeProfile, profileLoading, activeRouteRole, applicantPaidStatus]);

  return (
    <AuthContext.Provider value={value}>
      {children}
      
      {/* Role Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center transform transition-all animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">🎉</span>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Congratulations! Account Upgraded
            </h2>
            <p className="text-sm text-gray-500 mb-1">
              (बधाई हो! आपका अकाउंट अपडेट हो गया है)
            </p>
            
            <div className="bg-green-50 rounded-xl p-4 my-6 border border-green-100">
              <p className="text-gray-700 leading-relaxed font-medium">
                Your role has been upgraded to <span className="text-green-600 font-bold uppercase">Employee</span>. 
                Please logout and login again to access your new dashboard.
              </p>
            </div>
            
            <button
              onClick={() => {
                clearSession();
                setShowUpgradeModal(false);
              }}
              className="w-full py-4 bg-[#3AB000] text-white rounded-xl font-bold shadow-lg shadow-green-200 hover:bg-[#2d8a00] transition-all transform active:scale-95"
            >
              LOGOUT & RELOGIN
            </button>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
