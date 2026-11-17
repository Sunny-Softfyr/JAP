import React from "react";
import DashboardLayout from "../../components/DashboardLayout";
import JobsPage from "../Landing/Jobspage";

export default function ApplicantJobs() {
  return (
    <DashboardLayout activePath="/applicant/jobs">
      <div className="p-0 ml-0 md:ml-6 px-2 md:px-0">
        <JobsPage />
      </div>
    </DashboardLayout>
  );
}

