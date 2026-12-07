import React, { useEffect } from "react";
import { Navigate, useSearchParams, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { getLoginPathForRole } from "../auth/auth";

/**
 * Resolve configured landing website base URL
 */
function getLandingWebsiteUrl() {
  if (import.meta.env.VITE_LANDING_URL) {
    return import.meta.env.VITE_LANDING_URL;
  }
  if (import.meta.env.DEV) {
    return "http://localhost:5173/";
  }
  if (typeof window !== "undefined" && window.location.origin.includes("profile.janarogyapariyojana.com")) {
    return window.location.origin.replace("profile.janarogyapariyojana.com", "janarogyapariyojana.com") + "/";
  }
  return "https://janarogyapariyojana.com/";
}

export default function Logout() {
  const { logout, role: activeRole } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const roleParam =
    searchParams.get("role") ||
    (location.state && location.state.role) ||
    activeRole ||
    (typeof window !== "undefined" ? sessionStorage.getItem("jssa_active_role") : null);

  useEffect(() => {
    const performLogout = async () => {
      try {
        await logout(roleParam);
      } finally {
        if (roleParam === "applicant") {
          const landingUrl = getLandingWebsiteUrl();
          window.location.replace(landingUrl);
        }
      }
    };
    performLogout();
  }, [logout, roleParam]);

  // For applicants, redirect directly to landing website and do not render login page
  if (roleParam === "applicant") {
    return null;
  }

  const targetPath = getLoginPathForRole(roleParam);
  return <Navigate to={targetPath} replace />;
}
