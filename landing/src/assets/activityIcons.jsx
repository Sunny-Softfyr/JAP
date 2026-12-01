import React from "react";

/**
 * Premium multicolor SVG illustrations for the "Our Key Activities" section.
 */

export function AwarenessIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="megaBody" x1="10" y1="20" x2="34" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
        <linearGradient id="megaCone" x1="22" y1="10" x2="34" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="55%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>
      {/* Handle */}
      <path d="M16 28L19 37C19.4 38.2 20.6 38.8 21.8 38.4L23.5 37.8C24.5 37.4 25 36.3 24.7 35.3L22 27" fill="#BE123C" />
      {/* Mouthpiece */}
      <rect x="8" y="22" width="5" height="8" rx="2.5" transform="rotate(-14 8 22)" fill="#9F1239" />
      {/* Body */}
      <path d="M11 21L29 12L34 30L13 28C11.5 27.8 10.4 26.5 10.6 25L11 21Z" fill="url(#megaBody)" />
      {/* Cone */}
      <ellipse cx="31.5" cy="21" rx="4.2" ry="10.2" transform="rotate(-14 31.5 21)" fill="url(#megaCone)" />
      <ellipse cx="31.8" cy="21" rx="2.2" ry="6.8" transform="rotate(-14 31.8 21)" fill="#881337" opacity="0.35" />
      {/* Highlight */}
      <path d="M14 21.5L27 15.5" stroke="#FECDD3" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
      {/* Yellow announcement rays */}
      <path d="M37 14L41 11" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M38.5 20L43.5 19.5" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M38 26L42.5 28.5" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function ScreeningCampIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="stethTube" x1="10" y1="10" x2="32" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="redBadge" x1="26" y1="22" x2="40" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F87171" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      {/* Earpieces */}
      <circle cx="13" cy="10" r="2.2" fill="#1E293B" />
      <circle cx="25" cy="10" r="2.2" fill="#1E293B" />
      {/* Binaurals */}
      <path d="M13 11.5V18C13 21.8 15.6 24.8 19 24.8C22.4 24.8 25 21.8 25 18V11.5" stroke="#64748B" strokeWidth="2.8" strokeLinecap="round" />
      {/* Tubing */}
      <path d="M19 25V31.5C19 35.6 22.3 39 26.5 39C30.7 39 34 35.6 34 31.5V29" stroke="url(#stethTube)" strokeWidth="3.2" strokeLinecap="round" />
      {/* Red medical cross badge */}
      <circle cx="34" cy="28" r="8" fill="url(#redBadge)" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M34 24V32M30 28H38" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function WomensHealthIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="womanTop" x1="10" y1="30" x2="28" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0ABFC" />
          <stop offset="100%" stopColor="#C026D3" />
        </linearGradient>
        <linearGradient id="heartPink" x1="25" y1="22" x2="41" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>
      {/* Back hair */}
      <path d="M10 26C10 15 14 9 20 9C26 9 29 14 29 22C29 27 27 31 24 33H12C10.5 31 10 28.5 10 26Z" fill="#334155" />
      {/* Shoulders/top */}
      <path d="M8 40C8 33.8 13.4 30 20 30C26.6 30 31 33.8 31 40H8Z" fill="url(#womanTop)" />
      {/* Neck & face */}
      <rect x="17" y="25" width="6" height="6" rx="3" fill="#FDBA74" />
      <circle cx="20" cy="19.5" r="6.5" fill="#FED7AA" />
      {/* Hair bangs */}
      <path d="M13.5 18.5C14 14 17.5 12 21.5 12.5C24.5 13 26.5 15 26.5 18.5C24.5 16.5 21.5 15.5 18 16.2C16 16.6 14.5 17.5 13.5 18.5Z" fill="#1E293B" />
      {/* Gentle smile & eyes */}
      <circle cx="18" cy="19.5" r="0.9" fill="#1E293B" />
      <circle cx="22" cy="19.5" r="0.9" fill="#1E293B" />
      <path d="M18.3 22.3C19.2 23.1 20.8 23.1 21.7 22.3" stroke="#C2410C" strokeWidth="1.2" strokeLinecap="round" />
      {/* Pink heart with white cross */}
      <path
        d="M33 37.5C33 37.5 24.5 32.2 24.5 26.5C24.5 23.8 26.6 21.8 29.1 21.8C30.8 21.8 32.2 22.7 33 24C33.8 22.7 35.2 21.8 36.9 21.8C39.4 21.8 41.5 23.8 41.5 26.5C41.5 32.2 33 37.5 33 37.5Z"
        fill="url(#heartPink)"
        stroke="#FFFFFF"
        strokeWidth="1.4"
      />
      <path d="M33 26.2V32.2M30 29.2H36" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function ChildNutritionIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="childShirt" x1="8" y1="29" x2="24" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#0891B2" />
        </linearGradient>
        <linearGradient id="fruitBasket" x1="23" y1="29" x2="41" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      {/* Child body */}
      <path d="M7 40C7 33.8 11.2 30 16.5 30C21.8 30 26 33.8 26 40H7Z" fill="url(#childShirt)" />
      {/* Child head */}
      <circle cx="16.5" cy="19.5" r="7" fill="#FED7AA" />
      <path d="M9.5 18.5C9.5 13.5 13 10.5 17 10.5C21 10.5 23.5 13.5 23.5 18C21.5 15.2 18.5 14.5 15 15C12.5 15.4 10.8 16.8 9.5 18.5Z" fill="#334155" />
      {/* Cheeks, eyes, smile */}
      <circle cx="12.5" cy="21" r="1.4" fill="#FDA4AF" opacity="0.65" />
      <circle cx="20.5" cy="21" r="1.4" fill="#FDA4AF" opacity="0.65" />
      <circle cx="14.2" cy="19" r="1" fill="#1E293B" />
      <circle cx="18.8" cy="19" r="1" fill="#1E293B" />
      <path d="M14.2 22.2C15.4 23.6 17.6 23.6 18.8 22.2" stroke="#9A3412" strokeWidth="1.4" strokeLinecap="round" />
      {/* Fruits */}
      <circle cx="29" cy="26.5" r="4.2" fill="#FACC15" />
      <circle cx="35.5" cy="26" r="4.5" fill="#EF4444" />
      <path d="M35.5 21.5C36 19.5 38 18.5 39.5 19C39 20.8 37.5 21.8 35.5 21.5Z" fill="#22C55E" />
      <circle cx="32.5" cy="28" r="3.8" fill="#84CC16" />
      {/* Basket */}
      <path d="M23.5 29H41L38.5 39.5H26L23.5 29Z" fill="url(#fruitBasket)" />
      <rect x="22.5" y="27.5" width="19.5" height="3" rx="1.5" fill="#D97706" />
      <path d="M27.5 33.5H37" stroke="#FEF3C7" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function SanitationShieldIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="shieldBlue" x1="10" y1="8" x2="32" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="germGreen" x1="27" y1="24" x2="41" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
      </defs>
      {/* Shield */}
      <path
        d="M21 8L33 12.5V22.5C33 30.2 27.9 36.2 21 39C14.1 36.2 9 30.2 9 22.5V12.5L21 8Z"
        fill="url(#shieldBlue)"
      />
      <path d="M21 10L11 13.8V22.5C11 28.5 14.8 33.4 21 36.2V10Z" fill="#93C5FD" opacity="0.25" />
      {/* White cross */}
      <path d="M21 17V27M16 22H26" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
      {/* Germ spikes */}
      <path d="M34 22V40M25 31H43M27.6 24.6L40.4 37.4M40.4 24.6L27.6 37.4" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
      {/* Germ body */}
      <circle cx="34" cy="31" r="6.2" fill="url(#germGreen)" stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="32" cy="29.5" r="1.2" fill="#DCFCE7" />
      <circle cx="36" cy="32.5" r="1" fill="#DCFCE7" />
    </svg>
  );
}

