import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import DonationPage from "../../../../landing/src/pages/DonationPage.jsx";
import { applicationsAPI, authAPI, donationsAPI } from "../../utils/api";
import { useAuth } from "../../auth/AuthProvider";

export default function ApplicantDonate() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [initialDonor, setInitialDonor] = useState(null);

  useEffect(() => {
    let mounted = true;
    const loadProfile = async () => {
      try {
        const [appsRes, meRes] = await Promise.allSettled([
          applicationsAPI.getAll({ limit: 1 }),
          authAPI.getProfile(),
        ]);

        if (!mounted) return;

        const latestApp =
          appsRes.status === "fulfilled" && appsRes.value?.success
            ? appsRes.value?.data?.applications?.[0] || null
            : null;

        const authUser =
          meRes.status === "fulfilled" && meRes.value?.success
            ? meRes.value?.data?.user || null
            : null;

        const addressParts = [
          latestApp?.address,
          latestApp?.district,
          latestApp?.state,
          latestApp?.pincode,
        ].filter(Boolean);

        setInitialDonor({
          name: latestApp?.candidateName || authUser?.name || "",
          email: latestApp?.email || authUser?.email || "",
          phone: latestApp?.mobile || authUser?.phone || "",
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
  }, []);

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
