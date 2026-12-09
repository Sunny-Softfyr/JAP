import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Monitor } from "lucide-react";

function formatTimer(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function MockTestExam({
  questions = [],
  language = "en",
  answers = {},
  currentIndex = 0,
  timeLeft = 0,
  onSelectAnswer,
  onNavigate,
  onConfirmSubmit,
}) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const safeQuestions = Array.isArray(questions) ? questions : [];
  const safeAnswers = answers && typeof answers === "object" ? answers : {};
  const currentQuestion = safeQuestions[currentIndex] || safeQuestions[0];
  const totalQuestions = safeQuestions.length;
  const attemptedCount = Object.keys(safeAnswers).length;
  const answeredCount = attemptedCount;
  const unansweredCount = totalQuestions - attemptedCount;
  const isLowTime = timeLeft <= 120;

  if (!currentQuestion) return null;

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Green Top Examination Header (matching MyExam) */}
      <div className="bg-[#3AB000] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Monitor size={20} /> Mock Test – District Manager
          </h1>
          <p className="text-sm text-[#d4f5a0]">
            Question {currentIndex + 1} / {totalQuestions}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="font-semibold">
            {answeredCount}/{totalQuestions}
          </div>
          <div
            data-testid="mock-test-timer"
            className={`px-3 py-2 rounded font-semibold ${
              isLowTime ? "bg-red-600 animate-pulse" : "bg-red-500"
            }`}
          >
            <Clock size={16} className="inline mr-1" />
            {formatTimer(timeLeft)}
          </div>
        </div>
      </div>

      {/* Main Content: Left Question Navigator + Right Question Panel */}
      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        <div className="space-y-4">
          <div className="bg-white text-gray-900 rounded-lg p-3 shadow-sm border border-gray-100">
            <p className="font-semibold mb-2">Question Navigator</p>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                return (
                  <button
                    key={q.id}
                    type="button"
                    data-qnav={idx + 1}
                    data-answered={isAnswered ? "true" : "false"}
                    onClick={() => onNavigate(idx)}
                    className={`h-9 rounded text-sm font-semibold border transition-all cursor-pointer ${
                      isAnswered
                        ? "bg-[#3AB000] text-white border-[#3AB000]"
                        : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowConfirmModal(true)}
            className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-black transition-all shadow-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
          >
            <CheckCircle2 size={18} />
            Submit Test
          </button>
        </div>

        {/* Question Panel */}
        <div className="bg-white text-gray-900 rounded-lg p-6">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold">
              Question {currentIndex + 1} of {totalQuestions}
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-gray-500">
                {currentQuestion.category}
              </span>
              {answers[currentQuestion.id] !== undefined ? (
                <span className="text-[#3AB000] text-sm font-semibold flex items-center gap-1">
                  <CheckCircle2 size={16} /> Answered
                </span>
              ) : null}
            </div>
          </div>

          <p className="text-base font-medium mb-4">
            {currentQuestion.question[language]}
          </p>

          <div className="space-y-2">
            {currentQuestion.options.map((opt) => {
              const selected = answers[currentQuestion.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-option={opt.id}
                  aria-pressed={selected}
                  onClick={() => onSelectAnswer(currentQuestion.id, opt.id)}
                  className={`w-full text-left p-3 border rounded cursor-pointer transition-colors ${
                    selected
                      ? "border-[#3AB000] bg-[#f0fce8] text-[#1a5000] font-medium"
                      : "border-gray-200 bg-white text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  <span className="font-semibold mr-2">{opt.id}.</span>
                  {opt[language]}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex justify-between">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => onNavigate(Math.max(0, currentIndex - 1))}
              className="px-4 py-2 border border-gray-300 rounded text-gray-700 disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentIndex === totalQuestions - 1}
              onClick={() =>
                onNavigate(Math.min(totalQuestions - 1, currentIndex + 1))
              }
              className="px-4 py-2 bg-[#3AB000] text-white rounded hover:bg-[#2d8a00] disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white text-gray-900 rounded-xl max-w-md w-full p-6 shadow-xl border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                Submit Mock Test?
              </h3>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              You have attempted <strong>{attemptedCount}</strong> out of{" "}
              <strong>{totalQuestions}</strong> questions, and{" "}
              <strong>{unansweredCount}</strong>{" "}
              {unansweredCount === 1 ? "question is" : "questions are"} left
              unanswered.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  onConfirmSubmit();
                }}
                className="px-5 py-2 rounded-md bg-[#3AB000] hover:bg-[#2d8a00] text-white text-sm font-semibold cursor-pointer"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