export function SupportCenterIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {/* Ground */}
      <rect x="6" y="38" width="36" height="3" rx="1.5" fill="#86EFAC" />
      {/* Side wings */}
      <rect x="10" y="21" width="28" height="17" rx="2" fill="#E2E8F0" />
      {/* Main center block */}
      <rect x="17" y="13" width="14" height="25" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
      {/* Roof accent */}
      <rect x="19" y="10" width="10" height="5" rx="1.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
      {/* Red cross */}
      <path d="M24 11V14.2M22.4 12.6H25.6" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" />
      {/* Windows */}
      <rect x="19.5" y="18" width="3.5" height="3.5" rx="0.7" fill="#38BDF8" />
      <rect x="25" y="18" width="3.5" height="3.5" rx="0.7" fill="#38BDF8" />
      <rect x="19.5" y="24" width="3.5" height="3.5" rx="0.7" fill="#38BDF8" />
      <rect x="25" y="24" width="3.5" height="3.5" rx="0.7" fill="#38BDF8" />
      <rect x="12" y="24" width="3" height="3.5" rx="0.6" fill="#60A5FA" />
      <rect x="12" y="30" width="3" height="3.5" rx="0.6" fill="#60A5FA" />
      <rect x="33" y="24" width="3" height="3.5" rx="0.6" fill="#60A5FA" />
      <rect x="33" y="30" width="3" height="3.5" rx="0.6" fill="#60A5FA" />
      {/* Entrance door */}
      <rect x="21.5" y="31" width="5" height="7" rx="1" fill="#2563EB" />
      {/* Left & right green trees */}
      <rect x="8.8" y="33" width="1.6" height="5" fill="#78350F" />
      <circle cx="9.6" cy="30.5" r="3.6" fill="#22C55E" />
      <rect x="37.6" y="33" width="1.6" height="5" fill="#78350F" />
      <circle cx="38.4" cy="30.5" r="3.6" fill="#16A34A" />
    </svg>
  );
}

export function RuralOutreachIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {/* Hills */}
      <path d="M6 28C11 20 19 19 26 25C32 18 38 19 42 26V34H6V28Z" fill="#4ADE80" />
      <path d="M6 31C14 25 26 24 42 30V39H6V31Z" fill="#22C55E" />
      {/* Village hut */}
      <rect x="10" y="21" width="11" height="8" rx="1" fill="#FDE68A" />
      <path d="M8.5 22L15.5 15.5L22.5 22H8.5Z" fill="#B45309" />
      <rect x="14" y="24" width="3" height="5" rx="0.5" fill="#78350F" />
      {/* Small tree */}
      <circle cx="35" cy="21" r="3.5" fill="#15803D" />
      {/* Community members (3) */}
      {/* Left person */}
      <circle cx="17" cy="30.5" r="2.6" fill="#FED7AA" />
      <path d="M12.5 39C12.5 35.5 14.5 34 17 34C19.5 34 21.5 35.5 21.5 39H12.5Z" fill="#2563EB" />
      {/* Right person */}
      <circle cx="31" cy="30.5" r="2.6" fill="#FED7AA" />
      <path d="M26.5 39C26.5 35.5 28.5 34 31 34C33.5 34 35.5 35.5 35.5 39H26.5Z" fill="#F59E0B" />
      {/* Center person */}
      <circle cx="24" cy="29.5" r="3" fill="#FDBA74" />
      <path d="M18.5 39.5C18.5 35.2 21 33.2 24 33.2C27 33.2 29.5 35.2 29.5 39.5H18.5Z" fill="#EF4444" />
    </svg>
  );
}
