import React, { useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import FloatingBroadcastManager from "./FloatingBroadcastManager";
import AnnouncementBanner from "./AnnouncementBanner";
import RefundTerminationModal from "./RefundTerminationModal";
import MeetingInviteOverlay from "./MeetingInviteOverlay";
import StateSupportButton from "./StateSupportButton";
import AttendanceCheckInModal from "./AttendanceCheckInModal";
import { EmployeeAccountStatusBlocker } from "../pages/Admin/AdminEmployeeList";
import { StaffAccountStatusBlocker } from "../pages/Admin/AdministrativeStaffManagement";
import { PharmacyAccountStatusBlocker } from "../pages/Admin/PharmacyList";
import DoctorAssignmentOverlay from "./DoctorAssignmentOverlay";
import WhatsAppChannelFloatingIcon from "./WhatsAppChannelFloatingIcon";

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div>
      {/* Header */}
      <Header
        sidebarOpen={sidebarOpen}
        onSidebarToggle={() => setSidebarOpen((prev) => !prev)}
      />

      {/* Announcement Banner for Employees */}
      <AnnouncementBanner />

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Inactive / terminated employee — logout only */}
      <EmployeeAccountStatusBlocker />
      {/* Inactive / terminated administrative staff — logout only */}
      <StaffAccountStatusBlocker />
      {/* Inactive / terminated pharmacy — logout only */}
      <PharmacyAccountStatusBlocker />
      {/* Daily check-in guard for employees & administrative staff */}
      <AttendanceCheckInModal />

      {/* Main Content */}
      <main
        className="mt-[56px] p-3 sm:p-4 bg-white min-h-[calc(100vh-56px)] transition-all duration-300 ml-0 md:ml-64"
      >
        {children}
      </main>

      {/* Global Broadcast Status Manager */}
      <FloatingBroadcastManager />

      {/* State Support Button for Employees */}
      <StateSupportButton />

      {/* Global Refund Termination Check */}
      <RefundTerminationModal />

      {/* Global Meeting Invite Floating Card */}
      <MeetingInviteOverlay />

      {/* Global Doctor Assignment Floating Card */}
      <DoctorAssignmentOverlay />

      {/* WhatsApp Channel Floating Icon */}
      <WhatsAppChannelFloatingIcon />
    </div>
  );
};

export default DashboardLayout;
