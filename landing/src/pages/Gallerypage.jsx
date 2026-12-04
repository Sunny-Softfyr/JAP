import { useState, useEffect, useRef, useCallback } from "react";
import { Heart, ImageOff, MapPin, Calendar, ChevronLeft, ChevronRight, X, Camera } from "lucide-react";
import { galleryAPI } from "../utils/api.js";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  ""
).replace(/\/+$/, "");

const BACKEND_ORIGIN = API_BASE.replace(/\/api$/i, "");

/**
 * Resolves gallery image URLs across absolute URLs, relative paths,
 * Windows backslashes, and legacy filename-only records.
 */
export function resolveImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const normalized = rawUrl.trim().replace(/\\/g, "/");
  if (!normalized) return "";

  if (/^(data:|blob:)/i.test(normalized)) return normalized;

  if (/^https?:\/\//i.test(normalized)) {
    try {
      const parsed = new URL(normalized);
      const isLocalHost = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
      const isUploadPath =
        parsed.pathname.startsWith("/api/files/") ||
        parsed.pathname.startsWith("/api/uploads/") ||
        parsed.pathname.startsWith("/uploads/");
      if (isLocalHost && isUploadPath && BACKEND_ORIGIN && !/localhost|127\.0\.0\.1/.test(BACKEND_ORIGIN)) {
        return `${BACKEND_ORIGIN}${parsed.pathname}`;
      }
    } catch {
      // Fall through to returning normalized URL
    }
    return normalized;
  }

  if (normalized.startsWith("/api/") || normalized.startsWith("/uploads/")) {
    return `${BACKEND_ORIGIN}${normalized}`;
  }

  if (normalized.startsWith("uploads/")) {
    return `${BACKEND_ORIGIN}/${normalized}`;
  }

  if (normalized.startsWith("gallery/")) {
    return `${BACKEND_ORIGIN}/api/files/${normalized}`;
  }

  return `${BACKEND_ORIGIN}/api/files/gallery/${normalized.replace(/^\/+/, "")}`;
}

const APPRECIATED_STORAGE_KEY = "gallery_appreciated";

