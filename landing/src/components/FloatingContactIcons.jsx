import { useEffect, useRef } from "react";

export default function FloatingContactIcons({
  phoneNumber = "9801060798",
  whatsappNumber = "919801060798",
}) {
  const wrapRef = useRef(null);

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

  const cleanPhone = String(phoneNumber || "9801060798").replace(/[^\d+]/g, "");
  const cleanWhatsapp = String(whatsappNumber || "919801060798").replace(/[^\d+]/g, "");

  return (
    <>
      <style>{`
        .jap-floating-stack {
          position: fixed;
          left: 18px;
          bottom: 18px;
          z-index: 1000;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 11px;
          background: transparent;
          pointer-events: none;
        }
        .jap-floating-circle {
          pointer-events: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: none;
          color: #ffffff;
          text-decoration: none;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
          transition: background-color 0.2s ease, box-shadow 0.2s ease;
          -webkit-tap-highlight-color: transparent;
        }
        .jap-floating-circle svg {
          opacity: 1;
          display: block;
        }
        .jap-floating-call {
          background-color: rgba(58, 176, 0, 0.72);
        }
        .jap-floating-call:hover,
        .jap-floating-call:focus-visible {
          background-color: rgba(58, 176, 0, 1);
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18);
          outline: none;
        }
        .jap-floating-wa {
          background-color: rgba(37, 211, 102, 0.72);
        }
        .jap-floating-wa:hover,
        .jap-floating-wa:focus-visible {
          background-color: rgba(37, 211, 102, 1);
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18);
          outline: none;
        }
        .jap-floating-call svg {
          width: 22px;
          height: 22px;
        }
        .jap-floating-wa svg {
          width: 25px;
          height: 25px;
        }
        @media (max-width: 767px) {
          .jap-floating-stack {
            left: 15px;
            bottom: calc(16px + env(safe-area-inset-bottom, 0px));
            gap: 10px;
          }
          .jap-floating-circle {
            width: 44px;
            height: 44px;
          }
          .jap-floating-call svg {
            width: 20px;
            height: 20px;
          }
          .jap-floating-wa svg {
            width: 22px;
            height: 22px;
          }
        }
        @media (max-width: 599.98px) {
          .jap-floating-stack {
            bottom: calc(var(--donation-bar-h, 40px) + 12px + env(safe-area-inset-bottom, 0px));
          }
        }
      `}</style>
      <div ref={wrapRef} className="jap-floating-stack">
        <a
          href={`tel:${cleanPhone}`}
          className="jap-floating-circle jap-floating-call"
          title="Call Us"
          aria-label="Call Helpline"
        >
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
        </a>
        <a
          href={`https://wa.me/${cleanWhatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="jap-floating-circle jap-floating-wa"
          title="WhatsApp"
          aria-label="Chat on WhatsApp"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </a>
      </div>
    </>
  );
}
