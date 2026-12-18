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
  const [mediaStream, setMediaStream] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState("idle"); // "idle" | "requesting" | "granted" | "error"
  const [permissionError, setPermissionError] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);
  const [showEscapeAlert, setShowEscapeAlert] = useState(false);
  const submittedRef = useRef(false);
  const mediaStreamRef = useRef(null);
  const stageRef = useRef(stage);
  const wasFullscreenRef = useRef(false);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  const exitFullscreenIfActive = useCallback(() => {
    try {
      navigator.keyboard?.unlock?.();
    } catch {
      // ignore keyboard unlock errors
    }
    try {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl) {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
    } catch {
      // ignore fullscreen exit errors
    }
  }, []);

  const enterFullscreen = useCallback(async () => {
    try {
      const el = document.documentElement;
      if (el.requestFullscreen) {
        await el.requestFullscreen();
        navigator.keyboard?.lock?.(["Escape"]).catch(() => {});
        return true;
      }
      if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        return true;
      }
    } catch {
      // graceful fallback if fullscreen is rejected or blocked
    }
    return false;
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    setFullscreenSupported(Boolean(el?.requestFullscreen || el?.webkitRequestFullscreen));

    const handleFullscreenChange = () => {
      const fsActive = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      const exitedUnexpectedly =
        wasFullscreenRef.current &&
        !fsActive &&
        stageRef.current === "exam" &&
        !submittedRef.current;

      wasFullscreenRef.current = fsActive;
      setIsFullscreen(fsActive);

      if (exitedUnexpectedly) {
        setShowEscapeAlert(true);
        enterFullscreen();
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
    };
  }, [enterFullscreen]);

  useEffect(() => {
    if (stage !== "exam") {
      setShowEscapeAlert(false);
      return undefined;
    }

    const handleKeyDown = (e) => {
      if (e.key === "Escape" || e.code === "Escape" || e.keyCode === 27) {
        e.preventDefault();
        e.stopPropagation();
        setShowEscapeAlert(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [stage]);

  const stopMediaTracks = useCallback(() => {
    const stream = mediaStreamRef.current;
    if (stream) {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore track stop errors
        }
      });
      mediaStreamRef.current = null;
    }
    setMediaStream(null);
  }, []);

  const calculateResult = useCallback((currentAnswers) => {
    const safeAnswers =
      currentAnswers && typeof currentAnswers === "object" ? currentAnswers : {};
    const totalQuestions = mockTestQuestions.length;
    let attempted = 0;
    let correct = 0;
    let marksObtained = 0;

    for (const q of mockTestQuestions) {
      const selected = safeAnswers[q.id];
      if (selected !== undefined && selected !== null && selected !== "") {
        attempted += 1;
        if (selected === q.correctAnswer) {
          correct += 1;
          marksObtained += Number(q.marks) || 1;
        }
      }
    }

    const wrong = attempted - correct;
    const unattempted = totalQuestions - attempted;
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
    stopMediaTracks();
    exitFullscreenIfActive();
    setResult(calculateResult(answers));
    setStage("result");
  }, [answers, calculateResult, exitFullscreenIfActive, stopMediaTracks]);

  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch {
            // ignore track stop errors
          }
        });
        mediaStreamRef.current = null;
      }
      exitFullscreenIfActive();
    };
  }, [exitFullscreenIfActive]);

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

  const handleStart = async () => {
    if (!navigator?.mediaDevices?.getUserMedia) {
      setPermissionStatus("error");
      setPermissionError(
        "Your browser does not support camera and microphone access. Please use a modern browser to start the Mock Test."
      );
      return;
    }

    stopMediaTracks();
    setPermissionStatus("requesting");
    setPermissionError("");

    // Request fullscreen directly from the user click gesture before awaiting getUserMedia
    enterFullscreen();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      const hasVideo = stream.getVideoTracks().length > 0;
      const hasAudio = stream.getAudioTracks().length > 0;
      if (!hasVideo || !hasAudio) {
        stream.getTracks().forEach((track) => track.stop());
        exitFullscreenIfActive();
        setPermissionStatus("error");
        setPermissionError(
          "Both camera and microphone are required to start the Mock Test. Please connect both devices and click Retry."
        );
        return;
      }

      mediaStreamRef.current = stream;
      setMediaStream(stream);
      setPermissionStatus("granted");
      submittedRef.current = false;
      setAnswers({});
      setResult(null);
      setCurrentIndex(0);
      setTimeLeft(MOCK_TEST_DURATION_SECONDS);
      setStage("exam");
    } catch (err) {
      exitFullscreenIfActive();
      const name = err?.name || "";
      let message =
        "Unable to access camera and microphone. Please allow permissions and click Retry.";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        message =
          "Camera and microphone permission was denied. Please allow both camera and microphone access in your browser and click Retry.";
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        message =
          "Camera or microphone not found. Please connect both devices and click Retry.";
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        message =
          "Camera or microphone is currently in use by another app. Close the other app and click Retry.";
      } else if (name === "SecurityError") {
        message =
          "Camera and microphone access requires a secure (HTTPS) connection.";
      }
      setPermissionStatus("error");
      setPermissionError(message);
    }
  };

  const handleResetToStart = () => {
    stopMediaTracks();
    exitFullscreenIfActive();
    submittedRef.current = false;
    setAnswers({});
    setResult(null);
    setCurrentIndex(0);
    setTimeLeft(MOCK_TEST_DURATION_SECONDS);
    setPermissionStatus("idle");
    setPermissionError("");
    setStage("start");
  };

  const handleSelectAnswer = (questionId, optionId) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleDismissEscapeAlert = useCallback(() => {
    setShowEscapeAlert(false);
    const fsActive = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    if (!fsActive && stageRef.current === "exam" && !submittedRef.current) {
      enterFullscreen();
    }
  }, [enterFullscreen]);

  if (stage === "exam") {
    return (
      <MockTestExam
        questions={mockTestQuestions}
        language={language}
        answers={answers}
        currentIndex={currentIndex}
        timeLeft={timeLeft}
        mediaStream={mediaStream}
        isFullscreen={isFullscreen}
        fullscreenSupported={fullscreenSupported}
        showEscapeAlert={showEscapeAlert}
        onDismissEscapeAlert={handleDismissEscapeAlert}
        onEnterFullscreen={enterFullscreen}
        onSelectAnswer={handleSelectAnswer}
        onNavigate={setCurrentIndex}
        onConfirmSubmit={handleSubmit}
      />
    );
  }

  return (
    <DashboardLayout>
      <div className="p-2 sm:p-6 overflow-x-hidden">
        {stage === "start" && (
          <MockTestStart
            language={language}
            onSelectLanguage={setLanguage}
            onStart={handleStart}
            onBack={() => navigate("/applicant/dashboard")}
            permissionStatus={permissionStatus}
            permissionError={permissionError}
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