function readAppreciatedIds() {
  try {
    const raw = window.localStorage.getItem(APPRECIATED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveAppreciatedId(id) {
  try {
    const current = readAppreciatedIds();
    current.add(String(id));
    window.localStorage.setItem(APPRECIATED_STORAGE_KEY, JSON.stringify([...current]));
  } catch {
    // Ignore storage errors (e.g. private mode / disabled storage)
  }
}

export default function GalleryPage() {
  const [galleryImages, setGalleryImages] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadedSrcs, setLoadedSrcs] = useState(() => new Set());
  const [failedSrcs, setFailedSrcs] = useState(() => new Set());
  const [appreciatedIds, setAppreciatedIds] = useState(() => readAppreciatedIds());
  const [poppingIds, setPoppingIds] = useState(() => new Set());
  const [appreciateError, setAppreciateError] = useState("");

  const cardTriggerRefs = useRef({});
  const lastClickedTriggerRef = useRef(null);
  const lightboxRef = useRef(null);
  const closeBtnRef = useRef(null);
  const lastAppreciateAtRef = useRef({});
  const touchStartRef = useRef(null);

  useEffect(() => {
    let active = true;
    const fetchGalleryImages = async () => {
      try {
        setLoading(true);
        const response = await galleryAPI.getAll("true");
        if (!active) return;
        if (response?.success && response?.data) {
          const activeImages = (response.data.images || []).filter(
            (img) => img.isActive !== false && img.isDeleted !== true
          );
          const transformed = activeImages.map((img, index) => ({
            id: String(img._id || img.id || index + 1),
            src: resolveImageUrl(img.imageUrl),
            title: (img.title || "").trim() || (img.imageName || "").trim() || `Gallery Image ${index + 1}`,
            description: (img.description || "").trim(),
            location: (img.location || "").trim(),
            date: img.createdAt
              ? new Date(img.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "",
            displayCount: Number(img.displayCount ?? img.appreciationCount) || 0,
          }));
          setGalleryImages(transformed);
        } else {
          setGalleryImages([]);
        }
      } catch (error) {
        console.error("Failed to fetch gallery images:", error);
        if (active) setGalleryImages([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchGalleryImages();
    return () => {
      active = false;
    };
  }, []);

  const markImageLoaded = useCallback((src) => {
    if (!src) return;
    setLoadedSrcs((prev) => {
      if (prev.has(src)) return prev;
      const next = new Set(prev);
      next.add(src);
      return next;
    });
  }, []);

  const markImageFailed = useCallback((src) => {
    if (!src) return;
    setFailedSrcs((prev) => {
      if (prev.has(src)) return prev;
      const next = new Set(prev);
      next.add(src);
      return next;
    });
    markImageLoaded(src);
  }, [markImageLoaded]);

  const handleAppreciate = useCallback(async (e, imageId) => {
    e.stopPropagation();
    const now = Date.now();
    const lastClick = lastAppreciateAtRef.current[imageId] || 0;
    if (now - lastClick < 150) return;
    lastAppreciateAtRef.current[imageId] = now;

    const wasAlreadyAppreciated = appreciatedIds.has(imageId);
    setAppreciateError("");

    // Optimistic +1
    setGalleryImages((prev) =>
      prev.map((item) =>
        item.id === imageId
          ? { ...item, displayCount: item.displayCount + 1 }
          : item
      )
    );
    setAppreciatedIds((prev) => {
      const next = new Set(prev);
      next.add(imageId);
      return next;
    });
    setPoppingIds((prev) => {
      const next = new Set(prev);
      next.add(imageId);
      return next;
    });
    setTimeout(() => {
      setPoppingIds((prev) => {
        if (!prev.has(imageId)) return prev;
        const next = new Set(prev);
        next.delete(imageId);
        return next;
      });
    }, 260);

    try {
      const res = await galleryAPI.appreciate(imageId);
      const serverCount = res?.data?.displayCount ?? res?.data?.appreciationCount;
      if (!res?.success || typeof serverCount !== "number") {
        throw new Error(res?.error || "Failed to save appreciation");
      }
      saveAppreciatedId(imageId);
      setGalleryImages((prev) =>
        prev.map((item) =>
          item.id === imageId
            ? { ...item, displayCount: serverCount }
            : item
        )
      );
    } catch (err) {
      // Roll back optimistic increment and heart state
      setGalleryImages((prev) =>
        prev.map((item) =>
          item.id === imageId
            ? { ...item, displayCount: Math.max(0, item.displayCount - 1) }
            : item
        )
      );
      if (!wasAlreadyAppreciated) {
        setAppreciatedIds((prev) => {
          const next = new Set(prev);
          next.delete(imageId);
          return next;
        });
      }
      setAppreciateError(err?.message || "Could not save appreciation. Please try again.");
      setTimeout(() => setAppreciateError(""), 4000);
    }
  }, [appreciatedIds]);

  const openLightbox = (idx, triggerEl) => {
    lastClickedTriggerRef.current = triggerEl || cardTriggerRefs.current[galleryImages[idx]?.id] || null;
    setIsClosing(false);
    setSelectedIndex(idx);
  };

  const closeLightbox = useCallback(() => {
    if (selectedIndex === null || isClosing) return;
    setIsClosing(true);
    window.setTimeout(() => {
      setSelectedIndex(null);
      setIsClosing(false);
      requestAnimationFrame(() => {
        if (lastClickedTriggerRef.current && typeof lastClickedTriggerRef.current.focus === "function") {
          lastClickedTriggerRef.current.focus();
        }
      });
    }, 180);
  }, [selectedIndex, isClosing]);

  const goPrev = useCallback(() => {
    setSelectedIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
  }, []);

  const goNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev !== null && prev < galleryImages.length - 1 ? prev + 1 : prev
    );
  }, [galleryImages.length]);

  // Preload adjacent images when lightbox is open
  useEffect(() => {
    if (selectedIndex === null) return;
    [selectedIndex - 1, selectedIndex + 1].forEach((adjIdx) => {
      const adj = galleryImages[adjIdx];
      if (adj?.src && !failedSrcs.has(adj.src)) {
        const img = new window.Image();
        img.src = adj.src;
      }
    });
  }, [selectedIndex, galleryImages, failedSrcs]);

  // Lock background scroll without layout shift & handle keyboard/focus trap
  useEffect(() => {
    if (selectedIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "Tab" && lightboxRef.current) {
        const focusables = lightboxRef.current.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [selectedIndex, closeLightbox, goPrev, goNext]);

  const selectedImage = selectedIndex !== null ? galleryImages[selectedIndex] : null;

  return (
    <div className="gal-page">
      <style>{`
        .gal-page {
          font-family: 'Segoe UI', 'Noto Sans Devanagari', 'Noto Sans', sans-serif;
          background: #F4F9F5;
          min-height: 70vh;
          width: 100%;
          box-sizing: border-box;
        }
        .gal-wrap {
          max-width: 1320px;
          margin: 0 auto;
          padding: 24px 24px 48px;
          box-sizing: border-box;
        }
        .gal-header {
          text-align: center;
          margin-bottom: 24px;
        }
        .gal-header-top {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        .gal-header-title {
          margin: 0;
          font-size: clamp(24px, 3vw, 30px);
          font-weight: 800;
          color: #14532D;
          line-height: 1.2;
          letter-spacing: -0.01em;
        }
        .gal-header-hi-row {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-top: 4px;
        }
        .gal-header-line {
          width: 32px;
          height: 1.5px;
          background: #86EFAC;
          display: inline-block;
        }
        .gal-header-hi {
          font-size: 15.5px;
          font-weight: 700;
          color: #15803D;
          line-height: 1.3;
        }
        .gal-header-sub {
          margin: 6px auto 0;
          font-size: 13.5px;
          color: #475569;
          line-height: 1.5;
          max-width: 620px;
        }
        .gal-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 300px));
          gap: 20px;
          justify-content: start;
        }
        @media (max-width: 1279px) {
          .gal-grid {
            grid-template-columns: repeat(3, minmax(0, 300px));
          }
        }
        @media (max-width: 1023px) {
          .gal-wrap {
            padding: 20px 16px 36px;
          }
          .gal-grid {
            grid-template-columns: repeat(2, minmax(0, 300px));
            gap: 16px;
          }
        }
        @media (max-width: 639px) {
          .gal-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }
          .gal-body {
            padding: 10px 12px 12px;
          }
        }
        @media (max-width: 359px) {
          .gal-wrap {
            padding: 16px 12px 28px;
          }
          .gal-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 14px;
          }
        }

        .gal-card {
          background: #ffffff;
          border: 1px solid #D1E7D5;
          border-radius: 13px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(20, 83, 45, 0.05);
          display: flex;
          flex-direction: column;
          height: 100%;
          transition: transform 0.26s ease, border-color 0.26s ease, box-shadow 0.26s ease;
        }
        @media (hover: hover) {
          .gal-card:hover {
            transform: translateY(-4px);
            border-color: #15803D;
            box-shadow: 0 8px 20px rgba(20, 83, 45, 0.11);
          }
          .gal-card:hover .gal-img {
            transform: scale(1.04);
          }
        }

        .gal-media {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          background: #F0F7F1;
          overflow: hidden;
          flex-shrink: 0;
        }
        .gal-img-trigger {
          width: 100%;
          height: 100%;
          padding: 0;
          border: none;
          background: transparent;
          cursor: pointer;
          display: block;
          position: relative;
        }
        .gal-img-trigger:focus-visible {
          outline: 2px solid #15803D;
          outline-offset: -2px;
        }
        .gal-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          transition: transform 0.28s ease;
        }

        .gal-skeleton {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, #E6F0E8 25%, #F2F8F3 50%, #E6F0E8 75%);
          background-size: 200% 100%;
          animation: galShimmer 1.4s infinite linear;
        }
        @keyframes galShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .gal-fallback {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          background: #F1F5F9;
          color: #64748B;
          font-size: 12.5px;
          font-weight: 600;
          padding: 12px;
          text-align: center;
        }

        .gal-heart-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          z-index: 3;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 10px;
          border-radius: 9999px;
          border: 1px solid #D1E7D5;
          background: rgba(255, 255, 255, 0.95);
          color: #14532D;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(20, 83, 45, 0.1);
          transition: transform 0.15s ease, border-color 0.2s ease, background 0.2s ease;
        }
        @media (hover: hover) {
          .gal-heart-btn:hover {
            transform: scale(1.05);
            border-color: #86EFAC;
            background: #ffffff;
          }
        }
        .gal-heart-btn:focus-visible {
          outline: 2px solid #15803D;
          outline-offset: 2px;
        }
        .gal-heart-btn.is-appreciated {
          color: #14532D;
          border-color: #86EFAC;
          background: #ffffff;
        }
        @keyframes galHeartPulse {
          0% { transform: scale(1); }
          45% { transform: scale(1.28); }
          100% { transform: scale(1); }
        }
        .gal-heart-icon {
          transition: transform 0.22s ease;
        }
        .gal-heart-btn.is-popping .gal-heart-icon {
          animation: galHeartPulse 0.28s ease;
        }

        .gal-body {
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }
        .gal-title-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
        }
        .gal-title {
          margin: 0;
          flex: 1 1 auto;
          min-width: 0;
          font-size: 15.5px;
          font-weight: 700;
          color: #14532D;
          line-height: 1.35;
          white-space: normal;
          word-break: normal;
          overflow-wrap: break-word;
        }
        .gal-title-date {
          flex: 0 0 auto;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          font-weight: 600;
          color: #64748B;
          line-height: 1.35;
          padding-top: 2px;
          text-align: right;
        }
        .gal-title-date svg {
          color: #15803D;
          flex-shrink: 0;
        }
        @media (max-width: 479px) {
          .gal-title-date {
            font-size: 11px;
          }
          .gal-title-date svg {
            display: none;
          }
        }
        .gal-desc {
          margin: 0;
          font-size: 13.5px;
          color: #475569;
          line-height: 1.5;
          word-break: break-word;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .gal-card-footer {
          margin-top: auto;
          padding-top: 10px;
          border-top: 1px solid #E2EFE5;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .gal-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          color: #475569;
          min-width: 0;
        }
        .gal-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .gal-meta-item svg {
          color: #15803D;
          flex-shrink: 0;
        }

        .gal-count-note {
          text-align: center;
          margin-top: 28px;
          color: #475569;
          font-size: 13.5px;
          font-weight: 600;
        }

        /* Lightbox / Image Preview Modal */
        @keyframes galBackdropIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes galBackdropOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes galDialogIn {
          from { opacity: 0; transform: scale(0.95) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes galDialogOut {
          from { opacity: 1; transform: scale(1) translateY(0); }
          to { opacity: 0; transform: scale(0.96) translateY(6px); }
        }
        .gal-lb-backdrop {
          position: fixed;
          inset: 0;
          z-index: 99999;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
          animation: galBackdropIn 0.2s ease forwards;
        }
        .gal-lb-backdrop.is-closing {
          animation: galBackdropOut 0.18s ease forwards;
        }
        .gal-lb-dialog {
          position: relative;
          width: 100%;
          max-width: 980px;
          max-height: 90vh;
          background: #ffffff;
          border: 1px solid #D1E7D5;
          border-radius: 20px;
          overflow: hidden;
          display: flex;
          flex-direction: row;
          box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
          animation: galDialogIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .gal-lb-backdrop.is-closing .gal-lb-dialog {
          animation: galDialogOut 0.18s ease forwards;
        }
        .gal-lb-close {
          position: absolute;
          top: 14px;
          right: 14px;
          z-index: 6;
          width: 36px;
          height: 36px;
          border-radius: 9999px;
          border: 1px solid #D1E7D5;
          background: rgba(255, 255, 255, 0.94);
          color: #14532D;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(20, 83, 45, 0.12);
          transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
        }
        .gal-lb-close:hover {
          background: #15803D;
          border-color: #15803D;
          color: #ffffff;
        }
        .gal-lb-close:focus-visible {
          outline: 2px solid #15803D;
          outline-offset: 2px;
        }
        .gal-lb-stage {
          position: relative;
          flex: 0 0 60%;
          background: #F0F7F1;
          aspect-ratio: 1 / 1;
          max-height: 90vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          box-sizing: border-box;
          overflow: hidden;
        }
        .gal-lb-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          border-radius: 10px;
        }
        .gal-lb-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          z-index: 4;
          width: 38px;
          height: 38px;
          border-radius: 9999px;
          border: 1px solid #D1E7D5;
          background: rgba(255, 255, 255, 0.92);
          color: #14532D;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(20, 83, 45, 0.14);
          transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
        }
        .gal-lb-nav:hover:not(:disabled) {
          background: #15803D;
          border-color: #15803D;
          color: #ffffff;
        }
        .gal-lb-nav:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
        .gal-lb-prev { left: 12px; }
        .gal-lb-next { right: 12px; }

        .gal-lb-sidebar {
          flex: 1 1 40%;
          min-width: 0;
          padding: 24px 24px 22px;
          display: flex;
          flex-direction: column;
          background: #ffffff;
          border-left: 1px solid #E2EFE5;
          overflow-y: auto;
          box-sizing: border-box;
        }
        .gal-lb-counter {
          display: inline-flex;
          align-items: center;
          align-self: flex-start;
          padding: 4px 10px;
          border-radius: 9999px;
          background: #F0F7F1;
          border: 1px solid #D1E7D5;
          color: #15803D;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 14px;
        }
        .gal-lb-title {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          color: #14532D;
          line-height: 1.35;
          padding-right: 34px;
          word-break: break-word;
        }
        .gal-lb-desc {
          margin: 12px 0 0;
          font-size: 14px;
          color: #475569;
          line-height: 1.65;
          word-break: break-word;
        }
        .gal-lb-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
          margin-top: 16px;
          font-size: 12.5px;
          font-weight: 600;
          color: #475569;
        }
        .gal-lb-footer-bar {
          margin-top: auto;
          padding-top: 18px;
          border-top: 1px solid #E2EFE5;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .gal-lb-heart {
          position: static;
          flex-shrink: 0;
          padding: 7px 14px;
          font-size: 13px;
        }

        @media (max-width: 767px) {
          .gal-lb-backdrop {
            padding: 12px;
          }
          .gal-lb-dialog {
            flex-direction: column;
            max-height: 92vh;
            overflow-y: auto;
            overflow-x: hidden;
            border-radius: 18px;
          }
          .gal-lb-stage {
            flex: none;
            width: 100%;
            aspect-ratio: 1 / 1;
            max-height: none;
            padding: 12px;
          }
          .gal-lb-sidebar {
            flex: none;
            border-left: none;
            border-top: 1px solid #E2EFE5;
            padding: 16px 18px 18px;
            overflow-y: visible;
          }
          .gal-lb-title {
            font-size: 17.5px;
            padding-right: 0;
          }
          .gal-lb-footer-bar {
            margin-top: 14px;
            padding-top: 14px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .gal-img,
          .gal-heart-btn,
          .gal-heart-icon,
          .gal-skeleton {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div className="gal-wrap">
        <div className="gal-header">
          <div className="gal-header-top">
            <Camera size={30} strokeWidth={1.9} color="#15803D" aria-hidden="true" />
            <h1 className="gal-header-title">Media Gallery</h1>
          </div>
          <div>
            <div className="gal-header-hi-row">
              <span className="gal-header-line" aria-hidden="true" />
              <span className="gal-header-hi">मीडिया गैलरी</span>
              <span className="gal-header-line" aria-hidden="true" />
            </div>
          </div>
          <p className="gal-header-sub">
            हमारी गतिविधियों, स्वास्थ्य शिविरों और जन-जागरूकता कार्यक्रमों की झलकियाँ
          </p>
        </div>

        {appreciateError && (
          <div
            role="alert"
            style={{
              marginBottom: 14,
              padding: "8px 14px",
              borderRadius: 8,
              background: "#FEF2F2",
              border: "1px solid #FECACA",
              color: "#991B1B",
              fontSize: 13,
              fontWeight: 600,
              textAlign: "center",
            }}
          >
            {appreciateError}
          </div>
        )}
        {loading ? (
          <div className="gal-grid" aria-busy="true" aria-label="Loading gallery">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="gal-card">
                <div className="gal-media">
                  <div className="gal-skeleton" />
                </div>
                <div className="gal-body">
                  <div style={{ height: 18, width: "68%", background: "#E2EFE5", borderRadius: 4 }} />
                  <div style={{ height: 14, width: "90%", background: "#EEF6EF", borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        ) : galleryImages.length === 0 ? (
          <div style={{ textAlign: "center", padding: "56px 16px", color: "#475569", fontWeight: 600 }}>
            No gallery images available.
          </div>
        ) : (
          <>
            <div className="gal-grid">
              {galleryImages.map((img, idx) => {
                const hasFailed = !img.src || failedSrcs.has(img.src);
                const hasLoaded = loadedSrcs.has(img.src);
                const isAppreciated = appreciatedIds.has(img.id);
                const isPopping = poppingIds.has(img.id);

                return (
                  <article key={img.id} className="gal-card">
                    <div className="gal-media">
                      <button
                        type="button"
                        ref={(el) => {
                          cardTriggerRefs.current[img.id] = el;
                        }}
                        className="gal-img-trigger"
                        onClick={(e) => openLightbox(idx, e.currentTarget)}
                        aria-label={`View ${img.title} in full screen`}
                      >
                        {!hasLoaded && !hasFailed && <div className="gal-skeleton" aria-hidden="true" />}
                        {hasFailed ? (
                          <div className="gal-fallback">
                            <ImageOff size={24} strokeWidth={1.8} aria-hidden="true" />
                            <span>Image unavailable</span>
                          </div>
                        ) : (
                          <img
                            src={img.src}
                            alt={img.title}
                            loading="lazy"
                            className="gal-img"
                            onLoad={() => markImageLoaded(img.src)}
                            onError={() => markImageFailed(img.src)}
                          />
                        )}
                      </button>

                      <button
                        type="button"
                        className={`gal-heart-btn ${isAppreciated ? "is-appreciated" : ""} ${isPopping ? "is-popping" : ""}`}
                        onClick={(e) => handleAppreciate(e, img.id)}
                        title="Appreciations"
                        aria-label={`Appreciations: ${img.displayCount}`}
                      >
                        <Heart
                          size={14}
                          strokeWidth={2.2}
                          className="gal-heart-icon"
                          fill={isAppreciated ? "#15803D" : "none"}
                          color="#15803D"
                        />
                        <span>{img.displayCount.toLocaleString("en-IN")}</span>
                      </button>
                    </div>

                    <div className="gal-body">
                      <div className="gal-title-row">
                        <h3 className="gal-title">{img.title}</h3>
                        {img.date && (
                          <span className="gal-title-date">
                            <Calendar size={12} aria-hidden="true" />
                            <span>{img.date}</span>
                          </span>
                        )}
                      </div>
                      {img.description && <p className="gal-desc">{img.description}</p>}
                      {img.location && (
                        <div className="gal-card-footer">
                          <div className="gal-meta">
                            <span className="gal-meta-item">
                              <MapPin size={13} aria-hidden="true" />
                              <span>{img.location}</span>
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="gal-count-note">
              Showing {galleryImages.length} image{galleryImages.length !== 1 ? "s" : ""}
            </div>
          </>
        )}
      </div>

      {selectedImage && (
        <div
          className={`gal-lb-backdrop ${isClosing ? "is-closing" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={selectedImage.title}
          onClick={closeLightbox}
        >
          <div
            ref={lightboxRef}
            className="gal-lb-dialog"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              const t = e.touches?.[0];
              if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              const start = touchStartRef.current;
              touchStartRef.current = null;
              const t = e.changedTouches?.[0];
              if (!start || !t) return;
              const dx = t.clientX - start.x;
              const dy = t.clientY - start.y;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                if (dx < 0) goNext();
                else goPrev();
              }
            }}
          >
            <button
              ref={closeBtnRef}
              type="button"
              className="gal-lb-close"
              onClick={closeLightbox}
              aria-label="Close lightbox"
            >
              <X size={18} />
            </button>

            <div className="gal-lb-stage">
              {galleryImages.length > 1 && (
                <button
                  type="button"
                  className="gal-lb-nav gal-lb-prev"
                  onClick={goPrev}
                  disabled={selectedIndex === 0}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={20} />
                </button>
              )}

              {(!selectedImage.src || failedSrcs.has(selectedImage.src)) ? (
                <div className="gal-fallback" style={{ background: "#F0F7F1", color: "#475569" }}>
                  <ImageOff size={32} strokeWidth={1.8} aria-hidden="true" />
                  <span>Image unavailable</span>
                </div>
              ) : (
                <>
                  {!loadedSrcs.has(selectedImage.src) && <div className="gal-skeleton" aria-hidden="true" />}
                  <img
                    src={selectedImage.src}
                    alt={selectedImage.title}
                    className="gal-lb-img"
                    onLoad={() => markImageLoaded(selectedImage.src)}
                    onError={() => markImageFailed(selectedImage.src)}
                  />
                </>
              )}

              {galleryImages.length > 1 && (
                <button
                  type="button"
                  className="gal-lb-nav gal-lb-next"
                  onClick={goNext}
                  disabled={selectedIndex === galleryImages.length - 1}
                  aria-label="Next image"
                >
                  <ChevronRight size={20} />
                </button>
              )}
            </div>

            <div className="gal-lb-sidebar">
              <div className="gal-lb-counter">
                {selectedIndex + 1} / {galleryImages.length}
              </div>

              <h3 className="gal-lb-title">{selectedImage.title}</h3>

              {selectedImage.description && (
                <p className="gal-lb-desc">{selectedImage.description}</p>
              )}

              {(selectedImage.location || selectedImage.date) && (
                <div className="gal-lb-meta">
                  {selectedImage.location && (
                    <span className="gal-meta-item">
                      <MapPin size={14} aria-hidden="true" />
                      <span>{selectedImage.location}</span>
                    </span>
                  )}
                  {selectedImage.date && (
                    <span className="gal-meta-item">
                      <Calendar size={14} aria-hidden="true" />
                      <span>{selectedImage.date}</span>
                    </span>
                  )}
                </div>
              )}

              <div className="gal-lb-footer-bar">
                <button
                  type="button"
                  className={`gal-heart-btn gal-lb-heart ${appreciatedIds.has(selectedImage.id) ? "is-appreciated" : ""} ${poppingIds.has(selectedImage.id) ? "is-popping" : ""}`}
                  onClick={(e) => handleAppreciate(e, selectedImage.id)}
                  title="Appreciations"
                  aria-label={`Appreciations: ${selectedImage.displayCount}`}
                >
                  <Heart
                    size={15}
                    strokeWidth={2.2}
                    className="gal-heart-icon"
                    fill={appreciatedIds.has(selectedImage.id) ? "#15803D" : "none"}
                    color="#15803D"
                  />
                  <span>{selectedImage.displayCount.toLocaleString("en-IN")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
