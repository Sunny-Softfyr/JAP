import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { User, Phone, Mail, MapPin, Save, Loader2, CheckCircle2, AlertCircle, Lock } from "lucide-react";
import { donorAPI } from "../../utils/api";

export default function DonorProfile() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let mounted = true;
    const loadProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await donorAPI.getProfile();
        if (!mounted) return;
        if (res?.success && res.data?.profile) {
          const p = res.data.profile;
          setForm({
            name: p.name || "",
            phone: p.phone || "",
            email: p.email || "",
            address: p.address || "",
          });
        } else {
          setError(res?.message || res?.error || "Failed to load profile.");
        }
      } catch (err) {
        if (mounted) setError(err?.message || "Failed to load profile.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await donorAPI.updateProfile({
        name: form.name,
        email: form.email,
        address: form.address,
      });
      if (res?.success && res.data?.profile) {
        const p = res.data.profile;
        setForm({
          name: p.name || "",
          phone: p.phone || form.phone,
          email: p.email || "",
          address: p.address || "",
        });
        setSuccess("Profile updated successfully.");
      } else {
        setError(res?.message || res?.error || "Failed to update profile.");
      }
    } catch (err) {
      setError(err?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout activePath="/donor/profile">
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#172033] flex items-center gap-2">
            <User className="w-6 h-6 text-[#159447]" />
            My Profile
          </h1>
          <p className="text-sm text-[#687386] mt-0.5">
            Manage your donor contact details. Your verified mobile number is protected.
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-[#E6EAF0] p-12 flex flex-col items-center justify-center text-[#687386]">
            <Loader2 className="w-8 h-8 animate-spin text-[#159447] mb-3" />
            <p className="text-sm font-medium">Loading profile...</p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-[#E6EAF0] shadow-sm p-6 space-y-5"
          >
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}
            {success && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#159447] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {success}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5">
                Donor Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6EAF0] text-sm font-medium text-[#172033] focus:outline-none focus:border-[#159447]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5">
                Registered Mobile Number (Verified)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  readOnly
                  disabled
                  value={form.phone ? `+91 ${form.phone}` : ""}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E6EAF0] bg-gray-50 text-sm font-semibold text-[#687386] cursor-not-allowed"
                />
                <Lock className="w-4 h-4 text-gray-400 absolute right-3.5 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Enter your email address"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6EAF0] text-sm font-medium text-[#172033] focus:outline-none focus:border-[#159447]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5">
                Address
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Enter your permanent address"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6EAF0] text-sm font-medium text-[#172033] focus:outline-none focus:border-[#159447]"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#159447] hover:bg-[#117a3a] text-white text-sm font-bold disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
