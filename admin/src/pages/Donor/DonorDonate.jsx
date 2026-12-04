import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import DonationPage from "../../../../landing/src/pages/DonationPage.jsx";
import { donorAPI, donationsAPI } from "../../utils/api";
import { useAuth } from "../../auth/AuthProvider";

export default function DonorDonate() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [initialDonor, setInitialDonor] = useState(null);

  useEffect(() => {
    let mounted = true;
    const loadProfile = async () => {
      try {
        const res = await donorAPI.getProfile();
        if (!mounted) return;
        const profile = res?.success ? res.data?.profile : null;
        if (profile) {
          setInitialDonor({
            name: profile.name || "",
            email: profile.email || "",
            phone: profile.phone || "",
            pan: profile.pan || "",
            address: profile.address || "",
          });
        }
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
    logout("donor");
    navigate("/login?role=donor", { replace: true });
  };

  return (
    <DashboardLayout activePath="/donor/donate">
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
