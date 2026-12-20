import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { landingConfigAPI } from "../utils/api.js";

export default function ApplicationTutorialStrip() {
  const [careersYoutubeUrl, setCareersYoutubeUrl] = useState("");
  const [loadingYoutubeUrl, setLoadingYoutubeUrl] = useState(true);
  const [youtubeNotice, setYoutubeNotice] = useState("");

  useEffect(() => {
    let mounted = true;
    landingConfigAPI
      .getCareersYoutubeUrl()
      .then((res) => {
        if (!mounted) return;
        setCareersYoutubeUrl(String(res?.careersYoutubeUrl || "").trim());
      })
      .catch(() => {
        if (mounted) setCareersYoutubeUrl("");
      })
      .finally(() => {
        if (mounted) setLoadingYoutubeUrl(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div
      data-testid="home-application-tutorial"
      style={{
        maxWidth: 1400,
        width: "100%",
        margin: "16px auto 0",
        padding: "0 clamp(14px, 3vw, 40px)",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: "8px 12px",
          fontSize: "clamp(13.5px, 1.4vw, 15.5px)",
          lineHeight: 1.5,
        }}
      >
        {careersYoutubeUrl ? (
          <>
            <a
              href={careersYoutubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                color: "#dc2626",
                fontWeight: 700,
                textDecoration: "none",
                whiteSpace: "normal",
              }}
            >
              आवेदन पत्र कैसे भरें? / How to fill out the application form?
            </a>
            <a
              href={careersYoutubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                height: 30,
                padding: "0 12px",
                borderRadius: 999,
                background: "#ff0000",
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 700,
                textDecoration: "none",
                lineHeight: 1,
                flexShrink: 0,
              }}
            >
              <Play size={12} fill="#fff" strokeWidth={0} aria-hidden="true" />
              YouTube
            </a>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() =>
                setYoutubeNotice(
                  loadingYoutubeUrl
                    ? "Loading tutorial video link..."
                    : "Tutorial video is not configured yet."
                )
              }
              style={{
                display: "inline-flex",
                color: "#dc2626",
                fontWeight: 700,
                background: "transparent",
                border: "none",
                padding: 0,
                cursor: "pointer",
                textAlign: "center",
                whiteSpace: "normal",
              }}
            >
              आवेदन पत्र कैसे भरें? / How to fill out the application form?
            </button>
            <button
              type="button"
              aria-disabled="true"
              onClick={() =>
                setYoutubeNotice(
                  loadingYoutubeUrl
                    ? "Loading tutorial video link..."
                    : "Tutorial video is not configured yet."
                )
              }
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                height: 30,
                padding: "0 12px",
                borderRadius: 999,
                border: "none",
                background: "#ff0000",
                opacity: 0.7,
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 700,
                lineHeight: 1,
                flexShrink: 0,
                cursor: "not-allowed",
              }}
            >
              <Play size={12} fill="#fff" strokeWidth={0} aria-hidden="true" />
              YouTube
            </button>
            {youtubeNotice && (
              <span style={{ fontSize: 12, color: "#6b7280", width: "100%" }}>
                {youtubeNotice}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
