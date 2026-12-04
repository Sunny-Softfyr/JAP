import { useEffect, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import {
  Eye,
  EyeOff,
  User,
  Lock,
  Phone,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  Briefcase,
  Shield,
  ShieldCheck,
  ChevronDown,
  CreditCard,
  HeartHandshake
} from "lucide-react";
import hImage from "../assets/h.png";
import { useAuth } from "../auth/AuthProvider";
import { roleHomePath, SUPPORTED_ROLES } from "../auth/auth";
import { authAPI } from "../utils/api";

const FOREST_GREEN = "#164B32";
const PRIMARY_GREEN = "#176B38";
const WARM_WHITE = "#FAFBF8";
const DARK_NAVY = "#192D45";
const SAFFRON = "#FF9933";

export default function JSSAbhiyanLogin() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawQueryRole = searchParams.get("role");
  const queryRole = rawQueryRole === "administrative_staff" ? "staff" : rawQueryRole;
  const initialRole = queryRole && SUPPORTED_ROLES.includes(queryRole) ? queryRole : "applicant";

  const { getSession, login } = useAuth();
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
    role: initialRole,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [promotedUserName, setPromotedUserName] = useState("");

  // Nimbus OTP States
  const [loginMethod, setLoginMethod] = useState("otp"); // Default to "otp"
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [phoneValue, setPhoneValue] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [openRoleMenuUpward, setOpenRoleMenuUpward] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const isPasswordlessRole =
    formData.role === "applicant" || formData.role === "employee" || formData.role === "donor";

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleInputChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // Sync role with query param if it changes
  useEffect(() => {
    if (queryRole && SUPPORTED_ROLES.includes(queryRole) && queryRole !== formData.role) {
      setFormData((prev) => ({ ...prev, role: queryRole }));
      setOtpSent(false);
      setOtpValue("");
      setResendCooldown(0);
      setError("");
    }
  }, [queryRole]);

  // Only redirect if a session already exists FOR THE SPECIFIC REQUESTED ROLE (when role is explicitly requested)
  useEffect(() => {
    if (!queryRole) return;

    const targetRole = formData.role;
    const sessionForRole = getSession ? getSession(targetRole) : null;
    if (sessionForRole && sessionForRole.token) {
      const timer = setTimeout(() => {
        navigate(roleHomePath(targetRole), { replace: true });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [formData.role, queryRole, getSession, navigate]);

  useEffect(() => {
    return () => { };
  }, []);

  const handleLogin = async () => {
    const identifierToUse = loginMethod === "otp" ? phoneValue : formData.identifier;
    if (!identifierToUse.trim() || !formData.password) {
      setError("Please enter mobile/email and password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await authAPI.login(
        identifierToUse.trim(),
        formData.password,
        formData.role,
      );

      if (response.success && response.data) {
        const { user, token } = response.data;

        // Check if user was promoted to employee after MOU payment
        if (formData.role === "applicant" && user.role === "employee") {
          setPromotedUserName(user.candidateName || user.name || "Applicant");
          setShowEmployeeModal(true);
          setFormData(prev => ({ ...prev, identifier: "", password: "" }));
          return;
        }

        login({
          identifier: user.email || user.phone,
          email: user.email,
          phone: user.phone,
          role: user.role,
          token: token,
          isPasswordSet: user.isPasswordSet,
        });
        navigate(roleHomePath(user.role), { replace: true });
      } else if (response.error) {
        setError(response.error);
      } else {
        setError("Login failed. Please check your credentials.");
      }
    } catch (err) {
      setError(err.message || "Login failed. Please check your credentials.");
      console.error("Login error:", err);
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

        if (formData.role === "applicant" && user.role === "employee") {
          setPromotedUserName(user.candidateName || user.name || "Applicant");
          setShowEmployeeModal(true);
          setPhoneValue("");
          setOtpValue("");
          setOtpSent(false);
          setResendCooldown(0);
          return;
        }

        login({
          identifier: user.phone || user.email,
          email: user.email,
          phone: user.phone,
          role: user.role,
          token: token,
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
        background: "linear-gradient(135deg, #f0f4f1 0%, #e9f0ea 50%, #f6faf7 100%)",
        fontFamily: "'Segoe UI', 'Noto Sans', -apple-system, BlinkMacSystemFont, sans-serif"
      }}
    >
      <div
        className="w-full max-w-5xl rounded-3xl flex flex-col lg:flex-row shadow-2xl border border-gray-200/90"
        style={{
          background: WARM_WHITE,
          boxShadow: "0 25px 60px -15px rgba(22, 75, 50, 0.22), 0 0 0 1px rgba(22, 75, 50, 0.06)"
        }}
      >
        {/* LEFT: Full-Height Branding Panel */}
        <div
          className="w-full lg:w-1/2 relative overflow-hidden rounded-t-3xl lg:rounded-tr-none lg:rounded-l-3xl
  bg-[#16A34A]
  border-b lg:border-b-0 lg:border-r border-gray-200/70
  flex items-center justify-center p-0"
        >
          <img
            src={hImage}
            alt="Jan Arogya Pariyojana Branding"
            className="w-full h-full object-contain object-center block"
          />
        </div>

        {/* RIGHT: Login Panel (~50% width) */}
        <div className="w-full lg:w-1/2 p-6 sm:p-8 lg:p-10 xl:p-12 flex flex-col justify-center bg-[#FAFBF8] rounded-b-3xl lg:rounded-bl-none lg:rounded-r-3xl">
          {/* Header */}
          <div className="mb-6">
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider mb-2 border"
              style={{ background: "#f0fdf4", color: PRIMARY_GREEN, borderColor: "#bbf7d0" }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: PRIMARY_GREEN }} />
              <span>जन आरोग्य परियोजना • Login Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: DARK_NAVY }}>
              Welcome Back
            </h1>
            <p className="text-xs sm:text-sm font-medium text-gray-500 mt-1">
              Sign in to access your account &amp; services
            </p>
            <div className="flex items-center gap-1.5 mt-2.5">
              <div className="w-10 h-1 rounded-full" style={{ background: PRIMARY_GREEN }} />
              <div className="w-3 h-1 rounded-full" style={{ background: SAFFRON }} />
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4 sm:space-y-5">
            {/* Login as Dropdown */}
            <div>
              <label
                className="block text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5"
                style={{ color: DARK_NAVY }}
              >
                <CheckCircle2 size={15} style={{ color: PRIMARY_GREEN }} />
                <span>Login as / लॉगिन प्रकार</span>
              </label>
              <div className="relative" id="role-dropdown-container">
                <button
                  type="button"
                  onClick={() => {
                    if (!isRoleMenuOpen) {
                      const el = document.getElementById("role-dropdown-container");
                      if (el) {
                        const rect = el.getBoundingClientRect();
                        const spaceBelow = window.innerHeight - rect.bottom;
                        setOpenRoleMenuUpward(spaceBelow < 220 && rect.top > spaceBelow);
                      }
                    }
                    setIsRoleMenuOpen(!isRoleMenuOpen);
                  }}
                  className="w-full h-12 pl-10 pr-10 bg-white border-2 rounded-xl text-sm font-bold text-left transition-all focus:outline-none flex items-center relative z-20 hover:border-gray-300"
                  style={{
                    borderColor: isRoleMenuOpen ? PRIMARY_GREEN : "#e5e7eb",
                    color: DARK_NAVY
                  }}
                >
                  <div className="absolute left-3" style={{ color: PRIMARY_GREEN }}>
                    {formData.role === "applicant" && <User size={18} />}
                    {formData.role === "donor" && <HeartHandshake size={18} />}
                    {formData.role === "employee" && <Briefcase size={18} />}
                    {formData.role === "pharmacy" && <Briefcase size={18} />}
                    {formData.role === "doctor" && <Briefcase size={18} />}
                    {formData.role === "cardHolder" && <CreditCard size={18} />}
                    {(formData.role === "admin" || formData.role === "staff" || formData.role === "superadmin") && <Shield size={18} />}
                  </div>
                  <span className="truncate">
                    {formData.role === "applicant" ? "Applicant (अभ्यर्थी)" :
                      formData.role === "donor" ? "Donor (दाता)" :
                        formData.role === "employee" ? "Employee (कर्मचारी)" :
                          formData.role === "pharmacy" ? "Pharmacy (फार्मेसी)" :
                            formData.role === "doctor" ? "Doctor (डॉक्टर)" :
                              formData.role === "cardHolder" ? "Card Holder (कार्ड धारक)" :
                                formData.role === "staff" ? "Administrative Staff (प्रशासनिक कर्मचारी)" :
                                  "Administrator (व्यवस्थापक)"}
                  </span>
                  <div
                    className="absolute right-3 transition-transform duration-300"
                    style={{ transform: isRoleMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  >
                    <ChevronDown size={18} className="text-gray-400" />
                  </div>
                </button>

                {/* Dropdown Menu */}
                {isRoleMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setIsRoleMenuOpen(false)}
                    />
                    <div
                      className={`absolute left-0 right-0 bg-white border-2 rounded-2xl shadow-2xl overflow-y-auto overflow-x-hidden overscroll-contain max-h-[min(200px,35vh)] sm:max-h-[280px] z-30 animate-in fade-in duration-200 ${
                        openRoleMenuUpward
                          ? "bottom-full mb-2 slide-in-from-bottom-2"
                          : "top-full mt-2 slide-in-from-top-2"
                      }`}
                      style={{ borderColor: "#bbf7d0" }}
                    >
                      {[
                        { value: "applicant", label: "Applicant", hindi: "आवेदक", icon: User },
                        { value: "employee", label: "Employee", hindi: "कर्मचारी", icon: Briefcase },
                        //{ value: "cardHolder", label: "Card Holder", hindi: "कार्ड धारक", icon: CreditCard },
                        // { value: "pharmacy", label: "Pharmacy", hindi: "फार्मेसी", icon: Briefcase },
                        { value: "staff", label: "Administrative Staff", hindi: "प्रशासनिक कर्मचारी", icon: Shield },
                        { value: "donor", label: "Donor", hindi: "दाता", icon: HeartHandshake },
                        { value: "admin", label: "Administrator", hindi: "व्यवस्थापक (Admin)", icon: ShieldCheck },
                      ].map((opt) => {
                        const Icon = opt.icon;
                        const active = formData.role === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              setFormData(p => ({ ...p, role: opt.value }));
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
                              color: active ? PRIMARY_GREEN : DARK_NAVY
                            }}
                          >
                            <div
                              className={`p-2 rounded-lg transition-colors ${active
                                ? 'bg-[#176B38] text-white'
                                : 'bg-gray-50 text-gray-400 group-hover:bg-green-50 group-hover:text-[#176B38]'
                                }`}
                            >
                              <Icon size={16} />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-sm font-bold truncate">{opt.label}</span>
                              <span className={`text-[10px] font-medium truncate ${active ? 'text-[#176B38]' : 'text-gray-400'}`}>
                                {opt.hindi}
                              </span>
                            </div>
                            {active && (
                              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#176B38]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Login Inputs: Passwordless OTP for Applicant & Employee; Mobile/Email+Password for other roles */}
            {isPasswordlessRole ? (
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
                      <span className="text-xs font-bold" style={{ color: PRIMARY_GREEN }}>+91</span>
                    </div>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phoneValue}
                      disabled={loading}
                      onChange={(e) => {
                        const nextPhone = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setPhoneValue(nextPhone);
                        if (otpSent) {
                          setOtpSent(false);
                          setOtpValue("");
                          setResendCooldown(0);
                        }
                        if (error) setError("");
                      }}
                      placeholder="Enter 10-digit mobile number"
                      autoComplete="tel"
                      className="w-full h-12 pl-24 pr-4 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 transition-all focus:outline-none text-sm font-bold group-hover:border-gray-300"
                      style={{ borderColor: "#e5e7eb" }}
                      onFocus={(e) => { e.target.style.borderColor = PRIMARY_GREEN; }}
                      onBlur={(e) => { e.target.style.borderColor = "#e5e7eb"; }}
                    />
                  </div>
                </div>

                {otpSent && (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label
                        className="block text-xs font-bold uppercase tracking-wider"
                        style={{ color: DARK_NAVY }}
                      >
                        Enter 6-digit OTP / ओटीपी दर्ज करें
                      </label>
                      <button
                        type="button"
                        disabled={loading || resendCooldown > 0}
                        onClick={handleRequestOTP}
                        className="text-xs font-bold hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ color: PRIMARY_GREEN }}
                      >
                        {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
                      </button>
                    </div>
                    <div className="relative">
                      <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpValue}
                        disabled={loading}
                        onChange={(e) => {
                          setOtpValue(e.target.value.replace(/\D/g, "").slice(0, 6));
                          if (error) setError("");
                        }}
                        placeholder="000000"
                        className="w-full h-12 pl-10 pr-4 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 transition-all focus:outline-none text-sm text-center tracking-[0.5em] font-bold"
                        style={{ borderColor: "#e5e7eb" }}
                        onFocus={(e) => { e.target.style.borderColor = PRIMARY_GREEN; }}
                        onBlur={(e) => { e.target.style.borderColor = "#e5e7eb"; }}
                      />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-1.5 font-medium">
                      OTP sent to +91 {phoneValue}. Valid for 10 minutes.
                    </p>
                  </div>
                )}
              </div>
            ) : loginMethod === "otp" ? (
              /* Mobile View */
              <div className="space-y-4">
                {!otpSent ? (
                  <>
                    <div>
                      <label
                        className="block text-xs font-bold uppercase tracking-wider mb-2"
                        style={{ color: DARK_NAVY }}
                      >
                        Mobile Number / मोबाइल नंबर
                      </label>
                      <div className="relative group">
                        <div className="absolute left-0 top-0 bottom-0 flex items-center gap-1.5 pl-3.5 pr-2.5 border-r-2 border-gray-100 h-full">
                          <Phone size={15} className="text-gray-400" />
                          <span className="text-xs font-bold" style={{ color: PRIMARY_GREEN }}>+91</span>
                        </div>
                        <input
                          type="tel"
                          maxLength={10}
                          value={phoneValue}
                          onChange={(e) => setPhoneValue(e.target.value.replace(/\D/g, ""))}
                          placeholder="Enter 10-digit mobile number"
                          autoComplete="nope"
                          className="w-full h-12 pl-24 pr-4 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 transition-all focus:outline-none text-sm font-bold group-hover:border-gray-300"
                          style={{
                            borderColor: "#e5e7eb",
                          }}
                          onFocus={(e) => { e.target.style.borderColor = PRIMARY_GREEN; }}
                          onBlur={(e) => { e.target.style.borderColor = "#e5e7eb"; }}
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
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder="••••••••"
                          autoComplete="new-password"
                          className="w-full h-12 pl-10 pr-12 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 transition-all focus:outline-none text-sm font-medium group-hover:border-gray-300"
                          style={{
                            borderColor: "#e5e7eb",
                          }}
                          onFocus={(e) => { e.target.style.borderColor = PRIMARY_GREEN; }}
                          onBlur={(e) => { e.target.style.borderColor = "#e5e7eb"; }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-700 transition-colors p-1"
                          aria-label="Toggle password visibility"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label
                        className="block text-xs font-bold uppercase tracking-wider"
                        style={{ color: DARK_NAVY }}
                      >
                        Enter 6-digit OTP
                      </label>
                      <button
                        type="button"
                        onClick={() => setOtpSent(false)}
                        className="text-xs font-bold hover:underline"
                        style={{ color: PRIMARY_GREEN }}
                      >
                        Change Number
                      </button>
                    </div>
                    <div className="relative">
                      <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        maxLength={6}
                        value={otpValue}
                        onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ""))}
                        placeholder="000000"
                        className="w-full h-12 pl-10 pr-4 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 transition-all focus:outline-none text-sm text-center tracking-[0.5em] font-bold"
                        style={{
                          borderColor: "#e5e7eb",
                        }}
                        onFocus={(e) => { e.target.style.borderColor = PRIMARY_GREEN; }}
                        onBlur={(e) => { e.target.style.borderColor = "#e5e7eb"; }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMethod("password");
                      setError("");
                    }}
                    className="font-bold hover:underline transition-colors"
                    style={{ color: PRIMARY_GREEN }}
                  >
                    Login with Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHelpModal(true)}
                    className="font-bold text-gray-500 hover:text-green-800 transition-colors underline"
                  >
                    How to create password?
                  </button>
                </div>
              </div>
            ) : (
              /* Email View */
              <div className="space-y-4">
                <div>
                  <label
                    className="block text-xs font-bold uppercase tracking-wider mb-2"
                    style={{ color: DARK_NAVY }}
                  >
                    Email Address / ईमेल पता
                  </label>
                  <div className="relative group">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      name="identifier"
                      value={formData.identifier}
                      onChange={handleInputChange}
                      placeholder="name@example.com"
                      autoComplete="nope"
                      className="w-full h-12 pl-10 pr-4 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 transition-all focus:outline-none text-sm font-medium group-hover:border-gray-300"
                      style={{
                        borderColor: "#e5e7eb",
                      }}
                      onFocus={(e) => { e.target.style.borderColor = PRIMARY_GREEN; }}
                      onBlur={(e) => { e.target.style.borderColor = "#e5e7eb"; }}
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
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className="w-full h-12 pl-10 pr-12 bg-white border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 transition-all focus:outline-none text-sm font-medium group-hover:border-gray-300"
                      style={{
                        borderColor: "#e5e7eb",
                      }}
                      onFocus={(e) => { e.target.style.borderColor = PRIMARY_GREEN; }}
                      onBlur={(e) => { e.target.style.borderColor = "#e5e7eb"; }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-700 transition-colors p-1"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMethod("otp");
                      setError("");
                    }}
                    className="font-bold hover:underline transition-colors"
                    style={{ color: PRIMARY_GREEN }}
                  >
                    Login with Mobile Number
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHelpModal(true)}
                    className="font-bold text-gray-500 hover:text-green-800 transition-colors underline"
                  >
                    How to create password?
                  </button>
                </div>
              </div>
            )}

            {/* Forgot Password (only for non-passwordless, non-admin roles) */}
            {!isPasswordlessRole && formData.role !== "admin" && (
              <div className="text-right">
                <Link
                  to="/forgot-password"
                  className="text-xs font-bold hover:underline"
                  style={{ color: PRIMARY_GREEN }}
                >
                  Forgot Password? / पासवर्ड भूल गए?
                </Link>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-xs font-bold animate-in slide-in-from-top-1 duration-200">
                {error}
              </div>
            )}

            {/* Primary Login Button */}
            <button
              type="button"
              onClick={
                isPasswordlessRole
                  ? (otpSent ? handleVerifyOTP : handleRequestOTP)
                  : ((loginMethod === "otp" && !otpSent) || loginMethod === "password"
                      ? handleLogin
                      : handleVerifyOTP)
              }
              disabled={loading}
              className="w-full h-12 text-white rounded-xl font-bold transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.99] text-sm sm:text-base disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              style={{
                background: PRIMARY_GREEN,
                letterSpacing: "0.02em",
              }}
              onMouseEnter={(e) => {
                if (!loading) e.target.style.background = FOREST_GREEN;
              }}
              onMouseLeave={(e) => {
                if (!loading) e.target.style.background = PRIMARY_GREEN;
              }}
            >
              {loading
                ? "Processing..."
                : isPasswordlessRole
                  ? (otpSent ? "Verify & Login" : "Send OTP")
                  : ((loginMethod === "otp" && !otpSent) || loginMethod === "password"
                      ? "Login"
                      : "Verify & Login")}
            </button>

            {/* OTP Login Secondary Button (non-passwordless roles only) */}
            {!isPasswordlessRole && loginMethod === "otp" && !otpSent && formData.role !== 'admin' && (
              <button
                type="button"
                onClick={handleRequestOTP}
                disabled={loading}
                className="w-full h-11 bg-white border-2 rounded-xl font-bold transition-all duration-200 hover:bg-green-50 active:scale-[0.99] text-xs cursor-pointer flex items-center justify-center"
                style={{
                  color: PRIMARY_GREEN,
                  borderColor: PRIMARY_GREEN,
                }}
              >
                Don't have a password? Login with OTP
              </button>
            )}

            {/* Security Visual */}
            <div className="flex items-center justify-center gap-2 pt-4 border-t border-gray-200/80 text-[11px] font-semibold text-gray-500 mt-4">
              <ShieldCheck size={16} style={{ color: PRIMARY_GREEN }} />
              <span>100% Secure &amp; Safe Login • Jan Arogya Pariyojana</span>
            </div>
          </div>
        </div>
      </div>

      {/* Employee Role Promotion Modal */}
      {showEmployeeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Header */}
            <div
              className="relative h-28 flex items-center justify-center overflow-hidden"
              style={{ background: `linear-gradient(to right, ${PRIMARY_GREEN}, ${FOREST_GREEN})` }}
            >
              <div className="relative text-white text-center">
                <CheckCircle2 size={54} className="mx-auto mb-1 animate-bounce" />
              </div>
            </div>

            {/* Content */}
            <div className="p-6 text-center space-y-5">
              <div>
                <h2 className="text-2xl font-black text-gray-900 mb-1">Congratulations!</h2>
                <p className="text-gray-600 font-semibold">{promotedUserName}</p>
              </div>

              <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-5 space-y-2">
                <p className="text-xs font-bold text-gray-800 leading-relaxed">
                  Your MOU payment has been verified successfully.
                </p>
                <p className="text-sm font-bold text-green-800">
                  You are now an <span className="text-base font-extrabold">EMPLOYEE</span> of Jan Arogya Pariyojana!
                </p>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-3 text-left space-y-1">
                <p className="text-[11px] font-bold text-blue-900 uppercase tracking-wider">Next Step</p>
                <p className="text-xs font-semibold text-blue-800">
                  Please login using the <span className="text-blue-600 font-black">Employee</span> login option to access your dashboard.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowEmployeeModal(false);
                  setFormData(prev => ({ ...prev, role: "employee" }));
                }}
                className="w-full text-white font-black py-3 rounded-xl transition-all duration-300 hover:shadow-lg flex items-center justify-center gap-2 text-sm"
                style={{ background: PRIMARY_GREEN }}
              >
                Continue as Employee
                <ArrowRight size={18} />
              </button>

              <button
                onClick={() => setShowEmployeeModal(false)}
                className="w-full border-2 border-gray-300 text-gray-700 font-bold py-2 rounded-xl transition-all duration-300 hover:bg-gray-50 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal: How to Create Password */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Header */}
            <div
              className="relative h-24 flex items-center px-6 overflow-hidden text-white"
              style={{ background: `linear-gradient(to right, ${PRIMARY_GREEN}, ${FOREST_GREEN})` }}
            >
              <div className="relative flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Shield size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold">How to Create Password</h3>
                  <p className="text-xs text-green-100">पासवर्ड कैसे बनाएं?</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div className="space-y-3.5">
                <div className="flex gap-3.5 items-start bg-green-50/60 p-3 rounded-2xl border border-green-100">
                  <div
                    className="w-8 h-8 rounded-full text-white flex items-center justify-center font-black flex-shrink-0 mt-0.5 text-xs shadow-sm"
                    style={{ backgroundColor: PRIMARY_GREEN }}
                  >
                    1
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800 leading-tight mb-0.5">Enter Mobile Number</p>
                    <p className="text-[11px] text-gray-600 mb-0.5">Enter your registered mobile number in the field above.</p>
                    <p className="text-[11px] text-green-800 font-medium">ऊपर अपना पंजीकृत मोबाइल नंबर दर्ज करें।</p>
                  </div>
                </div>

                <div className="flex gap-3.5 items-start bg-green-50/60 p-3 rounded-2xl border border-green-100">
                  <div
                    className="w-8 h-8 rounded-full text-white flex items-center justify-center font-black flex-shrink-0 mt-0.5 text-xs shadow-sm"
                    style={{ backgroundColor: PRIMARY_GREEN }}
                  >
                    2
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800 leading-tight mb-0.5">Select OTP Login</p>
                    <p className="text-[11px] text-gray-600 mb-0.5">Click the "Don't have a password? Login with OTP" button.</p>
                    <p className="text-[11px] text-green-800 font-medium">नीचे दिए गए "Don't have a password? Login with OTP" बटन पर क्लिक करें।</p>
                  </div>
                </div>

                <div className="flex gap-3.5 items-start bg-green-50/60 p-3 rounded-2xl border border-green-100">
                  <div
                    className="w-8 h-8 rounded-full text-white flex items-center justify-center font-black flex-shrink-0 mt-0.5 text-xs shadow-sm"
                    style={{ backgroundColor: PRIMARY_GREEN }}
                  >
                    3
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800 leading-tight mb-0.5">Verify OTP</p>
                    <p className="text-[11px] text-gray-600 mb-0.5">Enter the 6-digit OTP sent to your phone and click login.</p>
                    <p className="text-[11px] text-green-800 font-medium">अपने फोन पर आए 6-अंकों वाले OTP को दर्ज करें और लॉगिन करें।</p>
                  </div>
                </div>

                <div className="flex gap-3.5 items-start bg-green-50/60 p-3 rounded-2xl border border-green-100">
                  <div
                    className="w-8 h-8 rounded-full text-white flex items-center justify-center font-black flex-shrink-0 mt-0.5 text-xs shadow-sm"
                    style={{ backgroundColor: PRIMARY_GREEN }}
                  >
                    4
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800 leading-tight mb-0.5">Create New Password</p>
                    <p className="text-[11px] text-gray-600 mb-0.5">After login, enter your new password, confirm it, and submit!</p>
                    <p className="text-[11px] text-green-800 font-medium">लॉगिन के बाद, अपना नया पासवर्ड दर्ज करें, पुष्टि करें और सबमिट करें!</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="w-full text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-md text-sm mt-3"
                style={{ background: PRIMARY_GREEN }}
              >
                Understood / समझ आ गया
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
