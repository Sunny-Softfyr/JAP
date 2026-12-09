import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import MockTestStart from "../../components/applicant/MockTestStart";
import MockTestExam from "../../components/applicant/MockTestExam";
import MockTestResult from "../../components/applicant/MockTestResult";
import {
  MOCK_TEST_DURATION_SECONDS,
  mockTestQuestions,
} from "../../data/mockTestQuestions";

export default function MockTestPage() {
  const navigate = useNavigate();
  const [stage, setStage] = useState("start"); // "start" | "exam" | "result"
  const [language, setLanguage] = useState("en");
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MOCK_TEST_DURATION_SECONDS);
  const [result, setResult] = useState(null);
  const submittedRef = useRef(false);

  const calculateResult = useCallback((currentAnswers) => {
    const safeAnswers =
      currentAnswers && typeof currentAnswers === "object" ? currentAnswers : {};
    const totalQuestions = mockTestQuestions.length;
    let attempted = 0;
    let correct = 0;

    for (const q of mockTestQuestions) {
      const selected = safeAnswers[q.id];
      if (selected !== undefined && selected !== null && selected !== "") {
        attempted += 1;
        if (selected === q.correctAnswer) {
          correct += 1;
        }
      }
    }

    const wrong = attempted - correct;
    const unattempted = totalQuestions - attempted;
    const marksObtained = correct;
    const percentage =
      totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;

    return {
      totalQuestions,
      attempted,
      correct,
      wrong,
      unattempted,
      marksObtained,
      percentage,
    };
  }, []);

  const handleSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setResult(calculateResult(answers));
    setStage("result");
  }, [answers, calculateResult]);

  useEffect(() => {
    if (stage !== "exam") return undefined;

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    if (stage === "exam" && timeLeft === 0) {
      handleSubmit();
    }
  }, [stage, timeLeft, handleSubmit]);

  const handleStart = () => {
    submittedRef.current = false;
    setAnswers({});
    setResult(null);
    setCurrentIndex(0);
    setTimeLeft(MOCK_TEST_DURATION_SECONDS);
    setStage("exam");
  };

  const handleResetToStart = () => {
    submittedRef.current = false;
    setAnswers({});
    setResult(null);
    setCurrentIndex(0);
    setTimeLeft(MOCK_TEST_DURATION_SECONDS);
    setStage("start");
  };

  const handleSelectAnswer = (questionId, optionId) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  if (stage === "exam") {
    return (
      <MockTestExam
        questions={mockTestQuestions}
        language={language}
        answers={answers}
        currentIndex={currentIndex}
        timeLeft={timeLeft}
        onSelectAnswer={handleSelectAnswer}
        onNavigate={setCurrentIndex}
        onConfirmSubmit={handleSubmit}
      />
    );
  }

  return (
    <DashboardLayout>
      <div className="p-3 sm:p-6">
        {stage === "start" && (
          <MockTestStart
            language={language}
            onSelectLanguage={setLanguage}
            onStart={handleStart}
            onBack={() => navigate("/applicant/dashboard")}
          />
        )}

        {stage === "result" && (
          <MockTestResult
            result={result}
            questions={mockTestQuestions}
            answers={answers}
            onTryAgain={handleResetToStart}
            onBackToStart={handleResetToStart}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
