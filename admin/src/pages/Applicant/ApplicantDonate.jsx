import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import DonationPage from "../../../../landing/src/pages/DonationPage.jsx";
import { applicationsAPI, authAPI, donationsAPI } from "../../utils/api";
import { useAuth } from "../../auth/AuthProvider";

export default function ApplicantDonate() {
  const navigate = useNavigate();
  const { user: authContextUser, logout } = useAuth();
  const [initialDonor, setInitialDonor] = useState(null);

  useEffect(() => {
    let mounted = true;
    const loadProfile = async () => {
      try {
        const [meRes, appsRes] = await Promise.allSettled([
          authAPI.getMe(),
          applicationsAPI.getAll({ limit: 1 }),
        ]);

        if (!mounted) return;

        const authUser =
          meRes.status === "fulfilled" && meRes.value?.success
            ? meRes.value?.data?.user || null
            : authContextUser || null;

        const latestApp =
          appsRes.status === "fulfilled" && appsRes.value?.success
            ? appsRes.value?.data?.applications?.[0] || null
            : null;

        const addressParts = [
          latestApp?.address,
          latestApp?.district,
          latestApp?.state,
          latestApp?.pincode,
        ].filter(Boolean);

        setInitialDonor({
          name: authUser?.name || latestApp?.candidateName || "",
          email: authUser?.email || latestApp?.email || "",
          phone: authUser?.phone || latestApp?.mobile || "",
          address: addressParts.join(", "),
        });
      } catch {
        // Leave missing fields empty
      }
    };
    loadProfile();
    return () => {
      mounted = false;
    };
  }, [authContextUser]);

  const handleAuthRequired = () => {
    logout("applicant");
    navigate("/login?role=applicant", { replace: true });
  };

  return (
    <DashboardLayout activePath="/applicant/donate">
      <div className="bg-[#F7F9FC] min-h-screen">
        <DonationPage
          apiClient={donationsAPI}
          initialDonor={initialDonor}
          requireAuthSession={true}
          onAuthRequired={handleAuthRequired}
          hideNoLoginBadge={true}
        />
      </div>
    </DashboardLayout>
  );
}
