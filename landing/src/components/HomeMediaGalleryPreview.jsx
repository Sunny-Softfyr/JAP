import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { galleryAPI } from "../utils/api.js";
import { resolveImageUrl } from "../pages/Gallerypage.jsx";

const AUTO_SLIDE_MS = 4000;

function getVisibleCount(width) {
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

export default function HomeMediaGalleryPreview({ onViewGallery }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failedSrcs, setFailedSrcs] = useState(() => new Set());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [visibleCount, setVisibleCount] = useState(() =>
    typeof window !== "undefined" ? getVisibleCount(window.innerWidth) : 3
  );

  const touchStartRef = useRef(null);

  useEffect(() => {
    const onResize = () => {
      setVisibleCount(getVisibleCount(window.innerWidth));
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchGallery = async () => {
      try {
        setLoading(true);
        const response = await galleryAPI.getAll("true");
        if (!active) return;
        if (response?.success && response?.data) {
          const activeImages = (response.data.images || []).filter(
            (img) => img.isActive !== false && img.isDeleted !== true
          );
          const mapped = activeImages
            .map((img, idx) => ({
              id: String(img._id || img.id || idx + 1),
              src: resolveImageUrl(img.imageUrl),
              title: (img.title || "").trim() || (img.imageName || "").trim(),
              description: (img.description || "").trim(),
            }))
            .filter((item) => Boolean(item.src));
          setImages(mapped);
        } else {
          setImages([]);
        }
      } catch (err) {
        console.error("Failed to fetch homepage gallery preview:", err);
        if (active) setImages([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchGallery();
    return () => {
      active = false;
    };
  }, []);

  const validImages = images.filter((img) => !failedSrcs.has(img.src));
  const maxIndex = Math.max(0, validImages.length - visibleCount);

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const goPrev = useCallback(() => {
    if (maxIndex <= 0) return;
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  const goNext = useCallback(() => {
    if (maxIndex <= 0) return;
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  useEffect(() => {
    if (isPaused || maxIndex <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, maxIndex]);

  const handleImageError = (src) => {
    setFailedSrcs((prev) => {
      if (prev.has(src)) return prev;
      const next = new Set(prev);
      next.add(src);
      return next;
    });
  };

  const handleTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || maxIndex <= 0) return;
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  if (!loading && validImages.length === 0) {
    return null;
  }

  const gapPx = visibleCount === 1 ? 12 : 20;

  return (
    <section
      className="hmg-section"
      aria-label="Media Gallery Preview"
      style={{
        background: "linear-gradient(180deg, #f8faf9 0%, #ffffff 100%)",
        padding: "48px 0",
        borderTop: "1px solid #e2ece2",
        width: "100%",
        boxSizing: "border-box",
        overflowX: "clip",
      }}
    >
      <style>{`
        .hmg-inner {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 40px;
          box-sizing: border-box;
          width: 100%;
        }
        .hmg-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 28px;
          flex-wrap: wrap;
        }
        .hmg-title {
          margin: 0;
          font-size: clamp(22px, 2.4vw, 30px);
          font-weight: 800;
          color: #075B35;
          line-height: 1.22;
          letter-spacing: -0.01em;
        }
        .hmg-subtitle {
          margin: 6px 0 0;
          font-size: 15px;
          font-weight: 500;
          color: #475569;
          line-height: 1.45;
        }
        .hmg-view-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: transparent;
          border: none;
          padding: 6px 4px;
          color: #075B35;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .hmg-view-btn:hover,
        .hmg-view-btn:focus-visible {
          color: #054428;
          transform: translateX(3px);
          outline: none;
        }
        .hmg-slider-shell {
          position: relative;
          width: 100%;
        }
        .hmg-viewport {
          overflow: hidden;
          width: 100%;
          border-radius: 16px;
        }
        .hmg-track {
          display: flex;
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }
        .hmg-slide {
          flex-shrink: 0;
          box-sizing: border-box;
        }
        .hmg-card {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 16px;
          overflow: hidden;
          background: #e9f2ec;
          box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
          border: 1px solid rgba(7, 91, 53, 0.1);
        }
        .hmg-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.45s ease;
        }
        .hmg-card:hover .hmg-img {
          transform: scale(1.04);
        }
        .hmg-overlay {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          padding: 44px 16px 14px;
          background: linear-gradient(
            to top,
            rgba(4, 34, 20, 0.88) 0%,
            rgba(4, 34, 20, 0.52) 55%,
            rgba(0, 0, 0, 0) 100%
          );
          pointer-events: none;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          gap: 4px;
          box-sizing: border-box;
        }
        .hmg-overlay-title {
          margin: 0;
          color: #ffffff;
          font-size: 16px;
          font-weight: 700;
          line-height: 1.3;
          text-shadow: 0 1px 4px rgba(0, 0, 0, 0.72);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          text-overflow: ellipsis;
          word-break: break-word;
        }
        .hmg-overlay-desc {
          margin: 0;
          color: rgba(241, 245, 249, 0.92);
          font-size: 13px;
          font-weight: 400;
          line-height: 1.4;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.72);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          text-overflow: ellipsis;
          word-break: break-word;
        }
        .hmg-arrow-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          z-index: 4;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          border: 1px solid rgba(7, 91, 53, 0.18);
          background: rgba(255, 255, 255, 0.94);
          color: #075B35;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.14);
          transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
        }
        .hmg-arrow-btn:hover,
        .hmg-arrow-btn:focus-visible {
          background: #075B35;
          color: #ffffff;
          outline: none;
        }
        .hmg-arrow-prev { left: 12px; }
        .hmg-arrow-next { right: 12px; }
        .hmg-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 20px;
          flex-wrap: wrap;
        }
        .hmg-dot {
          width: 9px;
          height: 9px;
          padding: 0;
          border: none;
          border-radius: 9999px;
          background: #cbd5e1;
          cursor: pointer;
          transition: width 0.25s ease, background-color 0.25s ease;
        }
        .hmg-dot--active {
          width: 24px;
          background: #075B35;
        }
        @keyframes hmgPulse {
          0%, 100% { opacity: 0.65; }
          50% { opacity: 1; }
        }
        .hmg-skeleton {
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 16px;
          background: #e2ebe5;
          animation: hmgPulse 1.4s ease-in-out infinite;
        }
        @media (max-width: 1023px) {
          .hmg-inner {
            padding: 0 20px;
          }
        }
        @media (max-width: 767px) {
          .hmg-section {
            padding: 32px 0 !important;
          }
          .hmg-inner {
            padding: 0 12px;
          }
          .hmg-header {
            margin-bottom: 18px;
            align-items: flex-start;
          }
          .hmg-title {
            font-size: 20px;
          }
          .hmg-subtitle {
            font-size: 13.5px;
          }
          .hmg-view-btn {
            font-size: 14px;
          }
          .hmg-arrow-btn {
            width: 36px;
            height: 36px;
          }
          .hmg-arrow-prev { left: 8px; }
          .hmg-arrow-next { right: 8px; }
          .hmg-dots {
            margin-top: 14px;
            gap: 6px;
          }
          .hmg-overlay {
            padding: 36px 14px 12px;
          }
          .hmg-overlay-title {
            font-size: 15px;
          }
          .hmg-overlay-desc {
            font-size: 12.5px;
          }
        }
      `}</style>

      <div className="hmg-inner">
        <div className="hmg-header">
          <div>
            <h2 className="hmg-title">Moments of Care, Impact &amp; Community Service</h2>
            <p className="hmg-subtitle">A glimpse of our work and community impact.</p>
          </div>
          <button
            type="button"
            className="hmg-view-btn"
            onClick={() => onViewGallery && onViewGallery()}
          >
            View Gallery →
          </button>
        </div>

        {loading ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${visibleCount}, minmax(0, 1fr))`,
              gap: `${gapPx}px`,
            }}
          >
            {Array.from({ length: visibleCount }).map((_, idx) => (
              <div key={idx} className="hmg-skeleton" />
            ))}
          </div>
        ) : (
          <div
            className="hmg-slider-shell"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={() => setIsPaused(false)}
          >
            {maxIndex > 0 && (
              <button
                type="button"
                className="hmg-arrow-btn hmg-arrow-prev"
                onClick={goPrev}
                aria-label="Previous gallery images"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <div
              className="hmg-viewport"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                className="hmg-track"
                style={{
                  gap: `${gapPx}px`,
                  transform: `translateX(calc(-${currentIndex} * ((100% + ${gapPx}px) / ${visibleCount})))`,
                }}
              >
                {validImages.map((item, idx) => (
                  <div
                    key={item.id}
                    className="hmg-slide"
                    style={{
                      flexBasis: `calc((100% - ${(visibleCount - 1) * gapPx}px) / ${visibleCount})`,
                    }}
                  >
                    <div className="hmg-card">
                      <img
                        src={item.src}
                        alt={item.title || `Community impact gallery image ${idx + 1}`}
                        className="hmg-img"
                        loading="lazy"
                        decoding="async"
                        onError={() => handleImageError(item.src)}
                      />
                      {(item.title || item.description) && (
                        <div className="hmg-overlay">
                          {item.title && <h3 className="hmg-overlay-title">{item.title}</h3>}
                          {item.description && (
                            <p className="hmg-overlay-desc">{item.description}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {maxIndex > 0 && (
              <button
                type="button"
                className="hmg-arrow-btn hmg-arrow-next"
                onClick={goNext}
                aria-label="Next gallery images"
              >
                <ChevronRight size={20} />
              </button>
            )}

            {maxIndex > 0 && (
              <div className="hmg-dots" role="tablist" aria-label="Gallery slide indicators">
                {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={currentIndex === idx}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`hmg-dot ${currentIndex === idx ? "hmg-dot--active" : ""}`}
                    onClick={() => setCurrentIndex(idx)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
