import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";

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
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-sm font-medium text-gray-600">
          Verifying access...
        </div>
      </div>
    );
  }

  if (applicantPaidStatus !== "paid") {
    return <Navigate to="/applicant/dashboard" replace />;
  }

  return children;
}
