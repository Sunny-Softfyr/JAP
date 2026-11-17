import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Loader2, ShieldCheck, Smartphone, Send, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../assets/jssa-logo-long.png';

const LoginPage = () => {
  const [loginMode, setLoginMode] = useState('password'); // 'password' or 'otp'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);

  const { login, requestOTP, verifyOTP } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    if (!identifier || !password) return toast.error('Please fill in all fields');

    setLoading(true);
    try {
      await login({ identifier, password });
      toast.success('Welcome back, SuperAdmin!');
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!phone || phone.length !== 10) return toast.error('Enter a valid 10-digit phone number');

    setLoading(true);
    try {
      await requestOTP(phone);
      setOtpSent(true);
      setCountdown(60);
      toast.success('OTP sent successfully');
    } catch (error) {
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 4) return toast.error('Enter valid OTP');

    setLoading(true);
    try {
      await verifyOTP(phone, otp);
      toast.success('OTP Verified. Welcome back!');
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-hidden font-sans"
      style={{
        backgroundColor: '#101A30',
        backgroundImage: 'radial-gradient(ellipse at 50% 40%, #172640 0%, #101A30 100%)',
      }}
    >
      {/* ── Subtle Geometric Dot Pattern ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.06) 1.2px, transparent 1.2px)',
          backgroundSize: '28px 28px',
          opacity: 0.75,
          zIndex: 1,
        }}
      />

      {/* ── Emerald Radial Glow behind the login card ── */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '640px',
          height: '640px',
          background: 'radial-gradient(circle, rgba(22, 131, 67, 0.22) 0%, rgba(22, 131, 67, 0.08) 45%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(35px)',
          zIndex: 1,
        }}
      />

      {/* ── Soft Corner Light Accents ── */}
      <div
        className="absolute top-0 right-0 pointer-events-none"
        style={{
          width: '420px',
          height: '420px',
          background: 'radial-gradient(circle at 100% 0%, rgba(22, 131, 67, 0.12) 0%, transparent 60%)',
          zIndex: 1,
        }}
      />
      <div
        className="absolute bottom-0 left-0 pointer-events-none"
        style={{
          width: '380px',
          height: '380px',
          background: 'radial-gradient(circle at 0% 100%, rgba(23, 38, 64, 0.45) 0%, transparent 60%)',
          zIndex: 1,
        }}
      />

      {/* ── Thin Abstract Geometric Outlines ── */}
      <svg
        className="absolute pointer-events-none"
        style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '840px',
          height: '840px',
          opacity: 0.07,
          zIndex: 1,
        }}
        viewBox="0 0 840 840"
        fill="none"
      >
        <circle cx="420" cy="420" r="410" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="4 8" />
        <circle cx="420" cy="420" r="330" stroke="#168343" strokeWidth="1" />
        <circle cx="420" cy="420" r="240" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.5" />
        <line x1="420" y1="0" x2="420" y2="840" stroke="#FFFFFF" strokeWidth="0.5" strokeOpacity="0.4" strokeDasharray="6 12" />
        <line x1="0" y1="420" x2="840" y2="420" stroke="#FFFFFF" strokeWidth="0.5" strokeOpacity="0.4" strokeDasharray="6 12" />
      </svg>

      {/* ── Faint Ashoka Chakra-inspired Watermark ── */}
      <svg
        className="absolute pointer-events-none"
        style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '540px',
          height: '540px',
          opacity: 0.03,
          zIndex: 1,
        }}
        viewBox="0 0 100 100"
        fill="none"
        stroke="#FFFFFF"
      >
        <circle cx="50" cy="50" r="47" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="9" strokeWidth="1.2" />
        {Array.from({ length: 24 }).map((_, i) => (
          <line
            key={i}
            x1="50"
            y1="50"
            x2={50 + 47 * Math.cos((i * 15 * Math.PI) / 180)}
            y2={50 + 47 * Math.sin((i * 15 * Math.PI) / 180)}
            strokeWidth="0.7"
          />
        ))}
      </svg>

      {/* ── Main Single-Column Card Container ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full max-w-[500px] relative z-10"
      >
        <div
          className="bg-white rounded-3xl overflow-hidden p-8 sm:p-10"
          style={{
            border: '1px solid #E3EAF0',
            boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(227, 234, 240, 0.6)',
          }}
        >
          {/* Header & Branding */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-5">
              <img
                src={logo}
                alt="Jan Arogya Pariyojana Logo"
                className="h-12 sm:h-14 w-auto object-contain max-w-[280px]"
              />
            </div>
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#192D45]">
              SuperAdmin Access
            </h1>
            <p className="text-xs sm:text-[13px] font-medium text-[#667085] mt-1.5">
              Secure Administrative Gateway
            </p>
            <div className="w-10 h-1 bg-[#168343] rounded-full mx-auto mt-3" />
          </div>

          {/* Mode Switcher Segmented Control */}
          <div className="flex p-1 bg-[#F3F6F9] rounded-xl border border-[#E3EAF0] mb-6">
            <button
              type="button"
              onClick={() => { setLoginMode('password'); setOtpSent(false); }}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${loginMode === 'password'
                  ? 'bg-white text-[#168343] shadow-sm'
                  : 'text-[#667085] hover:text-[#192D45]'
                }`}
            >
              Password Access
            </button>
            <button
              type="button"
              onClick={() => setLoginMode('otp')}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${loginMode === 'otp'
                  ? 'bg-white text-[#168343] shadow-sm'
                  : 'text-[#667085] hover:text-[#192D45]'
                }`}
            >
              OTP Access
            </button>
          </div>

          {/* Authentication Forms */}
          <div>
            <AnimatePresence mode="wait">
              {loginMode === 'password' ? (
                <motion.form
                  key="password"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handlePasswordLogin}
                  className="space-y-4 sm:space-y-5"
                >
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[#192D45] ml-0.5 block">
                      Account Identifier
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]" size={18} />
                      <input
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        className="w-full h-12 pl-11 pr-4 bg-white border border-[#E3EAF0] rounded-xl text-sm font-medium text-[#192D45] placeholder-[#94A3B8] transition-all duration-200 outline-none focus:border-[#168343] focus:ring-3 focus:ring-[#168343]/15"
                        placeholder="Email or Phone"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-[#192D45] ml-0.5 block">
                      Security Key
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]" size={18} />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-12 pl-11 pr-11 bg-white border border-[#E3EAF0] rounded-xl text-sm font-medium text-[#192D45] placeholder-[#94A3B8] transition-all duration-200 outline-none focus:border-[#168343] focus:ring-3 focus:ring-[#168343]/15"
                        placeholder="••••••••"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#168343] p-1 transition-colors cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 bg-[#168343] hover:bg-[#136F38] text-white rounded-xl font-bold text-sm sm:text-[15px] transition-all duration-200 shadow-md hover:shadow-lg hover:shadow-[#168343]/25 active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-6"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <span className="flex items-center gap-2">
                        Initialize Session <ShieldCheck size={19} />
                      </span>
                    )}
                  </button>
                </motion.form>
              ) : (
                <motion.div
                  key="otp"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4 sm:space-y-5"
                >
                  {!otpSent ? (
                    <form onSubmit={handleSendOTP} className="space-y-4 sm:space-y-5">
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-semibold text-[#192D45] ml-0.5 block">
                          Mobile Number
                        </label>
                        <div className="relative">
                          <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]" size={18} />
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            className="w-full h-12 pl-11 pr-4 bg-white border border-[#E3EAF0] rounded-xl text-sm font-medium text-[#192D45] placeholder-[#94A3B8] transition-all duration-200 outline-none focus:border-[#168343] focus:ring-3 focus:ring-[#168343]/15"
                            placeholder="9876543210"
                            required
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 bg-[#168343] hover:bg-[#136F38] text-white rounded-xl font-bold text-sm sm:text-[15px] transition-all duration-200 shadow-md hover:shadow-lg hover:shadow-[#168343]/25 active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-6"
                      >
                        {loading ? (
                          <Loader2 className="animate-spin" size={20} />
                        ) : (
                          <span className="flex items-center gap-2">
                            Send Access OTP <Send size={18} />
                          </span>
                        )}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyOTP} className="space-y-4 sm:space-y-5">
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[13px] font-semibold text-[#192D45] ml-0.5">
                            Security Code
                          </label>
                          <button
                            type="button"
                            onClick={() => setOtpSent(false)}
                            className="text-xs font-bold text-[#168343] hover:underline cursor-pointer"
                          >
                            Change Number
                          </button>
                        </div>
                        <div className="relative">
                          <CheckCircle2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]" size={18} />
                          <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            className="w-full h-12 pl-11 pr-4 bg-white border border-[#E3EAF0] rounded-xl text-base font-bold text-[#192D45] placeholder-[#94A3B8] transition-all duration-200 outline-none focus:border-[#168343] focus:ring-3 focus:ring-[#168343]/15 text-center tracking-[0.5em]"
                            placeholder="••••••"
                            required
                          />
                        </div>
                        <p className="text-xs text-[#667085] font-medium text-center mt-2.5">
                          {countdown > 0 ? (
                            `Resend OTP in ${countdown}s`
                          ) : (
                            <button
                              type="button"
                              onClick={handleSendOTP}
                              className="text-[#168343] font-bold hover:underline cursor-pointer"
                            >
                              Resend OTP Now
                            </button>
                          )}
                        </p>
                      </div>
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 bg-[#168343] hover:bg-[#136F38] text-white rounded-xl font-bold text-sm sm:text-[15px] transition-all duration-200 shadow-md hover:shadow-lg hover:shadow-[#168343]/25 active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-6"
                      >
                        {loading ? (
                          <Loader2 className="animate-spin" size={20} />
                        ) : (
                          <span className="flex items-center gap-2">
                            Verify & Initialize <ShieldCheck size={19} />
                          </span>
                        )}
                      </button>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Internal Security Info */}
            <div className="mt-8 pt-5 border-t border-[#E3EAF0] text-center">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#192D45]">
                <ShieldCheck size={15} className="text-[#168343]" />
                <span>Protected by Encryption</span>
              </div>
              <p className="text-[11.5px] text-[#667085] font-medium mt-1">
                All administrative access attempts are logged and monitored.
              </p>
            </div>
          </div>
        </div>

        {/* Outer Footer */}
        <p className="text-center mt-6 text-[#94A3B8] text-xs font-medium tracking-wide">
          &copy; {new Date().getFullYear()} Jan Arogya Pariyojana • SuperAdmin Gateway
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;
