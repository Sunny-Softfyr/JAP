import React from "react";
import DashboardLayout from "../../components/DashboardLayout";

export default function QuestionBankPage() {
  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 sm:p-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
            Question Bank
          </h1>
        </div>
      </div>
    </DashboardLayout>
  );
}
