import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import GlobalLoader from "../GlobalLoader";

/**
 * Protects applicant-only paid routes using the shared in-memory paid status
 * verified once per authenticated applicant session in AuthProvider.
 */
export default function RequirePaidApplicant({ children }) {
  const { role, session, applicantPaidStatus } = useAuth();

  if (role !== "applicant" || !session?.token) {
    return <Navigate to="/applicant/dashboard" replace />;
  }

  if (applicantPaidStatus === "idle" || applicantPaidStatus === "loading") {
    return <GlobalLoader visible message="Verifying access" />;
  }

  if (applicantPaidStatus !== "paid") {
    return <Navigate to="/applicant/dashboard" replace />;
  }

  return children;
}
