
import React, { useState, useRef, useEffect } from "react";
import {
  FiMenu,
  FiX,
  FiGrid,
  FiMaximize,
  FiBell,
  FiMail,
  FiUser,
  FiSettings,
  FiLogOut,
  FiPhone,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { roleHomePath } from "../auth/auth";

const BRAND_GREEN = "#159447";
const BRAND_BLUE = "#1762B5";
const BRAND_SAFFRON = "#F28C16";
const BRAND_RED = "#D92D32";

/* ── Static Avatar ── */
function StaticAvatar({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="20" cy="20" r="20" fill="#159447" />
      <circle cx="20" cy="14" r="7" fill="white" />
      <ellipse cx="20" cy="36" rx="13" ry="9" fill="white" />
    </svg>
  );
}

/* ── Digital Clock ── */
function DigitalClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const pad = (n) => String(n).padStart(2, "0");
  const hours = pad(time.getHours());
  const minutes = pad(time.getMinutes());
  const seconds = pad(time.getSeconds());

  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const months = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
  ];

  const dayName = days[time.getDay()];
  const monthStr = months[time.getMonth()];
  const dateNum = pad(time.getDate());
  const year = time.getFullYear();

  return (
    <div
      className="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full select-none bg-white/10 backdrop-blur-md border border-white/20 shadow-sm"
    >
      {/* Live indicator + Time */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#7CFFB0] shadow-[0_0_6px_#7CFFB0] animate-pulse shrink-0" />
        <div className="flex items-baseline tabular-nums tracking-tight">
          <span className="text-white font-semibold text-xs sm:text-sm leading-none">
            {hours}:{minutes}
          </span>
          <span className="text-[#FDE68A] font-medium text-[10px] sm:text-xs leading-none ml-0.5">
            :{seconds}
          </span>
        </div>
      </div>

      {/* Divider */}
      <div className="w-px h-3.5 sm:h-4 bg-white/25" />

      {/* Date */}
      <div className="flex items-center gap-1.5 leading-none tabular-nums">
        <span className="text-[#FDE68A] text-[10px] sm:text-[11px] font-bold tracking-wider">
          {dayName}
        </span>
        <span className="hidden xs:inline sm:inline text-white/85 text-[10px] sm:text-[11px] font-medium tracking-wide">
          {dateNum} {monthStr} <span className="hidden md:inline">{year}</span>
        </span>
      </div>
    </div>
  );
}

