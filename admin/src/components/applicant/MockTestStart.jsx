import React from "react";
import { Languages } from "lucide-react";

export default function MockTestStart({ language, onSelectLanguage, onStart, onBack }) {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="bg-white border rounded-xl shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800">
          Mock Test – District Manager
        </h2>

        <div className="mt-4 text-sm text-gray-600 border-l-4 border-[#3AB000] pl-4 py-1 italic">
          Practice your knowledge and prepare for the recruitment examination.
        </div>

        <div className="mt-6 p-4 bg-[#f0fce8] border border-[#b5e08a] rounded-lg">
          <p className="text-sm font-semibold text-[#1a5000] mb-2">
            Instructions
          </p>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>
              Total Questions: <strong>20</strong>
            </li>
            <li>
              Duration: <strong>20 Minutes</strong>
            </li>
            <li>Ensure a stable internet connection.</li>
            <li>You can navigate between questions.</li>
            <li>You can change your answers before submission.</li>
            <li>Test will automatically submit when time expires.</li>
            <li>Your attempt and result will not be saved.</li>
          </ul>
        </div>

        {/* Language Selection */}
        <div className="mt-6">
          <p className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <Languages size={16} className="text-[#3AB000]" />
            Select Exam Language / परीक्षा की भाषा चुनें
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              data-lang="en"
              aria-pressed={language === "en"}
              onClick={() => onSelectLanguage("en")}
              className={`p-4 border-2 rounded-xl flex flex-col items-center gap-2 transition-all cursor-pointer ${
                language === "en"
                  ? "border-[#3AB000] bg-green-50"
                  : "border-gray-100 bg-gray-50 hover:border-gray-200"
              }`}
            >
              <span className="text-xl font-black text-gray-900">English</span>
              <span className="text-xs text-gray-500 font-medium">
                Default language
              </span>
            </button>
            <button
              type="button"
              data-lang="hi"
              aria-pressed={language === "hi"}
              onClick={() => onSelectLanguage("hi")}
              className={`p-4 border-2 rounded-xl flex flex-col items-center gap-2 transition-all cursor-pointer ${
                language === "hi"
                  ? "border-[#3AB000] bg-green-50"
                  : "border-gray-100 bg-gray-50 hover:border-gray-200"
              }`}
            >
              <span className="text-xl font-black text-gray-900">हिंदी</span>
              <span className="text-xs text-gray-500 font-medium">
                Hindi medium
              </span>
            </button>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50"
          >
            Back
          </button>
          <button
            type="button"
            onClick={onStart}
            className="px-5 py-2 rounded-md bg-[#3AB000] text-white hover:bg-[#2d8a00] cursor-pointer"
          >
            Start Mock Test
          </button>
        </div>
      </div>
    </div>
  );
}
