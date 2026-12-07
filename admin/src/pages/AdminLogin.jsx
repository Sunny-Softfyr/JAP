import { useEffect, useState } from "react";
import { useNavigate, Link, useSearchParams, useLocation } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Lock,
  Phone,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  Shield,
  ShieldCheck,
  ChevronDown,
  Mail,
} from "lucide-react";
import hImage from "../assets/h.png";
import { useAuth } from "../auth/AuthProvider";
import { roleHomePath } from "../auth/auth";
import { authAPI } from "../utils/api";

const FOREST_GREEN = "#164B32";
const PRIMARY_GREEN = "#176B38";
const WARM_WHITE = "#FAFBF8";
const DARK_NAVY = "#192D45";
const SAFFRON = "#FF9933";

const INTERNAL_ROLES = ["staff", "admin"];

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawQueryRole = searchParams.get("role");
  const queryRole = rawQueryRole === "administrative_staff" ? "staff" : rawQueryRole;
  const fallbackRole = location.pathname === "/admin-portal-login" ? "admin" : "staff";
  const initialRole = queryRole && INTERNAL_ROLES.includes(queryRole) ? queryRole : fallbackRole;

  const { getSession, login } = useAuth();
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
    role: initialRole,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Auth method & OTP states (preserved for Administrative Staff accounts without password setup)
  const [loginMethod, setLoginMethod] = useState("mobile"); // "mobile" | "email"
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [phoneValue, setPhoneValue] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [openRoleMenuUpward, setOpenRoleMenuUpward] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (queryRole && INTERNAL_ROLES.includes(queryRole) && queryRole !== formData.role) {
      setFormData((prev) => ({ ...prev, role: queryRole }));
      setOtpSent(false);
      setOtpValue("");
      setResendCooldown(0);
      setError("");
    }
  }, [queryRole]);

  useEffect(() => {
    if (!queryRole && location.pathname !== "/admin-portal-login") return;
    const targetRole = formData.role;
    const sessionForRole = getSession ? getSession(targetRole) : null;
    if (sessionForRole && sessionForRole.token) {
      const timer = setTimeout(() => {
        navigate(roleHomePath(targetRole), { replace: true });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [formData.role, queryRole, location.pathname, getSession, navigate]);

  const handleInputChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    const identifierToUse = loginMethod === "mobile" ? phoneValue : formData.identifier;
    if (!identifierToUse.trim() || !formData.password) {
      setError("Please enter your credentials");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await authAPI.login(
        identifierToUse.trim(),
        formData.password,
        formData.role
      );

      if (response.success && response.data) {
        const { user, token } = response.data;
        if (!INTERNAL_ROLES.includes(user.role)) {
          setError("This portal is restricted to Administrative Staff and Administrators.");
          return;
        }
        login({
          identifier: user.email || user.phone,
          email: user.email,
          phone: user.phone,
          role: user.role,
          token,
          isPasswordSet: user.isPasswordSet,
        });
        navigate(roleHomePath(user.role), { replace: true });
      } else {
        setError(response.error || response.message || "Invalid credentials");
      }
    } catch (err) {
      setError(err.message || "An error occurred during login");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOTP = async () => {
    if (loading) return;
    if (!phoneValue || phoneValue.length !== 10) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await authAPI.nimbusLoginRequest(phoneValue, formData.role);
      if (response.success) {
        setOtpSent(true);
        setOtpValue("");
        setResendCooldown(response.cooldownSeconds || 60);
      } else {
        if (response.retryAfterSeconds) {
          setResendCooldown(response.retryAfterSeconds);
        }
        setError(response.message || response.error || "Failed to send OTP");
      }
    } catch (err) {
      setError(err.message || "An error occurred while requesting OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (loading) return;
    if (!otpValue || otpValue.length !== 6) {
      setError("Please enter the 6-digit OTP sent to your mobile");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await authAPI.nimbusLoginVerify(phoneValue, otpValue, formData.role);
      if (response.success && response.data) {
        const { user, token } = response.data;
        if (!INTERNAL_ROLES.includes(user.role)) {
          setError("This portal is restricted to Administrative Staff and Administrators.");
          return;
        }
        login({
          identifier: user.phone || user.email,
          email: user.email,
          phone: user.phone,
          role: user.role,
          token,
          isPasswordSet: user.isPasswordSet,
        });
        navigate(roleHomePath(user.role), { replace: true });
      } else {
        setError(response.message || response.error || "Verification failed");
      }
    } catch (err) {
      setError(err.message || "An error occurred during verification");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-3 sm:p-6 lg:p-8"
      style={{
        background: "linear-gradient(135deg, #eef2f5 0%, #e5ece8 50%, #f4f7f5 100%)",
        fontFamily: "'Segoe UI', 'Noto Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div
        className="w-full max-w-5xl rounded-3xl flex flex-col lg:flex-row shadow-2xl border border-gray-200/90"
        style={{
          background: WARM_WHITE,
          boxShadow: "0 25px 60px -15px rgba(22, 75, 50, 0.22), 0 0 0 1px rgba(22, 75, 50, 0.06)",
        }}
      >
        {/* LEFT: Branding Panel */}
        <div className="w-full lg:w-1/2 relative overflow-hidden rounded-t-3xl lg:rounded-tr-none lg:rounded-l-3xl bg-[#16A34A] border-b lg:border-b-0 lg:border-r border-gray-200/70 flex items-center justify-center p-0">
          <img
            src={hImage}
            alt="Jan Arogya Pariyojana Branding"
            className="w-full h-full object-contain object-center block"
          />
        </div>

        {/* RIGHT: Internal Login Panel */}
        <div className="w-full lg:w-1/2 p-6 sm:p-8 lg:p-10 xl:p-12 flex flex-col justify-center bg-[#FAFBF8] rounded-b-3xl lg:rounded-bl-none lg:rounded-r-3xl">
          <div className="mb-6">
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider mb-2 border"
              style={{ background: "#f0fdf4", color: PRIMARY_GREEN, borderColor: "#bbf7d0" }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: PRIMARY_GREEN }} />
              <span>जन आरोग्य परियोजना • Internal Access</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: DARK_NAVY }}>
              Internal Portal Login
            </h1>
            <p className="text-xs sm:text-sm font-medium text-gray-500 mt-1">
              Authorized access for Administrative Staff and Administrators.
            </p>
            <div className="flex items-center gap-1.5 mt-2.5">
              <div className="w-10 h-1 rounded-full" style={{ background: PRIMARY_GREEN }} />
              <div className="w-3 h-1 rounded-full" style={{ background: SAFFRON }} />
            </div>
          </div>

          <div className="space-y-4 sm:space-y-5">
            {/* Role Dropdown */}
            <div>
              <label
                className="block text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5"
                style={{ color: DARK_NAVY }}
              >
                <CheckCircle2 size={15} style={{ color: PRIMARY_GREEN }} />
                <span>Login as / लॉगिन प्रकार</span>
              </label>
              <div className="relative" id="internal-role-dropdown-container">
                <button
                  type="button"
                  onClick={() => {
                    if (!isRoleMenuOpen) {
                      const el = document.getElementById("internal-role-dropdown-container");
                      if (el) {
                        const rect = el.getBoundingClientRect();
                        const spaceBelow = window.innerHeight - rect.bottom;
                        setOpenRoleMenuUpward(spaceBelow < 180 && rect.top > spaceBelow);
                      }
                    }
                    setIsRoleMenuOpen(!isRoleMenuOpen);
                  }}
                  className="w-full h-12 pl-10 pr-10 bg-white border-2 rounded-xl text-sm font-bold text-left transition-all focus:outline-none flex items-center relative z-20 hover:border-gray-300"
                  style={{
                    borderColor: isRoleMenuOpen ? PRIMARY_GREEN : "#e5e7eb",
                    color: DARK_NAVY,
                  }}
                >
                  <div className="absolute left-3" style={{ color: PRIMARY_GREEN }}>
                    {formData.role === "staff" ? <Shield size={18} /> : <ShieldCheck size={18} />}
                  </div>
                  <span className="truncate">
                    {formData.role === "staff"
                      ? "Administrative Staff (प्रशासनिक कर्मचारी)"
                      : "Administrator (व्यवस्थापक)"}
                  </span>
                  <div
                    className="absolute right-3 transition-transform duration-300"
                    style={{ transform: isRoleMenuOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                  >
                    <ChevronDown size={18} className="text-gray-400" />
                  </div>
                </button>

                {isRoleMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsRoleMenuOpen(false)} />
                    <div
                      className={`absolute left-0 right-0 bg-white border-2 rounded-2xl shadow-2xl overflow-y-auto overflow-x-hidden overscroll-contain max-h-[min(200px,35vh)] sm:max-h-[240px] z-30 animate-in fade-in duration-200 ${
                        openRoleMenuUpward
                          ? "bottom-full mb-2 slide-in-from-bottom-2"
                          : "top-full mt-2 slide-in-from-top-2"
                      }`}
                      style={{ borderColor: "#bbf7d0" }}
                    >
                      {[
                        {
                          value: "staff",
                          label: "Administrative Staff",
                          hindi: "प्रशासनिक कर्मचारी",
                          icon: Shield,
                        },
                        {
                          value: "admin",
                          label: "Administrator",
                          hindi: "व्यवस्थापक (Admin)",
                          icon: ShieldCheck,
                        },
                      ].map((opt) => {
                        const Icon = opt.icon;
                        const active = formData.role === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              setFormData((p) => ({ ...p, role: opt.value }));
                              setSearchParams({ role: opt.value });
                              setIsRoleMenuOpen(false);
                              setOtpSent(false);
                              setOtpValue("");
                              setResendCooldown(0);
                              setError("");
                            }}
                            className="w-full px-4 py-3 flex items-center gap-3 transition-all duration-200 text-left group"
                            style={{
                              background: active ? "#f0fdf4" : "transparent",
                              color: active ? PRIMARY_GREEN : DARK_NAVY,
                            }}
                          >
                            <div
                              className={`p-2 rounded-lg transition-colors ${
                                active
                                  ? "bg-[#176B38] text-white"
                                  : "bg-gray-50 text-gray-400 group-hover:bg-green-50 group-hover:text-[#176B38]"
                              }`}
                            >
                              <Icon size={16} />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-sm font-bold truncate">{opt.label}</span>
                              <span
                                className={`text-[10px] font-medium truncate ${
                                  active ? "text-[#176B38]" : "text-gray-400"
                                }`}
                              >
                                {opt.hindi}
                              </span>
                            </div>
                            {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#176B38]" />}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Credentials Form */}
            {loginMethod === "mobile" ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label
                      className="block text-xs font-bold uppercase tracking-wider"
                      style={{ color: DARK_NAVY }}
                    >
                      Mobile Number / मोबाइल नंबर
                    </label>
                    {otpSent && (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtpValue("");
                          setResendCooldown(0);
                          setError("");
                        }}
                        className="text-xs font-bold hover:underline"
                        style={{ color: PRIMARY_GREEN }}
                      >
                        Change Number
                      </button>
                    )}
                  </div>
                  <div className="relative group">
                    <div className="absolute left-0 top-0 bottom-0 flex items-center gap-1.5 pl-3.5 pr-2.5 border-r-2 border-gray-100 h-full">
                      <Phone size={15} className="text-gray-400" />
                      <span className="text-xs font-bold text-gray-500">+91</span>
                    </div>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phoneValue}
                      disabled={otpSent}
                      onChange={(e) => {
                        setPhoneValue(e.target.value.replace(/\D/g, "").slice(0, 10));
                        setError("");
                      }}
                      placeholder="10-digit mobile number"
                      className="w-full h-12 pl-20 pr-4 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-[#176B38] disabled:bg-gray-50"
                      style={{ color: DARK_NAVY }}
                    />
                  </div>
                </div>

                {!otpSent ? (
                  <div>
                    <label
                      className="block text-xs font-bold uppercase tracking-wider mb-2"
                      style={{ color: DARK_NAVY }}
                    >
                      Password / पासवर्ड
                    </label>
                    <div className="relative group">
                      <Lock
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                        placeholder="Enter password"
                        className="w-full h-12 pl-10 pr-12 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-[#176B38]"
                        style={{ color: DARK_NAVY }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label
                        className="block text-xs font-bold uppercase tracking-wider"
                        style={{ color: DARK_NAVY }}
                      >
                        6-Digit OTP / 6-अंकीय ओटीपी
                      </label>
                      {resendCooldown > 0 ? (
                        <span className="text-xs font-medium text-gray-400">
                          Resend in {resendCooldown}s
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRequestOTP}
                          className="text-xs font-bold hover:underline"
                          style={{ color: PRIMARY_GREEN }}
                        >
                          Resend OTP
                        </button>
                      )}
                    </div>
                    <div className="relative group">
                      <MessageSquare
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpValue}
                        onChange={(e) => {
                          setOtpValue(e.target.value.replace(/\D/g, "").slice(0, 6));
                          setError("");
                        }}
                        onKeyDown={(e) => e.key === "Enter" && handleVerifyOTP()}
                        placeholder="Enter 6-digit OTP"
                        className="w-full h-12 pl-10 pr-4 bg-white border-2 border-gray-200 rounded-xl text-sm font-bold tracking-[0.2em] focus:outline-none focus:border-[#176B38]"
                        style={{ color: DARK_NAVY }}
                      />
                    </div>
                  </div>
                )}

                {!otpSent && (
                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod("email");
                        setError("");
                      }}
                      className="text-xs font-bold hover:underline"
                      style={{ color: PRIMARY_GREEN }}
                    >
                      Login with Email
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    className="block text-xs font-bold uppercase tracking-wider mb-2"
                    style={{ color: DARK_NAVY }}
                  >
                    Email Address / ईमेल पता
                  </label>
                  <div className="relative group">
                    <Mail
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="email"
                      name="identifier"
                      value={formData.identifier}
                      onChange={handleInputChange}
                      placeholder="Enter email address"
                      className="w-full h-12 pl-10 pr-4 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-[#176B38]"
                      style={{ color: DARK_NAVY }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs font-bold uppercase tracking-wider mb-2"
                    style={{ color: DARK_NAVY }}
                  >
                    Password / पासवर्ड
                  </label>
                  <div className="relative group">
                    <Lock
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                      placeholder="Enter password"
                      className="w-full h-12 pl-10 pr-12 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-[#176B38]"
                      style={{ color: DARK_NAVY }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMethod("mobile");
                      setError("");
                    }}
                    className="text-xs font-bold hover:underline"
                    style={{ color: PRIMARY_GREEN }}
                  >
                    Login with Mobile Number
                  </button>
                </div>
              </div>
            )}

            {formData.role === "staff" && !otpSent && (
              <div className="flex justify-end items-center text-xs">
                <Link
                  to={`/forgot-password?role=${formData.role}`}
                  className="font-bold hover:underline"
                  style={{ color: PRIMARY_GREEN }}
                >
                  Forgot Password?
                </Link>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-bold text-center">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={otpSent ? handleVerifyOTP : handleLogin}
              disabled={loading}
              className="w-full h-12 text-white font-bold rounded-xl shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-sm disabled:opacity-50"
              style={{
                background: `linear-gradient(135deg, ${FOREST_GREEN} 0%, ${PRIMARY_GREEN} 100%)`,
                boxShadow: "0 6px 20px -5px rgba(23, 107, 56, 0.4)",
              }}
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  <span>{otpSent ? "Verify OTP & Login" : "Sign In"}</span>
                  <ArrowRight size={17} />
                </>
              )}
            </button>

            {formData.role === "staff" && loginMethod === "mobile" && !otpSent && (
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={handleRequestOTP}
                  disabled={loading}
                  className="text-xs font-bold hover:underline inline-flex items-center gap-1 disabled:opacity-50"
                  style={{ color: PRIMARY_GREEN }}
                >
                  <span>Don't have a password? Login with OTP</span>
                </button>
              </div>
            )}

            <div className="pt-3 border-t border-gray-200/80 flex items-center justify-between text-xs text-gray-500">
              <span>Public user (Applicant / Donor / Employee)?</span>
              <Link to="/login" className="font-bold hover:underline" style={{ color: PRIMARY_GREEN }}>
                Public Login →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