const Header = ({ sidebarOpen = false, onSidebarToggle = () => {} }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { role, identifier, session } = useAuth();
  const userObj = session?.user || {};

  const [employeeData, setEmployeeData] = useState(null);
  const [staffData, setStaffData] = useState(null);
  const [applicantData, setApplicantData] = useState(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchUserData = async () => {
      try {
        const {
          employeesAPI,
          administrativeStaffAPI,
          authAPI,
          applicationsAPI,
        } = await import("../utils/api");

        if (role === "employee") {
          const res = await employeesAPI.getMe();
          if (active && res.success) setEmployeeData(res.data);
        } else if (role === "staff") {
          const res = await administrativeStaffAPI.getMe();
          if (active && res.success) setStaffData(res.data);
        } else if (role === "applicant" && session?.token) {
          const [meResult, appsResult] = await Promise.allSettled([
            authAPI.getMe(),
            applicationsAPI.getAll({ limit: 1 }),
          ]);
          if (!active) return;
          const authUser =
            meResult.status === "fulfilled" && meResult.value?.success
              ? meResult.value?.data?.user
              : null;
          const latestApp =
            appsResult.status === "fulfilled" && appsResult.value?.success
              ? appsResult.value?.data?.applications?.[0]
              : null;

          setApplicantData({
            name: (authUser?.name || latestApp?.candidateName || "").trim(),
            email: (authUser?.email || latestApp?.email || "").trim(),
            phone: (
              authUser?.phone ||
              authUser?.mobileNumber ||
              latestApp?.mobile ||
              ""
            ).trim(),
            photo: latestApp?.photo || authUser?.photo || null,
          });
        } else if (active) {
          setApplicantData(null);
        }
      } catch (err) {
        console.error("Failed to fetch user data for header:", err);
      }
    };

    fetchUserData();
    return () => {
      active = false;
    };
  }, [role, session?.token]);

  const cleanImageUrl = (url) => {
    if (!url) return "";

    if (url.startsWith("blob:") || url.startsWith("data:")) {
      return url;
    }

    const rawApi = import.meta.env.VITE_API_URL || (
      import.meta.env.DEV
        ? "http://localhost:3005/api"
        : "https://api.janarogyapariyojana.com"
    );

    const apiBase = rawApi.replace(/\/api\/?$/, "");

    if (
      (url.startsWith("http://") || url.startsWith("https://")) &&
      !url.includes("janarogyapariyojana.com") &&
      !url.includes("localhost:")
    ) {
      return url;
    }

    if (url.includes("api.janarogyapariyojana.com") && import.meta.env.DEV) {
      return url.replace(
        "https://api.janarogyapariyojana.com",
        `${apiBase}/api`
      );
    }

    if (url.includes("localhost:5000/api")) {
      return url.replace("http://localhost:5000/api", `${apiBase}/api`);
    }

    if (url.includes("localhost:") && url.includes("/api/")) {
      const parts = url.split("/api/");
      return `${apiBase}/api/${parts[1]}`;
    }

    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }

    if (url.startsWith("/api/")) {
      return `${apiBase}${url}`;
    }

    if (url.startsWith("uploads/") || url.startsWith("files/")) {
      return `${apiBase}/api/${url}`;
    }

    const cleanPath = url.startsWith("/") ? url.slice(1) : url;
    return `${apiBase}/api/files/${cleanPath}`;
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const getRoleText = () => {
    switch (role) {
      case "applicant": return "Applicant";
      case "employee": return "Employee";
      case "staff": return "Administrative Staff";
      case "cardHolder": return "Cardholder";
      case "admin": return "Admin";
      case "superadmin": return "Super Admin";
      default: return "User";
    }
  };

  const getDropdownLinks = () => {
    let links = [];

    switch (role) {
      case "employee":
        links = [
          { icon: FiUser, label: "My Profile", path: "/employee/profile" },
          { icon: FiGrid, label: "Go to Dashboard", path: roleHomePath(role) },
        ];
        break;

      case "staff":
        links = [
          { icon: FiUser, label: "My Profile", path: "/staff/profile" },
          { icon: FiGrid, label: "Go to Dashboard", path: roleHomePath(role) },
        ];
        break;

      case "admin":
      case "superadmin":
        links = [
          { icon: FiGrid, label: "Go to Dashboard", path: roleHomePath(role) },
          { icon: FiSettings, label: "Settings", path: "/settings" },
        ];
        break;

      case "cardHolder":
      default:
        links = [];
        break;
    }

    links.push({
      icon: FiPhone,
      label: "Support: 9801060798",
      path: null
    });

    return links;
  };

  let displayName =
    userObj.name ||
    (role === "admin" ? "Admin" : role === "applicant" ? "Applicant" : "User");
  let displayEmail = userObj.email || (role === "cardHolder" ? "" : "");
  let displayPhoto = null;

  let displayPhone =
    userObj.phone ||
    userObj.mobileNumber ||
    (role === "applicant" && identifier && /^\+?\d[\d\s-]{7,}$/.test(String(identifier))
      ? String(identifier)
      : "");

  if (role === "applicant" && applicantData) {
    displayName = applicantData.name || displayName;
    displayEmail = applicantData.email || displayEmail;
    displayPhoto = applicantData.photo || displayPhoto;
    displayPhone = applicantData.phone || displayPhone;
  } else if (role === "employee" && employeeData) {
    displayName = employeeData.name;
    displayEmail = employeeData.email;
    displayPhoto = employeeData.photo;
    displayPhone = employeeData.phone || employeeData.mobileNumber || displayPhone;
  } else if (role === "staff" && staffData) {
    displayName = staffData.name;
    displayEmail = staffData.email;
    displayPhoto = staffData.photo;
    displayPhone = staffData.phone || staffData.mobileNumber || displayPhone;
  }

  return (
    <header
      className="fixed top-0 left-0 right-0 md:left-64 h-[56px] flex items-center px-3 sm:px-6 lg:px-8 text-white border-b border-white/15 shadow-lg z-50"
      style={{
        background: "linear-gradient(105deg, #075B32 0%, #0D713A 52%, #159447 100%)",
        borderBottomColor: "rgba(255, 255, 255, 0.18)",
        boxShadow: "0 4px 16px rgba(5, 65, 34, 0.20)",
      }}
    >
      <div className="flex justify-between items-center w-full h-full">

        <div className="flex items-center gap-2">

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => onSidebarToggle()}
            className="md:hidden p-1.5 rounded-lg text-white hover:bg-white/15 transition focus:outline-none cursor-pointer"
            aria-label="Toggle Navigation Menu"
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>

        </div>

        {/* Right Section */}
        <div className="flex items-center gap-1 sm:gap-3">

          {/* Clock */}
          <div className="flex items-center">
            <DigitalClock />
          </div>

          <div className="w-px h-6 mx-1 bg-white/30" />

          {/* User Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>

            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl transition hover:bg-white/15 focus:outline-none border border-transparent hover:border-white/25"
            >

              {/* Avatar with online dot */}
              <div className="relative">

                <div className="w-8 h-8 rounded-full border-2 border-white/70 overflow-hidden bg-white flex items-center justify-center text-[#159447] shadow-sm">
                  {displayPhoto ? (
                    <img
                      src={cleanImageUrl(displayPhoto)}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : displayName !== "User" && displayName !== "Admin" && displayName !== "Applicant" ? (
                    <span className="text-xs font-bold text-[#159447]">
                      {getInitials(displayName)}
                    </span>
                  ) : (
                    <StaticAvatar size={32} />
                  )}
                </div>

                {/* Online dot */}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#0D713A] bg-[#7CFFB0]" />

              </div>

              {/* Name */}
              <div className="hidden md:block text-left max-w-[120px] lg:max-w-[180px]">
                <p className="text-white text-xs font-bold leading-tight truncate">
                  {displayName}
                </p>

                <p className="text-white/75 text-[10px] leading-tight truncate">
                  {getRoleText()}
                </p>
              </div>

            </button>

            {/* Dropdown */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl overflow-hidden border border-[#E6EAF0] animate-in fade-in zoom-in-95 duration-150">

                {/* Profile Header */}
                <div className="px-4 py-3.5 bg-[#F7F9FC] border-b border-[#E6EAF0] flex items-center gap-3">

                  <div className="w-10 h-10 rounded-full border-2 border-[#159447] overflow-hidden flex-shrink-0 bg-white flex items-center justify-center shadow-xs">
                    {displayPhoto ? (
                      <img
                        src={cleanImageUrl(displayPhoto)}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[#159447] text-sm font-bold">
                        {getInitials(displayName)}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#172033] leading-tight truncate">
                      {displayName}
                    </p>

                    <div className="mt-1">
                      <span className="inline-block px-2 py-0.5 bg-emerald-50 text-[#159447] text-[10px] font-bold uppercase tracking-wider rounded-md border border-emerald-200">
                        {getRoleText()}
                      </span>
                    </div>
                  </div>

                </div>

                {/* User Contact Info */}
                <div className="py-2 border-b border-[#E6EAF0] bg-white flex flex-col text-xs">

                  {displayEmail && (
                    <div className="px-4 py-1 text-[#687386] font-medium flex items-center gap-2.5">
                      <FiMail size={14} className="text-[#1762B5] flex-shrink-0" />
                      <span className="truncate">{displayEmail}</span>
                    </div>
                  )}

                  {displayPhone && (
                    <div className="px-4 py-1 text-[#687386] font-medium flex items-center gap-2.5">
                      <FiPhone size={14} className="text-[#159447] flex-shrink-0" />
                      <span className="truncate">{displayPhone}</span>
                    </div>
                  )}

                </div>

                {/* Menu Items */}
                <div className="py-1.5">

                  {getDropdownLinks().map(({ icon: Icon, label, path }, i) => (
                    <button
                      key={i}
                      onClick={() => path && navigate(path)}
                      className="w-full px-4 py-2.5 text-xs font-semibold flex items-center gap-3 text-[#172033] hover:bg-emerald-50/60 hover:text-[#159447] transition-colors"
                    >
                      <span className="text-[#159447]">
                        <Icon size={15} />
                      </span>

                      <span>{label}</span>
                    </button>
                  ))}

                </div>

                {/* Divider + Logout */}
                <div className="border-t border-[#E6EAF0]">
                  <button
                    onClick={() => navigate(role ? `/logout?role=${role}` : "/logout")}
                    className="w-full px-4 py-2.5 text-xs flex items-center gap-3 text-[#D92D32] hover:bg-rose-50 font-bold transition-colors"
                  >
                    <FiLogOut size={15} />
                    <span>Sign Out</span>
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};

export default Header;
