import React from "react";
import { AlertCircle, Camera, Info, Languages, Mic, RefreshCw } from "lucide-react";
import {
  MOCK_TEST_DURATION_SECONDS,
  mockTestQuestions,
} from "../../data/mockTestQuestions";

export default function MockTestStart({
  language,
  onSelectLanguage,
  onStart,
  onBack,
  permissionStatus = "idle",
  permissionError = "",
}) {
  const totalQuestions = mockTestQuestions.length;
  const durationMinutes = Math.round(MOCK_TEST_DURATION_SECONDS / 60);
  const maxMarks = mockTestQuestions.reduce(
    (sum, q) => sum + (Number(q.marks) || 1),
    0
  );
  const isRequesting = permissionStatus === "requesting";

  return (
    <div className="w-full max-w-3xl mx-auto px-1 sm:px-4 py-2 sm:py-6">
      <div className="bg-white border rounded-xl shadow p-3.5 sm:p-6">
        <h2 className="text-lg sm:text-2xl font-bold text-gray-800 break-words">
          Mock Test
        </h2>

        <div className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-600 border-l-4 border-[#3AB000] pl-3 sm:pl-4 py-1 italic">
          Practice your knowledge and prepare for the recruitment examination.
        </div>

        {/* Compact Important Notice */}
        <div
          data-testid="mock-test-important-notice"
          className="mt-3 sm:mt-4 px-3 py-2.5 sm:px-3.5 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-2.5"
        >
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 space-y-1">
            <p className="text-xs sm:text-sm font-bold text-amber-900 leading-tight">
              Important Notice / महत्वपूर्ण सूचना
            </p>
            <p className="text-xs sm:text-[13px] text-amber-950/90 leading-snug break-words">
              This Mock Test is provided only for practice and to help you understand the exam pattern and interface. It is not the actual examination. Your answers, attempt, and result are not saved or stored anywhere. You can practise again anytime.
            </p>
            <p className="text-xs sm:text-[13px] text-amber-950/90 leading-snug break-words">
              यह मॉक टेस्ट केवल अभ्यास और परीक्षा के पैटर्न एवं इंटरफेस को समझने के लिए दिया गया है। यह वास्तविक परीक्षा नहीं है। आपके उत्तर, प्रयास और परिणाम कहीं भी सेव नहीं किए जाते हैं। आप कभी भी दोबारा अभ्यास कर सकते हैं।
            </p>
          </div>
        </div>

        <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-[#f0fce8] border border-[#b5e08a] rounded-lg">
          <p className="text-sm font-semibold text-[#1a5000] mb-2">
            Instructions
          </p>
          <ul className="text-xs sm:text-sm text-gray-700 space-y-1.5">
            <li>
              Total Questions: <strong>{totalQuestions}</strong>
            </li>
            <li>
              Duration: <strong>{durationMinutes} Minutes</strong>
            </li>
            <li>
              Maximum Marks: <strong>{maxMarks}</strong>
            </li>
            <li>
              Negative Marking: <strong>No</strong>
            </li>
            <li>Ensure a stable internet connection.</li>
            <li>You can navigate between questions.</li>
            <li>You can change your answers before submission.</li>
            <li>Test will automatically submit when time expires.</li>
            <li>Your attempt and result will not be saved.</li>
          </ul>
          <div className="mt-3 pt-2.5 border-t border-[#b5e08a]/70 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#1a5000]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Camera className="w-3.5 h-3.5 shrink-0" /> Camera permission required
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Mic className="w-3.5 h-3.5 shrink-0" /> Microphone permission required
            </span>
          </div>
        </div>

        {/* Language Selection */}
        <div className="mt-5 sm:mt-6">
          <p className="text-xs sm:text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <Languages size={16} className="text-[#3AB000] shrink-0" />
            <span>Select Exam Language / परीक्षा की भाषा चुनें</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <button
              type="button"
              data-lang="en"
              aria-pressed={language === "en"}
              onClick={() => onSelectLanguage("en")}
              className={`p-3 sm:p-4 border-2 rounded-xl flex flex-col items-center gap-1.5 sm:gap-2 transition-all cursor-pointer ${language === "en"
                ? "border-[#3AB000] bg-green-50"
                : "border-gray-100 bg-gray-50 hover:border-gray-200"
                }`}
            >
              <span className="text-lg sm:text-xl font-black text-gray-900">English</span>
              <span className="text-xs text-gray-500 font-medium">
                Default language
              </span>
            </button>
            <button
              type="button"
              data-lang="hi"
              aria-pressed={language === "hi"}
              onClick={() => onSelectLanguage("hi")}
              className={`p-3 sm:p-4 border-2 rounded-xl flex flex-col items-center gap-1.5 sm:gap-2 transition-all cursor-pointer ${language === "hi"
                ? "border-[#3AB000] bg-green-50"
                : "border-gray-100 bg-gray-50 hover:border-gray-200"
                }`}
            >
              <span className="text-lg sm:text-xl font-black text-gray-900">हिंदी</span>
              <span className="text-xs text-gray-500 font-medium">
                Hindi medium
              </span>
            </button>
          </div>
        </div>

        {/* Inline Camera & Microphone Permission Error */}
        {permissionStatus === "error" && permissionError && (
          <div
            role="alert"
            data-testid="mock-test-permission-error"
            className="mt-4 p-3 sm:p-3.5 rounded-lg border border-red-200 bg-red-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <div className="flex items-start gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-red-800 leading-snug break-words">
                {permissionError}
              </p>
            </div>
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3 mt-5 sm:mt-6">
          <button
            type="button"
            onClick={onBack}
            disabled={isRequesting}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 cursor-pointer hover:bg-gray-50 disabled:opacity-50 text-center"
          >
            Back
          </button>
          <button
            type="button"
            onClick={onStart}
            disabled={isRequesting}
            className="w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-md bg-[#3AB000] text-white text-sm font-semibold hover:bg-[#2d8a00] cursor-pointer disabled:opacity-60 text-center"
          >
            {isRequesting ? "Requesting Camera & Mic..." : "Start Mock Test"}
          </button>
        </div>
      </div>
    </div>
  );
}
