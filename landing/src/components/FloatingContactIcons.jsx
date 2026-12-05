import { useEffect, useRef, useState } from "react";

export default function FloatingContactIcons({
  phoneNumber = "9801060798",
  whatsappNumber = "919801060798",
}) {
  const wrapRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let rafId = null;

    const updatePosition = () => {
      rafId = null;
      const el = wrapRef.current;
      if (!el) return;

      const copyrightEl = document.querySelector(".ft-copyright");
      if (!copyrightEl) {
        el.style.transform = "";
        return;
      }

      const copyrightTop = copyrightEl.getBoundingClientRect().top;
      const viewportHeight = window.innerHeight;
      const bottomOffset = parseFloat(window.getComputedStyle(el).bottom) || 0;
      const overlap = viewportHeight - bottomOffset - (copyrightTop - 16);
      const shift = overlap > 0 ? Math.ceil(overlap) : 0;
      el.style.transform = shift > 0 ? `translateY(-${shift}px)` : "";
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updatePosition);
    };

    updatePosition();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("orientationchange", scheduleUpdate, { passive: true });

    let ro;
    if (typeof ResizeObserver !== "undefined" && document.body) {
      ro = new ResizeObserver(scheduleUpdate);
      ro.observe(document.body);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("orientationchange", scheduleUpdate);
      if (ro) ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const cleanPhone = String(phoneNumber || "9801060798").replace(/[^\d+]/g, "");
  const cleanWhatsapp = String(whatsappNumber || "919801060798").replace(/[^\d+]/g, "");

  return (
    <>
      <style>{`
        .jap-floating-stack {
          position: fixed;
          left: 24px;
          bottom: 24px;
          z-index: 1000;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          background: transparent;
          pointer-events: none;
          max-width: calc(100vw - 32px);
        }
        .jap-floating-actions {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
          pointer-events: none;
        }
        .jap-floating-actions[data-open="true"] {
          pointer-events: auto;
        }
        .jap-floating-action-item {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          opacity: 0;
          transform: translateY(12px) scale(0.9);
          transition: opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1), transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }
        .jap-floating-actions[data-open="true"] .jap-floating-action-item {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: auto;
        }
        .jap-floating-actions[data-open="true"] .jap-floating-action-item:first-child {
          transition-delay: 0.04s;
        }
        .jap-floating-actions[data-open="true"] .jap-floating-action-item:last-child {
          transition-delay: 0s;
        }
        .jap-floating-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background-color: #075B35;
          color: #ffffff;
          border: 1.5px solid rgba(255, 255, 255, 0.22);
          text-decoration: none;
          box-shadow: 0 6px 16px rgba(7, 91, 53, 0.32);
          transition: background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
          -webkit-tap-highlight-color: transparent;
          flex-shrink: 0;
        }
        .jap-floating-action-btn:hover,
        .jap-floating-action-btn:focus-visible {
          background-color: #054428;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(7, 91, 53, 0.42);
          outline: 2px solid #ffffff;
          outline-offset: 2px;
        }
        .jap-floating-action-label {
          background-color: #075B35;
          color: #ffffff;
          font-size: 12.5px;
          font-weight: 700;
          letter-spacing: 0.02em;
          padding: 5px 11px;
          border-radius: 9999px;
          box-shadow: 0 4px 12px rgba(7, 91, 53, 0.28);
          border: 1px solid rgba(255, 255, 255, 0.18);
          white-space: nowrap;
          user-select: none;
        }
        .jap-floating-main-btn {
          pointer-events: auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 58px;
          height: 58px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.24);
          background-color: #075B35;
          color: #ffffff;
          cursor: pointer;
          box-shadow: 0 8px 22px rgba(7, 91, 53, 0.38);
          transition: background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
          -webkit-tap-highlight-color: transparent;
          padding: 0;
        }
        .jap-floating-main-btn:hover,
        .jap-floating-main-btn:focus-visible {
          background-color: #054428;
          transform: translateY(-2px) scale(1.03);
          box-shadow: 0 10px 26px rgba(7, 91, 53, 0.46);
          outline: 2px solid #ffffff;
          outline-offset: 2px;
        }
        .jap-floating-main-btn[aria-expanded="true"] {
          background-color: #054428;
          box-shadow: 0 10px 26px rgba(7, 91, 53, 0.5);
        }
        .jap-floating-main-icon {
          width: 30px;
          height: 30px;
          display: block;
        }
        .jap-floating-action-btn svg {
          width: 21px;
          height: 21px;
          display: block;
        }
        @media (max-width: 767px) {
          .jap-floating-stack {
            left: 16px;
            bottom: calc(16px + env(safe-area-inset-bottom, 0px));
            gap: 10px;
          }
          .jap-floating-main-btn {
            width: 52px;
            height: 52px;
          }
          .jap-floating-main-icon {
            width: 27px;
            height: 27px;
          }
          .jap-floating-action-btn {
            width: 46px;
            height: 46px;
          }
          .jap-floating-action-btn svg {
            width: 19px;
            height: 19px;
          }
          .jap-floating-action-label {
            font-size: 12px;
            padding: 4px 10px;
          }
        }
        @media (max-width: 599.98px) {
          .jap-floating-stack {
            bottom: calc(var(--donation-bar-h, 40px) + 12px + env(safe-area-inset-bottom, 0px));
          }
        }
      `}</style>

      <div ref={wrapRef} className="jap-floating-stack">
        <div
          id="jap-floating-contact-menu"
          className="jap-floating-actions"
          data-open={isOpen ? "true" : "false"}
          role="menu"
          aria-label="Contact options"
          aria-hidden={!isOpen}
        >
          <a
            href={`tel:${cleanPhone}`}
            className="jap-floating-action-item"
            role="menuitem"
            tabIndex={isOpen ? 0 : -1}
            title="Call"
            aria-label="Call Helpline"
            onClick={() => setIsOpen(false)}
            style={{ textDecoration: "none" }}
          >
            <span className="jap-floating-action-btn">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </span>
            <span className="jap-floating-action-label">Call</span>
          </a>

          <a
            href={`https://wa.me/${cleanWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="jap-floating-action-item"
            role="menuitem"
            tabIndex={isOpen ? 0 : -1}
            title="WhatsApp"
            aria-label="Chat on WhatsApp"
            onClick={() => setIsOpen(false)}
            style={{ textDecoration: "none" }}
          >
            <span className="jap-floating-action-btn">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
            </span>
            <span className="jap-floating-action-label">WhatsApp</span>
          </a>
        </div>

        <button
          ref={toggleBtnRef}
          type="button"
          className="jap-floating-main-btn"
          aria-label={isOpen ? "Close contact options" : "Open contact options: Call or WhatsApp"}
          aria-expanded={isOpen}
          aria-controls="jap-floating-contact-menu"
          title="Contact Us"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {/* Combined WhatsApp Speech Bubble + Phone Call Icon */}
          <svg
            className="jap-floating-main-icon"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M16 3.5C9.096 3.5 3.5 8.875 3.5 15.5c0 2.345.702 4.534 1.915 6.385L3.8 27.9l6.24-1.608A12.79 12.79 0 0 0 16 27.5c6.904 0 12.5-5.375 12.5-12S22.904 3.5 16 3.5Z"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M21.25 18.62c-.28-.14-1.65-.81-1.91-.91-.26-.09-.44-.14-.63.14-.19.28-.72.91-.88 1.09-.16.19-.33.21-.61.07-.28-.14-1.18-.43-2.25-1.39-.83-.74-1.39-1.65-1.56-1.93-.16-.28-.02-.43.12-.57.13-.13.28-.33.42-.49.14-.16.19-.28.28-.47.09-.19.05-.35-.02-.49-.07-.14-.63-1.51-.86-2.07-.23-.55-.46-.47-.63-.48h-.54c-.19 0-.49.07-.75.35-.26.28-.98.96-.98 2.33 0 1.37 1 2.7 1.14 2.89.14.19 1.97 3.01 4.78 4.22.67.29 1.19.46 1.59.59.67.21 1.28.18 1.76.11.54-.08 1.65-.67 1.89-1.33.23-.65.23-1.21.16-1.33-.07-.12-.26-.19-.54-.33Z"
              fill="currentColor"
            />
            <path
              d="M22.5 5.2a4.3 4.3 0 0 1 4.3 4.3M22.5 8a1.5 1.5 0 0 1 1.5 1.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </>
  );
}
