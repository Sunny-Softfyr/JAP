import React from "react";
import { CheckCircle2, RotateCcw, ArrowLeft } from "lucide-react";

export default function MockTestResult({
  result = null,
  questions = [],
  answers = {},
  onTryAgain,
  onBackToStart,
}) {
  const safeQuestions = Array.isArray(questions) ? questions : [];
  const safeAnswers = answers && typeof answers === "object" ? answers : {};
  let totalQuestions = result?.totalQuestions ?? safeQuestions.length;
  let attempted = result?.attempted ?? 0;
  let correct = result?.correct ?? 0;

  if (!result) {
    for (const q of safeQuestions) {
      const selected = safeAnswers[q.id];
      if (selected !== undefined && selected !== null && selected !== "") {
        attempted += 1;
        if (selected === q.correctAnswer) {
          correct += 1;
        }
      }
    }
  }

  const wrong = result?.wrong ?? attempted - correct;
  const unattempted = result?.unattempted ?? totalQuestions - attempted;
  const marksObtained = result?.marksObtained ?? correct;
  const percentage =
    result?.percentage ??
    (totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0);

  return (
    <div className="w-full max-w-3xl mx-auto px-1 sm:px-4 py-2 sm:py-6">
      <div className="bg-white border rounded-xl shadow p-3.5 sm:p-6">
        <div className="flex items-center gap-2 mb-1">
          <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#3AB000] shrink-0" />
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Mock Test Result</h2>
        </div>
        <p className="text-xs sm:text-sm text-gray-500 border-l-4 border-[#3AB000] pl-3 py-0.5 mt-2">
          Mock Test (Temporary Practice Result)
        </p>

        {/* Simple Result Summary */}
        <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
          <div className="p-3 sm:p-4 rounded-lg border border-gray-200 bg-gray-50">
            <div className="text-[11px] sm:text-xs font-semibold text-gray-500 uppercase">
              Total Questions
            </div>
            <div className="text-lg sm:text-xl font-bold text-gray-900 mt-1">
              {totalQuestions}
            </div>
          </div>

          <div className="p-3 sm:p-4 rounded-lg border border-gray-200 bg-gray-50">
            <div className="text-[11px] sm:text-xs font-semibold text-gray-500 uppercase">
              Attempted
            </div>
            <div className="text-lg sm:text-xl font-bold text-gray-900 mt-1">
              {attempted}
            </div>
          </div>

          <div className="p-3 sm:p-4 rounded-lg border border-green-200 bg-[#f0fce8]">
            <div className="text-[11px] sm:text-xs font-semibold text-[#1a5000] uppercase">
              Correct Answers
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#3AB000] mt-1">
              {correct}
            </div>
          </div>

          <div className="p-3 sm:p-4 rounded-lg border border-red-200 bg-red-50">
            <div className="text-[11px] sm:text-xs font-semibold text-red-700 uppercase">
              Wrong Answers
            </div>
            <div className="text-lg sm:text-xl font-bold text-red-600 mt-1">{wrong}</div>
          </div>

          <div className="p-3 sm:p-4 rounded-lg border border-gray-200 bg-gray-100">
            <div className="text-[11px] sm:text-xs font-semibold text-gray-600 uppercase">
              Unattempted
            </div>
            <div className="text-lg sm:text-xl font-bold text-gray-700 mt-1">
              {unattempted}
            </div>
          </div>

          <div className="p-3 sm:p-4 rounded-lg border border-[#b5e08a] bg-[#f0fce8]">
            <div className="text-[11px] sm:text-xs font-semibold text-[#1a5000] uppercase">
              Marks Obtained
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#1a5000] mt-1">
              {marksObtained}/{totalQuestions}
            </div>
          </div>
        </div>

        <div className="mt-4 p-3.5 sm:p-4 rounded-lg border border-[#b5e08a] bg-[#f0fce8] flex items-center justify-between">
          <span className="text-sm font-semibold text-[#1a5000]">
            Percentage
          </span>
          <span className="text-xl sm:text-2xl font-extrabold text-[#3AB000]">
            {percentage}%
          </span>
        </div>

        {/* Result Buttons */}
        <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3 mt-5 sm:mt-6">
          <button
            type="button"
            onClick={onBackToStart}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Mock Test</span>
          </button>
          <button
            type="button"
            onClick={onTryAgain}
            className="w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-md bg-[#3AB000] text-white text-sm font-semibold hover:bg-[#2d8a00] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}
