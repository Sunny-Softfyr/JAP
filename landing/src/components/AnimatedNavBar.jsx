import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Horizontal navigation bar with subtle vertical separators and a
 * spring-animated dark-green pill that stretches and slides to the active item.
 */
export default function AnimatedNavBar({ items, isItemActive, onSelect }) {
  const listRef = useRef(null);
  const itemRefs = useRef([]);
  const hasMeasuredRef = useRef(false);
  const [enableTransition, setEnableTransition] = useState(false);
  const [pill, setPill] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const activeIndex = items.findIndex((item) => isItemActive(item));

  const measureActive = () => {
    const listEl = listRef.current;
    const activeEl = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
    if (!listEl || !activeEl || listEl.offsetParent === null) {
      return;
    }

    const listRect = listEl.getBoundingClientRect();
    const btnRect = activeEl.getBoundingClientRect();
    if (btnRect.width === 0 || btnRect.height === 0) return;

    setPill({
      left: btnRect.left - listRect.left,
      top: btnRect.top - listRect.top,
      width: btnRect.width,
      height: btnRect.height,
      ready: true,
    });

    if (!hasMeasuredRef.current) {
      hasMeasuredRef.current = true;
      window.requestAnimationFrame(() => {
        setEnableTransition(true);
      });
    }
  };

  useLayoutEffect(() => {
    measureActive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, items.length]);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl) return undefined;

    const handleResize = () => measureActive();
    window.addEventListener("resize", handleResize);

    let resizeObserver;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(listEl);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      if (resizeObserver) resizeObserver.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  return (
    <>
      <style>{`
        .nav-list-animated {
          position: relative;
        }
        .nav-liquid-pill {
          position: absolute;
          top: 0;
          left: 0;
          border-radius: 8px;
          background: #077000;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.14);
          pointer-events: none;
          z-index: 0;
          will-change: transform, width, height;
        }
        .nav-liquid-pill.nav-pill-animate {
          transition:
            transform 420ms cubic-bezier(0.34, 1.32, 0.64, 1),
            width 380ms cubic-bezier(0.22, 1.28, 0.36, 1),
            height 280ms ease,
            opacity 180ms ease;
        }
        .nav-separator {
          width: 1px;
          height: 16px;
          background-color: rgba(5, 46, 22, 0.32);
          flex-shrink: 0;
          align-self: center;
          pointer-events: none;
        }
        .nav-list-animated .nav-item {
          position: relative;
          z-index: 1;
        }
        .nav-list-animated .nav-btn {
          position: relative;
          z-index: 1;
          background-color: transparent !important;
          transition: color 200ms ease, background-color 200ms ease;
        }
        .nav-list-animated .nav-btn:hover:not(.nav-btn-active) {
          background-color: rgba(7, 112, 0, 0.14) !important;
          color: #054e00 !important;
        }
        .nav-list-animated .nav-btn-active {
          color: #ffffff !important;
          box-shadow: none !important;
        }
        .nav-list-animated .nav-btn-active.nav-btn-fallback {
          background-color: #077000 !important;
        }
        @media (max-width: 1023px) and (min-width: 768px) {
          .nav-separator {
            height: 13px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .nav-liquid-pill.nav-pill-animate {
            transition: none !important;
          }
          .nav-list-animated .nav-btn {
            transition: none !important;
          }
        }
      `}</style>
      <ul
        ref={listRef}
        className="nav-list nav-list-animated"
        style={{
          margin: "0 auto",
          maxWidth: 1400,
          listStyle: "none",
          boxSizing: "border-box",
        }}
      >
        {pill.ready && (
          <span
            aria-hidden="true"
            className={`nav-liquid-pill ${enableTransition ? "nav-pill-animate" : ""}`}
            style={{
              width: pill.width,
              height: pill.height,
              transform: `translate3d(${pill.left}px, ${pill.top}px, 0)`,
              opacity: activeIndex >= 0 ? 1 : 0,
            }}
          />
        )}
        {items.map((item, i) => {
          const isActive = isItemActive(item);
          return (
            <React.Fragment key={item.page || i}>
              <li className="nav-item">
                <button
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  type="button"
                  onClick={() => onSelect(item)}
                  className={`nav-btn ${isActive ? "nav-btn-active" : ""} ${
                    isActive && !pill.ready ? "nav-btn-fallback" : ""
                  }`}
                  style={{
                    display: "block",
                    color: isActive ? "#ffffff" : "#111827",
                    fontWeight: 800,
                    letterSpacing: "0.02em",
                    textAlign: "center",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    outline: "none",
                  }}
                >
                  {item.label}
                </button>
              </li>
              {i < items.length - 1 && (
                <li aria-hidden="true" className="nav-separator" />
              )}
            </React.Fragment>
          );
        })}
      </ul>
    </>
  );
}
