
import { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/img0.png";
import applicantSidebarBg from "../assets/applicant-sidebar-bg.jpg";
import { SYSTEM_MODULES, SIDEBAR_GROUPS } from "../config/modulesConfig";
import {
  LayoutDashboard,
  FileText,
  User,
  Users,
  ImageIcon,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  UserCog,
  Shield,
  ScrollText,
  CreditCard,
  Film,
  Bell,
  BookOpen,
  Calendar,
  Send,
  MapPin,
  UserPlus,
  Target,
  Archive,
  Star,
  Landmark,
  Video,
  Activity,
  HelpCircle,
  MessageSquare,
  Lock,
  Award,
  Stethoscope,
  HeartHandshake,
  PieChart,
  ClipboardList
} from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { meetingAPI } from "../utils/api";

const GREEN = "#159447";
const BRAND_GREEN = "#159447";
const BRAND_GREEN_DARK = "#117a3a";
const BRAND_GREEN_LIGHT = "#ecfdf5";
const BRAND_BORDER = "#E6EAF0";
const GREEN_BORDER = "#bbf7d0";

/* ── Logo ── */
function SidebarLogo() {
  return (
    <svg width="40" height="40" viewBox="0 0 120 120">
      <circle
        cx="60"
        cy="60"
        r="58"
        fill="white"
        stroke={GREEN}
        strokeWidth="4"
      />
      <circle cx="38" cy="52" r="7" fill="#22c55e" />
      <ellipse cx="38" cy="72" rx="9" ry="13" fill="#22c55e" />
      <line
        x1="29"
        y1="65"
        x2="20"
        y2="58"
        stroke="#22c55e"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="47"
        y1="65"
        x2="56"
        y2="58"
        stroke="#22c55e"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="60" cy="49" r="7.5" fill="#f97316" />
      <ellipse cx="60" cy="70" rx="9" ry="14" fill="#f97316" />
      <line
        x1="51"
        y1="62"
        x2="42"
        y2="55"
        stroke="#f97316"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="69"
        y1="62"
        x2="78"
        y2="55"
        stroke="#f97316"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="82" cy="52" r="7" fill="#3b82f6" />
      <ellipse cx="82" cy="72" rx="9" ry="13" fill="#3b82f6" />
      <line
        x1="73"
        y1="65"
        x2="64"
        y2="58"
        stroke="#3b82f6"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="91"
        y1="65"
        x2="100"
        y2="58"
        stroke="#3b82f6"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

const SidebarDigitalClock = ({ isApplicant = false }) => {
  const [time, setTime] = useState(() => new Date());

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
      className={`shrink-0 px-3 py-2.5 border-t ${
        isApplicant
          ? "border-white/15 bg-black/15"
          : "border-[#c5d3e5] bg-white/60 backdrop-blur-xs"
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl select-none bg-gradient-to-r from-[#0e7a39] to-[#159447] border border-emerald-400/30 shadow-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#7CFFB0] shadow-[0_0_6px_#7CFFB0] animate-pulse shrink-0" />
          <div className="flex items-baseline tabular-nums tracking-tight">
            <span className="text-white font-semibold text-xs leading-none">
              {hours}:{minutes}
            </span>
            <span className="text-[#FDE68A] font-medium text-[10px] leading-none ml-0.5">
              :{seconds}
            </span>
          </div>
        </div>

        <div className="w-px h-3.5 bg-white/25 shrink-0" />

        <div className="flex items-center gap-1 leading-none tabular-nums">
          <span className="text-[#FDE68A] text-[10px] font-bold tracking-wider">
            {dayName}
          </span>
          <span className="text-white/90 text-[10px] font-medium tracking-wide">
            {dateNum} {monthStr} {year}
          </span>
        </div>
      </div>
    </div>
  );
};

const Sidebar = ({ isOpen: controlledIsOpen, setIsOpen: controlledSetIsOpen } = {}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = typeof controlledIsOpen === "boolean" ? controlledIsOpen : internalIsOpen;
  const setIsOpen = typeof controlledSetIsOpen === "function" ? controlledSetIsOpen : setInternalIsOpen;
  const [openMenus, setOpenMenus] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();
  const { role, employeeProfile, isPaidApplicant } = useAuth();
  const permissions = useMemo(() => employeeProfile?.jobRoleId?.permissions || [], [employeeProfile]);
  const activeItem = location.pathname + location.search;
  const [invitationCount, setInvitationCount] = useState(0);

  const fetchInvitations = async () => {
    try {
      const data = await meetingAPI.getInvitations();
      if (data && data.success && Array.isArray(data.data)) {
        setInvitationCount(data.data.length);
      }
    } catch (error) {
      console.error("Sidebar invitation fetch error:", error);
    }
  };

  useEffect(() => {
    fetchInvitations();
    const interval = setInterval(fetchInvitations, 30000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = useMemo(() => {
    const dashboardPath =
      role === "admin"
        ? "/admin/dashboard"
        : role === "applicant"
          ? "/applicant/dashboard"
          : "/dashboard";

    const jobPostingsPath =
      role === "applicant"
        ? "/applicant/jobs"
        : "/job-postings";

    const logoutPath = role ? `/logout?role=${role}` : "/logout";

    const base = [
      { id: "dashboard", name: "Dashboard", icon: LayoutDashboard, path: dashboardPath },
      { id: "job_postings", name: "Job Postings", icon: Users, path: jobPostingsPath },
      { id: "applications", name: "Application Form", icon: FileText, path: "/application-form" },
    ];

    if (role === "applicant") {
      const applicantItems = [
        ...(isPaidApplicant
          ? [{ name: "Question Bank", icon: BookOpen, path: "/applicant/question-bank" }]
          : []),
        { name: "My Exam", icon: Bell, path: "/my-exam" },
        ...(isPaidApplicant
          ? [{ name: "Mock Test", icon: ClipboardList, path: "/mock-test" }]
          : []),
        // { name: "Refund Request", icon: Shield, path: "/applicant/refund" },
        { name: "Transactions", icon: CreditCard, path: "/transactions" },
        { name: "My Donations", icon: HeartHandshake, path: "/applicant/donations" },
      ];
      base.splice(3, 0, ...applicantItems);
      base.push({ name: "Logout", icon: LogOut, path: "/logout?role=applicant" });
      return base;
    }

    if (role === "donor") {
      return [
        { id: "donor_dashboard", name: "Dashboard", icon: LayoutDashboard, path: "/donor/dashboard" },
        { id: "donor_donations", name: "My Donations", icon: HeartHandshake, path: "/donor/donations" },
        { id: "donor_certificates", name: "My Certificates", icon: Award, path: "/donor/certificates" },
        { id: "donor_profile", name: "My Profile", icon: User, path: "/donor/profile" },
        { id: "donor_logout", name: "Logout", icon: LogOut, path: "/logout?role=donor" },
      ];
    }

    if (role === "admin" || role === "superadmin") {
      base.push(
        { name: "Gallery", icon: ImageIcon, path: "/admin/gallery" },
        { name: "Scroller", icon: Film, path: "/scroller" },
        { name: "Notifications", icon: Bell, path: "/notifications-manage" },
        { name: "Notice", icon: Bell, path: "/notice" },
        { name: "Transactions", icon: CreditCard, path: "/admin/transactions" },
        {
          name: "Donations",
          icon: HeartHandshake,
          children: [
            { name: "Donation Overview", icon: HeartHandshake, path: "/admin/donations" },
            { name: "Donation Purposes", icon: Target, path: "/admin/donations/purposes" },
            { name: "All Donations", icon: Users, path: "/admin/donations/list" },
            { name: "Transactions", icon: CreditCard, path: "/admin/donations/transactions" },
            { name: "Analytics", icon: PieChart, path: "/admin/donations/analytics" },
          ],
        },
        { name: "Claim Requests", icon: Shield, path: "/admin/claims" },
        { name: "Camp Management", icon: MapPin, path: "/admin/camp-management" },
        { name: "Enquiry Management", icon: MessageSquare, path: "/admin/enquiries" },
        { name: "Payment Settings", icon: CreditCard, path: "/settings" },
        {
          name: "Exam Management",
          icon: BookOpen,
          children: [
            { name: "Question Bank", icon: FileText, path: "/question-bank" },
            { name: "Question Bank PDF", icon: FileText, path: "/question-bank-pdf" },
            { name: "Exam Event", icon: FileText, path: "/create-paper" },
            { name: "Exam Results", icon: Bell, path: "/test-result" },
            { name: "Re-Exam", icon: FileText, path: "/re-exam" },
            { name: "Unassigned", icon: FileText, path: "/unassigned" },
            { name: "Referred Candidates", icon: FileText, path: "/referred-candidates" },
            { name: "Global Candidates", icon: Users, path: "/global-candidates" },
            { name: "WhatsApp Test", icon: Send, path: "/admin/whatsapp-test" },
          ],
        },
        {
          name: "Employee Management",
          icon: UserCog,
          children: [
            { name: "Employee List", icon: Users, path: "/admin/employee-list" },
            { name: "Target Tracking", icon: Target, path: "/admin/target-tracking" },
            { name: "Zonal Tracking", icon: MapPin, path: "/admin/zonal-tracking" },
            { name: "Add Employee", icon: UserPlus, path: "/admin/employees" },
            { name: "ID Card Management", icon: CreditCard, path: "/admin/id-cards" },
            { name: "Zone Selection", icon: Lock, path: "/admin/zone-selection" },
            { name: "Zone Management", icon: Lock, path: "/admin/zone-management" },
            { name: "Administrative Staff", icon: UserPlus, path: "/admin/administrative-staff" },
            { name: "Job Roles", icon: Shield, path: "/admin/job-roles" },
            { name: "Rating Management", icon: Star, path: "/admin/reviews" },
            { name: "Employee Attendance", icon: Calendar, path: "/admin/attendance" },
            { name: "Staff Attendance", icon: Calendar, path: "/admin/staff-attendance" },
            { name: "Resignation Requests", icon: LogOut, path: "/admin/resignations" },
            { name: "Employee Announcement", icon: Bell, path: "/admin/employee-announcements" },
          ],
        },
        {
          name: "Lead Management",
          icon: Users,
          children: [
            { name: "Lead List", icon: FileText, path: "/admin/leads" },
            { name: "Archived Wall", icon: Archive, path: "/admin/leads?view=archived" },
          ],
        },
        {
          name: "Pharmacy Management",
          icon: Stethoscope,
          children: [
            { name: "Pharmacy List", icon: FileText, path: "/admin/pharmacies" },
            { name: "Discount Config", icon: Settings, path: "/admin/pharmacies/discount-config" }
          ],
        },
        { name: "MOU", icon: ScrollText, path: "/admin/mou" },
        { name: "Fee Structure", icon: CreditCard, path: "/admin/fee-structure" },
        { name: "Wallet Management", icon: CreditCard, path: "/admin/wallet" },
        { name: "Wallet Ledger", icon: ScrollText, path: "/admin/wallet-ledger" },
        { name: "Card Management", icon: CreditCard, path: "/admin/cards" },
        { name: "CardHolder Management", icon: CreditCard, path: "/admin/cardholders" },
        { name: "Doctor Management", icon: Stethoscope, path: "/admin/doctors" },
        { name: "Goal Configuration", icon: Target, path: "/admin/goal-setup" },
        { name: "Salary Management", icon: CreditCard, path: "/admin/salary" },
        {
          name: "Employee Salary",
          icon: CreditCard,
          children: [
            { name: "Withdraw Req", icon: Landmark, path: "/admin/withdrawals" },
            { name: "Salary Calculation", icon: CreditCard, path: "/admin/employee-salary" },
          ],
        },
        { name: "Refund Management", icon: Shield, path: "/admin/refunds" },
        { name: "Feed Management", icon: FileText, path: "/admin/feeds" },
        { name: "Meeting Hub", icon: Video, path: "/admin/meeting-hub", badge: invitationCount > 0 ? invitationCount : null },
        { name: "Meeting Management", icon: Video, path: "/admin/meetings" },
        { name: "Training", icon: BookOpen, path: "/admin/training" },
        {
          name: "Certificate Management",
          icon: Award,
          children: [
            { name: "Certificate List", icon: Award, path: "/admin/certificates" },
            { name: "RM Certificate Assignment", icon: Award, path: "/admin/rm-certificates" },
            { name: "Custom Certificates", icon: Award, path: "/admin/custom-certificates" },
          ],
        },
        { name: "Q&A Management", icon: MessageSquare, path: "/admin/qa" },
        { name: "Letter Management", icon: FileText, path: "/admin/letters" },
        { name: "Policy Management", icon: FileText, path: "/admin/policies" },
        { name: "Visitor Management", icon: UserCog, path: "/admin/visitors" },
        { name: "Chat & Live Support", icon: HelpCircle, path: "/admin/live-support" },
        { name: "Support Management", icon: HelpCircle, path: "/admin/support" },
        { name: "Location Management", icon: MapPin, path: "/admin/location-management" },
        { name: "Blog Management", icon: FileText, path: "/admin/blogs" },
        { name: "Camp Report Management", icon: MapPin, path: "/admin/camp-reports" },
      );
      return base;
    }

    if (role === "staff") {
      const staffModules = [];

      const hasPerm = (perm) => {
        if (!permissions || !Array.isArray(permissions)) return false;
        const normalizedPerm = perm.toLowerCase();
        const snake = perm.replace(/([A-Z])/g, "_$1").toLowerCase();
        return permissions.some(p => {
          const lp = p.toLowerCase();
          return lp === normalizedPerm || lp === snake;
        });
      };

      const groupMap = new Map();
      const jobTitle = employeeProfile?.jobRoleId?.jobTitle || employeeProfile?.designation || employeeProfile?.role || "";
      const isPM = jobTitle.toLowerCase().includes("project manager") || jobTitle.toUpperCase() === "PM";

      SYSTEM_MODULES.forEach(module => {
        let isVisible = module.alwaysVisible;
        if (!isVisible) {
          const permToCheck = module.permId || module.id;
          isVisible = hasPerm(permToCheck);
          // Special case for feeds
          if (permToCheck === "feedManagement" && !isVisible) {
            isVisible = hasPerm("feeds");
          }
        }

        if (isVisible) {
          const menuItem = {
            name: module.label,
            icon: module.icon,
            path: module.path,
            ...(module.hasBadge && { badge: invitationCount > 0 ? invitationCount : null })
          };

          if (module.sidebarGroup) {
            if (!groupMap.has(module.sidebarGroup)) {
              const newGroup = {
                name: module.sidebarGroup,
                icon: SIDEBAR_GROUPS[module.sidebarGroup]?.icon || module.icon,
                children: []
              };
              groupMap.set(module.sidebarGroup, newGroup);
              staffModules.push(newGroup);
            }
            groupMap.get(module.sidebarGroup).children.push(menuItem);
          } else {
            staffModules.push(menuItem);
          }
        }
      });

      // PM dynamic injection: Let's find "Application Form" and insert "My Team" after it.
      if (isPM) {
        const appFormIndex = staffModules.findIndex(m => m.name === "Application Form");
        staffModules.splice(appFormIndex !== -1 ? appFormIndex + 1 : 3, 0, { name: "My Team", icon: Users, path: "/staff/my-team" });
      }

      return staffModules;
    }

    if (role === "employee") {
      if (employeeProfile?.status === "Resigned") {
        return [
          { name: "My Profile", icon: UserCog, path: "/employee/profile" },
          { name: "Logout", icon: LogOut, path: logoutPath },
        ];
      }
      const items = [
        { name: "Dashboard", icon: LayoutDashboard, path: "/employee/dashboard" },
        { name: "Attendance", icon: Calendar, path: "/employee/attendance" },
        { name: "Feed", icon: FileText, path: "/employee/feed" },
        { name: "Cards", icon: CreditCard, path: "/employee/cards" },
        { name: "Leads", icon: Users, path: "/employee/leads" },
        { name: "My Team", icon: Users, path: "/employee/my-team" },
        { name: "Letters", icon: ScrollText, path: "/employee/letters" },
        { name: "Company Policies", icon: ScrollText, path: "/employee/policies" },
        { name: "Working Zone", icon: LayoutDashboard, path: "/employee/working-zone" },
        { name: "Review & Ratings", icon: Bell, path: "/employee/reviews" },
        { name: "Meetings", icon: Video, path: "/employee/meetings", badge: invitationCount > 0 ? invitationCount : null },
        { name: "Announcements", icon: Bell, path: "/employee/announcements" },
        { name: "Claim Approvals", icon: Shield, path: "/employee/claims" },
        { name: "Refund Request", icon: Shield, path: "/employee/refund" },
        { name: "Salary", icon: CreditCard, path: "/employee/salary" },
        { name: "Training", icon: BookOpen, path: "/employee/training" },
        { name: "My Certificates", icon: Award, path: "/employee/my-certificates" },
        { name: "Camp", icon: MapPin, path: "/employee/camp" },
        { name: "Resign", icon: LogOut, path: "/employee/resign" },
        { name: "My Profile", icon: UserCog, path: "/employee/profile" },
        { name: "Hire Team", icon: Users, path: "/employee/hire-team" },
        { name: "Q&A Support", icon: HelpCircle, path: "/employee/support" },
        { name: "Doctor Consult", icon: Stethoscope, path: "/employee/doctors" },
      ];

      if (employeeProfile?.role === "RM" || employeeProfile?.role === "ZC") {
        // Insert Zone Selection after Working Zone or My Team
        const insertIndex = items.findIndex(item => item.name === "Working Zone") + 1;
        items.splice(insertIndex, 0, { name: "Zone Selection", icon: Lock, path: "/employee/zone-selection" });
      }

      if (employeeProfile?.role === "RM") {
        // Remove Cards for RM
        const cardIndex = items.findIndex(item => item.name === "Cards");
        if (cardIndex !== -1) items.splice(cardIndex, 1);
      }

      if (employeeProfile?.role === "RM" || employeeProfile?.role === "ZC") {
        // Insert Target Tracking after Feed
        const feedIndex = items.findIndex(item => item.name === "Feed");
        items.splice(feedIndex !== -1 ? feedIndex + 1 : items.length, 0, { name: "Target Tracking", icon: Target, path: "/employee/target-tracking" });
      }

      if (employeeProfile?.role === "RM") {
        // Add QA Management for RM only
        items.push({ name: "QA Management", icon: MessageSquare, path: "/employee/qa" });
        items.push({ name: "Camp Report", icon: MapPin, path: "/employee/camp-report" });
      }

      items.push({ name: "Logout", icon: LogOut, path: logoutPath });
      return items;
    }

    if (role === "cardHolder") {
      return [
        { name: "My Identity Card", icon: CreditCard, path: "/my-card" },
        { name: "Company Policies", icon: ScrollText, path: "/policies" },
        { name: "Health Calculators", icon: Activity, path: "/body-calculator" },
        { name: "Service Claims", icon: Shield, path: "/claims" },
        { name: "Camp", icon: MapPin, path: "/camp" },
        // { name: "Token Generation", icon: Stethoscope, path: "/cardholder/doctors" },
        { name: "Doctor Consult", icon: Video, path: "/cardholder/consult" },
        // { name: "My Prescriptions", icon: FileText, path: "/cardholder/prescriptions" },
        { name: "Logout", icon: LogOut, path: logoutPath },
      ];
    }

    if (role === "pharmacy") {
      return [
        { name: "Dashboard", icon: LayoutDashboard, path: "/pharmacy/dashboard" },
        // { name: "Pending Prescriptions", icon: FileText, path: "/pharmacy/dashboard/pending-prescriptions" },
        { name: "Bill Generate", icon: FileText, path: "/pharmacy/dashboard/bills" },
        { name: "Category Management", icon: LayoutDashboard, path: "/pharmacy/dashboard/categories" },
        { name: "Medicine Management", icon: LayoutDashboard, path: "/pharmacy/dashboard/products" },
        { name: "My Profile", icon: UserCog, path: "/pharmacy/dashboard/profile" },
        { name: "Logout", icon: LogOut, path: logoutPath },
      ];
    }

    if (role === "doctor") {
      return [
        { name: "Dashboard", icon: LayoutDashboard, path: "/doctor/dashboard" },
        { name: "My Tokens", icon: FileText, path: "/doctor/dashboard/tokens" },
        { name: "Write Prescription", icon: FileText, path: "/doctor/dashboard/write-prescription" },
        { name: "My Profile", icon: UserCog, path: "/doctor/dashboard/profile" },
        { name: "Logout", icon: LogOut, path: logoutPath },
      ];
    }

    base.push({ name: "Logout", icon: LogOut, path: logoutPath });
    return base;
  }, [role, permissions, employeeProfile, isPaidApplicant]);

  // Effect to keep parent menu open if a child is active
  useEffect(() => {
    const activeParent = menuItems.find(
      (item) =>
        item.children &&
        item.children.some((c) => c.path === location.pathname),
    );
    if (activeParent && !openMenus.includes(activeParent.name)) {
      setOpenMenus((prev) => [...prev, activeParent.name]);
    }
  }, [location.pathname, menuItems]);

  const isParentActive = (item) =>
    item.path === activeItem ||
    (item.children || []).some((c) => c.path === activeItem);

  const toggleMenu = (name) => {
    setOpenMenus((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  };

  const handleNavigation = (item) => {
    if (item.children && item.children.length > 0) {
      toggleMenu(item.name);
      // Automatically navigate to the first child's path if it exists (except for Employee Management and Employee Salary)
      if (item.name !== "Employee Management" && item.name !== "Employee Salary" && item.children[0] && item.children[0].path) {
        if (window.innerWidth < 768) setIsOpen(false);
        navigate(item.children[0].path);
      }
    } else {
      // Don't clear openMenus here, just navigate
      if (window.innerWidth < 768) setIsOpen(false);
      navigate(item.path);
    }
  };

  const isApplicantPortal = role === "applicant";

  return (
    <>
      {/* Sidebar - Preserving Exact Width w-64 */}
      <aside
        className={`sidebar-panel ${isApplicantPortal ? "sidebar-applicant" : ""} fixed top-[56px] md:top-0 left-0 h-[calc(100dvh-56px)] md:h-screen w-64 text-[#172033] shadow-lg flex flex-col overflow-x-hidden transition-transform duration-300 z-40 border-r border-[#DCE9F8]
          ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
        style={
          isApplicantPortal
            ? {
                backgroundImage: `linear-gradient(180deg, rgba(6, 56, 26, 0.42) 0%, rgba(4, 46, 21, 0.58) 100%), url(${applicantSidebarBg})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }
            : undefined
        }
      >
        {/* ── Header ── */}
        <div
          className={`px-4 pt-4 pb-6 mb-3 shrink-0 relative overflow-hidden ${
            isApplicantPortal
              ? "border-b border-white/15"
              : "bg-[#F8FBFF] border-b border-[#DCE9F8]"
          }`}
        >
          {/* Decorative 3-color brand top stripe */}
          {!isApplicantPortal && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#159447] via-[#F28C16] to-[#1762B5]" />
          )}

          <div className="relative z-10 flex flex-col items-center">
            <div
              className={`p-2 rounded-xl w-full mb-3 flex items-center justify-center transition-transform duration-300 hover:scale-[1.01] ${
                isApplicantPortal ? "bg-white/95 shadow-sm" : ""
              }`}
            >
              <img
                src={logo}
                alt="Jan Arogya Logo"
                className="w-full h-auto max-h-32 object-contain"
              />
            </div>

            {/* Role badge */}
            <div className="flex flex-col items-center gap-1.5 w-full">
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full animate-pulse ${
                    isApplicantPortal ? "bg-[#bef264]" : "bg-[#159447]"
                  }`}
                />
                <span className={`text-[12px] font-black tracking-widest uppercase px-3.5 py-1 rounded-lg border shadow-xs ${role === "admin" || role === "superadmin"
                  ? "bg-blue-50 text-[#1762B5] border-blue-200"
                  : role === "employee"
                    ? "bg-emerald-50 text-[#159447] border-emerald-200"
                    : role === "staff"
                      ? "bg-slate-100 text-[#172033] border-slate-200"
                      : isApplicantPortal
                        ? "bg-[#FEF9C3] text-[#14532D] border-[#FDE68A]"
                        : "bg-amber-50 text-[#F28C16] border-amber-200"
                  }`}>
                  {role === "admin" || role === "superadmin"
                    ? "Admin Portal"
                    : role === "staff"
                      ? "Staff Portal"
                      : role === "employee"
                        ? "Employee Portal"
                        : role === "pharmacy"
                          ? "Pharmacy Portal"
                          : role === "doctor"
                            ? "Doctor Portal"
                            : role === "cardHolder"
                              ? "Cardholder Portal"
                              : role === "donor"
                                ? "Donor Portal"
                                : "Applicant Portal"}
                </span>
              </div>
              {role === "employee" && employeeProfile?.designation && (
                <span className="text-[10px] text-[#687386] font-bold uppercase tracking-wider bg-[#F7F9FC] px-3 py-0.5 rounded-md border border-[#E6EAF0] text-center mt-0.5">
                  {employeeProfile.designation}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Section Label */}
        <div className="px-5 mb-2 mt-2 shrink-0">
          <p
            className={`text-[10px] font-bold tracking-wider uppercase ${
              isApplicantPortal ? "text-emerald-100/80" : "text-[#687386]"
            }`}
          >
            Main Menu
          </p>
        </div>

        {/* ── Menu Items (Preserving Exact Element Sizes) ── */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-3 custom-scrollbar-green sidebar-menu-area">
          <ul className="text-sm flex flex-col space-y-1 pb-6">
            {menuItems.map((item) => {
              if (item.isSeparator) {
                return (
                  <li key={item.name} className="px-2 py-3 mt-1">
                    <p className="text-[10px] font-bold text-[#687386] uppercase tracking-[0.2em] px-2">{item.name}</p>
                    <div className="h-px bg-[#E6EAF0] mt-1.5 mx-2" />
                  </li>
                );
              }

              const hasChildren = item.children && item.children.length > 0;
              const parentActive = isParentActive(item);
              const isOpenThis = openMenus.includes(item.name);
              const Icon = item.icon;
              const isLogout = item.name === "Logout";

              return (
                <li key={item.name} className="flex flex-col">
                  {/* Parent button - Preserving exact px-3 py-2.5 */}
                  <button
                    onClick={() => handleNavigation(item)}
                    className={`sidebar-menu-button flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg font-medium transition-all duration-200 w-full text-left ${isOpenThis || parentActive
                      ? isLogout
                        ? "sidebar-menu-button-logout-active"
                        : "sidebar-menu-button-active shadow-2xs font-semibold"
                      : isLogout
                        ? "sidebar-menu-button-logout"
                        : "sidebar-menu-button-idle"
                      }`}
                  >
                    <span className="flex items-center gap-2.5 relative">
                      <Icon
                        size={17}
                        className={
                          isApplicantPortal
                            ? isLogout
                              ? "text-[#DC2626]"
                              : isOpenThis || parentActive
                                ? "text-[#064E3B]"
                                : "text-white"
                            : isOpenThis || parentActive
                              ? isLogout
                                ? "text-[#D92D32]"
                                : "text-[#159447]"
                              : isLogout
                                ? "text-[#D92D32]"
                                : "text-[#687386]"
                        }
                      />
                      <span className="text-[13px]">{item.name}</span>
                      {item.badge && (
                        <span className="absolute -top-2 -left-2 min-w-[16px] h-4 bg-[#D92D32] text-white text-[8px] font-black flex items-center justify-center px-1 border-2 border-white shadow-sm z-20 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </span>
                    {hasChildren && (
                      <ChevronDown
                        size={16}
                        className={`transform transition-transform duration-300 ${isOpenThis ? "rotate-180 text-[#159447]" : "text-[#687386]"}`}
                      />
                    )}
                  </button>

                  {/* Submenu */}
                  {hasChildren && (
                    <div
                      className={`ml-6 mt-1 overflow-hidden transition-all duration-300 ${isOpenThis
                        ? "max-h-[1000px] opacity-100"
                        : "max-h-0 opacity-0"
                        }`}
                    >
                      <ul
                        className="flex flex-col space-y-0.5 pb-1 pl-3 border-l-2 border-emerald-200"
                      >
                        {item.children.map((sub) => {
                          const subActive = activeItem === sub.path;
                          const SubIcon = sub.icon || FileText;
                          return (
                            <li key={sub.name}>
                              <button
                                onClick={() => {
                                  if (window.innerWidth < 768) setIsOpen(false);
                                  navigate(sub.path);
                                }}
                                className={`sidebar-submenu-button flex items-center gap-2 px-3 py-2 rounded-md text-[12px] font-medium transition-all duration-200 w-full text-left ${subActive
                                  ? "sidebar-submenu-button-active font-semibold"
                                  : "sidebar-submenu-button-idle"
                                  }`}
                              >
                                <SubIcon size={14} className={subActive ? "text-[#159447]" : "text-[#687386]"} />
                                <span>{sub.name}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Bottom Live Time & Date */}
        <SidebarDigitalClock isApplicant={isApplicantPortal} />
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 top-[56px] bg-black/40 backdrop-blur-xs z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Custom scrollbar */}
      <style>{`
        /* Premium, slightly deeper blue sidebar surface */
        .sidebar-panel {
          background: linear-gradient(180deg, #faefe8ff 0%, #edf3fb 48%, #e6eef8 100%);
          border-right-color: #c5d3e5;
        }

        /* Header has a richer blue-grey finish without changing its layout */
        .sidebar-panel > div:first-child {
          background: linear-gradient(180deg, #856649ff 0%, #a57c5eff 100%);
          border-bottom-color: #c7d6e8;
        }

        .sidebar-menu-area {
          scrollbar-color: #9fb8d7 transparent;
          scrollbar-width: thin;
          -webkit-overflow-scrolling: touch;
        }

        /* White menu cards with a clearer edge and subtle depth */
        .sidebar-menu-button {
          border: 1px solid transparent;
          background-color: #ffffff;
          box-shadow: 0 2px 7px rgba(28, 52, 86, 0.085);
          will-change: color, background-color, border-color;
        }

        .sidebar-menu-button-idle {
          color: #172033;
          border-color: #cbd9e9;
        }

        .sidebar-menu-button-logout {
          color: #c92f3b;
          border-color: #e8cbd0;
        }

        /* Active route stays confidently green */
        .sidebar-menu-button-active {
          color: #087b3e;
          background: #def1e5;
          border-color: #9ed5b3;
          box-shadow: 0 2px 8px rgba(21, 148, 71, 0.12);
        }

        .sidebar-menu-button-logout-active {
          color: #bd2634;
          background: #fbe8eb;
          border-color: #e9b5bd;
        }

        /* Hover cycles through richer green, blue and red tones */
        .sidebar-menu-button-idle:hover,
        .sidebar-menu-button-logout:hover,
        .sidebar-submenu-button-idle:hover {
          animation: sidebar-hover-cycle 2.7s ease-in-out infinite;
        }

        .sidebar-menu-button:hover svg,
        .sidebar-menu-button:hover .sidebar-menu-label,
        .sidebar-submenu-button:hover svg {
          color: inherit;
        }

        @keyframes sidebar-hover-cycle {
          0%, 100% {
            color: #087b3e;
            background-color: #d9f0e2;
            border-color: #83c99f;
          }
          33% {
            color: #174f9b;
            background-color: #dceaff;
            border-color: #8eb6ed;
          }
          66% {
            color: #b42332;
            background-color: #ffe3e7;
            border-color: #e99eaa;
          }
        }

        .sidebar-menu-button-active:hover,
        .sidebar-menu-button-logout-active:hover,
        .sidebar-submenu-button-active:hover {
          animation: none;
        }

        .sidebar-submenu-button {
          border: 1px solid transparent;
          transition: color 200ms ease, background-color 200ms ease, border-color 200ms ease;
        }

        .sidebar-submenu-button-idle {
          color: #58677d;
          background: #ffffff;
          border-color: #d2deed;
        }

        .sidebar-submenu-button-active {
          color: #087b3e;
          background: #def1e5;
          border-color: #a8dabb;
        }

        .sidebar-submenu-button:hover svg {
          color: inherit !important;
        }

        .custom-scrollbar-green::-webkit-scrollbar {
          width: 5px;
        }

        .custom-scrollbar-green::-webkit-scrollbar-thumb {
          background: #9fb8d7;
          border-radius: 10px;
        }

        .custom-scrollbar-green::-webkit-scrollbar-thumb:hover {
          background: #789bc5;
        }

        @media (prefers-reduced-motion: reduce) {
          .sidebar-menu-button-idle:hover,
          .sidebar-menu-button-logout:hover,
          .sidebar-submenu-button-idle:hover {
            animation: none;
          }
        }

        /* ── Applicant Portal Sidebar Override ── */
        .sidebar-applicant {
          border-right-color: rgba(34, 197, 94, 0.25) !important;
        }
        .sidebar-applicant > div:first-child {
          background: transparent !important;
          border-bottom-color: rgba(255, 255, 255, 0.14) !important;
        }
        .sidebar-applicant .sidebar-menu-button {
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
          transition: background-color 200ms ease, border-color 200ms ease, color 200ms ease, transform 180ms ease;
        }
        .sidebar-applicant .sidebar-menu-button-idle {
          color: #ffffff;
          background-color: rgba(8, 66, 32, 0.72);
          border-color: rgba(74, 222, 128, 0.24);
        }
        .sidebar-applicant .sidebar-menu-button-idle:hover {
          animation: none !important;
          color: #ffffff !important;
          background-color: rgba(21, 128, 61, 0.8) !important;
          border-color: rgba(134, 239, 172, 0.55) !important;
        }
        .sidebar-applicant .sidebar-menu-button-active {
          color: #064e3b !important;
          background: linear-gradient(90deg, #bef264 0%, #a3e635 100%) !important;
          border-color: #d9f99d !important;
          box-shadow: 0 4px 12px rgba(163, 230, 53, 0.28) !important;
        }
        .sidebar-applicant .sidebar-menu-button-logout {
          color: #dc2626 !important;
          background-color: rgba(254, 242, 242, 0.96) !important;
          border-color: rgba(254, 202, 202, 0.95) !important;
        }
        .sidebar-applicant .sidebar-menu-button-logout:hover {
          animation: none !important;
          color: #b91c1c !important;
          background-color: #fee2e2 !important;
          border-color: #fca5a5 !important;
        }
        .sidebar-applicant .sidebar-menu-button-logout-active {
          color: #b91c1c !important;
          background-color: #fee2e2 !important;
          border-color: #fca5a5 !important;
        }
      `}</style>
    </>
  );
};

export default Sidebar;
