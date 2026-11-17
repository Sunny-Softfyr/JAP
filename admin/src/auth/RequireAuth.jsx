import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import { roleHomePath, getRoleFromPath } from "./auth";

export function RequireAuth() {
  const { getSession, session } = useAuth();
  const location = useLocation();
  const routeRole = getRoleFromPath(location.pathname);

  // If currently traversing a role-scoped route, check that exact role's session
  const currentSession = (routeRole && getSession) ? getSession(routeRole) : session;
  const isAuthenticated = Boolean(currentSession && currentSession.token);

  if (!isAuthenticated) {
    const loginTarget = routeRole ? `/login?role=${routeRole}` : "/";
    return <Navigate to={loginTarget} replace state={{ from: location.pathname }} />;
  }

  // If authenticated but role missing, redirect to login
  if (!currentSession?.role) return <Navigate to="/" replace />;

  return <Outlet />;
}

/**
 * @param {{ allow: Array<string>, children?: React.ReactNode }} props
 */
export function RequireRole({ allow, children }) {
  const { getSession, session } = useAuth();
  const location = useLocation();
  const routeRole = getRoleFromPath(location.pathname);

  // Strictly check if ANY allowed role has an active session
  let matchedSession = null;
  if (routeRole && allow.includes(routeRole)) {
    matchedSession = getSession ? getSession(routeRole) : null;
  }

  if (!matchedSession) {
    for (const r of allow) {
      const s = getSession ? getSession(r) : null;
      if (s && s.token) {
        matchedSession = s;
        break;
      }
    }
  }

  if (!matchedSession && session && allow.includes(session.role)) {
    matchedSession = session;
  }

  if (!matchedSession) {
    const primaryRole = allow[0] || "applicant";
    return (
      <Navigate
        to={`/login?role=${primaryRole}`}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // Return children if provided, otherwise return Outlet for layout routes
  return children ? children : <Outlet />;
}
