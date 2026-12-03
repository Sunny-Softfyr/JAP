// import { useState, useEffect, useRef } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import myGovLogo from "../assets/jss1.png";
// import unicefLogo from "../assets/jss2.png";
// import nitiAayogLogo from "../assets/jss3.jpeg";
// import msmeLogo from "../assets/jss4.png";
// import logo from "../assets/img0.png";
// import swachhBharat from "../assets/Swachh.png";
// import appImg1 from "../assets/img2b.png";
// import appImg2 from "../assets/img1.png";
// import appImg3 from "../assets/img3a.png";
// import logo1 from "../assets/jss.png";
// import cert1 from "../assets/cer1.jpeg";
// import cert2 from "../assets/cer4.jpeg";
// import cert3 from "../assets/cer5.jpeg";
// import cert4 from "../assets/cer4.jpeg";
// import cert5 from "../assets/cer5.jpeg";
// import cert6 from "../assets/cer6.jpeg";
// import cert7 from "../assets/cer7.jpeg";
// import cert8 from "../assets/cer8.jpeg";
// import cert9 from "../assets/cer9.jpeg";
// import cert10 from "../assets/cer10.jpeg";
// import cert11 from "../assets/cer1.jpeg";
// import cert12 from "../assets/cer7.jpeg";
// import cert13 from "../assets/cer9.jpeg";
// import cert14 from "../assets/cer1.jpeg";
// import cert15 from "../assets/cer10.jpeg";
// import cardImg1 from "../assets/jss.jpeg";
// import AboutPage from "../pages/Aboutpage";
// import MembershipPage from "../pages/Membershippage";
// import ServicesPage from "../pages/Servicespage";
// import JobsPage from "../pages/Jobspage";
// import NotificationsPage from "../pages/Notificationspage";
// import GalleryPage from "../pages/Gallerypage";
// import VerificationPage from "../pages/Verificationpage";
// import ContactsPage from "../pages/Contactspage";
// import { jobPostingsAPI, scrollerAPI, notificationsAPI } from "../utils/api.js";
// import brochurePDF from "../assets/broucher.pdf";

// const GREEN = "#0aca00";
// const BLUE_TEXT = "#1a56c4";

// const fallbackSlides = [
//   "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1100&q=80",
//   "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=1100&q=80",
//   "https://images.unsplash.com/photo-1593491205049-7f032d28cf01?w=1100&q=80",
//   "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=1100&q=80",
// ];

// const PATH_TO_PAGE = {
//   "/": "home",
//   "/about": "about",
//   "/membership": "membership",
//   "/services": "services",
//   "/jobs": "jobs",
//   "/notifications": "notifications",
//   "/gallery": "gallery",
//   "/verification": "verification",
//   "/contacts": "contacts",
// };

// const PAGE_TO_PATH = {
//   home: "/",
//   about: "/about",
//   membership: "/membership",
//   services: "/services",
//   jobs: "/jobs",
//   notifications: "/notifications",
//   gallery: "/gallery",
//   verification: "/verification",
//   contacts: "/contacts",
// };

// const navLinks = [
//   { label: "HOME", page: "home" },
//   { label: "ABOUT US", page: "about" },
//   { label: "MEMBERSHIPS & BENIFITS", page: "membership" },
//   { label: "SERVICES", page: "services" },
//   { label: "JOBS & CARRIERS", page: "jobs" },
//   { label: "NOTIFICATIONS", page: "notifications" },
//   { label: "GALLERY", page: "gallery" },
//   { label: "VERIFICATION", page: "verification" },
//   { label: "CONTACTS", page: "contacts" },
// ];

// /* ─── Animated Counter ─── */
// function CounterNumber({ target, duration = 2000 }) {
//   const [count, setCount] = useState(0);
//   const ref = useRef(null);
//   const started = useRef(false);
//   useEffect(() => {
//     started.current = false;
//     setCount(0);
//     const observer = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting && !started.current) {
//           started.current = true;
//           const startTime = performance.now();
//           const end = parseInt(target.replace(/\D/g, ""), 10) || 0;
//           const step = (now) => {
//             const elapsed = now - startTime;
//             const progress = Math.min(elapsed / duration, 1);
//             const eased = 1 - Math.pow(1 - progress, 3);
//             setCount(Math.floor(eased * end));
//             if (progress < 1) requestAnimationFrame(step);
//             else setCount(end);
//           };
//           requestAnimationFrame(step);
//         }
//       },
//       { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
//     );
//     if (ref.current) observer.observe(ref.current);
//     return () => {
//       if (ref.current) observer.unobserve(ref.current);
//       observer.disconnect();
//     };
//   }, [target, duration]);
//   return <span ref={ref}>{count.toLocaleString("en-IN")}</span>;
// }

// /* ─── Unified MarqueeBand ─── */
// function MarqueeBand({ labelLine1, labelLine2, items = [], animId }) {
//   const ROWS = 3;
//   const rows = Array.from({ length: ROWS }, (_, i) =>
//     items && items.length > i ? items[i] : null,
//   );
//   const getText = (item) =>
//     (item && typeof item === "object" ? item.english : item) || "";
//   const getLink = (item) =>
//     item && typeof item === "object" ? item.link || "#" : "#";
//   const getIsNew = (item) => !!(item && typeof item === "object" && item.isNew);
//   const rowHeightD = 38;
//   const rowHeightM = 20;
//   return (
//     <>
//       <style>{`
//         ${rows
//           .map(
//             (_, i) => `
//           @keyframes mq-${animId}-${i}     { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
//           @keyframes mq-${animId}-mob-${i} { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
//           .mq-${animId}-${i}     { animation: mq-${animId}-${i}     20s linear infinite; will-change:transform; }
//           .mq-${animId}-mob-${i} { animation: mq-${animId}-mob-${i} 20s linear infinite; will-change:transform; }
//           .mq-${animId}-${i}:hover,
//           .mq-${animId}-mob-${i}:hover { animation-play-state: paused; }
//         `,
//           )
//           .join("")}
//         .mband-desk-${animId} { display: flex; }
//         .mband-mob-${animId}  { display: none; }
//         @media (max-width: 768px) {
//           .mband-desk-${animId} { display: none !important; }
//           .mband-mob-${animId}  { display: block !important; }
//         }
//       `}</style>

//       {/* Desktop */}
//       <div
//         className={`mband-desk-${animId}`}
//         style={{
//           background: "#f2f2f2",
//           borderTop: "1px solid #ddd",
//           borderBottom: "1px solid #ddd",
//           minHeight: rowHeightD * ROWS,
//           width: "100%",
//           padding: "47px 0",
//         }}
//       >
//         <div
//           style={{
//             width: "100%",
//             maxWidth: "100%",
//             padding: "0 175px 0 175px",
//             display: "flex",
//             alignItems: "stretch",
//             height: "100%",
//             minHeight: rowHeightD * ROWS,
//           }}
//         >
//           <div
//             style={{
//               width: 200,
//               flexShrink: 0,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               padding: "35px 6px",
//               background: "#f2f2f2",
//             }}
//           >
//             <span
//               style={{
//                 fontWeight: 400,
//                 fontSize: 28,
//                 color: "#2d3748",
//                 lineHeight: 1,
//                 letterSpacing: "0.01em",
//                 display: "block",
//               }}
//             >
//               {labelLine1}
//               <br
//                 style={{
//                   lineHeight: "0.05em",
//                   display: "block",
//                   margin: "8px 0",
//                 }}
//               />
//               {labelLine2}
//             </span>
//           </div>
//           <div
//             style={{
//               width: 0,
//               flexShrink: 0,
//               borderLeft: "2px dashed #b8b8b8",
//               margin: "12px 0",
//             }}
//           />
//           <div
//             style={{
//               flex: 1,
//               overflow: "hidden",
//               display: "flex",
//               flexDirection: "column",
//               justifyContent: "center",
//               gap: 0,
//             }}
//           >
//             {rows.map((item, i) => (
//               <div
//                 key={i}
//                 style={{
//                   height: rowHeightD,
//                   background: "#f2f2f2",
//                   overflow: "hidden",
//                   display: "flex",
//                   alignItems: "center",
//                   marginBottom: "-2px",
//                 }}
//               >
//                 {item ? (
//                   <div
//                     className={`mq-${animId}-${i}`}
//                     style={{
//                       whiteSpace: "nowrap",
//                       display: "inline-block",
//                       paddingLeft: 40,
//                     }}
//                   >
//                     {[0, 1].map((copy) => (
//                       <a
//                         key={copy}
//                         href={getLink(item)}
//                         style={{
//                           display: "inline-block",
//                           color: "#1a4fa0",
//                           fontWeight: 600,
//                           fontSize: 15,
//                           textDecoration: "underline",
//                           textUnderlineOffset: 3,
//                           whiteSpace: "nowrap",
//                           paddingRight: 80,
//                         }}
//                       >
//                         {getText(item)}
//                         {getIsNew(item) && (
//                           <span
//                             style={{
//                               marginLeft: 6,
//                               background: "#e53e3e",
//                               color: "#fff",
//                               fontSize: 10,
//                               fontWeight: 900,
//                               padding: "1px 5px",
//                               borderRadius: 3,
//                               verticalAlign: "middle",
//                             }}
//                           >
//                             NEW
//                           </span>
//                         )}
//                       </a>
//                     ))}
//                   </div>
//                 ) : (
//                   <span
//                     style={{ paddingLeft: 40, color: "#ccc", fontSize: 14 }}
//                   >
//                     —
//                   </span>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Mobile */}
//       <div
//         className={`mband-mob-${animId}`}
//         style={{
//           background: "#f2f2f2",
//           borderTop: "1px solid #ddd",
//           borderBottom: "1px solid #ddd",
//           padding: "35px 0",
//         }}
//       >
//         <div
//           style={{
//             display: "flex",
//             alignItems: "stretch",
//             minHeight: rowHeightM * ROWS,
//           }}
//         >
//           <div
//             style={{
//               flexShrink: 0,
//               width: 70,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               padding: "25px 3px",
//               background: "#f2f2f2",
//             }}
//           >
//             <span
//               style={{
//                 fontWeight: 400,
//                 fontSize: 12,
//                 color: "#2d3748",
//                 lineHeight: 1,
//                 letterSpacing: "0.02em",
//                 textAlign: "center",
//                 display: "block",
//               }}
//             >
//               {labelLine1}
//               <br
//                 style={{
//                   lineHeight: "0.05em",
//                   display: "block",
//                   margin: "4px 0",
//                 }}
//               />
//               {labelLine2}
//             </span>
//           </div>
//           <div
//             style={{
//               width: 0,
//               flexShrink: 0,
//               borderLeft: "2px dashed #b8b8b8",
//               margin: "7px 0",
//             }}
//           />
//           <div
//             style={{
//               flex: 1,
//               overflow: "hidden",
//               display: "flex",
//               flexDirection: "column",
//               justifyContent: "center",
//               gap: 0,
//             }}
//           >
//             {rows.map((item, i) => (
//               <div
//                 key={i}
//                 style={{
//                   height: rowHeightM,
//                   background: "#f2f2f2",
//                   overflow: "hidden",
//                   display: "flex",
//                   alignItems: "center",
//                   marginBottom: "-1px",
//                 }}
//               >
//                 {item ? (
//                   <div
//                     className={`mq-${animId}-mob-${i}`}
//                     style={{
//                       whiteSpace: "nowrap",
//                       display: "inline-block",
//                       paddingLeft: 4,
//                     }}
//                   >
//                     {[0, 1].map((copy) => (
//                       <a
//                         key={copy}
//                         href={getLink(item)}
//                         style={{
//                           display: "inline-block",
//                           color: "#1a4fa0",
//                           fontWeight: 600,
//                           fontSize: 12,
//                           textDecoration: "underline",
//                           textUnderlineOffset: 2,
//                           whiteSpace: "nowrap",
//                           paddingRight: 60,
//                         }}
//                       >
//                         {getText(item)}
//                         {getIsNew(item) && (
//                           <span
//                             style={{
//                               marginLeft: 4,
//                               background: "#e53e3e",
//                               color: "#fff",
//                               fontSize: 8,
//                               fontWeight: 900,
//                               padding: "1px 3px",
//                               borderRadius: 2,
//                               verticalAlign: "middle",
//                             }}
//                           >
//                             NEW
//                           </span>
//                         )}
//                       </a>
//                     ))}
//                   </div>
//                 ) : (
//                   <span
//                     style={{ paddingLeft: 10, color: "#ccc", fontSize: 10 }}
//                   >
//                     —
//                   </span>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// function VacanciesBand({ items = [] }) {
//   return (
//     <MarqueeBand
//       labelLine1="LATEST"
//       labelLine2="VACANCIES"
//       items={items}
//       animId="vac"
//     />
//   );
// }

// function ResultsBand({ items = [] }) {
//   const displayItems = items;
//   return (
//     <MarqueeBand
//       labelLine1="Latest"
//       labelLine2="Results"
//       items={displayItems}
//       animId="res"
//     />
//   );
// }

// /* ─── Vertical Notification Ticker ─── */
// function NotificationTicker({
//   notifications = [],
//   onSeeMore,
//   isMobile = false,
// }) {
//   const tickerRef = useRef(null);
//   const innerRef = useRef(null);
//   const animRef = useRef(null);
//   const posRef = useRef(0);

//   useEffect(() => {
//     const ticker = tickerRef.current;
//     const inner = innerRef.current;
//     if (!ticker || !inner || notifications.length === 0) return;
//     posRef.current = 0;
//     inner.style.transform = "translateY(0px)";
//     const SPEED = isMobile ? 0.4 : 0.5;
//     const tick = () => {
//       posRef.current += SPEED;
//       const halfH = inner.scrollHeight / 2;
//       if (halfH > 0 && posRef.current >= halfH) posRef.current = 0;
//       inner.style.transform = `translateY(-${posRef.current}px)`;
//       animRef.current = requestAnimationFrame(tick);
//     };
//     animRef.current = requestAnimationFrame(tick);
//     const pause = () => cancelAnimationFrame(animRef.current);
//     const resume = () => {
//       animRef.current = requestAnimationFrame(tick);
//     };
//     ticker.addEventListener("mouseenter", pause);
//     ticker.addEventListener("mouseleave", resume);
//     return () => {
//       cancelAnimationFrame(animRef.current);
//       ticker.removeEventListener("mouseenter", pause);
//       ticker.removeEventListener("mouseleave", resume);
//     };
//   }, [notifications, isMobile]);

//   const fs = isMobile ? 11 : 13;
//   const pad = isMobile ? "9px 11px" : "11px 14px";
//   const height = isMobile ? 130 : 200;

//   const cards = notifications.slice(0, 8).map((n, i) => (
//     <a
//       key={i}
//       href={n.url || "#"}
//       target={n.url ? "_blank" : undefined}
//       rel={n.url ? "noopener noreferrer" : undefined}
//       style={{
//         display: "block",
//         color: "#000",
//         fontWeight: 700,
//         fontSize: fs,
//         padding: pad,
//         lineHeight: 1.7,
//         textDecoration: "underline",
//         textUnderlineOffset: 2,
//         borderBottom: "none",
//         flexShrink: 0,
//       }}
//     >
//       {">>"} {n.title}{" "}
//       <span
//         style={{
//           display: "inline-block",
//           fontSize: isMobile ? 7 : 9,
//           fontWeight: 900,
//           padding: "1px 4px",
//           borderRadius: 2,
//           verticalAlign: "middle",
//           animation: "newBadge 1.5s infinite",
//           color: "#fff",
//           letterSpacing: "0.04em",
//         }}
//       >
//         NEW
//       </span>
//     </a>
//   ));

//   return (
//     <div
//       style={{
//         flex: 1,
//         height: "100%",
//         borderRadius: 4,
//         padding: isMobile ? 10 : 20,
//         background: GREEN,
//         display: "flex",
//         flexDirection: "column",
//       }}
//     >
//       <h2
//         style={{
//           color: "#fff",
//           fontWeight: 900,
//           fontSize: isMobile ? 12 : 28,
//           marginBottom: isMobile ? 8 : 14,
//           flexShrink: 0,
//         }}
//       >
//         Notification
//       </h2>
//       {notifications.length === 0 ? (
//         <div
//           style={{
//             color: "rgba(255,255,255,0.8)",
//             fontSize: isMobile ? 10 : 13,
//             padding: isMobile ? "6px 8px" : "10px 12px",
//             textAlign: "center",
//           }}
//         >
//           No notifications available
//         </div>
//       ) : (
//         <div
//           ref={tickerRef}
//           style={{
//             height: height,
//             overflow: "hidden",
//             flex: 1,
//             cursor: "pointer",
//           }}
//         >
//           <div ref={innerRef} style={{ willChange: "transform" }}>
//             {cards}
//             {cards}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// /* ─── Cert Slider ─── */
// function CertSlider() {
//   const [current, setCurrent] = useState(0);
//   const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

//   useEffect(() => {
//     const onResize = () => {
//       setIsMobile(window.innerWidth <= 768);
//       setCurrent(0);
//     };
//     window.addEventListener("resize", onResize);
//     return () => window.removeEventListener("resize", onResize);
//   }, []);

//   const certImages = [
//     { src: cert1, alt: "Certificate 1" },
//     { src: cert2, alt: "Certificate 2" },
//     { src: cert3, alt: "Certificate 3" },
//     { src: cert4, alt: "Certificate 4" },
//     { src: cert5, alt: "Certificate 5" },
//     { src: cert6, alt: "Certificate 6" },
//     { src: cert7, alt: "Certificate 7" },
//     { src: cert8, alt: "Certificate 8" },
//     { src: cert9, alt: "Certificate 9" },
//     { src: cert10, alt: "Certificate 10" },
//     { src: cert11, alt: "Certificate 11" },
//     { src: cert12, alt: "Certificate 12" },
//     { src: cert13, alt: "Certificate 13" },
//     { src: cert14, alt: "Certificate 14" },
//     { src: cert15, alt: "Certificate 15" },
//   ];

//   const visibleCount = 4;
//   const cardHeight = isMobile ? 90 : 220;
//   const maxSlide = certImages.length - visibleCount;

//   useEffect(() => {
//     const t = setInterval(() => {
//       setCurrent((c) => (c >= maxSlide ? 0 : c + 1));
//     }, 2500);
//     return () => clearInterval(t);
//   }, [maxSlide]);

//   return (
//     <div
//       style={{
//         margin: "0 auto 24px",
//         position: "relative",
//         padding: isMobile ? "0 44px" : "0 36px",
//       }}
//     >
//       <div style={{ overflow: "hidden" }}>
//         <div
//           style={{
//             display: "flex",
//             gap: isMobile ? 4 : 12,
//             transform: `translateX(-${current * (100 / visibleCount)}%)`,
//             transition: "transform 0.4s ease",
//           }}
//         >
//           {certImages.map((img, i) => (
//             <img
//               key={i}
//               src={img.src}
//               alt={img.alt}
//               style={{
//                 flexShrink: 0,
//                 width: `calc(${100 / visibleCount}% - 9px)`,
//                 height: cardHeight,
//                 objectFit: "contain",
//                 display: "block",
//               }}
//             />
//           ))}
//         </div>
//       </div>
//       {current > 0 && (
//         <button
//           onClick={() => setCurrent((c) => Math.max(0, c - 1))}
//           style={{
//             position: "absolute",
//             left: 0,
//             top: "50%",
//             transform: "translateY(-50%)",
//             background: "#fff",
//             borderRadius: "50%",
//             border: "2px solid #3AB000",
//             width: isMobile ? 36 : 30,
//             height: isMobile ? 36 : 30,
//             fontSize: isMobile ? 22 : 18,
//             cursor: "pointer",
//             color: "#3AB000",
//             fontWeight: 900,
//           }}
//         >
//           ‹
//         </button>
//       )}
//       {current < maxSlide && (
//         <button
//           onClick={() => setCurrent((c) => Math.min(maxSlide, c + 1))}
//           style={{
//             position: "absolute",
//             right: 0,
//             top: "50%",
//             transform: "translateY(-50%)",
//             background: "#fff",
//             borderRadius: "50%",
//             border: "2px solid #3AB000",
//             width: isMobile ? 36 : 30,
//             height: isMobile ? 36 : 30,
//             fontSize: isMobile ? 22 : 18,
//             cursor: "pointer",
//             color: "#3AB000",
//             fontWeight: 900,
//           }}
//         >
//           ›
//         </button>
//       )}
//       <div
//         style={{
//           display: "flex",
//           justifyContent: "center",
//           gap: isMobile ? 4 : 6,
//           marginTop: isMobile ? 8 : 14,
//         }}
//       >
//         {Array.from({ length: maxSlide + 1 }, (_, i) => (
//           <button
//             key={i}
//             onClick={() => setCurrent(i)}
//             style={{
//               width: isMobile ? 6 : 10,
//               height: isMobile ? 6 : 10,
//               borderRadius: "50%",
//               border: "none",
//               cursor: "pointer",
//               background: i === current ? "#3AB000" : "#ccc",
//               padding: 0,
//               transition: "background 0.2s",
//             }}
//           />
//         ))}
//       </div>
//     </div>
//   );
// }

// const PersonIcon = ({ color = "#1a1a1a", size = 36 }) => (
//   <svg width={size} height={size} viewBox="0 0 46 46" fill={color}>
//     <circle cx="23" cy="14" r="9" />
//     <ellipse cx="23" cy="36" rx="14" ry="9" />
//   </svg>
// );

// const DoctorIcon = ({ size = 36, color = "#dc2626" }) => (
//   <svg width={size} height={size} viewBox="0 0 46 46" fill={color}>
//     <circle cx="23" cy="11" r="8" />
//     <path d="M9 46 Q9 29 23 29 Q37 29 37 46Z" />
//     <circle cx="31" cy="39" r="4" fill="none" stroke={color} strokeWidth="2" />
//     <path d="M27 35 Q25 25 21 23" fill="none" stroke={color} strokeWidth="2" />
//   </svg>
// );

// const YogaIcon = ({ size = 36, color = "#f97316" }) => (
//   <svg
//     width={size}
//     height={size}
//     viewBox="0 0 46 46"
//     fill="none"
//     stroke={color}
//     strokeWidth="2.2"
//     strokeLinecap="round"
//   >
//     <circle cx="23" cy="9" r="5" fill={color} stroke="none" />
//     <line x1="23" y1="14" x2="23" y2="27" />
//     <line x1="23" y1="19" x2="8" y2="25" />
//     <line x1="23" y1="19" x2="38" y2="25" />
//     <line x1="23" y1="27" x2="15" y2="38" />
//     <line x1="23" y1="27" x2="31" y2="38" />
//     <line x1="15" y1="38" x2="25" y2="33" />
//     <line x1="31" y1="38" x2="21" y2="33" />
//   </svg>
// );

// /* ─── Floating Buttons ─── */
// function FloatingButtons() {
//   return (
//     <>
//       <div style={{ position: "fixed", left: 20, bottom: 20, zIndex: 1000 }}>
//         <a
//           href="tel:9801060798"
//           style={{
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             width: 60,
//             height: 60,
//             borderRadius: "50%",
//             background: "linear-gradient(135deg, #3AB000 0%, #2d8a00 100%)",
//             color: "#fff",
//             boxShadow: "0 4px 12px rgba(58, 176, 0, 0.4)",
//             textDecoration: "none",
//           }}
//           title="Call Us"
//         >
//           <svg
//             width="28"
//             height="28"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="currentColor"
//             strokeWidth="2.5"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           >
//             <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
//           </svg>
//         </a>
//       </div>
//       <div style={{ position: "fixed", right: 20, bottom: 20, zIndex: 1000 }}>
//         <a
//           href="https://wa.me/919801060798"
//           target="_blank"
//           rel="noopener noreferrer"
//           style={{
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             width: 60,
//             height: 60,
//             borderRadius: "50%",
//             background: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
//             color: "#fff",
//             boxShadow: "0 4px 12px rgba(37, 211, 102, 0.4)",
//             textDecoration: "none",
//           }}
//           title="WhatsApp"
//         >
//           <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
//             <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
//           </svg>
//         </a>
//       </div>
//     </>
//   );
// }

// /* ─── HOME PAGE ─── */
// function HomePage({ onNavigate }) {
//   const [slide, setSlide] = useState(0);
//   const [slides, setSlides] = useState(fallbackSlides);
//   const [scrollerImages, setScrollerImages] = useState([]);
//   const [results, setResults] = useState([]);
//   const [vacancies, setVacancies] = useState([]);
//   const [notifications, setNotifications] = useState([]);
//   const [loadingVacancies, setLoadingVacancies] = useState(true);
//   const [loadingResults, setLoadingResults] = useState(true);

//   useEffect(() => {
//     const fetch_ = async () => {
//       try {
//         const res = await scrollerAPI.getAll(null);
//         if (res?.success && res.data) {
//           const allImages = res.data.scrollerImages || [];
//           const validImages = allImages.filter(
//             (img) => img.imageUrl && img.imageUrl.trim() !== "",
//           );
//           if (validImages.length > 0) {
//             const sortedImages = validImages.sort((a, b) => {
//               if (a.order !== b.order) return (a.order || 0) - (b.order || 0);
//               return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
//             });
//             setSlides(sortedImages.map((i) => getImageUrl(i.imageUrl)));
//             setScrollerImages(sortedImages);
//             setSlide(0);
//           } else setSlides(fallbackSlides);
//         } else setSlides(fallbackSlides);
//       } catch {
//         setSlides(fallbackSlides);
//       }
//     };
//     fetch_();
//   }, []);

//   useEffect(() => {
//     if (slides.length > 0) {
//       const t = setInterval(
//         () => setSlide((s) => (s + 1) % slides.length),
//         4000,
//       );
//       return () => clearInterval(t);
//     }
//   }, [slides.length]);

//   useEffect(() => {
//     const fetch_ = async () => {
//       try {
//         setLoadingVacancies(true);
//         const r = await jobPostingsAPI.getLatestVacancies();
//         setVacancies(r.success && r.data.vacancies ? r.data.vacancies : []);
//       } catch {
//         setVacancies([]);
//       } finally {
//         setLoadingVacancies(false);
//       }
//     };
//     fetch_();
//     const iv = setInterval(fetch_, 30000);
//     return () => clearInterval(iv);
//   }, []);

//   useEffect(() => {
//     setResults([]);
//     setLoadingResults(false);
//   }, []);

//   useEffect(() => {
//     const fetch_ = async () => {
//       try {
//         const r = await notificationsAPI.getAll("true");
//         setNotifications(r.success && r.data ? r.data.notifications || [] : []);
//       } catch {
//         setNotifications([]);
//       }
//     };
//     fetch_();
//     const iv = setInterval(fetch_, 30000);
//     return () => clearInterval(iv);
//   }, []);

//   const statsData = [
//     {
//       icon: <PersonIcon color="#3AB000" size={46} />,
//       mobileIcon: <PersonIcon color="#3AB000" size={28} />,
//       num: "2,265",
//       label: "Joined Us",
//     },
//     {
//       icon: <PersonIcon color="#1565c0" size={46} />,
//       mobileIcon: <PersonIcon color="#1565c0" size={28} />,
//       num: "2,185",
//       label: "Took Benefits",
//     },
//     {
//       icon: <DoctorIcon size={46} color="#dc2626" />,
//       mobileIcon: <DoctorIcon size={28} color="#dc2626" />,
//       num: "2,265",
//       label: "Medical Camps",
//     },
//     {
//       icon: <YogaIcon size={46} color="#f97316" />,
//       mobileIcon: <YogaIcon size={28} color="#f97316" />,
//       num: "2,185",
//       label: "Yoga Camps",
//     },
//   ];

//   return (
//     <>
//       {/* Slider + Stats */}
//       <div className="slider-stats-wrap">
//         <div className="slider-area">
//           {slides.length > 0 ? (
//             <>
//               {slides.map((src, i) => {
//                 const si = scrollerImages[i];
//                 const imgEl = (
//                   <img
//                     key={i}
//                     src={src}
//                     alt={si?.title || `slide ${i + 1}`}
//                     style={{
//                       position: "absolute",
//                       inset: 0,
//                       width: "100%",
//                       height: "100%",
//                       objectFit: "cover",
//                       opacity: i === slide ? 1 : 0,
//                       transition: "opacity 0.8s ease",
//                     }}
//                     onError={(e) => (e.target.style.display = "none")}
//                   />
//                 );
//                 if (si?.link)
//                   return (
//                     <a
//                       key={i}
//                       href={si.link}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       style={{
//                         position: "absolute",
//                         inset: 0,
//                         display: i === slide ? "block" : "none",
//                       }}
//                     >
//                       {imgEl}
//                     </a>
//                   );
//                 return (
//                   <div
//                     key={i}
//                     style={{
//                       position: "absolute",
//                       inset: 0,
//                       display: i === slide ? "block" : "none",
//                     }}
//                   >
//                     {imgEl}
//                   </div>
//                 );
//               })}
//               {slides.length > 1 && (
//                 <>
//                   <button
//                     onClick={() =>
//                       setSlide((s) => (s - 1 + slides.length) % slides.length)
//                     }
//                     style={{
//                       position: "absolute",
//                       left: 6,
//                       top: "50%",
//                       transform: "translateY(-50%)",
//                       background: "rgba(255,255,255,0.7)",
//                       border: "none",
//                       borderRadius: "50%",
//                       width: 34,
//                       height: 34,
//                       fontSize: 22,
//                       cursor: "pointer",
//                       zIndex: 10,
//                     }}
//                   >
//                     ‹
//                   </button>
//                   <button
//                     onClick={() => setSlide((s) => (s + 1) % slides.length)}
//                     style={{
//                       position: "absolute",
//                       right: 6,
//                       top: "50%",
//                       transform: "translateY(-50%)",
//                       background: "rgba(255,255,255,0.7)",
//                       border: "none",
//                       borderRadius: "50%",
//                       width: 34,
//                       height: 34,
//                       fontSize: 22,
//                       cursor: "pointer",
//                       zIndex: 10,
//                     }}
//                   >
//                     ›
//                   </button>
//                 </>
//               )}
//             </>
//           ) : (
//             <div
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 height: "100%",
//                 minHeight: "200px",
//                 background: "#f5f5f5",
//                 color: "#666",
//                 fontSize: "14px",
//               }}
//             >
//               Loading...
//             </div>
//           )}
//           <div
//             style={{
//               position: "absolute",
//               bottom: 6,
//               left: "50%",
//               transform: "translateX(-50%)",
//               display: "flex",
//               gap: 6,
//             }}
//           >
//             {slides.map((_, i) => (
//               <button
//                 key={i}
//                 onClick={() => setSlide(i)}
//                 style={{
//                   width: 8,
//                   height: 8,
//                   borderRadius: "50%",
//                   border: "none",
//                   cursor: "pointer",
//                   background: i === slide ? "#fff" : "rgba(255,255,255,0.45)",
//                   padding: 0,
//                 }}
//               />
//             ))}
//           </div>
//         </div>
//         <div className="stats-area">
//           {statsData.map((s, i) => (
//             <div key={i} className="stat-cell">
//               <div
//                 style={{
//                   display: "flex",
//                   alignItems: "center",
//                   gap: 10,
//                   justifyContent: "flex-start",
//                   width: "100%",
//                 }}
//               >
//                 <span className="stat-icon-desktop">{s.icon}</span>
//                 <span className="stat-icon-mobile">{s.mobileIcon}</span>
//                 <div style={{ display: "flex", flexDirection: "column" }}>
//                   <span
//                     className="stat-num"
//                     style={{
//                       fontWeight: 700,
//                       color: "#1a1a1a",
//                       fontSize: 22,
//                       lineHeight: 1.2,
//                     }}
//                   >
//                     <CounterNumber target={s.num} />
//                   </span>
//                   <span
//                     className="stat-label"
//                     style={{
//                       color: "#333",
//                       fontWeight: 600,
//                       textAlign: "left",
//                       lineHeight: 1.4,
//                     }}
//                   >
//                     {s.label}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Vacancies Band */}
//       <div style={{ marginTop: 24 }}>
//         <VacanciesBand items={vacancies} />
//       </div>

//       {/* Notice + App Images */}
//       <div
//         className="notice-app-wrap"
//         style={{ background: "#fce8f0", padding: "20px 0 0", marginTop: 24 }}
//       >
//         <div
//           className="notice-app-inner"
//           style={{ padding: "0 175px 0 175px" }}
//         >
//           <p
//             className="body-text notice-text"
//             style={{
//               lineHeight: 1.6,
//               color: "#1a1a1a",
//               marginBottom: 28,
//               textAlign: "justify",
//               fontWeight: 400,
//               fontSize: 18,
//             }}
//           >
//             <strong>NOTICE/सूचना:</strong> जिन अभ्यर्थियों का नाम जिला प्रबंधक
//             पद विज्ञापन सं: JSSA/REQ/01/2025/P–III तथा ब्लॉक सुपरवाइजर सह पंचायत
//             कार्यपालक विज्ञापन सं: JSSA/REQ/02/2025/P–III तथा पंचायत कार्यपालक
//             विज्ञापन सं: JSSA/REQ/03/2026/P–III के अंतर्गत प्रथम मेधा सूची में
//             जारी किया गया है वे अभ्यर्थी कृपया ऑनलाइन एमओयू और सहमति प्रपत्र
//             अंतिम तिथि 02/03/2026 से पहले भर लें। Candidates whose name has been
//             released in the first merit list under District Manager Advt. No:
//             JSSA/REQ/01/2025/P–III &amp; Block Supervisor Cum Panchayat
//             Executive Advt. No: JSSA/REQ/02/2025/P–III &amp; Panchayat Executive
//             Advt. No: JSSA/REQ/03/2025/P–III those candidates please fill the
//             online MoU and consent form before the last date 02/03/2026. Failure
//             to submit the required documents within the stipulated date may lead
//             to cancellation of candidate.
//           </p>
//           <div
//             className="body-text notice-important"
//             style={{
//               background: "#f8b4b4",
//               padding: "20px 24px",
//               borderRadius: 3,
//               fontWeight: 600,
//               color: "#1a1a1a",
//               marginBottom: 28,
//               textAlign: "center",
//               fontSize: 19,
//             }}
//           >
//             IMPORTANT NOTICE:– जन आरोग्य परियोजना के कार्यक्रमों को
//             जमीनी स्तर पर शुरुवात करने हेतु आवश्यक अधिसूचना।
//           </div>
//           <div
//             className="action-btns-row"
//             style={{ display: "flex", gap: 20, marginBottom: 32 }}
//           >
//             {[
//               "Online Test & Interview",
//               "Online Mou & Consent Form",
//               "Authorized Login",
//             ].map((btn, i) => (
//               <button
//                 key={i}
//                 className="action-btn"
//                 style={{
//                   flex: 1,
//                   background: "#2ecc1a",
//                   color: "#000",
//                   fontWeight: 700,
//                   padding: "18px 6px",
//                   borderRadius: 5,
//                   border: "none",
//                   cursor: "pointer",
//                   lineHeight: 1.3,
//                   fontSize: 15,
//                   boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
//                   whiteSpace: "nowrap",
//                   overflow: "hidden",
//                   textOverflow: "ellipsis",
//                 }}
//               >
//                 {btn}
//               </button>
//             ))}
//           </div>
//           <div
//             className="app-imgs-row"
//             style={{
//               display: "flex",
//               alignItems: "flex-end",
//               justifyContent: "space-between",
//               gap: 16,
//             }}
//           >
//             {[appImg1, appImg2, appImg3].map((src, i) => (
//               <img
//                 key={i}
//                 src={src}
//                 alt={`app${i + 1}`}
//                 className="app-img"
//                 style={{
//                   width: "31%",
//                   height: "auto",
//                   objectFit: "contain",
//                   display: "block",
//                 }}
//               />
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Results Band */}
//       <div style={{ marginTop: 24 }}>
//         <ResultsBand items={results} />
//       </div>

//       {/* Organization Info */}
//       <div
//         className="org-info-wrap"
//         style={{ background: "#e8f5e2", padding: "130px 0", marginTop: 12 }}
//       >
//         <div
//           className="org-info-inner"
//           style={{ padding: "0 175px 0 175px", textAlign: "center" }}
//         >
//           <p
//             className="body-text org-text"
//             style={{ color: "#333", lineHeight: 1.9, margin: 0 }}
//           >
//             This project is organized Under social welfare orgenization 'NAC"
//             Registration No. : 088619 incorporated under [Pursuant to
//             sub-section (2) of section 7 and sub-section (1) of section 8 of the
//             Companies Act, 2013 (18 of 2013) and rule 18 of the Companies
//             (Incorporation) Rules, 2014].
//           </p>
//         </div>
//       </div>

//       {/* Public Notice */}
//       <div
//         className="public-notice-wrap"
//         style={{
//           padding: "40px 0",
//           textAlign: "center",
//           background: "#fffde8",
//           marginTop: 12,
//         }}
//       >
//         <div className="public-notice-inner">
//           <div
//             className="pub-notice-title"
//             style={{
//               display: "inline-block",
//               border: "2px solid #374151",
//               padding: "8px 20px",
//               fontWeight: 900,
//               marginBottom: 20,
//               fontSize: "28px",
//             }}
//           >
//             सार्वजनिक सूचना / PUBLIC NOTICE:
//           </div>

//           <p
//             className="body-text"
//             style={{ margin: "0 0 48px 0", lineHeight: 1.9, color: "#555" }}
//           >
//             हमारे संस्था द्वारा सदस्यता शुल्क, जॉब आवेदन शुल्क एवं एमओयू और
//             सहमति शुल्क के अलावा कोई अतिरिक्त शुल्क नहीं लिया जाता हैं (ये शुल्क
//             सिर्फ ऑनलाइन लिया जाता है) अगर इसके अलावा आपसे कोई अतिरिक्त शुल्क
//             मांगता है तो हमारे हेल्पलाइन नंबर एवं ईमेल पर आप शिकायत करें।
//           </p>

//           <p
//             className="body-text"
//             style={{ margin: 0, lineHeight: 1.9, color: "#555" }}
//           >
//             No extre fee is charged by our organization other than membership
//             fee, job application fee and MOU and consent fee (this fee is
//             charged online only through our website) If you ask for any
//             additional fee apart from this, please contact our helpline number
//             And complain by email.
//           </p>
//         </div>

//         <style>
//           {`
//       .public-notice-inner{
//         max-width: 900px;
//         margin: auto;
//         padding: 0 20px;
//       }

//       /* Desktop view */
//       @media (min-width: 1024px){
//         .public-notice-inner{
//           max-width: 1400px;
//         }
//       }
//     `}
//         </style>
//       </div>

//       {/* ── Notification — Desktop ── */}
//       <div
//         className="notif-cards-desktop"
//         style={{ background: "#fff", padding: "24px 0", marginTop: 0 }}
//       >
//         <div
//           style={{
//             maxWidth: "100%",
//             margin: "0 auto",
//             padding: "0 90px 0 105px",
//             display: "flex",
//             gap: 20,
//             alignItems: "stretch",
//             justifyContent: "center",
//           }}
//         >
//           <div
//             style={{
//               flex: "1 1 0",
//               minWidth: 0,
//               maxWidth: "50%",
//               display: "flex",
//               flexDirection: "column",
//               justifyContent: "center",
//             }}
//           >
//             <NotificationTicker
//               notifications={notifications}
//               onSeeMore={() => onNavigate("notifications")}
//               isMobile={false}
//             />
//           </div>
//           <div
//             style={{
//               flex: "1 1 0",
//               minWidth: 0,
//               maxWidth: "50%",
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               border: "2px solid #e0e0e0",
//               borderRadius: 4,
//               overflow: "hidden",
//             }}
//           >
//             <img
//               src={cardImg1}
//               alt="JSS Card"
//               style={{
//                 width: "100%",
//                 height: "auto",
//                 display: "block",
//                 maxWidth: "100%",
//               }}
//             />
//           </div>
//         </div>
//       </div>

//       {/* ── Notifications + Cards — Mobile ── */}
//       {/* FIX: alignItems changed from "center" to "stretch" so both children match height */}
//       <div
//         className="notif-cards-mobile"
//         style={{
//           display: "none",
//           gap: 10,
//           padding: "20px 14px",
//           background: "#fff",
//           alignItems: "stretch",
//         }}
//       >
//         <div
//           style={{
//             flex: "1 1 0",
//             minWidth: 0,
//             display: "flex",
//             flexDirection: "column",
//           }}
//         >
//           <NotificationTicker
//             notifications={notifications}
//             onSeeMore={() => onNavigate("notifications")}
//             isMobile={true}
//           />
//         </div>
//         <div
//           style={{
//             flex: "1 1 0",
//             minWidth: 0,
//             display: "flex",
//             alignItems: "stretch",
//             border: "2px solid #e0e0e0",
//             borderRadius: 4,
//             overflow: "hidden",
//           }}
//         >
//           <img
//             src={cardImg1}
//             alt="JSS Card"
//             style={{
//               width: "100%",
//               height: "100%",
//               objectFit: "cover",
//               display: "block",
//             }}
//           />
//         </div>
//       </div>

//       {/* Intro Section */}
//       <div
//         className="intro-section"
//         style={{
//           borderTop: `4px solid ${GREEN}`,
//           borderBottom: `4px solid ${GREEN}`,
//           padding: "40px 0",
//           background: "#fff",
//           marginTop: 24,
//         }}
//       >
//         <div className="intro-container">
//           <div className="intro-inner">
//             <div className="intro-col">
//               <h3 className="intro-heading">Jan Arogya Pariyojana</h3>

//               <p className="body-text">
//                 <strong>Introduction :</strong> Jan Arogya Pariyojana
//                 has been formed by the Healthcare Research and Development Board
//                 (Division of Social Welfare Organization "NAC".) to provide
//                 affordable, free & better treatment with health related
//                 assistance to poor and needy people.
//               </p>

//               <p className="body-text">
//                 <strong>Purpose :</strong> To provide better treatment by
//                 special doctors, medicines and medical tests to the poor and
//                 needy people of the country through Jan Arogya Pariyojana
//                 Abhiyan...
//                 <button
//                   onClick={() => onNavigate("about")}
//                   className="read-btn"
//                 >
//                   read more
//                 </button>
//               </p>
//             </div>

//             <div className="intro-col">
//               <h3 className="intro-heading hindi">
//                 जन आरोग्य परियोजना
//               </h3>

//               <p className="body-text">
//                 <strong>परिचय :</strong> जन आरोग्य परियोजना का गठन
//                 हेल्थकेयर रिसर्च एंड डेवलपमेंट बोर्ड द्वारा सस्ती, निःशुल्क एवं
//                 बेहतर इलाज के लिए किया गया है।
//               </p>

//               <p className="body-text">
//                 <strong>उद्देश्य :</strong> जन आरोग्य परियोजना के माध्यम
//                 से देश के गरीब और जरूरतमंद लोगों को बेहतर उपचार प्रदान करना...
//                 <button
//                   onClick={() => onNavigate("about")}
//                   className="read-btn"
//                 >
//                   अधिक पढ़ें
//                 </button>
//               </p>
//             </div>
//           </div>
//         </div>

//         <style>
//           {`
//     .intro-container{
//       padding:0 150px 0 170px;
//     }

//     .intro-inner{
//       display:flex;
//       gap:48px;
//       flex-wrap:nowrap; /* mobile me bhi ek row */
//     }

//     .intro-col{
//       flex:1;
//     }

//     .intro-heading{
//       font-weight:900;
//       color:#1a1a1a;
//       margin-bottom:14px;
//       font-size:18px;
//       letter-spacing:0.02em;
//     }

//     .body-text{
//       line-height:1.9;
//       color:#333;
//       margin-bottom:20px;
//       font-size:15px;
//     }

//     .read-btn{
//       color:${BLUE_TEXT};
//       background:none;
//       border:none;
//       cursor:pointer;
//       padding:0;
//       font-size:inherit;
//       font-weight:600;
//     }

//     /* Mobile View */
//     @media (max-width:768px){

//       .intro-container{
//         padding:0 14px;
//       }

//       .intro-inner{
//         flex-direction: column !important;
//         gap: 20px !important;
//       }

//       .intro-col{
//         width: 100% !important;
//       }

//       .intro-heading{
//         font-size: 14px !important;
//         margin-bottom: 12px !important;
//         line-height: 1.4 !important;
//       }

//       .body-text{
//         font-size: 12px !important;
//         line-height: 1.7 !important;
//         margin-bottom: 16px !important;
//       }

//       .read-btn{
//         font-size: 12px !important;
//         text-decoration: underline !important;
//       }

//     }
//     `}
//         </style>
//       </div>

//       {/* Certificates */}
//       <div
//         className="cert-section"
//         style={{
//           padding: "28px 100px 28px 200px",
//           background: "#f8f8f8",
//           marginTop: 24,
//         }}
//       >
//         <CertSlider />
//         <div
//           style={{
//             display: "grid",
//             gridTemplateColumns: "repeat(4, 1fr)",
//             gap: 10,
//           }}
//           className="cert-btn-grid"
//         >
//           {[
//             { label: "Enquiry", page: null },
//             { label: "Broucher", page: null, pdf: brochurePDF },
//             { label: "Membership", page: "membership" },
//             { label: "Services", page: "services" },
//           ].map((btn, i) => (
//             <button
//               key={i}
//               className="cert-btn"
//               onClick={() => {
//                 if (btn.page) onNavigate(btn.page);
//                 else if (btn.pdf) window.open(btn.pdf, "_blank");
//               }}
//               style={{
//                 background: GREEN,
//                 color: "#000",
//                 fontWeight: 900,
//                 padding: "14px 4px",
//                 borderRadius: 4,
//                 border: "none",
//                 cursor: btn.page || btn.pdf ? "pointer" : "default",
//               }}
//             >
//               {btn.label}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* FIXED: outer uses padding "32px 0", inner div uses "0 100px" to match all other sections */}
//       <div
//         className="accred-section"
//         style={{
//           background: "#fff",
//           borderTop: "1px solid #eee",
//           marginTop: 24,
//           padding: "32px 0",
//         }}
//       >
//         <div
//           style={{
//             margin: "0 auto 0 12%",
//             width: "82%",
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//           }}
//         >
//           <p
//             className="accred-label"
//             style={{
//               fontWeight: 700,
//               color: "#aaa",
//               letterSpacing: "0.1em",
//               textTransform: "uppercase",
//               marginBottom: 18,
//               textAlign: "center",
//             }}
//           >
//             ACCREDITATIONS &amp; FOLLOWS GUIDELINES
//           </p>

//           <div
//             className="accred-logos"
//             style={{
//               display: "flex",
//               justifyContent: "space-between",
//               alignItems: "center",
//               gap: 48,
//               flexWrap: "wrap",
//               width: "100%",
//             }}
//           >
//             {[myGovLogo, unicefLogo, nitiAayogLogo, msmeLogo].map((src, i) => (
//               <img
//                 key={i}
//                 src={src}
//                 alt={`accreditation-${i}`}
//                 className="accred-logo"
//                 style={{ width: "auto", objectFit: "contain" }}
//               />
//             ))}
//           </div>
//         </div>

//         {/* Mobile Fix */}
//         <style>
//           {`
//       @media (max-width:768px){

//         .accred-label{
//           font-size:12px;
//         }

//         .accred-logos{
//           flex-wrap: nowrap !important;
//         }

//         .accred-logo{
//           width:60px !important;
//         }

//       }
//     `}
//         </style>
//       </div>
//     </>
//   );
// }

// /* ══════════════════════════════════════════════════════
//    MAIN EXPORT
//    ══════════════════════════════════════════════════════ */
// export default function JSSAbhiyan() {
//   const routerNavigate = useNavigate();
//   const location = useLocation();
//   const activePage = PATH_TO_PAGE[location.pathname] || "home";

//   const navigate = (page) => {
//     const path = PAGE_TO_PATH[page] || "/";
//     routerNavigate(path);
//     window.scrollTo(0, 0);
//   };

//   const renderPage = () => {
//     switch (activePage) {
//       case "about":
//         return <AboutPage onNavigate={navigate} />;
//       case "membership":
//         return <MembershipPage />;
//       case "services":
//         return <ServicesPage />;
//       case "jobs":
//         return <JobsPage />;
//       case "notifications":
//         return <NotificationsPage />;
//       case "gallery":
//         return <GalleryPage />;
//       case "verification":
//         return <VerificationPage />;
//       case "contacts":
//         return <ContactsPage />;
//       default:
//         return <HomePage onNavigate={navigate} />;
//     }
//   };

//   const socialLinks = [
//     {
//       bg: "#1877f2",
//       url: "https://www.facebook.com/",
//       content: (
//         <span
//           style={{
//             fontWeight: 900,
//             fontSize: 16,
//             color: "#fff",
//             lineHeight: 1,
//           }}
//         >
//           f
//         </span>
//       ),
//     },
//     {
//       bg: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285aeb 90%)",
//       url: "https://www.instagram.com/jssabhiyan8/?hl=en",
//       content: (
//         <svg
//           viewBox="0 0 24 24"
//           width="16"
//           height="16"
//           fill="none"
//           stroke="white"
//           strokeWidth="2.2"
//         >
//           <rect x="2" y="2" width="20" height="20" rx="5" />
//           <circle cx="12" cy="12" r="5" />
//           <circle cx="17.5" cy="6.5" r="1.5" fill="white" stroke="none" />
//         </svg>
//       ),
//     },
//     {
//       bg: "#ff0000",
//       url: "https://www.youtube.com/@janswasthyasahayataabhiyan8183",
//       content: (
//         <svg viewBox="0 0 24 24" width="16" height="16" fill="white">
//           <polygon points="9.5,7 9.5,17 18,12" />
//         </svg>
//       ),
//     },
//     {
//       bg: "#0077b5",
//       url: "https://www.linkedin.com/in/jss-abhiyan-3872b13b7/",
//       content: (
//         <span style={{ fontWeight: 900, fontSize: 12, color: "#fff" }}>in</span>
//       ),
//     },
//   ];

//   return (
//     <div
//       style={{
//         fontFamily: "'Segoe UI', sans-serif",
//         color: "#333",
//         background: "#fff",
//         overflowX: "hidden",
//         margin: 0,
//         padding: 0,
//       }}
//     >
//       {/* Top Bar */}
//       <div
//         className="tb-topbar"
//         style={{
//           background: GREEN,
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "space-between",
//           padding: "8px 20px",
//           gap: 8,
//           height: 54,
//           flexWrap: "nowrap",
//           position: "relative",
//         }}
//       >
//         {/* LEFT: Phone + Email */}
//         <div
//           className="tb-left"
//           style={{
//             display: "flex",
//             alignItems: "center",
//             gap: 24,
//             flexShrink: 0,
//             marginLeft: "10%",
//           }}
//         >
//           <span
//             className="tb-phone"
//             style={{
//               display: "flex",
//               alignItems: "center",
//               gap: 6,
//               color: "#000",
//               fontSize: 18,
//               fontWeight: 500,
//               whiteSpace: "nowrap",
//             }}
//           >
//             <svg
//               width="17"
//               height="17"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="black"
//               strokeWidth="2"
//             >
//               <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" />
//             </svg>
//             9801060798
//           </span>
//           <span
//             className="tb-email"
//             style={{
//               display: "flex",
//               alignItems: "center",
//               gap: 6,
//               color: "#000",
//               fontSize: 18,
//               fontWeight: 500,
//               whiteSpace: "nowrap",
//             }}
//           >
//             <svg
//               width="17"
//               height="17"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="black"
//               strokeWidth="2"
//             >
//               <rect x="2" y="4" width="20" height="16" rx="2" />
//               <path d="M2 7l10 7 10-7" />
//             </svg>
//             support@janarogyapariyojana.com
//           </span>
//         </div>

//         {/* CENTER: Search bar */}
//         <div
//           className="tb-search"
//           style={{
//             position: "absolute",
//             left: "58%",
//             transform: "translateX(-50%)",
//             display: "flex",
//             alignItems: "center",
//           }}
//         >
//           <input
//             style={{
//               borderRadius: 0,
//               padding: "4px 28px 4px 10px",
//               fontSize: 15,
//               fontWeight: 600,
//               border: "0.5px solid #000",
//               background: "#fff",
//               color: "#333",
//               width: 200,
//               height: 42,
//             }}
//             placeholder="Type and hit enter..."
//           />
//           <svg
//             style={{ position: "absolute", right: 8 }}
//             width="22"
//             height="22"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="#333"
//             strokeWidth="2.8"
//           >
//             <circle cx="11" cy="11" r="8" />
//             <line x1="21" y1="21" x2="16.65" y2="16.65" />
//           </svg>
//         </div>

//         {/* RIGHT: Download button */}
//         <button
//           className="tb-dl-btn"
//           style={{
//             background: "#e53e3e",
//             color: "#fff",
//             fontSize: 13,
//             fontWeight: 900,
//             padding: "5px 28px",
//             borderRadius: 4,
//             border: "none",
//             cursor: "pointer",
//             whiteSpace: "nowrap",
//             flexShrink: 0,
//             height: 42,
//             marginRight: "12%",
//           }}
//         >
//           Download Document
//         </button>
//       </div>

//       {/* Green Divider Bar */}
//       <div
//         style={{
//           width: "100%",
//           height: "8px",
//           background: GREEN,
//           position: "relative",
//           boxShadow: "0 2px 8px rgba(10, 202, 0, 0.3)",
//         }}
//       >
//         <div
//           style={{
//             position: "absolute",
//             top: 0,
//             left: 0,
//             right: 0,
//             height: "100%",
//             background: `linear-gradient(to bottom,
//               rgba(10, 202, 0, 0.1) 0%,
//               ${GREEN} 50%,
//               rgba(10, 202, 0, 0.1) 100%)`,
//             filter: "blur(2px)",
//           }}
//         />
//       </div>

//       {/* Desktop Header */}
//       <div
//         className="hdr-desktop"
//         style={{
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "space-between",
//           padding: "10px 24px",
//           background: "#fff",
//           borderBottom: "1px solid #eee",
//           minHeight: 150,
//         }}
//       >
//         {/* LEFT: Logo */}
//         <button
//           onClick={() => navigate("home")}
//           style={{
//             background: "none",
//             border: "none",
//             cursor: "pointer",
//             padding: 0,
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             flexShrink: 0,
//             marginLeft: "8%",
//           }}
//         >
//           <img
//             src={logo}
//             alt="JSS Logo"
//             style={{
//               height: 155,
//               width: "auto",
//               objectFit: "contain",
//               display: "block",
//             }}
//           />
//         </button>

//         {/* RIGHT: Buttons + Swachh Bharat + Social */}
//         <div
//           style={{
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "flex-end",
//             justifyContent: "space-between",
//             paddingTop: 0,
//             paddingBottom: 14,
//             gap: 14,
//             marginRight: "6%",
//           }}
//         >
//           {/* Row 1: LOGIN + BROUCHERS */}
//           <div
//             style={{
//               display: "flex",
//               gap: 14,
//               alignItems: "center",
//               marginTop: -8,
//             }}
//           >
//             <button
//               type="button"
//               className="login-blink"
//               onClick={(e) => {
//                 e.preventDefault();
//                 e.stopPropagation();
//                 const newWindow = window.open(
//                   "https://frontend.jssabhiyan.com/",
//                   "_blank",
//                   "noopener,noreferrer",
//                 );
//                 if (!newWindow) {
//                   window.location.href = "https://frontend.jssabhiyan.com/";
//                 }
//               }}
//               style={{
//                 background: "#e53e3e",
//                 color: "#fff",
//                 fontWeight: 900,
//                 fontSize: 18,
//                 padding: "12px 50px",
//                 borderRadius: 4,
//                 cursor: "pointer",
//                 border: "none",
//                 display: "inline-block",
//                 letterSpacing: "0.04em",
//                 lineHeight: 1.3,
//                 pointerEvents: "auto",
//                 userSelect: "none",
//               }}
//             >
//               LOGIN
//             </button>
//             <a
//               href={brochurePDF}
//               target="_blank"
//               rel="noopener noreferrer"
//               style={{
//                 background: GREEN,
//                 color: "white",
//                 fontWeight: 900,
//                 fontSize: 18,
//                 padding: "12px 50px",
//                 borderRadius: 4,
//                 cursor: "pointer",
//                 textDecoration: "none",
//                 display: "inline-block",
//                 letterSpacing: "0.04em",
//                 lineHeight: 1.3,
//               }}
//             >
//               BROUCHERS
//             </a>
//           </div>
//           {/* Row 2: Swachh Bharat + Social */}
//           <div
//             style={{
//               display: "flex",
//               alignItems: "center",
//               gap: 16,
//               marginBottom: -8,
//             }}
//           >
//             <img
//               src={swachhBharat}
//               alt="Swachh Bharat"
//               style={{ height: 68, width: "auto", objectFit: "contain" }}
//             />
//             <div style={{ display: "flex", gap: 9 }}>
//               {socialLinks.map((s, i) => (
//                 <a
//                   key={i}
//                   href={s.url}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   style={{
//                     background: s.bg,
//                     borderRadius: 7,
//                     width: 44,
//                     height: 44,
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
//                     textDecoration: "none",
//                     flexShrink: 0,
//                   }}
//                 >
//                   {s.content}
//                 </a>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Mobile Header */}
//       <div
//         className="hdr-mobile"
//         style={{
//           display: "none",
//           flexDirection: "column",
//           background: "#fff",
//           borderBottom: "1px solid #eee",
//           padding: "8px 10px",
//           gap: 8,
//         }}
//       >
//         <div
//           style={{
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "space-between",
//             gap: 8,
//             width: "100%",
//           }}
//         >
//           <button
//             onClick={() => navigate("home")}
//             style={{
//               background: "none",
//               border: "none",
//               cursor: "pointer",
//               padding: 0,
//               flexShrink: 0,
//               display: "flex",
//               alignItems: "center",
//             }}
//           >
//             <img
//               src={logo}
//               alt="JSS Logo"
//               style={{
//                 height: 50,
//                 width: "auto",
//                 objectFit: "contain",
//                 display: "block",
//               }}
//             />
//           </button>
//           <div
//             style={{
//               display: "flex",
//               gap: 6,
//               flexShrink: 0,
//               alignItems: "center",
//             }}
//           >
//             <button
//               type="button"
//               className="login-blink"
//               onClick={(e) => {
//                 e.preventDefault();
//                 e.stopPropagation();
//                 const newWindow = window.open(
//                   "https://frontend.jssabhiyan.com/",
//                   "_blank",
//                   "noopener,noreferrer",
//                 );
//                 if (!newWindow) {
//                   window.location.href = "https://frontend.jssabhiyan.com/";
//                 }
//               }}
//               style={{
//                 background: "#e53e3e",
//                 color: "#fff",
//                 fontWeight: 700,
//                 fontSize: 11,
//                 padding: "6px 12px",
//                 borderRadius: 4,
//                 border: "none",
//                 cursor: "pointer",
//                 display: "inline-block",
//                 whiteSpace: "nowrap",
//                 lineHeight: 1.3,
//                 letterSpacing: "0.02em",
//                 pointerEvents: "auto",
//                 userSelect: "none",
//               }}
//             >
//               LOGIN
//             </button>
//             <a
//               href={brochurePDF}
//               target="_blank"
//               rel="noopener noreferrer"
//               style={{
//                 background: GREEN,
//                 color: "#000",
//                 fontWeight: 700,
//                 fontSize: 11,
//                 padding: "6px 12px",
//                 borderRadius: 4,
//                 cursor: "pointer",
//                 textDecoration: "none",
//                 display: "inline-block",
//                 whiteSpace: "nowrap",
//                 lineHeight: 1.3,
//                 letterSpacing: "0.02em",
//               }}
//             >
//               BROUCHERS
//             </a>
//           </div>
//         </div>
//         <div
//           style={{
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "flex-end",
//             gap: 8,
//             width: "100%",
//           }}
//         >
//           <img
//             src={swachhBharat}
//             alt="Swachh Bharat"
//             style={{
//               height: 28,
//               width: "auto",
//               objectFit: "contain",
//               flexShrink: 0,
//             }}
//           />
//           <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
//             {socialLinks.map((s, i) => (
//               <a
//                 key={i}
//                 href={s.url}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 style={{
//                   background: s.bg,
//                   borderRadius: 5,
//                   width: 26,
//                   height: 26,
//                   display: "flex",
//                   alignItems: "center",
//                   justifyContent: "center",
//                   textDecoration: "none",
//                   flexShrink: 0,
//                 }}
//               >
//                 <span
//                   style={{
//                     transform: "scale(0.75)",
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
//                   }}
//                 >
//                   {s.content}
//                 </span>
//               </a>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Nav Bar */}
//       <nav
//         style={{
//           background: GREEN,
//           overflowX: "auto",
//           WebkitOverflowScrolling: "touch",
//         }}
//       >
//         <ul
//           className="nav-list"
//           style={{ display: "flex", margin: 0, padding: 0, listStyle: "none" }}
//         >
//           {navLinks.map((item, i) => (
//             <li key={i} className="nav-item">
//               <button
//                 onClick={() => navigate(item.page)}
//                 className="nav-btn"
//                 style={{
//                   display: "block",
//                   color: "#000",
//                   fontWeight: 700,
//                   letterSpacing: "0.02em",
//                   textAlign: "center",
//                   background: "transparent",
//                   border: "none",
//                   borderRight:
//                     i < navLinks.length - 1
//                       ? "1px solid rgba(255,255,255,0.2)"
//                       : "none",
//                   cursor: "pointer",
//                   whiteSpace: "nowrap",
//                   outline: "none",
//                 }}
//                 onMouseEnter={(e) =>
//                   (e.currentTarget.style.background = "transparent")
//                 }
//                 onMouseLeave={(e) =>
//                   (e.currentTarget.style.background = "transparent")
//                 }
//               >
//                 {item.label}
//               </button>
//             </li>
//           ))}
//         </ul>
//       </nav>

//       {renderPage()}
//       <FloatingButtons />

//       {/* Footer */}
//       <footer
//         style={{ background: "#304865", color: "#fff", padding: "36px 18px 0" }}
//       >
//         <div
//           className="footer-inner"
//           style={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "flex-start",
//             gap: 14,
//             padding: "0 80px 0 140px",
//           }}
//         >
//           <div style={{ flex: "1 1 0", minWidth: 0 }}>
//             <h4
//               className="ft-heading"
//               style={{
//                 fontWeight: 900,
//                 marginBottom: 18,
//                 color: "#5ecfcf",
//                 letterSpacing: "0.06em",
//               }}
//             >
//               QUICK LINKS
//             </h4>
//             <ul
//               style={{
//                 listStyle: "none",
//                 padding: 0,
//                 margin: 0,
//                 display: "flex",
//                 flexDirection: "column",
//               }}
//               className="ft-list"
//             >
//               {[
//                 { label: "About Us", page: "about" },
//                 { label: "MemberShip & Benifits", page: "membership" },
//                 { label: "View Jobs & Carrier", page: "jobs" },
//                 { label: "View Our Services", page: "services" },
//                 { label: "Our Privacy Policy", page: "home" },
//                 { label: "Refund & Cancellation", page: "home" },
//                 { label: "Terms & Condition", page: "home" },
//               ].map((l, i) => (
//                 <li key={i}>
//                   <button
//                     onClick={() => navigate(l.page)}
//                     className="ft-link"
//                     style={{
//                       color: "#ffffff",
//                       background: "none",
//                       border: "none",
//                       cursor: "pointer",
//                       textAlign: "left",
//                       padding: "2px 0",
//                       display: "block",
//                       width: "100%",
//                     }}
//                   >
//                     {l.label}
//                   </button>
//                 </li>
//               ))}
//             </ul>
//           </div>
//           <div
//             className="ft-logo-wrap"
//             style={{
//               flexShrink: 0,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//             }}
//           >
//             <img
//               src={logo1}
//               alt="JSS Logo"
//               className="ft-logo-img"
//               style={{ objectFit: "contain" }}
//             />
//           </div>
//           <div
//             style={{
//               flex: "1 1 0",
//               minWidth: 0,
//               display: "flex",
//               flexDirection: "column",
//               alignItems: "flex-end",
//             }}
//           >
//             <h4
//               className="ft-heading"
//               style={{
//                 fontWeight: 900,
//                 marginBottom: 18,
//                 color: "#5ecfcf",
//                 letterSpacing: "0.06em",
//               }}
//             >
//               CONTACT INFO
//             </h4>
//             <div
//               className="ft-contact"
//               style={{
//                 display: "flex",
//                 flexDirection: "column",
//                 alignItems: "flex-end",
//               }}
//             >
//               <div className="ft-contact-item">
//                 Helpline No. : +91-9801060798
//               </div>
//               <div className="ft-contact-item">
//                 Email : support@janarogyapariyojana.com
//               </div>
//               <button
//                 onClick={() => navigate("contacts")}
//                 className="ft-contact-link"
//                 style={{
//                   color: "#5ecfcf",
//                   background: "none",
//                   border: "none",
//                   cursor: "pointer",
//                   textAlign: "right",
//                   padding: 0,
//                   lineHeight: 1.6,
//                 }}
//               >
//                 To know our all office branch address
//                 <br />
//                 click here
//               </button>
//             </div>
//           </div>
//         </div>
//         <div
//           className="ft-copyright"
//           style={{
//             textAlign: "center",
//             color: "#ffffff",
//             borderTop: "1px solid #4a5a6c",
//             fontWeight: 700,
//           }}
//         >
//           © 2021 JSS Abhiyan. All Rights Reserved. Trademark &amp; Brands are
//           property of their respective owner.
//         </div>
//       </footer>

//       <style>{`
//         html, body, #root { margin: 0 !important; padding: 0 !important; }

//         @keyframes newBadge {
//           0%   { background: #e53e3e; }
//           25%  { background: #d97706; }
//           50%  { background: #7c3aed; }
//           75%  { background: #0369a1; }
//           100% { background: #e53e3e; }
//         }
//         @keyframes marquee-scroll { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
//         .marquee-inner { animation: marquee-scroll 30s linear infinite; }
//         .marquee-inner:hover { animation-play-state: paused; }
//         @keyframes blink-red-green {
//           0%   { background: #e53e3e; }
//           50%  { background: #0aca00; }
//           100% { background: #e53e3e; }
//         }
//         .login-blink { animation: blink-red-green 2s ease-in-out infinite; }
//         * { box-sizing: border-box; }
//         nav::-webkit-scrollbar { height: 3px; }
//         nav::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.3); border-radius: 2px; }

//         .hdr-desktop { display: flex !important; }
//         .hdr-mobile  { display: none !important; }
//         .tb-left     { display: flex !important; }
//         .tb-phone    { display: flex !important; }
//         .tb-email    { display: flex !important; }
//         .tb-search   { display: flex !important; }

//         .slider-stats-wrap { display: flex; padding: 16px 100px 16px 100px; background: #fff; }
//         .slider-area  { flex: 0 0 75%; position: relative; overflow: hidden; min-height: 500px; max-height: 680px; border-radius: 4px; }
//         .stats-area   { flex: 0 0 25%; display: grid; grid-template-columns: 1fr 1fr; border-left: 1px solid #eee; background: #fff; }
//         .stat-cell    { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 20px 8px 20px 20px; border-bottom: none; border-right: none; }
//         .stat-cell:nth-child(2), .stat-cell:nth-child(4) { border-right: none; }
//         .stat-cell:nth-child(3), .stat-cell:nth-child(4) { border-bottom: none; }

//         .nav-list { width: 100%; }
//         .nav-item  { flex: 1; }
//         .nav-btn   { width: 100%; font-size: 14px; padding: 14px 4px; color: #000 !important; }

//         .notif-cards-desktop { display: flex !important; }
//         .notif-cards-mobile  { display: none !important; }

//         .stat-num          { font-size: 22px; }
//         .stat-icon-desktop { display: flex; align-items: center; justify-content: center; }
//         .stat-icon-mobile  { display: none; }
//         .stat-label        { font-size: 13px; }

//         .body-text       { font-size: 15px; }
//         .action-btn      { font-size: 13px; }
//         .public-notice-inner { padding: 0 100px 0 140px; }
//         .pub-notice-title{ font-size: 16px; }
//         .section-heading { font-size: 15px; }
//         .cert-btn        { font-size: 15px; }
//         .accred-label    { font-size: 11px; }
//         .accred-logo     { height: 100px; }
//         .app-img { width: 31%; }
//         .intro-inner { flex-direction: row; }
//         .footer-inner  { flex-direction: row; }
//         .ft-heading    { font-size: 18px; }
//         .ft-list       { gap: 14px; }
//         .ft-link       { font-size: 16px; font-weight: 500; }
//         .ft-logo-wrap  { padding: 0 40px; }
//         .ft-logo-img   { width: 280px; height: auto; }
//         .ft-contact    { gap: 14px; }
//         .ft-contact-item { font-size: 16px; font-weight: 500; color: #ffffff; }
//         .ft-contact-link { font-size: 16px; font-weight: 500; margin-top: 6px; }
//         .ft-copyright  { font-size: 14px; padding: 16px 0; margin-top: 40px; }

//         @media (max-width: 768px) {
//           .hdr-desktop { display: none !important; }
//           .hdr-mobile  { display: flex !important; flex-direction: column !important; padding: 8px 10px !important; min-height: unset !important; gap: 8px !important; }

//           /* Mobile header logo and buttons */
//           .hdr-mobile > div:first-child { align-items: center !important; }
//           .hdr-mobile img[alt="JSS Logo"] { height: 50px !important; }
//           .hdr-mobile > div:first-child > div a { font-size: 11px !important; padding: 6px 12px !important; }
//           .hdr-mobile img[alt="Swachh Bharat"] { height: 28px !important; }
//           .hdr-mobile > div:last-child > div a { width: 26px !important; height: 26px !important; }

//           .tb-topbar { flex-wrap: nowrap !important; padding-top: 4px !important; padding-bottom: 4px !important; padding-left: 8px !important; padding-right: 8px !important; gap: 6px !important; justify-content: space-between !important; align-items: center !important; height: auto !important; min-height: 40px !important; position: relative !important; width: 100% !important; box-sizing: border-box !important; border-top: 1px solid #2a2a2a !important; border-bottom: 1px solid #ffffff !important; }
//           .tb-left   { display: flex !important; gap: 5px !important; flex-shrink: 1 !important; min-width: 0 !important; align-items: center !important; overflow: hidden !important; max-width: 45% !important; }
//           .tb-phone  { display: flex !important; font-size: 8px !important; gap: 2px !important; white-space: nowrap !important; flex-shrink: 0 !important; font-weight: 500 !important; color: #000000 !important; align-items: center !important; }
//           .tb-phone svg { width: 9px !important; height: 9px !important; stroke: black !important; fill: none !important; flex-shrink: 0 !important; }
//           .tb-email  { display: flex !important; font-size: 7px !important; gap: 2px !important; white-space: nowrap !important; flex-shrink: 1 !important; min-width: 0 !important; font-weight: 500 !important; color: #000000 !important; align-items: center !important; overflow: hidden !important; text-overflow: ellipsis !important; }
//           .tb-email svg { width: 9px !important; height: 9px !important; flex-shrink: 0 !important; stroke: black !important; fill: none !important; }
//           .tb-search { position: absolute !important; left: 50% !important; transform: translateX(-50%) !important; display: flex !important; align-items: center !important; z-index: 10 !important; }
//           .tb-search input { width: 110px !important; max-width: 110px !important; font-size: 8px !important; padding: 4px 22px 4px 7px !important; height: 24px !important; font-weight: 500 !important; border: 1px solid #000000 !important; border-radius: 4px !important; }
//           .tb-search svg { width: 11px !important; height: 11px !important; right: 5px !important; position: absolute !important; pointer-events: none !important; }
//           .tb-dl-btn { font-size: 7px !important; padding: 4px 7px !important; white-space: nowrap !important; flex-shrink: 0 !important; height: 24px !important; font-weight: 700 !important; border-radius: 4px !important; }

//           /* Slightly larger mobile screens - adjust sizes */
//           @media (min-width: 480px) and (max-width: 768px) {
//             .tb-left { max-width: 50% !important; gap: 6px !important; }
//             .tb-phone { font-size: 9px !important; gap: 3px !important; }
//             .tb-phone svg { width: 10px !important; height: 10px !important; }
//             .tb-email { font-size: 8px !important; gap: 3px !important; }
//             .tb-email svg { width: 10px !important; height: 10px !important; }
//             .tb-search input { width: 120px !important; max-width: 120px !important; font-size: 9px !important; height: 26px !important; }
//             .tb-search svg { width: 12px !important; height: 12px !important; }
//             .tb-dl-btn { font-size: 8px !important; padding: 4px 8px !important; height: 26px !important; }
//           }

//           /* Very small screens (below 360px) */
//           @media (max-width: 360px) {
//             .tb-topbar { padding-left: 4px !important; padding-right: 4px !important; gap: 4px !important; }
//             .tb-left { max-width: 40% !important; gap: 4px !important; }
//             .tb-phone { font-size: 7px !important; gap: 2px !important; }
//             .tb-phone svg { width: 8px !important; height: 8px !important; }
//             .tb-email { font-size: 6px !important; gap: 2px !important; }
//             .tb-email svg { width: 8px !important; height: 8px !important; }
//             .tb-search input { width: 85px !important; max-width: 85px !important; font-size: 7px !important; padding: 3px 18px 3px 6px !important; height: 22px !important; }
//             .tb-search svg { width: 10px !important; height: 10px !important; }
//             .tb-dl-btn { font-size: 6px !important; padding: 3px 5px !important; height: 22px !important; }
//             .hdr-mobile { padding: 6px 8px !important; gap: 6px !important; }
//             .hdr-mobile img[alt="JSS Logo"] { height: 45px !important; }
//             .hdr-mobile > div:first-child > div a { font-size: 10px !important; padding: 5px 10px !important; }
//             .hdr-mobile img[alt="Swachh Bharat"] { height: 24px !important; }
//             .hdr-mobile > div:last-child > div a { width: 24px !important; height: 24px !important; }
//             .nav-btn { font-size: 7px !important; padding: 5px 6px !important; border-radius: 5px !important; }
//           }

//           .slider-stats-wrap { display: flex !important; flex-direction: row !important; min-height: unset !important; align-items: stretch !important; justify-content: flex-start !important; padding: 0 !important; gap: 0 !important; width: 100% !important; overflow: hidden !important; }
//           .slider-area { flex: 0 0 55% !important; width: 55% !important; height: 200px !important; min-height: 200px !important; max-height: 200px !important; border-radius: 0 !important; }
//           .stats-area  { flex: 0 0 45% !important; width: 45% !important; display: grid !important; grid-template-columns: 1fr 1fr !important; border-left: 1px solid #eee !important; border-top: none !important; background: #fff !important; height: 200px !important; }
//           .stat-cell   { padding: 4px 2px !important; border-bottom: 1px solid #eee !important; border-right: 1px solid #eee !important; gap: 1px !important; align-items: center !important; justify-content: center !important; }
//           .stat-cell:nth-child(2), .stat-cell:nth-child(4) { border-right: none !important; }
//           .stat-cell:nth-child(3), .stat-cell:nth-child(4) { border-bottom: none !important; }

//           .nav-list { width: 100% !important; flex-wrap: nowrap !important; display: flex !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }
//           .nav-item  { flex: 1 1 0 !important; min-width: fit-content !important; }
//           .nav-btn   { font-size: 6px !important; padding: 6px 2px !important; width: 100% !important; text-align: center !important; letter-spacing: 0 !important; white-space: nowrap !important; color: #000 !important; font-weight: 700 !important; }

//           .notif-cards-desktop { display: none !important; }
//           /* FIX: align-items: stretch so notification and card match height on mobile */
//           .notif-cards-mobile  { display: flex !important; flex-direction: row !important; padding: 20px 14px !important; width: 100% !important; box-sizing: border-box !important; align-items: stretch !important; margin-top: 0 !important; }

//           .stat-num          { font-size: 10px !important; }
//           .stat-icon-desktop { display: none !important; }
//           .stat-icon-mobile  { display: block !important; }
//           .stat-label        { font-size: 7px !important; }

//           .notice-app-wrap { padding: 20px 0 0 !important; }
//           .notice-app-inner { padding: 0 14px !important; }
//           .action-btns-row { flex-direction: row !important; gap: 5px !important; margin-bottom: 16px !important; }
//           .action-btn { font-size: 9px !important; padding: 10px 3px !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
//           .app-imgs-row { gap: 6px !important; }
//           .app-img { width: 31% !important; }

//           .org-info-wrap    { padding: 20px 0 !important; }
//           .org-info-inner   { padding: 0 10px !important; }
//           .public-notice-wrap { padding: 20px 0 !important; }
//           .public-notice-inner { padding: 0 12px !important; }
//           .pub-notice-title { font-size: 11px !important; padding: 6px 10px !important; }

//           .body-text       { font-size: 11px; }
//           .org-text         { font-size: 8px !important; line-height: 1.9 !important; }
//           .notice-text      { font-size: 8px !important; font-weight: 400 !important; line-height: 1.4 !important; margin-bottom: 14px !important; }
//           .notice-important  { font-size: 8px !important; font-weight: 600 !important; padding: 10px 12px !important; margin-bottom: 14px !important; }
//           .section-heading { font-size: 11px; }
//           .cert-btn        { font-size: 8px !important; padding: 10px 2px !important; }
//           .accred-label    { font-size: 9px; }
//           .accred-logo     { height: 44px; }

//           .intro-inner { flex-direction: column !important; gap: 20px !important; }
//           .intro-section { padding: 20px 0 !important; }
//           .intro-container { padding: 0 14px !important; }
//           .intro-col { width: 100% !important; }
//           .intro-heading { font-size: 14px !important; margin-bottom: 12px !important; line-height: 1.4 !important; }
//           .intro-section .body-text { font-size: 12px !important; line-height: 1.7 !important; margin-bottom: 16px !important; }
//           .intro-section .read-btn { font-size: 12px !important; text-decoration: underline !important; }

//           .cert-section { padding: 16px 10px !important; }
//           .cert-btn-grid { grid-template-columns: repeat(4, 1fr) !important; gap: 4px !important; }

//           .accred-section { padding: 16px 0 !important; }
//           .accred-section > div { padding: 0 10px !important; }
//           .accred-logos   { gap: 12px !important; }

//           footer { padding: 10px 6px 0 !important; }
//           .footer-inner   { flex-direction: row !important; gap: 6px !important; align-items: flex-start !important; padding: 0 !important; }
//           .ft-heading     { font-size: 8px !important; margin-bottom: 6px !important; letter-spacing: 0.02em !important; }
//           .ft-list        { gap: 3px !important; }
//           .ft-link        { font-size: 7px !important; font-weight: 500 !important; }
//           .ft-logo-wrap   { padding: 0 4px !important; width: auto !important; justify-content: center !important; }
//           .ft-logo-img    { width: 60px !important; }
//           .ft-contact     { gap: 3px !important; align-items: flex-end !important; }
//           .ft-contact-item { font-size: 7px !important; }
//           .ft-contact-link { font-size: 7px !important; text-align: left !important; margin-top: 2px !important; }
//           .ft-copyright   { font-size: 7px !important; padding: 8px 0 !important; margin-top: 10px !important; }

//           div[style*="position: fixed"][style*="left: 20px"] a,
//           div[style*="position: fixed"][style*="right: 20px"] a {
//             width: 48px !important;
//             height: 48px !important;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { UsersRound, HandHeart, Stethoscope, Flower2, Award, BookOpen, Target } from "lucide-react";
import myGovLogo from "../assets/jss1.png";
import unicefLogo from "../assets/jss2.png";
import nitiAayogLogo from "../assets/jss3.jpeg";
import msmeLogo from "../assets/jss4.png";
import logo from "../assets/img0.png";
import swachhBharat from "../assets/Swachh.png";
import img2b from "../assets/img2b.png";
import img1 from "../assets/img1.png";
import secMainImg from "../assets/sec.png";
import secSecondaryImg from "../assets/sec1.png";
import jssaLogoImg from "../assets/logo.png";
import janArogyaFullLogo from "../assets/jan-arogya-full-logo.png";
import logo1 from "../assets/jss.png";
import cert1 from "../assets/cer1.jpeg";
import cert2 from "../assets/cer4.jpeg";
import cert3 from "../assets/cer5.jpeg";
import cert4 from "../assets/cer4.jpeg";
import cert5 from "../assets/cer5.jpeg";
import cert6 from "../assets/cer6.jpeg";
import cert7 from "../assets/cer7.jpeg";
import cert8 from "../assets/cer8.jpeg";
import cert9 from "../assets/cer9.jpeg";
import cert10 from "../assets/cer10.jpeg";
import cert11 from "../assets/cer1.jpeg";
import cert12 from "../assets/cer7.jpeg";
import cert13 from "../assets/cer9.jpeg";
import cert14 from "../assets/cer1.jpeg";
import cert15 from "../assets/cer10.jpeg";
import cardImg1 from "../assets/jss.jpeg";
import AboutPage from "../pages/Aboutpage";
// TEMP-DISABLED: membership
// import MembershipPage from "../pages/Membershippage";
import ServicesPage from "../pages/Servicespage";
import JobsPage from "../pages/Jobspage";
import NotificationsPage from "../pages/Notificationspage";
import GalleryPage from "../pages/Gallerypage";
import VerificationPage from "../pages/Verificationpage";
import ContactsPage from "../pages/Contactspage";
import PrivacyPolicy from "../pages/Policypage";
import RefundPage from "../pages/Refundpage";
import TermsPage from "../pages/Termspage";
import EnquiryPage from "../pages/Enquirypage";
import { jobPostingsAPI, scrollerAPI, notificationsAPI } from "../utils/api.js";
import brochurePDF from "../assets/broucher.pdf";
import NoticeDisplay from "../components/NoticeDisplay.jsx";
import DonationBanner from "../components/DonationBanner.jsx";
import RecentContributionsStrip from "../components/RecentContributionsStrip.jsx";
import DonationPage from "./DonationPage.jsx";
import { CampSlider } from "./Verificationpage";
import apiRequest from "../utils/api";
import fallback1 from "../assets/banner1.png";
import fallback2 from "../assets/banner2.png";
import fallback3 from "../assets/banner3.png";

const GREEN = "#0aca00";
const BLUE_TEXT = "#1a56c4";

const fallbackSlides = [
  fallback1,
  fallback2,
  fallback3,
];

const PATH_TO_PAGE = {
  "/": "home",
  "/about": "about",
  "/feeds": "feeds",
  // TEMP-DISABLED: membership
  // "/membership": "membership",
  "/services": "services",
  "/jobs": "jobs",
  "/notifications": "notifications",
  "/gallery": "gallery",
  "/verification": "verification",
  "/contacts": "contacts",
  "/privacy-policy": "privacy",
  "/refund": "refund",
  "/terms": "terms",
  "/enquiry": "enquiry",
  "/donation": "donation",
  "/donate": "donation",
};

const PAGE_TO_PATH = {
  home: "/",
  about: "/about",
  feeds: "/feeds",
  // TEMP-DISABLED: membership
  // membership: "/membership",
  services: "/services",
  jobs: "/jobs",
  notifications: "/notifications",
  gallery: "/gallery",
  verification: "/verification",
  contacts: "/contacts",
  privacy: "/privacy-policy",
  refund: "/refund",
  terms: "/terms",
  enquiry: "/enquiry",
  donation: "/donation",
};

const navLinks = [
  { label: "HOME", page: "home" },
  { label: "ABOUT US", page: "about" },
  { label: "COMMUNITY UPDATES", page: "feeds" },
  { label: "DONATE NOW", page: "donation" },
  // TEMP-DISABLED: membership
  // { label: "MEMBERSHIP & BENEFITS", page: "membership" },
  { label: "OUR SERVICES", page: "services" },
  { label: "CAREERS", page: "jobs" },
  { label: "NEWS & NOTICES", page: "notifications" },
  { label: "MEDIA GALLERY", page: "gallery" },
  // { label: "VERIFICATION", page: "verification" },
  { label: "CONTACT US", page: "contacts" },
];

/* ─── Animated Counter ─── */
function CounterNumber({ target, duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  useEffect(() => {
    started.current = false;
    setCount(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const startTime = performance.now();
          const end = parseInt(target.replace(/\D/g, ""), 10) || 0;
          const step = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * end));
            if (progress < 1) requestAnimationFrame(step);
            else setCount(end);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      if (ref.current) observer.unobserve(ref.current);
      observer.disconnect();
    };
  }, [target, duration]);
  return <span ref={ref}>{count.toLocaleString("en-IN")}</span>;
}

/* ─── Unified MarqueeBand ─── */
function MarqueeBand({ labelLine1, labelLine2, items = [], animId }) {
  const ROWS = 3;
  const rows = Array.from({ length: ROWS }, (_, i) =>
    items && items.length > i ? items[i] : null,
  );
  const getText = (item) =>
    (item && typeof item === "object" ? item.english : item) || "";
  const getLink = (item) =>
    item && typeof item === "object" ? item.link || "#" : "#";
  const getIsNew = (item) => !!(item && typeof item === "object" && item.isNew);
  const rowHeightD = 38;
  const rowHeightM = 14;
  return (
    <>
      <style>{`
        ${rows
          .map(
            (_, i) => `
          @keyframes mq-${animId}-${i}     { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
          @keyframes mq-${animId}-mob-${i} { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
          .mq-${animId}-${i}     { animation: mq-${animId}-${i}     20s linear infinite; will-change:transform; }
          .mq-${animId}-mob-${i} { animation: mq-${animId}-mob-${i} 20s linear infinite; will-change:transform; }
          .mq-${animId}-${i}:hover,
          .mq-${animId}-mob-${i}:hover { animation-play-state: paused; }
        `,
          )
          .join("")}
        .mband-desk-${animId} { display: flex; }
        .mband-mob-${animId}  { display: none; }
        @media (max-width: 768px) {
          .mband-desk-${animId} { display: none !important; }
          .mband-mob-${animId}  { display: flex !important; justify-content: center; }
        }
      `}</style>

      {/* Desktop */}
      <div
        className={`mband-desk-${animId}`}
        style={{
          background: "#f2f2f2",
          borderTop: "1px solid #ddd",
          borderBottom: "1px solid #ddd",
          minHeight: rowHeightD * ROWS,
          width: "100%",
          padding: "47px 0",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "100%",
            padding: "0 175px 0 175px",
            display: "flex",
            alignItems: "stretch",
            height: "100%",
            minHeight: rowHeightD * ROWS,
          }}
        >
          <div
            style={{
              width: 200,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "35px 6px",
              background: "#f2f2f2",
            }}
          >
            <span
              style={{
                fontWeight: 400,
                fontSize: 28,
                color: "#2d3748",
                lineHeight: 1,
                letterSpacing: "0.01em",
                display: "block",
              }}
            >
              {labelLine1}
              <br
                style={{
                  lineHeight: "0.05em",
                  display: "block",
                  margin: "8px 0",
                }}
              />
              {labelLine2}
            </span>
          </div>
          <div
            style={{
              width: 0,
              flexShrink: 0,
              borderLeft: "2px dashed #b8b8b8",
              margin: "12px 0",
            }}
          />
          <div
            style={{
              flex: 1,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 0,
            }}
          >
            {(!items || items.length === 0) ? (
              <div style={{ paddingLeft: 40, color: "#777", fontSize: 15, fontStyle: "italic", fontWeight: 500 }}>
                No latest updates available at the moment.
              </div>
            ) : (
              rows.map((item, i) => (
                <div
                  key={i}
                  style={{
                    height: rowHeightD,
                    background: "#f2f2f2",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    marginBottom: "-2px",
                  }}
                >
                  {item ? (
                    <div
                      className={`mq-${animId}-${i}`}
                      style={{
                        whiteSpace: "nowrap",
                        display: "inline-block",
                        paddingLeft: 40,
                      }}
                    >
                      {[0, 1].map((copy) => (
                        <a
                          key={copy}
                          href={getLink(item)}
                          style={{
                            display: "inline-block",
                            color: "#1a4fa0",
                            fontWeight: 600,
                            fontSize: 15,
                            textDecoration: "underline",
                            textUnderlineOffset: 3,
                            whiteSpace: "nowrap",
                            paddingRight: 80,
                          }}
                        >
                          {getText(item)}
                          {getIsNew(item) && (
                            <span
                              style={{
                                marginLeft: 6,
                                background: "#e53e3e",
                                color: "#fff",
                                fontSize: 10,
                                fontWeight: 900,
                                padding: "1px 5px",
                                borderRadius: 3,
                                verticalAlign: "middle",
                              }}
                            >
                              NEW
                            </span>
                          )}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <span
                      style={{ paddingLeft: 40, color: "#ccc", fontSize: 14 }}
                    >
                      —
                    </span>
                  )}

                </div>
              )))}
          </div>
        </div>
      </div>

      {/* Mobile */}
      <div
        className={`mband-mob-${animId}`}
        style={{
          background: "#f2f2f2",
          borderTop: "1px solid #ddd",
          borderBottom: "1px solid #ddd",
          padding: "6px 0",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            width: "80%",
            minHeight: rowHeightM * ROWS,
          }}
        >
          <div
            style={{
              flexShrink: 0,
              width: 44,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "4px 3px",
              background: "#f2f2f2",
            }}
          >
            <span
              style={{
                fontWeight: 600,
                fontSize: 7,
                color: "#2d3748",
                lineHeight: 1.2,
                textAlign: "center",
                display: "block",
              }}
            >
              {labelLine1}
              <br />
              {labelLine2}
            </span>
          </div>
          <div
            style={{
              width: 0,
              flexShrink: 0,
              borderLeft: "2px dashed #b8b8b8",
              margin: "4px 0",
            }}
          />
          <div
            style={{
              flex: 1,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 0,
            }}
          >
            {(!items || items.length === 0) ? (
              <div style={{ paddingLeft: 6, color: "#777", fontSize: 10, fontStyle: "italic", fontWeight: 500 }}>
                No latest updates available.
              </div>
            ) : (
              rows.map((item, i) => (
                <div
                  key={i}
                  style={{
                    height: rowHeightM,
                    background: "#f2f2f2",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    marginBottom: "-1px",
                  }}
                >
                  {item ? (
                    <div
                      className={`mq-${animId}-mob-${i}`}
                      style={{
                        whiteSpace: "nowrap",
                        display: "inline-block",
                        paddingLeft: 6,
                      }}
                    >
                      {[0, 1].map((copy) => (
                        <a
                          key={copy}
                          href={getLink(item)}
                          style={{
                            display: "inline-block",
                            color: "#1a4fa0",
                            fontWeight: 600,
                            fontSize: 9,
                            textDecoration: "underline",
                            textUnderlineOffset: 2,
                            whiteSpace: "nowrap",
                            paddingRight: 40,
                          }}
                        >
                          {getText(item)}
                          {getIsNew(item) && (
                            <span
                              style={{
                                marginLeft: 3,
                                background: "#e53e3e",
                                color: "#fff",
                                fontSize: 6,
                                fontWeight: 900,
                                padding: "1px 3px",
                                borderRadius: 2,
                                verticalAlign: "middle",
                              }}
                            >
                              NEW
                            </span>
                          )}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <span style={{ paddingLeft: 6, color: "#ccc", fontSize: 8 }}>
                      —
                    </span>
                  )}

                </div>
              )))}
          </div>
        </div>
      </div>
    </>
  );
}

function VacanciesBand({ items = [] }) {
  const [isDeskPaused, setIsDeskPaused] = useState(false);

  const uniqueItems = [];
  const seenIds = new Set();
  for (const item of items || []) {
    const id = item && typeof item === "object" ? (item.id || item._id || item.link) : item;
    if (id && seenIds.has(id)) continue;
    if (id) seenIds.add(id);
    uniqueItems.push(item);
  }

  if (uniqueItems.length === 0) return null;

  const getEnglishPostName = (item) => {
    const raw =
      item && typeof item === "object"
        ? item.post !== undefined
          ? item.post?.en
          : item.english
        : item;
    const val = raw ? String(raw).trim() : "";
    return val || "Not specified";
  };

  const formatLastDate = (raw) => {
    const val = raw ? String(raw).trim() : "";
    if (!val) return "Not specified";

    if (/^\d{2}-\d{2}-\d{4}$/.test(val)) return val;

    const ymd = val.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
    if (ymd) return `${ymd[3]}-${ymd[2]}-${ymd[1]}`;

    const dmy = val.match(/^(\d{2})[/\.](\d{2})[/\.](\d{4})$/);
    if (dmy) return `${dmy[1]}-${dmy[2]}-${dmy[3]}`;

    const ymdSlash = val.match(/^(\d{4})[/\.](\d{2})[/\.](\d{2})$/);
    if (ymdSlash) return `${ymdSlash[3]}-${ymdSlash[2]}-${ymdSlash[1]}`;

    return val;
  };

  const getAdvtNo = (item) =>
    item && typeof item === "object" && item.advtNo ? String(item.advtNo).trim() : "";
  const getLink = (item) =>
    item && typeof item === "object" ? item.link || "#" : "#";

  const shouldAnimate = uniqueItems.length > 1;

  const getMobileBilingualPostName = (item) => {
    const enRaw =
      item && typeof item === "object"
        ? item.post !== undefined
          ? item.post?.en
          : item.english
        : item;
    const hiRaw =
      item && typeof item === "object"
        ? item.post?.hi || item.hindi
        : "";

    const en = enRaw ? String(enRaw).trim() : "";
    const hi = hiRaw ? String(hiRaw).trim() : "";

    if (!en && !hi) return "Not specified";
    if (!hi || en.toLowerCase() === hi.toLowerCase() || en.includes(hi)) {
      return en || hi;
    }
    if (!en) return hi;
    return `${en} / ${hi}`;
  };

  const renderCard = (item, isMobile = false, isClone = false) => {
    const advtNo = getAdvtNo(item);
    const postName = getEnglishPostName(item);
    const lastDateText = formatLastDate(item?.lastDate);

    if (isMobile) {
      const mobilePostName = getMobileBilingualPostName(item);
      const mobileLabel = advtNo ? `${advtNo} – ${mobilePostName}` : mobilePostName;
      return (
        <a
          href={getLink(item)}
          tabIndex={isClone ? -1 : undefined}
          className="vac-row-text-mob"
        >
          {mobileLabel}
        </a>
      );
    }

    return (
      <a
        href={getLink(item)}
        tabIndex={isClone ? -1 : undefined}
        className="vac-row-card"
      >
        {advtNo && (
          <>
            <span className="vac-advt-text">{advtNo}</span>
            <span className="vac-desk-dash" aria-hidden="true">—</span>
          </>
        )}
        <span className="vac-row-title">
          {getMobileBilingualPostName(item)}
        </span>
        <span className="vac-desk-pipe" aria-hidden="true">|</span>
        <span className="vac-row-date">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#15803d"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span className="vac-row-date-label">Last Date:</span>
          <span className="vac-row-date-val">{lastDateText}</span>
        </span>
        <span className="vac-view-btn">
          <span>View Details</span>
          <span className="vac-view-arrow" aria-hidden="true">→</span>
        </span>
      </a>
    );
  };

  const renderVacancyRow = (item, key, isMobile = false) => {
    const deskPauseProps =
      !isMobile && shouldAnimate
        ? {
          style: { animationPlayState: isDeskPaused ? "paused" : "running" },
          onMouseEnter: () => setIsDeskPaused(true),
          onMouseDown: () => setIsDeskPaused(true),
          onFocus: () => setIsDeskPaused(true),
          onBlur: () => setIsDeskPaused(false),
        }
        : undefined;

    const content = !shouldAnimate ? (
      <div className="vac-row-copy vac-row-copy--static">
        {renderCard(item, isMobile, false)}
      </div>
    ) : (
      <div className="vac-row-track" {...(deskPauseProps || {})}>
        <div className="vac-row-copy">
          {renderCard(item, isMobile, false)}
        </div>
        <div className="vac-row-copy vac-row-copy--clone" aria-hidden="true">
          {renderCard(item, isMobile, true)}
        </div>
      </div>
    );

    if (isMobile) {
      return (
        <div key={key} className="vac-row-mob-wrap">
          {content}
        </div>
      );
    }

    return (
      <div key={key} className="vac-row-desk-wrap">
        {content}
      </div>
    );
  };

  return (
    <>
      <style>{`
        .vacancies-band-desk { display: flex !important; }
        .vacancies-band-mob  { display: none !important; }

        .vac-anim-viewport {
          width: 100%;
          max-width: 1400px;
          container-type: inline-size;
          margin: 0 auto;
          padding: 0 28px;
          box-sizing: border-box;
          overflow: hidden;
        }

        .vac-anim-viewport .vac-rows-list {
          gap: 0;
        }

        .vac-row-desk-wrap {
          width: 100%;
          overflow: hidden;
          border-bottom: 1px solid #cce3cc;
        }

        .vac-row-desk-wrap:last-child {
          border-bottom: none;
        }

        .vac-anim-viewport .vac-row-track {
          width: max-content;
        }

        .vac-anim-viewport .vac-row-copy {
          width: auto;
          flex: 0 0 auto;
          padding-right: 110px;
          box-sizing: border-box;
        }

        .vac-anim-viewport .vac-row-copy--static {
          width: 100%;
          display: flex;
          justify-content: center;
          padding-right: 0;
        }

        .vac-anim-viewport--mob {
          width: 100%;
          container-type: inline-size;
          padding: 0 12px;
          box-sizing: border-box;
          overflow: hidden;
        }

        .vac-anim-viewport--mob .vac-rows-list {
          gap: 0;
        }

        .vac-row-mob-wrap {
          width: 100%;
          overflow: hidden;
          border-bottom: 1px solid #cce3cc;
        }

        .vac-row-mob-wrap:last-child {
          border-bottom: none;
        }

        .vac-anim-viewport--mob .vac-row-track {
          width: max-content;
        }

        .vac-anim-viewport--mob .vac-row-copy {
          width: auto;
          min-width: 100cqw;
          flex: 0 0 auto;
          padding-right: 24px;
        }

        .vac-anim-viewport--mob .vac-row-copy--static {
          min-width: 100%;
          padding-right: 0;
        }

        .vac-rows-list {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        @keyframes vacRowMarquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .vac-row-track {
          display: flex;
          width: 200%;
          animation: vacRowMarquee 32s linear infinite;
          will-change: transform;
        }

        .vac-row-copy {
          width: 50%;
          flex: 0 0 50%;
          padding-right: 16px;
          box-sizing: border-box;
        }

        .vac-row-copy--static {
          width: 100%;
          flex: 1 1 100%;
          padding-right: 0;
        }

        .vac-row-card {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          width: 100%;
          box-sizing: border-box;
          background: transparent;
          border: none;
          border-radius: 0;
          padding: 7px 4px;
          box-shadow: none;
          text-decoration: none;
          cursor: pointer;
          white-space: nowrap;
        }

        .vac-row-card:hover .vac-row-title {
          color: #077000;
        }

        .vac-row-card {
          display: inline-flex;
          align-items: center;
          flex-shrink: 0;
          gap: 14px;
          width: max-content;
          box-sizing: border-box;
          background: transparent;
          border: none;
          border-radius: 0;
          padding: 6px 4px;
          box-shadow: none;
          text-decoration: none;
          cursor: pointer;
          white-space: nowrap;
        }

        .vac-row-card:hover .vac-row-title {
          color: #077000;
        }

        .vac-advt-text {
          flex: none;
          color: #077000;
          font-size: 13.5px;
          font-weight: 700;
          letter-spacing: 0.01em;
          white-space: nowrap;
        }

        .vac-desk-dash {
          flex: none;
          color: #15803d;
          font-weight: 700;
        }

        .vac-desk-pipe {
          flex: none;
          color: #94c794;
          font-weight: 500;
          font-size: 13px;
        }

        .vac-row-title {
          flex: none;
          margin-left: 0;
          color: #14532d;
          font-size: 14.5px;
          font-weight: 600;
          line-height: 1.3;
          white-space: nowrap;
          transition: color 0.18s ease;
        }

        .vac-row-date {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          flex: none;
          margin-left: 0;
          margin-right: 0;
          font-size: 13px;
          white-space: nowrap;
        }

        .vac-row-date-label {
          color: #166534;
          font-weight: 500;
        }

        .vac-row-date-val {
          color: #077000;
          font-weight: 700;
        }

        .vac-view-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: none;
          width: fit-content;
          gap: 5px;
          padding: 6px 13px;
          border-radius: 999px;
          background: #077000;
          color: #ffffff;
          font-size: 12.5px;
          font-weight: 700;
          line-height: 1.15;
          white-space: nowrap;
          box-shadow: 0 1px 3px rgba(7, 112, 0, 0.16);
          transition: background-color 0.2s ease, box-shadow 0.2s ease;
        }

        .vac-view-arrow {
          display: inline-block;
          transition: transform 0.2s ease;
        }

        .vac-row-card:hover .vac-view-btn {
          background: #055a00;
          box-shadow: 0 3px 10px rgba(7, 112, 0, 0.26);
        }

        .vac-row-card:hover .vac-view-arrow {
          transform: translateX(3px);
        }

        @media (max-width: 1023px) {
          .vac-anim-viewport {
            padding: 0 20px;
          }
          .vac-row-card {
            padding: 6px 2px;
            gap: 12px;
          }
          .vac-row-date {
            margin-left: 0;
            margin-right: 0;
          }
        }

        .vac-row-text-mob {
          display: inline-flex;
          align-items: center;
          width: 100%;
          padding: 7px 2px;
          color: #077000;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.35;
          white-space: nowrap;
          text-decoration: none;
          background: transparent;
          border: none;
          border-radius: 0;
          box-shadow: none;
          cursor: pointer;
          box-sizing: border-box;
        }

        .vac-row-text-mob:active {
          color: #055a00;
          text-decoration: underline;
        }

        @media (max-width: 359px) {
          .vac-row-text-mob {
            font-size: 12px;
            padding: 6px 2px;
          }
        }

        @media (max-width: 767px) {
          .vacancies-band-desk { display: none !important; }
          .vacancies-band-mob  { display: flex !important; }
          .vac-row-track       { animation-duration: 25.6s; }
        }

        @media (prefers-reduced-motion: reduce) {
          .vac-row-card,
          .vac-view-btn,
          .vac-view-arrow {
            transition: none !important;
          }
          .vac-row-track {
            animation: none !important;
            width: 100% !important;
            transform: none !important;
          }
          .vac-row-copy {
            width: 100% !important;
            flex: 1 1 100% !important;
            padding-right: 0 !important;
          }
          .vac-row-copy--clone {
            display: none !important;
          }
        }
      `}</style>

      {/* Desktop Vacancies Section */}
      <div
        className="vacancies-band-desk"
        style={{
          background: "linear-gradient(180deg, #f7faf7 0%, #edf5ed 100%)",
          borderTop: "1px solid #dce8dc",
          borderBottom: "1px solid #dce8dc",
          width: "100%",
          padding: "24px 0 22px 0",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Centered Heading */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            marginBottom: 16,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 14px",
              background: "#ffffff",
              border: "1px solid rgba(7, 112, 0, 0.22)",
              borderRadius: 20,
              boxShadow: "0 1px 3px rgba(0, 0, 0, 0.04)",
              marginBottom: 6,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#077000",
                display: "inline-block",
                boxShadow: "0 0 0 2px rgba(7, 112, 0, 0.2)",
              }}
            />
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: "#077000",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              Careers & Jobs
            </span>
          </div>
          <h2
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: "#077000",
              lineHeight: 1.2,
              letterSpacing: "0.03em",
              textTransform: "uppercase",
              fontFamily: "'Inter', system-ui, sans-serif",
              margin: 0,
            }}
          >
            Latest Vacancies
          </h2>
        </div>

        {/* Dedicated Single Animation Viewport */}
        <div
          className="vac-anim-viewport"
          onMouseLeave={shouldAnimate ? () => setIsDeskPaused(false) : undefined}
          onMouseUp={shouldAnimate ? () => setIsDeskPaused(false) : undefined}
        >
          <div className="vac-rows-list">
            {uniqueItems.map((item, idx) =>
              renderVacancyRow(item, item?.id || item?._id || idx, false)
            )}
          </div>
        </div>
      </div>

      {/* Mobile Vacancies Section */}
      <div
        className="vacancies-band-mob"
        style={{
          background: "linear-gradient(180deg, #f7faf7 0%, #edf5ed 100%)",
          borderTop: "1px solid #dce8dc",
          borderBottom: "1px solid #dce8dc",
          padding: "16px 0 14px 0",
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Mobile Centered Heading */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            marginBottom: 12,
            padding: "0 10px",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "2px 10px",
              background: "#ffffff",
              border: "1px solid rgba(7, 112, 0, 0.22)",
              borderRadius: 12,
              marginBottom: 4,
            }}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: "50%",
                background: "#077000",
                display: "inline-block",
              }}
            />
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 800,
                color: "#077000",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              Careers & Jobs
            </span>
          </div>
          <h2
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: "#077000",
              lineHeight: 1.2,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              fontFamily: "'Inter', system-ui, sans-serif",
              margin: 0,
            }}
          >
            Latest Vacancies
          </h2>
        </div>

        {/* Mobile Dedicated Single Animation Viewport */}
        <div className="vac-anim-viewport--mob">
          <div className="vac-rows-list">
            {uniqueItems.map((item, idx) =>
              renderVacancyRow(item, `mob-${item?.id || item?._id || idx}`, true)
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function ResultsBand({ items = [] }) {
  if (!items || items.length === 0) return null;

  return (
    <MarqueeBand
      labelLine1="Latest"
      labelLine2="Results"
      items={items}
      animId="res"
    />
  );
}

/* ─── Vertical Notification Ticker ─── */
function NotificationTicker({
  notifications = [],
  onSeeMore,
  isMobile = false,
}) {
  const fs = isMobile ? 11 : 13;
  const pad = isMobile ? "9px 11px" : "11px 14px";
  const height = isMobile ? 130 : 200;

  const tickerRef = useRef(null);
  const innerRef = useRef(null);
  const animRef = useRef(null);
  const posRef = useRef(0);
  const [canScroll, setCanScroll] = useState(false);

  // Decide whether content actually overflows. If not, don't animate (prevents "jitter" and avoids
  // looking like items are repeating).
  useEffect(() => {
    const inner = innerRef.current;
    if (!inner || notifications.length === 0) {
      setCanScroll(false);
      return;
    }
    // Measure after paint
    const id = requestAnimationFrame(() => {
      const contentH = inner.scrollHeight;
      setCanScroll(contentH > height);
    });
    return () => cancelAnimationFrame(id);
  }, [notifications, isMobile, height]);

  useEffect(() => {
    const ticker = tickerRef.current;
    const inner = innerRef.current;
    // Animate only when we have enough content to scroll. Single pass from bottom → top, then stop.
    if (!ticker || !inner || notifications.length === 0 || !canScroll) return;
    posRef.current = 0;
    inner.style.transform = "translateY(0px)";
    const SPEED = isMobile ? 0.4 : 0.5;
    const maxScroll = Math.max(0, inner.scrollHeight - height);
    if (maxScroll <= 0) return;
    const tick = () => {
      posRef.current += SPEED;
      if (posRef.current >= maxScroll) {
        posRef.current = maxScroll;
        inner.style.transform = `translateY(-${posRef.current}px)`;
        cancelAnimationFrame(animRef.current);
        return;
      }
      inner.style.transform = `translateY(-${posRef.current}px)`;
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    const pause = () => cancelAnimationFrame(animRef.current);
    const resume = () => {
      // If we've already finished the one-pass scroll, don't restart it.
      if (posRef.current >= maxScroll) return;
      animRef.current = requestAnimationFrame(tick);
    };
    ticker.addEventListener("mouseenter", pause);
    ticker.addEventListener("mouseleave", resume);
    return () => {
      cancelAnimationFrame(animRef.current);
      ticker.removeEventListener("mouseenter", pause);
      ticker.removeEventListener("mouseleave", resume);
    };
  }, [notifications, isMobile, canScroll, height]);

  const cards = notifications.slice(0, 8).map((n, i) => {
    const commonStyle = {
      display: "flex",
      alignItems: "flex-start",
      gap: 12,
      color: "#1e293b",
      fontWeight: 600,
      fontSize: fs,
      padding: isMobile ? "11px 12px" : "14px 20px",
      lineHeight: 1.6,
      textDecoration: "none",
      borderBottom: "1px solid #f1f5f9",
      flexShrink: 0,
      background: "#fff",
      borderTop: "none",
      borderLeft: "3px solid transparent",
      borderRight: "none",
      textAlign: "left",
      width: "100%",
      cursor: "pointer",
      transition: "all 0.2s ease"
    };

    const content = (
      <>
        <div style={{ flexShrink: 0, marginTop: 2, display: "flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, borderRadius: "50%", background: "#dcfce7", border: "1px solid #86efac" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </div>
        <span style={{ flex: 1, paddingRight: 8, color: "#1e293b", fontSize: fs, lineHeight: 1.5 }}>{n.title}</span>
        <span
          style={{
            display: "inline-block",
            fontSize: isMobile ? 8.5 : 9.5,
            fontWeight: 800,
            padding: "2px 7px",
            borderRadius: 4,
            verticalAlign: "middle",
            animation: "newBadge 1.5s infinite",
            background: "#dc2626",
            color: "#fff",
            letterSpacing: "0.04em",
            flexShrink: 0,
            boxShadow: "0 2px 6px rgba(220,38,38,0.25)",
          }}
        >
          NEW
        </span>
      </>
    );

    // If URL exists, open it in a new tab; otherwise route to the notifications page.
    if (n.url) {
      return (
        <a
          key={i}
          href={n.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...commonStyle, width: "auto", cursor: "pointer", display: "flex" }}
          className="notif-item-hover"
        >
          {content}
        </a>
      );
    }

    return (
      <button
        key={i}
        type="button"
        style={commonStyle}
        className="notif-item-hover"
        onClick={() => onSeeMore && onSeeMore()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && onSeeMore) onSeeMore();
        }}
      >
        {content}
      </button>
    );
  });

  return (
    <div
      style={{
        flex: 1,
        height: "100%",
        borderRadius: 12,
        border: "1.5px solid #dcfce7",
        background: "#fff",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        boxShadow: "0 8px 24px -4px rgba(22, 163, 74, 0.08), 0 4px 12px -2px rgba(0,0,0,0.04)"
      }}
    >
      <style>{`
        .notif-item-hover:hover { background: #f0fdf4 !important; border-left-color: #16a34a !important; }
        .notif-viewall-btn:hover { background: rgba(255,255,255,0.3) !important; transform: translateX(2px); }
      `}</style>
      <div
        style={{
          background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)",
          padding: isMobile ? "10px 14px" : "14px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          borderBottom: "2px solid #166534",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <div style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={isMobile ? 18 : 22} height={isMobile ? 18 : 22} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
            <span
              style={{
                position: "absolute",
                top: -1,
                right: -1,
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#ef4444",
                boxShadow: "0 0 0 2px #fff",
              }}
            />
          </div>
          <div>
            <h2
              style={{
                color: "#fff",
                fontWeight: 800,
                fontSize: isMobile ? 13 : 17,
                margin: 0,
                letterSpacing: "0.01em",
                lineHeight: 1.2,
              }}
            >
              Latest Notifications
            </h2>
            <div
              style={{
                color: "#dcfce7",
                fontSize: isMobile ? 9 : 11,
                fontWeight: 600,
                letterSpacing: "0.02em",
                marginTop: 2,
              }}
            >
              महत्वपूर्ण सूचनाएं एवं सूचना पटल
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSeeMore && onSeeMore()}
          style={{
            background: "rgba(255,255,255,0.18)",
            border: "1px solid rgba(255,255,255,0.4)",
            color: "#fff",
            borderRadius: 6,
            padding: isMobile ? "4px 8px" : "6px 12px",
            fontSize: isMobile ? 10 : 11.5,
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            whiteSpace: "nowrap",
            flexShrink: 0,
            transition: "all 0.2s",
          }}
          className="notif-viewall-btn"
          title="View all notifications"
        >
          <span>View All</span>
          <span style={{ fontSize: isMobile ? 10 : 12 }}>➔</span>
        </button>
      </div>
      {notifications.length === 0 ? (
        <div
          style={{
            color: "#64748b",
            fontSize: isMobile ? 12 : 14,
            padding: isMobile ? "20px" : "40px 20px",
            textAlign: "center",
            fontWeight: 500,
            fontStyle: "italic",
            background: "#fff",
          }}
        >
          No new notifications available at the moment.
        </div>
      ) : (
        <div
          ref={tickerRef}
          style={{
            height: height,
            overflow: "hidden",
            flex: 1,
            cursor: "pointer",
            background: "#fff"
          }}
        >
          <div ref={innerRef} style={{ willChange: "transform" }}>
            {cards}
          </div>
        </div>
      )}
    </div>
  );
}

function dedupeNotifications(items) {
  const arr = Array.isArray(items) ? items : [];
  const seen = new Set();
  const out = [];
  for (const n of arr) {
    const key =
      n?._id ||
      `${n?.title || ""}__${n?.notificationDate || ""}__${n?.notificationTime || ""}__${n?.url || ""}`;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(n);
  }
  return out;
}

/* ─── Cert Slider ─── */
function CertSlider() {
  const [current, setCurrent] = useState(0);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const onResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Preserved original certificate data source (all assets kept safe for future use)
  const allCertImages = [
    { src: cert1, alt: "Certificate 1" },
    { src: cert2, alt: "Certificate 2" },
    { src: cert3, alt: "Certificate 3" },
    { src: cert4, alt: "Certificate 4" },
    { src: cert5, alt: "Certificate 5" },
    { src: cert6, alt: "Certificate 6" },
    { src: cert7, alt: "Certificate 7" },
    { src: cert8, alt: "Certificate 8" },
    { src: cert9, alt: "Certificate 9" },
    { src: cert10, alt: "Certificate 10" },
    { src: cert11, alt: "Certificate 11" },
    { src: cert12, alt: "Certificate 12" },
    { src: cert13, alt: "Certificate 13" },
    { src: cert14, alt: "Certificate 14" },
    { src: cert15, alt: "Certificate 15" },
  ];

  // Temporary display toggle: set to false to hide old certificates from UI
  const SHOW_OLD_CERTIFICATES = false;
  const certImages = SHOW_OLD_CERTIFICATES ? allCertImages : [];

  // Dynamic responsive count: 1 on mobile, 2 on tablet, 4 on desktop
  const getVisibleCount = (width) => {
    if (width <= 640) return 1;
    if (width <= 1024) return 2;
    return 4;
  };

  const visibleCount = getVisibleCount(windowWidth);
  const isMobile = windowWidth <= 640;
  const isTablet = windowWidth > 640 && windowWidth <= 1024;
  const cardHeight = isMobile ? 220 : (isTablet ? 230 : 240);
  const maxSlide = Math.max(0, certImages.length - visibleCount);

  // Keep original autoplay behavior & 2500ms timing
  useEffect(() => {
    if (isPaused || maxSlide <= 0) return;
    const t = setInterval(() => {
      setCurrent((c) => (c >= maxSlide ? 0 : c + 1));
    }, 2500);
    return () => clearInterval(t);
  }, [maxSlide, isPaused]);

  return (
    <div
      className="cert-showcase-container"
      style={{
        margin: certImages.length > 0 ? "0 auto 28px" : "0 auto 16px",
        position: "relative",
      }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <style>{`
        .cert-nav-btn {
          position: absolute;
          top: calc(50% + 20px);
          transform: translateY(-50%);
          background: #ffffff;
          border-radius: 50%;
          border: 2px solid #15803D;
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #15803D;
          box-shadow: 0 4px 14px rgba(21, 128, 61, 0.16);
          transition: all 0.25s ease;
          z-index: 5;
          padding: 0;
        }
        .cert-nav-btn:hover {
          background: #15803D;
          color: #ffffff;
          box-shadow: 0 6px 18px rgba(21, 128, 61, 0.3);
          transform: translateY(-50%) scale(1.06);
        }
        .cert-nav-btn:active {
          transform: translateY(-50%) scale(0.96);
        }
        .cert-card-wrap {
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
        }
        .cert-card-wrap:hover {
          box-shadow: 0 8px 24px rgba(21, 128, 61, 0.18) !important;
          border-color: #15803D !important;
          transform: translateY(-2px);
        }
        @media (max-width: 640px) {
          .cert-nav-btn {
            width: 34px !important;
            height: 34px !important;
            top: calc(50% + 15px) !important;
          }
        }
      `}</style>

      {/* ── 1. Centered Section Heading ── */}
      <div
        className="cert-header-center"
        style={{
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: certImages.length > 0 ? (isMobile ? 18 : 28) : (isMobile ? 16 : 24),
        }}
      >
        <h2
          style={{
            fontSize: isMobile ? 20 : 28,
            fontWeight: 900,
            color: "#14532D",
            letterSpacing: "0.03em",
            textTransform: "uppercase",
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            margin: 0,
            lineHeight: 1.25,
          }}
        >
          OUR CERTIFICATES &amp; ACHIEVEMENTS
        </h2>

        <div
          style={{
            fontSize: isMobile ? 14 : 17,
            fontWeight: 700,
            color: "#15803D",
            marginTop: 4,
            fontFamily: "'Inter', system-ui, sans-serif",
          }}
        >
          हमारे प्रमाण पत्र एवं उपलब्धियाँ
        </div>

        <p
          style={{
            fontSize: isMobile ? 12 : 14,
            color: "#4b5563",
            margin: "6px 0 12px",
            maxWidth: 620,
            lineHeight: 1.5,
            fontWeight: 500,
          }}
        >
          Recognitions, certifications and achievements that reflect our journey.
        </p>

        {/* Subtle Green Accent Line */}
        <div
          style={{
            width: 72,
            height: 3,
            background: "linear-gradient(90deg, transparent, #15803D, transparent)",
            borderRadius: 2,
          }}
        />
      </div>

      {/* ── 2. Carousel Wrapper with Side Padding for Controls ── */}
      {certImages.length > 0 && (
        <div
          style={{
            position: "relative",
            padding: isMobile ? "0 40px" : "0 48px",
          }}
        >
          <div style={{ overflow: "hidden", borderRadius: isMobile ? 8 : 12 }}>
            <div
              style={{
                display: "flex",
                gap: isMobile ? 0 : (isTablet ? 12 : 16),
                transform: `translateX(-${current * (100 / visibleCount)}%)`,
                transition: "transform 0.45s ease",
              }}
            >
              {certImages.map((img, i) => {
                const isActive = i >= current && i < current + visibleCount;
                return (
                  <div
                    key={i}
                    className="cert-card-wrap"
                    style={{
                      flexShrink: 0,
                      width: isMobile
                        ? "100%"
                        : `calc(${100 / visibleCount}% - ${((visibleCount - 1) * (isTablet ? 12 : 16)) / visibleCount}px)`,
                      height: cardHeight,
                      background: "#ffffff",
                      borderRadius: isMobile ? 8 : 12,
                      border: isActive ? "1.5px solid #15803D" : "1.5px solid #e5e7eb",
                      boxShadow: isActive
                        ? "0 6px 20px rgba(21, 128, 61, 0.12)"
                        : "0 2px 8px rgba(0, 0, 0, 0.04)",
                      padding: isMobile ? 8 : 12,
                      boxSizing: "border-box",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      opacity: isActive ? 1 : 0.85,
                    }}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        display: "block",
                        borderRadius: isMobile ? 4 : 6,
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── 3. Navigation Controls (Modern Circular Arrows) ── */}
          <button
            onClick={() => setCurrent((c) => (c <= 0 ? maxSlide : c - 1))}
            className="cert-nav-btn"
            style={{ left: 0 }}
            aria-label="Previous Certificate"
            title="Previous"
          >
            <svg
              width={isMobile ? "18" : "22"}
              height={isMobile ? "18" : "22"}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>

          <button
            onClick={() => setCurrent((c) => (c >= maxSlide ? 0 : c + 1))}
            className="cert-nav-btn"
            style={{ right: 0 }}
            aria-label="Next Certificate"
            title="Next"
          >
            <svg
              width={isMobile ? "18" : "22"}
              height={isMobile ? "18" : "22"}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        </div>
      )}

      {/* ── 4. Pagination Dots ── */}
      {certImages.length > visibleCount && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: isMobile ? 5 : 8,
            marginTop: isMobile ? 12 : 20,
          }}
        >
          {Array.from({ length: maxSlide + 1 }, (_, i) => {
            const isActive = i === current;
            return (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                aria-label={`Go to slide ${i + 1}`}
                style={{
                  width: isActive ? (isMobile ? 18 : 26) : (isMobile ? 6 : 8),
                  height: isMobile ? 6 : 8,
                  borderRadius: isActive ? 4 : "50%",
                  border: "none",
                  cursor: "pointer",
                  background: isActive ? "#15803D" : "#d1d5db",
                  boxShadow: isActive ? "0 2px 6px rgba(21, 128, 61, 0.3)" : "none",
                  padding: 0,
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

const PersonIcon = ({ color = "#1a1a1a", size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 46 46" fill={color}>
    <circle cx="23" cy="14" r="9" />
    <ellipse cx="23" cy="36" rx="14" ry="9" />
  </svg>
);

const DoctorIcon = ({ size = 36, color = "#dc2626" }) => (
  <svg width={size} height={size} viewBox="0 0 46 46" fill={color}>
    <circle cx="23" cy="11" r="8" />
    <path d="M9 46 Q9 29 23 29 Q37 29 37 46Z" />
    <circle cx="31" cy="39" r="4" fill="none" stroke={color} strokeWidth="2" />
    <path d="M27 35 Q25 25 21 23" fill="none" stroke={color} strokeWidth="2" />
  </svg>
);

const YogaIcon = ({ size = 36, color = "#f97316" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 46 46"
    fill="none"
    stroke={color}
    strokeWidth="2.2"
    strokeLinecap="round"
  >
    <circle cx="23" cy="9" r="5" fill={color} stroke="none" />
    <line x1="23" y1="14" x2="23" y2="27" />
    <line x1="23" y1="19" x2="8" y2="25" />
    <line x1="23" y1="19" x2="38" y2="25" />
    <line x1="23" y1="27" x2="15" y2="38" />
    <line x1="23" y1="27" x2="31" y2="38" />
    <line x1="15" y1="38" x2="25" y2="33" />
    <line x1="31" y1="38" x2="21" y2="33" />
  </svg>
);

/* ─── Floating Buttons ─── */
function FloatingButtons() {
  const { landingConfig } = useLandingConfig();
  const phoneNumber = landingConfig?.floatingIcon?.phone || "9801060798";
  const whatsappNumber = landingConfig?.floatingIcon?.whatsapp || "919801060798";
  const phoneWrapRef = useRef(null);
  const whatsappWrapRef = useRef(null);

  useEffect(() => {
    let rafId = null;

    const updatePosition = () => {
      rafId = null;
      const phoneEl = phoneWrapRef.current;
      const waEl = whatsappWrapRef.current;
      if (!phoneEl && !waEl) return;

      if (window.innerWidth > 767) {
        if (phoneEl) phoneEl.style.transform = "";
        if (waEl) waEl.style.transform = "";
        return;
      }

      const copyrightEl = document.querySelector(".ft-copyright");
      if (!copyrightEl) {
        if (phoneEl) phoneEl.style.transform = "";
        if (waEl) waEl.style.transform = "";
        return;
      }

      const copyrightTop = copyrightEl.getBoundingClientRect().top;
      const viewportHeight = window.innerHeight;
      const sampleEl = phoneEl || waEl;
      const buttonBottomOffset = parseFloat(window.getComputedStyle(sampleEl).bottom) || 0;
      const overlap = viewportHeight - buttonBottomOffset - (copyrightTop - 16);
      const shift = overlap > 0 ? Math.ceil(overlap) : 0;
      const transformValue = shift > 0 ? `translateY(-${shift}px)` : "";

      if (phoneEl) phoneEl.style.transform = transformValue;
      if (waEl) waEl.style.transform = transformValue;
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updatePosition);
    };

    updatePosition();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("orientationchange", scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("orientationchange", scheduleUpdate);
    };
  }, []);

  return (
    <>
      <div ref={phoneWrapRef} className="floating-phone-wrap" style={{ position: "fixed", left: 20, bottom: 20, zIndex: 990 }}>
        <a
          href={`tel:${phoneNumber.replace(/[^\d+]/g, '')}`}
          className="floating-action-btn"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 54,
            height: 54,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #3AB000 0%, #2d8a00 100%)",
            color: "#fff",
            boxShadow: "0 4px 14px rgba(58, 176, 0, 0.4)",
            textDecoration: "none",
          }}
          title="Call Us"
          aria-label="Call Helpline"
        >
          <svg
            width="25"
            height="25"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </a>
      </div>
      <div ref={whatsappWrapRef} className="floating-whatsapp-wrap" style={{ position: "fixed", right: 20, bottom: 20, zIndex: 990 }}>
        <a
          href={`https://wa.me/${whatsappNumber.replace(/[^\d+]/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-action-btn"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 54,
            height: 54,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
            color: "#fff",
            boxShadow: "0 4px 14px rgba(37, 211, 102, 0.4)",
            textDecoration: "none",
          }}
          title="WhatsApp"
          aria-label="Chat on WhatsApp"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </a>
      </div>
    </>
  );
}

/* ─── FEED SLIDER ─── */
function FeedSlider({ feeds, setSelectedFeed }) {
  const [current, setCurrent] = useState(0);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  useEffect(() => {
    const onResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!feeds || feeds.length === 0) return null;

  const isMobile = windowWidth <= 640;
  const isTablet = windowWidth > 640 && windowWidth <= 1024;

  const getVisibleCount = () => {
    if (isMobile) return 1;
    if (isTablet) return 2;
    if (windowWidth <= 1280) return 3;
    return 4;
  };

  const visibleCount = getVisibleCount();
  const maxSlide = Math.max(0, feeds.length - visibleCount);

  // Clamp current slide when resizing
  useEffect(() => {
    if (current > maxSlide) {
      setCurrent(maxSlide);
    }
  }, [maxSlide, current]);

  useEffect(() => {
    if (maxSlide <= 0) return;
    const t = setInterval(() => {
      setCurrent((c) => (c >= maxSlide ? 0 : c + 1));
    }, 4000);
    return () => clearInterval(t);
  }, [maxSlide]);

  const BASE_URL = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "")
    : "http://localhost:3005";
  const getImageUrl = (rawUrl) => {
    if (!rawUrl) return "";
    const url = rawUrl.replace(/\\/g, "/");
    if (url.startsWith("http")) return url;
    if (url.startsWith("/")) return `${BASE_URL}${url}`;
    return `${BASE_URL}/${url}`;
  };

  const gap = isMobile ? 12 : 20;

  return (
    <div style={{ position: "relative", padding: isMobile ? "0 40px" : "0 36px" }}>
      <div style={{ overflow: "hidden", padding: "10px 0" }}>
        <div style={{
          display: "flex",
          alignItems: "stretch",
          justifyContent: feeds.length < visibleCount ? "center" : "flex-start",
          gap: `${gap}px`,
          transform: `translateX(calc(-${current} * (100% + ${gap}px) / ${visibleCount}))`,
          transition: "transform 0.4s ease",
        }}>
          {feeds.map((feed, i) => (
            <div
              key={i}
              className="feed-card-wrapper"
              style={{
                flexShrink: 0,
                width: `calc((100% - ${(visibleCount - 1) * gap}px) / ${visibleCount})`,
                filter: "drop-shadow(0 4px 14px rgba(0, 0, 0, 0.06))",
                display: "flex",
                flexDirection: "column",
                boxSizing: "border-box",
              }}
            >
              <div
                className="feed-card-inner"
                style={{
                  background: "#fff",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  height: "100%",
                  border: "1px solid #e2ece2",
                  borderTop: "none",
                  /* Architectural Double-Arch Silhouette at Top (~50-degree smooth curve) */
                  clipPath: "polygon(0% 100%, 0px 40px, 2px 33px, 5px 27px, 9px 21px, 13px 16px, 18px 11px, 23px 6px, 28px 3px, 34px 0px, calc(100% - 34px) 0px, calc(100% - 28px) 3px, calc(100% - 23px) 6px, calc(100% - 18px) 11px, calc(100% - 13px) 16px, calc(100% - 9px) 21px, calc(100% - 5px) 27px, calc(100% - 2px) 33px, calc(100% - 0px) 40px, 100% 100%)",
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                {/* Architectural Frame Top SVG Stroke */}
                <svg
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "40px",
                    pointerEvents: "none",
                    zIndex: 5,
                  }}
                  viewBox="0 0 300 40"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 0 40 C 6 22, 18 6, 34 0 L 266 0 C 282 6, 294 22, 300 40"
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth="3"
                  />
                </svg>

                {/* UPPER ARCH-SHAPED IMAGE AREA */}
                {(feed.image || (feed.images && feed.images.length > 0)) && (
                  <div
                    style={{
                      width: "100%",
                      height: 220,
                      position: "relative",
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#f0fdf4",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: -20,
                        left: -20,
                        right: -20,
                        bottom: -20,
                        backgroundImage: `url(${getImageUrl(feed.image || feed.images[0])})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        filter: "blur(15px)",
                        opacity: 0.35,
                        zIndex: 0,
                      }}
                    />
                    <img
                      src={getImageUrl(feed.image || feed.images[0])}
                      alt="Feed"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                        position: "relative",
                        zIndex: 1,
                      }}
                    />
                  </div>
                )}

                {/* LOWER RECTANGULAR CONTENT AREA */}
                <div
                  style={{
                    padding: "18px 20px",
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                    justifyContent: "space-between",
                    background: "#ffffff",
                  }}
                >
                  <div>
                    <div
                      style={{
                        margin: "0 0 8px 0",
                        color: "#333",
                        fontSize: 14,
                        lineHeight: 1.6,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        minHeight: "4.8em",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {feed.text}
                    </div>
                    {feed.text && feed.text.length > 80 && (
                      <div style={{ marginBottom: 16 }}>
                        <span
                          onClick={() => setSelectedFeed(feed)}
                          style={{
                            color: "#15803d",
                            fontWeight: "bold",
                            cursor: "pointer",
                            fontSize: 13,
                          }}
                        >
                          View More
                        </span>
                      </div>
                    )}
                    {(!feed.text || feed.text.length <= 80) && (
                      <div style={{ marginBottom: 16, height: 20 }}></div>
                    )}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      borderTop: "1px solid #edf2ed",
                      paddingTop: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        background: "#15803d",
                        overflow: "hidden",
                        flexShrink: 0,
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        fontWeight: "bold",
                        fontSize: 13,
                        letterSpacing: 0.5,
                      }}
                    >
                      <span>
                        {feed.author?.name
                          ? feed.author.name
                            .split(" ")
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                          : "U"}
                      </span>
                      {feed.author?.photo && (
                        <img
                          src={getImageUrl(feed.author.photo)}
                          alt=""
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            zIndex: 1,
                          }}
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      )}
                    </div>
                    <div style={{ overflow: "hidden", flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: 14,
                          color: "#111",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {feed.author?.name || "Jan Arogya Pariyojana Member"}
                      </div>
                      <div style={{ fontSize: 12, color: "#777" }}>
                        {new Date(feed.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        color: "#15803d",
                        fontSize: 13,
                        fontWeight: "bold",
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                      </svg>
                      <span>{feed.likes?.length || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {current > 0 && maxSlide > 0 && (
        <button
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          style={{
            position: "absolute",
            left: 0,
            top: "50%",
            transform: "translateY(-50%)",
            background: "#fff",
            borderRadius: "50%",
            border: "2px solid #15803d",
            width: isMobile ? 34 : 36,
            height: isMobile ? 34 : 36,
            fontSize: isMobile ? 20 : 22,
            cursor: "pointer",
            color: "#15803d",
            fontWeight: 900,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: "2px",
            zIndex: 10,
            boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
          }}
          aria-label="Previous Feed"
        >
          ‹
        </button>
      )}
      {current < maxSlide && maxSlide > 0 && (
        <button
          onClick={() => setCurrent((c) => Math.min(maxSlide, c + 1))}
          style={{
            position: "absolute",
            right: 0,
            top: "50%",
            transform: "translateY(-50%)",
            background: "#fff",
            borderRadius: "50%",
            border: "2px solid #15803d",
            width: isMobile ? 34 : 36,
            height: isMobile ? 34 : 36,
            fontSize: isMobile ? 20 : 22,
            cursor: "pointer",
            color: "#15803d",
            fontWeight: 900,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: "2px",
            zIndex: 10,
            boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
          }}
          aria-label="Next Feed"
        >
          ›
        </button>
      )}

    </div>
  );
}

/* ─── Premium Bilingual About & Key Services Section ─── */
const aboutServicesData = [
  {
    num: "01",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
      </svg>
    ),
    hi: {
      title: "स्वास्थ्य जागरूकता कार्यक्रम",
      bullets: [
        "ग्रामीण एवं शहरी स्वास्थ्य जागरूकता अभियान।",
        "बीमारियों से बचाव की जानकारी।",
        "स्वस्थ जीवनशैली के प्रति जागरूकता।",
      ],
    },
    en: {
      title: "Health Awareness Programs",
      bullets: [
        "Rural and urban health awareness campaigns.",
        "Information on disease prevention.",
        "Awareness about a healthy lifestyle.",
      ],
    },
  },
  {
    num: "02",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"></path>
        <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"></path>
        <circle cx="20" cy="10" r="2"></circle>
      </svg>
    ),
    hi: {
      title: "स्वास्थ्य जांच शिविर",
      bullets: [
        "सामान्य स्वास्थ्य जांच शिविर।",
        "ब्लड प्रेशर जांच।",
        "ब्लड शुगर जांच।",
        "BMI एवं वजन जांच।",
      ],
    },
    en: {
      title: "Health Check-up Camps",
      bullets: [
        "General health check-up camps.",
        "Blood pressure checks.",
        "Blood sugar checks.",
        "BMI and weight checks.",
      ],
    },
  },
  {
    num: "03",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
      </svg>
    ),
    hi: {
      title: "महिला स्वास्थ्य सेवाएँ",
      bullets: [
        "महिला स्वास्थ्य जागरूकता।",
        "मातृ स्वास्थ्य संबंधी जानकारी।",
        "मासिक धर्म स्वच्छता जागरूकता।",
        "पोषण संबंधी मार्गदर्शन।",
      ],
    },
    en: {
      title: "Women's Health Services",
      bullets: [
        "Women's health awareness.",
        "Information on maternal health.",
        "Menstrual hygiene awareness.",
        "Nutritional guidance.",
      ],
    },
  },
  {
    num: "04",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
        <line x1="9" y1="9" x2="9.01" y2="9"></line>
        <line x1="15" y1="9" x2="15.01" y2="9"></line>
      </svg>
    ),
    hi: {
      title: "बाल स्वास्थ्य एवं पोषण",
      bullets: [
        "बच्चों के पोषण की जानकारी।",
        "टीकाकरण जागरूकता।",
        "बाल स्वास्थ्य संबंधी मार्गदर्शन।",
      ],
    },
    en: {
      title: "Child Health & Nutrition",
      bullets: [
        "Information about child nutrition.",
        "Vaccination awareness.",
        "Child health guidance.",
      ],
    },
  },
  {
    num: "05",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
      </svg>
    ),
    hi: {
      title: "ग्रामीण स्वास्थ्य सहायता",
      bullets: [
        "ग्रामीण क्षेत्रों में स्वास्थ्य जागरूकता शिविर।",
        "नजदीकी स्वास्थ्य केंद्रों की जानकारी।",
        "जरूरतमंद लोगों को स्वास्थ्य सेवाओं तक पहुँचने में सहयोग।",
      ],
    },
    en: {
      title: "Rural Health Assistance",
      bullets: [
        "Health awareness camps in rural areas.",
        "Information about nearby health centres.",
        "Support in helping people access healthcare services.",
      ],
    },
  },
  {
    num: "06",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
        <path d="M9 12l2 2 4-4"></path>
      </svg>
    ),
    hi: {
      title: "स्वास्थ्य योजना मार्गदर्शन",
      bullets: [
        "आयुष्मान भारत योजना की जानकारी।",
        "सरकारी अस्पतालों की जानकारी।",
        "उपलब्ध सरकारी स्वास्थ्य सुविधाओं के बारे में मार्गदर्शन।",
      ],
    },
    en: {
      title: "Healthcare Scheme Guidance",
      bullets: [
        "Information about the Ayushman Bharat scheme.",
        "Information about government hospitals.",
        "Guidance about available government healthcare facilities.",
      ],
    },
  },
  {
    num: "07",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
        <line x1="8" y1="21" x2="16" y2="21"></line>
        <line x1="12" y1="17" x2="12" y2="21"></line>
      </svg>
    ),
    hi: {
      title: "डिजिटल स्वास्थ्य जागरूकता",
      bullets: [
        "ऑनलाइन स्वास्थ्य जागरूकता।",
        "स्वास्थ्य संबंधी सूचना एवं सामग्री।",
        "डिजिटल माध्यम से स्वास्थ्य मार्गदर्शन।",
      ],
    },
    en: {
      title: "Digital Health Awareness",
      bullets: [
        "Online health awareness.",
        "Health-related information and materials.",
        "Health guidance through digital platforms.",
      ],
    },
  },
  {
    num: "08",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>
      </svg>
    ),
    hi: {
      title: "स्वच्छता एवं रोग नियंत्रण जागरूकता",
      bullets: [
        "स्वच्छ पेयजल जागरूकता।",
        "साफ-सफाई अभियान।",
        "मच्छर जनित बीमारियों से बचाव की जानकारी।",
      ],
    },
    en: {
      title: "Sanitation & Disease Prevention Awareness",
      bullets: [
        "Awareness about safe drinking water.",
        "Cleanliness campaigns.",
        "Information on preventing mosquito-borne diseases.",
      ],
    },
  },
];

function AboutAndServicesSection() {
  const [lang, setLang] = useState("hi");
  const isHi = lang === "hi";

  return (
    <div
      className="about-services-wrap"
      style={{
        background: "#FAF9F6",
        borderTop: "1px solid #E2ECE2",
        borderBottom: "1px solid #E2ECE2",
        padding: "44px 0",
        marginTop: 24,
        boxSizing: "border-box",
      }}
    >
      <div
        className="about-services-inner"
        style={{
          padding: "0 80px",
          maxWidth: 1400,
          margin: "0 auto",
          boxSizing: "border-box",
        }}
      >
        {/* Header Block: Identity + Language Switch */}
        <div
          className="about-services-header"
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 20,
            marginBottom: 32,
            flexWrap: "wrap",
          }}
        >
          {/* Left: About the Project */}
          <div style={{ maxWidth: 860 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(20, 83, 45, 0.08)",
                border: "1px solid rgba(20, 83, 45, 0.16)",
                padding: "4px 10px",
                borderRadius: 6,
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "#16803D",
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: "#14532D",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                {isHi ? "परियोजना परिचय" : "PROJECT OVERVIEW"}
              </span>
            </div>

            <h2
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: "#14532D",
                margin: "0 0 12px 0",
                lineHeight: 1.25,
                fontFamily: isHi ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif" : "'Inter', system-ui, sans-serif",
              }}
            >
              {isHi ? "जन आरोग्य परियोजना" : "Jan Arogya Project"}
            </h2>

            <p
              style={{
                fontSize: 15.5,
                lineHeight: 1.7,
                color: "#334155",
                margin: 0,
                fontWeight: 500,
                textAlign: "justify",
                fontFamily: isHi ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif" : "'Inter', system-ui, sans-serif",
              }}
            >
              {isHi
                ? "जन आरोग्य परियोजना का उद्देश्य आम नागरिकों को स्वास्थ्य जागरूकता, स्वास्थ्य संबंधी मार्गदर्शन एवं उपलब्ध स्वास्थ्य सुविधाओं तक पहुँचने में सहयोग प्रदान करना है।"
                : "The Jan Arogya Project aims to support citizens by promoting health awareness, providing health-related guidance, and helping them access available healthcare facilities."}
            </p>
          </div>

          {/* Right: Language Switcher */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 6,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#64748B",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              {isHi ? "भाषा चुनें / SELECT LANGUAGE" : "LANGUAGE"}
            </span>
            <div
              className="lang-toggle-bar"
              style={{
                display: "inline-flex",
                alignItems: "center",
                background: "#ffffff",
                border: "1px solid rgba(20, 83, 45, 0.22)",
                borderRadius: 8,
                padding: 3,
                boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
              }}
            >
              <button
                type="button"
                onClick={() => setLang("hi")}
                style={{
                  background: isHi ? "#14532D" : "transparent",
                  color: isHi ? "#ffffff" : "#334155",
                  border: "none",
                  borderRadius: 6,
                  padding: "7px 16px",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  boxShadow: isHi ? "0 1px 3px rgba(0, 0, 0, 0.15)" : "none",
                }}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                style={{
                  background: !isHi ? "#14532D" : "transparent",
                  color: !isHi ? "#ffffff" : "#334155",
                  border: "none",
                  borderRadius: 6,
                  padding: "7px 16px",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  boxShadow: !isHi ? "0 1px 3px rgba(0, 0, 0, 0.15)" : "none",
                }}
              >
                English
              </button>
            </div>
          </div>
        </div>

        {/* Section Heading: Our Key Services */}
        <div style={{ marginBottom: 22 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 4,
            }}
          >
            <div
              style={{
                width: 4,
                height: 20,
                background: "#16803D",
                borderRadius: 2,
              }}
            />
            <h3
              style={{
                fontSize: 21,
                fontWeight: 800,
                color: "#14532D",
                margin: 0,
                letterSpacing: "0.01em",
                fontFamily: isHi ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif" : "'Inter', system-ui, sans-serif",
              }}
            >
              {isHi ? "हमारी प्रमुख सेवाएँ" : "Our Key Services"}
            </h3>
          </div>
          <p
            style={{
              fontSize: 13.5,
              color: "#64748B",
              margin: "3px 0 0 14px",
              fontWeight: 500,
            }}
          >
            {isHi
              ? "स्वास्थ्य जागरूकता, जांच शिविर एवं जनकल्याणकारी मार्गदर्शन सेवाएँ"
              : "Healthcare awareness, check-up camps, and public welfare guidance services"}
          </p>
        </div>

        {/* Eight Service Cards Grid */}
        <div
          className="services-cards-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 18,
            marginBottom: 32,
          }}
        >
          {aboutServicesData.map((s, idx) => {
            const content = isHi ? s.hi : s.en;
            return (
              <div
                key={idx}
                className="service-card"
                style={{
                  background: "#ffffff",
                  border: "1px solid rgba(20, 83, 45, 0.14)",
                  borderTop: "3px solid #16803D",
                  borderRadius: 10,
                  padding: "18px 16px",
                  boxShadow: "0 2px 6px rgba(0, 0, 0, 0.03)",
                  display: "flex",
                  flexDirection: "column",
                  transition: "all 0.25s ease",
                  boxSizing: "border-box",
                }}
              >
                {/* Card Top: Number Badge + Icon */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 12,
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      color: "#14532D",
                      background: "rgba(20, 83, 45, 0.08)",
                      padding: "2px 8px",
                      borderRadius: 4,
                      letterSpacing: "0.04em",
                    }}
                  >
                    {s.num}
                  </span>
                  <div
                    className="service-icon-wrap"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      background: "rgba(22, 128, 61, 0.08)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#16803D",
                      transition: "transform 0.2s ease, background 0.2s ease",
                    }}
                  >
                    {s.icon}
                  </div>
                </div>

                {/* Card Title */}
                <h4
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    color: "#0f172a",
                    margin: "0 0 10px 0",
                    lineHeight: 1.35,
                    minHeight: 40,
                    fontFamily: isHi ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif" : "'Inter', system-ui, sans-serif",
                  }}
                >
                  {content.title}
                </h4>

                {/* Bullets List */}
                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: 7,
                    flex: 1,
                  }}
                >
                  {content.bullets.map((b, bIdx) => (
                    <li
                      key={bIdx}
                      style={{
                        fontSize: 12.5,
                        lineHeight: 1.5,
                        color: "#334155",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 7,
                        fontFamily: isHi ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif" : "'Inter', system-ui, sans-serif",
                      }}
                    >
                      <span
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: "50%",
                          background: "#16803D",
                          marginTop: 6,
                          flexShrink: 0,
                        }}
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Commitment Panel (Panel D) */}
        <div
          className="service-commitment-panel"
          style={{
            background: "linear-gradient(135deg, #14532D 0%, #0d381e 100%)",
            borderRadius: 12,
            padding: "26px 30px",
            color: "#ffffff",
            boxShadow: "0 6px 20px rgba(20, 83, 45, 0.18)",
            border: "1px solid rgba(234, 179, 8, 0.25)",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {/* Subtitle / Commitment Badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "rgba(255, 255, 255, 0.12)",
              padding: "4px 14px",
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.06em",
              color: "#E2E8F0",
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#EAB308",
              }}
            />
            {isHi ? "हमारा सेवा संकल्प" : "Our Commitment to Service"}
          </div>

          {/* Yellow Highlighted Headline */}
          <h3
            style={{
              fontSize: 25,
              fontWeight: 900,
              color: "#EAB308",
              margin: "4px 0",
              letterSpacing: "0.02em",
              textShadow: "0 2px 4px rgba(0, 0, 0, 0.2)",
              fontFamily: isHi ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif" : "'Inter', system-ui, sans-serif",
            }}
          >
            {isHi ? "स्वास्थ्य सबका अधिकार" : "Healthcare is Everyone's Right"}
          </h3>

          {/* Sub-text: Service • Awareness • Support */}
          <div
            style={{
              fontSize: 15.5,
              fontWeight: 700,
              color: "#ffffff",
              letterSpacing: "0.04em",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            {isHi ? "सेवा • जागरूकता • सहयोग" : "Service • Awareness • Support"}
          </div>

          {/* Effort description */}
          <p
            style={{
              fontSize: 13.5,
              color: "#CBD5E1",
              margin: "3px 0 0 0",
              fontWeight: 400,
              maxWidth: 600,
              lineHeight: 1.5,
              fontFamily: isHi ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif" : "'Inter', system-ui, sans-serif",
            }}
          >
            {isHi
              ? "एक स्वस्थ समाज के निर्माण की दिशा में हमारा प्रयास।"
              : "Our effort towards building a healthier society."}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── Premium Public Notice Section ─── */
function PublicNoticeSection() {
  const noticeCards = [
    {
      num: "01",
      title: "Official Announcements",
      desc: "Official notices, examination schedules and recruitment-related announcements.",
      tag: "Recruitment & Exams",
    },
    {
      num: "02",
      title: "Important Guidelines",
      desc: "Important application, membership and MOU-related guidelines.",
      tag: "Guidelines & SOPs",
    },
    {
      num: "03",
      title: "Fee & Safety Advisory",
      desc: "Official fee information and guidance for reporting unauthorized fee demands.",
      tag: "Security & Anti-Fraud",
    },
  ];

  return (
    <div
      className="public-notice-section-wrap"
      style={{
        background: "#FAF9F6",
        borderTop: "1px solid #E2ECE2",
        borderBottom: "1px solid #E2ECE2",
        padding: "48px 0",
        marginTop: 24,
        boxSizing: "border-box",
      }}
    >
      <div
        className="public-notice-section-inner"
        style={{
          padding: "0 80px",
          maxWidth: 1400,
          margin: "0 auto",
          boxSizing: "border-box",
        }}
      >
        {/* Three-Area Top Composition */}
        <div
          className="pn-three-col-layout"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 28,
            marginBottom: 32,
          }}
        >
          {/* LEFT AREA — 3 Numbered Notice Cards (~33%) */}
          <div
            className="pn-left-area"
            style={{
              flex: "0 0 35%",
              maxWidth: "35%",
              display: "flex",
              flexDirection: "column",
              boxSizing: "border-box",
            }}
          >
            {/* Section Heading */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: "rgba(185, 28, 28, 0.08)",
                  border: "1px solid rgba(185, 28, 28, 0.2)",
                  padding: "3px 10px",
                  borderRadius: 6,
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#B91C1C",
                    display: "inline-block",
                  }}
                />
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#B91C1C",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  OFFICIAL ADVISORY
                </span>
              </div>
              <h2
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  color: "#14532D",
                  margin: "0 0 3px 0",
                  letterSpacing: "0.02em",
                  lineHeight: 1.2,
                  fontFamily: "'Inter', system-ui, sans-serif",
                }}
              >
                PUBLIC NOTICE
              </h2>
              <h3
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: "#16803D",
                  margin: 0,
                  letterSpacing: "0.02em",
                  fontFamily: "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif",
                }}
              >
                सार्वजनिक सूचना
              </h3>
            </div>

            {/* 3 Numbered Cards */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {noticeCards.map((card, i) => (
                <div
                  key={i}
                  className="pn-card"
                  style={{
                    background: "#ffffff",
                    border: "1px solid rgba(20, 83, 45, 0.15)",
                    borderLeft: "4px solid #16803D",
                    borderRadius: 8,
                    padding: "14px 16px",
                    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.03)",
                    transition: "all 0.25s ease",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        color: "#14532D",
                        background: "rgba(20, 83, 45, 0.08)",
                        padding: "2px 7px",
                        borderRadius: 4,
                        letterSpacing: "0.04em",
                      }}
                    >

                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#64748B",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {card.tag}
                    </span>
                  </div>
                  <h4
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#0f172a",
                      margin: "0 0 4px 0",
                      lineHeight: 1.3,
                      fontFamily: "'Inter', system-ui, sans-serif",
                    }}
                  >
                    {card.num} — {card.title}
                  </h4>
                  <p
                    style={{
                      fontSize: 12.5,
                      lineHeight: 1.5,
                      color: "#475569",
                      margin: 0,
                      fontWeight: 500,
                    }}
                  >
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* CENTER AREA — Rotating JSSA Logo (~18%) */}
          <div
            className="pn-center-area"
            style={{
              flex: "0 0 18%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxSizing: "border-box",
            }}
          >
            <div
              className="pn-rotating-logo-frame"
              style={{
                width: 150,
                height: 150,
                borderRadius: "50%",
                background: "#ffffff",
                boxShadow: "0 8px 24px rgba(20, 83, 45, 0.12)",
                border: "2px solid #EAB308",
                outline: "2px solid #16803D",
                outlineOffset: 3,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 10,
                boxSizing: "border-box",
                position: "relative",
              }}
              title="Jan Arogya Pariyojana Official Seal"
            >
              <img
                src={jssaLogoImg}
                alt="JAP Official Seal"
                className="pn-rotating-logo-img"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  borderRadius: "50%",
                  display: "block",
                }}
              />
            </div>
          </div>

          {/* RIGHT AREA — Two Overlapping Images (~47%) */}
          <div
            className="pn-right-area"
            style={{
              flex: "0 0 45%",
              maxWidth: "46%",
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              position: "relative",
              boxSizing: "border-box",
              paddingBottom: 20,
            }}
          >
            {/* Main Editorial Image */}
            <div
              className="pn-main-img-wrap"
              style={{
                width: "90%",
                maxWidth: 480,
                borderRadius: 10,
                overflow: "hidden",
                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
                border: "1px solid rgba(20, 83, 45, 0.12)",
                background: "#ffffff",
              }}
            >
              <img
                src={secMainImg}
                alt="JAP Official Public Notice"
                className="pn-main-img"
                style={{
                  width: "100%",
                  height: "auto",
                  maxHeight: 280,
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </div>

            {/* Secondary Overlapping Image */}
            <div
              className="pn-secondary-img-wrap"
              style={{
                position: "absolute",
                bottom: 0,
                left: "4%",
                width: "52%",
                maxWidth: 240,
                borderRadius: 8,
                overflow: "hidden",
                border: "4px solid #ffffff",
                boxShadow: "0 10px 28px rgba(0, 0, 0, 0.18)",
                background: "#ffffff",
                zIndex: 2,
              }}
            >
              <img
                src={secSecondaryImg}
                alt="JAP Certification Notice"
                className="pn-secondary-img"
                style={{
                  width: "100%",
                  height: "auto",
                  maxHeight: 155,
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </div>
          </div>
        </div>

        {/* BOTTOM AREA — Preserved Existing Public Notice Bilingual Advisory */}
        <div
          className="pn-advisory-strip"
          style={{
            background: "#ffffff",
            border: "1px solid rgba(234, 179, 8, 0.4)",
            borderLeft: "5px solid #16803D",
            borderRadius: 8,
            padding: "20px 24px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "rgba(185, 28, 28, 0.1)",
                color: "#B91C1C",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <span
              style={{
                fontSize: 13,
                fontWeight: 800,
                color: "#14532D",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              महत्वपूर्ण आधिकारिक सूचना / OFFICIAL FEE & REPORTING ADVISORY
            </span>
          </div>

          <p
            style={{
              margin: "0 0 10px 0",
              lineHeight: 1.75,
              color: "#1e293b",
              fontWeight: 600,
              fontSize: 14,
              fontFamily: "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif",
            }}
          >
            हमारी संस्था द्वारा सदस्यता शुल्क, जॉब आवेदन शुल्क एवं एमओयू व सहमति शुल्क के अलावा कोई अन्य अतिरिक्त शुल्क नहीं लिया जाता है (ये शुल्क सिर्फ ऑनलाइन हमारी वेबसाइट के माध्यम से लिए जाते हैं)। यदि इनके अलावा कोई आपसे अतिरिक्त शुल्क मांगता है, तो कृपया हमारे हेल्पलाइन नंबर या ईमेल पर शिकायत करें।
          </p>

          <p
            style={{
              margin: 0,
              lineHeight: 1.75,
              color: "#475569",
              fontWeight: 500,
              fontSize: 13.5,
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          >
            No extra fee is charged by our organization other than the membership fee, job application fee, and MOU & consent fee (these fees are collected exclusively online through our website). If anyone asks for any additional fees apart from these, please contact our helpline number or complain via email.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── HOME PAGE ─── */
function HomePage({ onNavigate }) {
  const [slide, setSlide] = useState(0);
  const [slides, setSlides] = useState(fallbackSlides);
  const [scrollerImages, setScrollerImages] = useState([]);
  const [results, setResults] = useState([]);
  const [vacancies, setVacancies] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loadingVacancies, setLoadingVacancies] = useState(true);
  const [loadingResults, setLoadingResults] = useState(true);

  const BASE_URL = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "")
    : "http://localhost:3005";

  const getImageUrl = (rawUrl) => {
    if (!rawUrl) return "";
    const url = rawUrl.replace(/\\/g, "/");
    if (url.startsWith("http")) return url;
    if (url.startsWith("/")) return `${BASE_URL}${url}`;
    return `${BASE_URL}/${url}`;
  };
  const [activeCamps, setActiveCamps] = useState([]);
  const [feeds, setFeeds] = useState([]);
  const [selectedFeed, setSelectedFeed] = useState(null);
  const [loadingFeeds, setLoadingFeeds] = useState(true);

  useEffect(() => {
    const fetchFeeds = async () => {
      try {
        setLoadingFeeds(true);
        const res = await apiRequest("/feeds/public/all?limit=10", { method: "GET" });
        if (res.success && res.data) {
          setFeeds(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch feeds:", err);
      } finally {
        setLoadingFeeds(false);
      }
    };
    fetchFeeds();
  }, []);

  useEffect(() => {
    const fetchCamps = async () => {
      try {
        const res = await apiRequest("/camps/public/active", { method: "GET" });
        if (res.success && res.data) {
          setActiveCamps(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch active camps:", err);
      }
    };
    fetchCamps();
  }, []);

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await scrollerAPI.getAll(null);
        if (res?.success && res.data) {
          const allImages = res.data.scrollerImages || [];
          const validImages = allImages.filter(
            (img) => img.imageUrl && img.imageUrl.trim() !== "",
          );
          if (validImages.length > 0) {
            const sortedImages = validImages.sort((a, b) => {
              if (a.order !== b.order) return (a.order || 0) - (b.order || 0);
              return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            });
            setSlides(sortedImages.map((i) => getImageUrl(i.imageUrl)));
            setScrollerImages(sortedImages);
            setSlide(0);
          } else {
            setSlides(fallbackSlides);
            setSlide(0);
          }
        } else {
          setSlides(fallbackSlides);
          setSlide(0);
        }
      } catch {
        setSlides(fallbackSlides);
        setSlide(0);
      }
    };
    fetch_();
  }, []);

  // Ensure slide index is always valid when slides change
  useEffect(() => {
    if (slides.length > 0 && slide >= slides.length) {
      setSlide(0);
    }
  }, [slides.length, slide]);

  useEffect(() => {
    if (slides.length > 0) {
      // Ensure slide index is valid
      if (slide >= slides.length) {
        setSlide(0);
      }
      const t = setInterval(
        () => setSlide((s) => {
          const next = (s + 1) % slides.length;
          return next >= 0 && next < slides.length ? next : 0;
        }),
        4000,
      );
      return () => clearInterval(t);
    }
  }, [slides.length, slide]);

  useEffect(() => {
    const fetch_ = async () => {
      const parseFlexibleDate = (value) => {
        if (!value) return null;
        const raw = String(value).trim();
        const nativeParsed = new Date(raw);
        if (!Number.isNaN(nativeParsed.getTime())) return nativeParsed;

        const dayFirst = raw.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
        if (dayFirst) {
          const day = Number(dayFirst[1]);
          const month = Number(dayFirst[2]);
          const year = Number(dayFirst[3]);
          const parsed = new Date(year, month - 1, day);
          if (
            parsed.getFullYear() === year &&
            parsed.getMonth() === month - 1 &&
            parsed.getDate() === day
          ) {
            return parsed;
          }
        }

        const yearFirst = raw.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/);
        if (yearFirst) {
          const year = Number(yearFirst[1]);
          const month = Number(yearFirst[2]);
          const day = Number(yearFirst[3]);
          const parsed = new Date(year, month - 1, day);
          if (
            parsed.getFullYear() === year &&
            parsed.getMonth() === month - 1 &&
            parsed.getDate() === day
          ) {
            return parsed;
          }
        }

        return null;
      };

      const isOpenVacancy = (item) => {
        if (!item?.lastDate) return true;
        const parsed = parseFlexibleDate(item.lastDate);
        if (!parsed) return true;
        parsed.setHours(23, 59, 59, 999);
        return parsed >= new Date();
      };

      try {
        setLoadingVacancies(true);
        const r = await jobPostingsAPI.getLatestVacancies();
        const list = r.success && r.data?.vacancies ? r.data.vacancies : [];
        setVacancies(list.filter(isOpenVacancy));
      } catch {
        setVacancies([]);
      } finally {
        setLoadingVacancies(false);
      }
    };
    fetch_();
    const iv = setInterval(fetch_, 30000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    setResults([]);
    setLoadingResults(false);
  }, []);

  useEffect(() => {
    const fetch_ = async () => {
      try {
        // Fetch ALL notifications (active + inactive). Backend filtering can be applied server-side if needed.
        const r = await notificationsAPI.getAll();
        const list = r.success && r.data ? r.data.notifications || [] : [];
        setNotifications(dedupeNotifications(list));
      } catch {
        setNotifications([]);
      }
    };
    fetch_();
    const iv = setInterval(fetch_, 30000);
    return () => clearInterval(iv);
  }, []);

  // --- Dynamic Stats Logic ---
  const baseDate = new Date("2026-08-06T00:00:00Z");
  const currentDate = new Date();

  // Calculate days and weeks passed (minimum 0 to prevent negative values)
  const diffTime = Math.max(currentDate.getTime() - baseDate.getTime(), 0);
  const daysPassed = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const weeksPassed = Math.floor(daysPassed / 7);

  // Original base values
  const baseJoined = 0;
  const baseBenefits = 0;
  const baseMedical = 0;
  const baseYoga = 0;

  // Calculate dynamic current values
  const currentJoined = baseJoined + (daysPassed * 10);
  const currentBenefits = baseBenefits + (daysPassed * 2);
  const currentMedical = baseMedical + (weeksPassed * 2);
  const currentYoga = baseYoga + (weeksPassed * 2);

  const statsData = [
    {
      icon: <UsersRound size={26} color="#16a34a" strokeWidth={2} />,
      mobileIcon: <UsersRound size={20} color="#16a34a" strokeWidth={2} />,
      iconBg: "rgba(22, 163, 74, 0.1)",
      num: currentJoined.toLocaleString("en-IN"),
      label: "REGISTERED MEMBERS",
    },
    {
      icon: <HandHeart size={26} color="#1565c0" strokeWidth={2} />,
      mobileIcon: <HandHeart size={20} color="#1565c0" strokeWidth={2} />,
      iconBg: "rgba(21, 101, 192, 0.1)",
      num: currentBenefits.toLocaleString("en-IN"),
      label: "BENEFICIARIES SERVED",
    },
    {
      icon: <Stethoscope size={26} color="#dc2626" strokeWidth={2} />,
      mobileIcon: <Stethoscope size={20} color="#dc2626" strokeWidth={2} />,
      iconBg: "rgba(220, 38, 38, 0.1)",
      num: currentMedical.toLocaleString("en-IN"),
      label: "HEALTH CHECK-UP CAMPS",
    },
    {
      icon: <Flower2 size={26} color="#f97316" strokeWidth={2} />,
      mobileIcon: <Flower2 size={20} color="#f97316" strokeWidth={2} />,
      iconBg: "rgba(249, 115, 22, 0.1)",
      num: currentYoga.toLocaleString("en-IN"),
      label: "YOGA & WELLNESS CAMPS",
    },
  ];

  return (
    <>
      {/* Slider + Stats */}
      <div className="slider-stats-wrap">
        <div className="slider-area"
          style={{
            border: "2px solid #94a3b8",
            borderRadius: "16px",
            boxShadow: "0 4px 14px rgba(15, 23, 42, 0.10)",
          }}>
          {/* Decorative slogan overlays only — no slider behavior or navigation changes */}
          <div className="slider-slogan-layer" aria-hidden="true">
            <div className="slider-slogan-card slider-slogan-left slider-slogan-left-top">
              <span className="slider-slogan-mark">✦</span>
              <span>Building a Healthier Tomorrow</span>
            </div>
            <div className="slider-slogan-card slider-slogan-left slider-slogan-left-bottom">
              <span className="slider-slogan-mark">✦</span>
              <span>Care, Compassion &amp; Community</span>
            </div>
            <div className="slider-slogan-card slider-slogan-right slider-slogan-right-top">
              <span className="slider-slogan-mark">✦</span>
              <span>Every Life Deserves Better Healthcare</span>
            </div>
            <div className="slider-slogan-card slider-slogan-right slider-slogan-right-bottom">
              <span className="slider-slogan-mark">✦</span>
              <span>Together for a Stronger Nation</span>
            </div>
          </div>
          {slides.length > 0 ? (
            <>
              {slides.map((src, i) => {
                const si = scrollerImages[i];
                const isActive = i === slide;
                const slideContainerStyle = {
                  position: "absolute",
                  inset: 0,
                  opacity: isActive ? 1 : 0,
                  visibility: isActive ? "visible" : "hidden",
                  pointerEvents: isActive ? "auto" : "none",
                  transition: "opacity 0.65s ease, visibility 0.65s ease",
                  zIndex: isActive ? 2 : 1,
                };
                const imgEl = (
                  <img
                    src={src}
                    alt={si?.title || `slide ${i + 1}`}
                    loading={i <= 2 ? "eager" : "lazy"}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center 22%",
                      display: "block",
                    }}
                    onError={(e) => {
                      if (e.currentTarget.dataset.fallbackStage !== "1") {
                        e.currentTarget.dataset.fallbackStage = "1";
                        e.currentTarget.src = fallbackSlides[i % fallbackSlides.length];
                      } else if (e.currentTarget.dataset.fallbackStage === "1") {
                        e.currentTarget.dataset.fallbackStage = "2";
                        e.currentTarget.src = secMainImg;
                      }
                    }}
                  />
                );
                if (si?.link)
                  return (
                    <a
                      key={i}
                      href={si.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={slideContainerStyle}
                    >
                      {imgEl}
                    </a>
                  );
                return (
                  <div key={i} style={slideContainerStyle}>
                    {imgEl}
                  </div>
                );
              })}
              {slides.length > 1 && (
                <>
                  <button
                    className="slider-arrow-btn slider-arrow-prev"
                    onClick={() => {
                      setSlide((s) => {
                        const prev = (s - 1 + slides.length) % slides.length;
                        return prev >= 0 && prev < slides.length ? prev : 0;
                      });
                    }}
                    style={{
                      position: "absolute",
                      left: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "rgba(255,255,255,0.88)",
                      backdropFilter: "blur(4px)",
                      color: "#1e293b",
                      border: "none",
                      borderRadius: "50%",
                      width: 40,
                      height: 40,
                      fontSize: 24,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      zIndex: 10,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                    }}
                    aria-label="Previous Slide"
                  >
                    ‹
                  </button>
                  <button
                    className="slider-arrow-btn slider-arrow-next"
                    onClick={() => {
                      setSlide((s) => {
                        const next = (s + 1) % slides.length;
                        return next >= 0 && next < slides.length ? next : 0;
                      });
                    }}
                    style={{
                      position: "absolute",
                      right: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "rgba(255,255,255,0.88)",
                      backdropFilter: "blur(4px)",
                      color: "#1e293b",
                      border: "none",
                      borderRadius: "50%",
                      width: 40,
                      height: 40,
                      fontSize: 24,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      zIndex: 10,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                    }}
                    aria-label="Next Slide"
                  >
                    ›
                  </button>
                </>
              )}
            </>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                minHeight: "200px",
                background: "#f1f5f9",
                color: "#666",
                fontSize: "14px",
              }}
            >
              Loading...
            </div>
          )}
          <div
            className="slider-dots-bar"
            style={{
              position: "absolute",
              bottom: 12,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: slides.length > 10 ? 5 : 8,
              maxWidth: "calc(100% - 24px)",
              overflowX: "auto",
              scrollbarWidth: "none",
              zIndex: 10,
              background: "rgba(0,0,0,0.32)",
              padding: slides.length > 10 ? "5px 10px" : "5px 12px",
              borderRadius: 20,
              backdropFilter: "blur(4px)",
            }}
          >
            {slides.map((_, i) => (
              <button
                key={i}
                className={`slider-dot ${i === slide ? "slider-dot-active" : ""}`}
                onClick={() => setSlide(i)}
                style={{
                  width: i === slide ? 18 : slides.length > 10 ? 6 : 8,
                  height: slides.length > 10 ? 6 : 8,
                  borderRadius: 4,
                  border: "none",
                  cursor: "pointer",
                  background: i === slide ? "#fff" : "rgba(255,255,255,0.55)",
                  padding: 0,
                  flexShrink: 0,
                  transition: "all 0.3s ease",
                }}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
        <div className="stats-area">
          {statsData.map((s, i) => (
            <div key={i} className="stat-cell">
              <div className="stat-content-wrapper">
                <div className="stat-icon-bg" style={{ background: s.iconBg }}>
                  <span className="stat-icon-desktop">{s.icon}</span>
                  <span className="stat-icon-mobile">{s.mobileIcon}</span>
                </div>
                <div className="stat-text-wrap">
                  <span className="stat-num">
                    <CounterNumber target={s.num} />
                  </span>
                  <span className="stat-label">
                    {s.label}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Vacancies Band */}
      <div style={{ marginTop: 24 }}>
        <VacanciesBand items={vacancies} />
      </div>

      {/* TEMP-DISABLED: portal-section */}
      {false && (
        <div
          className="app-process-wrap notice-app-wrap"
          style={{
            background: "#F3F8F4",
            borderTop: "1px solid #dce8dc",
            borderBottom: "1px solid #dce8dc",
            padding: "36px 0",
            marginTop: 24,
            boxSizing: "border-box",
          }}
        >
          <div
            className="app-process-inner notice-app-inner"
            style={{
              padding: "0 80px",
              maxWidth: 1400,
              margin: "0 auto",
              boxSizing: "border-box",
            }}
          >
            {/* Dynamic Notice Display */}
            <NoticeDisplay />

            {/* Three-Column Application Process Layout */}
            <div
              className="app-process-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "1.15fr 2fr",
                gap: 28,
                alignItems: "center",
                width: "100%",
              }}
            >
              {/* Left Column — Application Steps (~33%) */}
              <div
                className="app-process-steps"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  width: "100%",
                }}
              >
                {[
                  {
                    step: "01",
                    title: "01 — AUTHORIZED ACCESS",
                    desc: "Officer & Employee Portal Login",
                    icon: (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#077000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                    ),
                    link: import.meta.env.VITE_ACCOUNT_URL || (import.meta.env.DEV ? "http://localhost:5174/login" : "https://profile.janarogyapariyojana.com/"),
                  },
                  {
                    step: "02",
                    title: "02 — ONLINE ASSESSMENT",
                    desc: "Candidate Test & Interview System",
                    icon: (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#077000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 11l3 3L22 4"></path>
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                      </svg>
                    ),
                    link: import.meta.env.VITE_ACCOUNT_URL || (import.meta.env.DEV ? "http://localhost:5174/login" : "https://profile.janarogyapariyojana.com/"),
                  },
                  {
                    step: "03",
                    title: "03 — MOU & CONSENT PORTAL",
                    desc: "Agreement Execution & Verification",
                    icon: (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#077000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                        <polyline points="10 9 9 9 8 9"></polyline>
                      </svg>
                    ),
                    link: import.meta.env.VITE_ACCOUNT_URL || (import.meta.env.DEV ? "http://localhost:5174/login" : "https://profile.janarogyapariyojana.com/"),
                  },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="app-step-card"
                    onClick={() => item.link && (window.location.href = item.link)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      background: "#ffffff",
                      border: "1px solid rgba(7, 112, 0, 0.18)",
                      borderLeft: "4px solid #077000",
                      borderRadius: 10,
                      padding: "16px 18px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.25s ease",
                      boxSizing: "border-box",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div
                        className="step-icon-wrap"
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 8,
                          background: "rgba(7, 112, 0, 0.08)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          transition: "transform 0.2s ease, background 0.2s ease",
                        }}
                      >
                        {item.icon}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <span
                          style={{
                            fontSize: 14,
                            fontWeight: 800,
                            color: "#0f172a",
                            letterSpacing: "0.02em",
                            textTransform: "uppercase",
                            fontFamily: "'Inter', system-ui, sans-serif",
                            lineHeight: 1.25,
                          }}
                        >
                          {item.title}
                        </span>
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 500,
                            color: "#64748b",
                            marginTop: 3,
                          }}
                        >
                          {item.desc}
                        </span>
                      </div>
                    </div>
                    <div
                      className="step-arrow"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#077000",
                        flexShrink: 0,
                        marginLeft: 8,
                        transition: "transform 0.2s ease",
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    </div>
                  </button>
                ))}
              </div>

              {/* Right Columns — Two Illustrations (~67%) */}
              <div
                className="app-process-imgs-wrapper"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 20,
                  alignItems: "center",
                  justifyItems: "center",
                  width: "100%",
                }}
              >
                <div
                  className="app-process-img-col"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "100%",
                    height: "100%",
                  }}
                >
                  <img
                    src={img1}
                    alt="JAP Healthcare Illustration 1"
                    className="app-process-img"
                    style={{
                      width: "100%",
                      maxWidth: 320,
                      height: "auto",
                      maxHeight: 250,
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                </div>
                <div
                  className="app-process-img-col"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "100%",
                    height: "100%",
                  }}
                >
                  <img
                    src={img2b}
                    alt="JAP Healthcare Illustration 2"
                    className="app-process-img"
                    style={{
                      width: "100%",
                      maxWidth: 320,
                      height: "auto",
                      maxHeight: 250,
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Band */}
      <div style={{ marginTop: 24 }}>
        <ResultsBand items={results} />
      </div>

      {/* Premium Bilingual About & Key Services Section */}
      <AboutAndServicesSection />

      {/* Redesigned Premium Public Notice Section */}
      <PublicNoticeSection />

      {/* Premium Healthcare Donation Campaign Banner */}
      <DonationBanner />

      {/* Recent Donations / हाल ही में मिला सहयोग */}
      <RecentContributionsStrip />

      {/* ── Notification + Membership Card Preview — Desktop ── */}
      <div
        className="notif-cards-desktop"
        style={{ background: "#f8fafc", padding: "28px 0", marginTop: 0, borderTop: "1px solid #e2e8f0", borderBottom: "1px solid #e2e8f0" }}
      >
        <div
          className="notif-cards-desktop-inner"
          style={{
            maxWidth: 1400,
            width: "100%",
            margin: "0 auto",
            padding: "0 40px",
            boxSizing: "border-box",
            display: "flex",
            gap: 24,
            alignItems: "stretch",
            justifyContent: "center",
          }}
        >
          {/* Notifications Ticker Column */}
          <div
            style={{
              flex: "1 1 0",
              minWidth: 0,
              maxWidth: "50%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <NotificationTicker
              notifications={notifications}
              onSeeMore={() => onNavigate("notifications")}
              isMobile={false}
            />
          </div>

          {/* Membership Card Preview Box */}
          <div
            style={{
              flex: "1 1 0",
              minWidth: 0,
              maxWidth: "50%",
              display: "flex",
              flexDirection: "column",
              borderRadius: 12,
              border: "1.5px solid #dcfce7",
              background: "#fff",
              overflow: "hidden",
              boxShadow: "0 8px 24px -4px rgba(22, 163, 74, 0.08), 0 4px 12px -2px rgba(0,0,0,0.04)",
            }}
          >
            {/* Header: Green Gradient with Red & White badge */}
            <div
              style={{
                background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)",
                padding: "14px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                borderBottom: "2px solid #166534",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Award size={22} color="#fff" strokeWidth={2.2} />
                </div>
                <div>
                  <h2
                    style={{
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: 17,
                      margin: 0,
                      letterSpacing: "0.01em",
                      lineHeight: 1.2,
                    }}
                  >
                    Dummy Donation Certificate
                  </h2>
                  <div
                    style={{
                      color: "#dcfce7",
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: "0.02em",
                      marginTop: 2,
                    }}
                  >
                    दान प्रमाण पत्र का नमूना
                  </div>
                </div>
              </div>

              <span
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 800,
                  padding: "4px 9px",
                  borderRadius: 4,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  boxShadow: "0 2px 6px rgba(220,38,38,0.3)",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                SAMPLE PREVIEW
              </span>
            </div>

            {/* Showcase Body */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "8px",
                background: "linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)",
              }}
            >
              <div
                style={{
                  width: "100%",
                  borderRadius: 8,
                  overflow: "hidden",
                  boxShadow: "0 6px 18px rgba(0, 0, 0, 0.08)",
                  border: "1px solid #e2e8f0",
                  transition: "transform 0.25s ease, box-shadow 0.25s ease",
                  // TEMP-DISABLED: membership
                  // cursor: "pointer",
                }}
                className="membership-card-frame"
              // TEMP-DISABLED: membership
              // onClick={() => onNavigate("membership")}
              // title="Click to view Membership & Benefits"
              >
                <img
                  src={cardImg1}
                  alt="Dummy Donation Certificate Preview"
                  width={1510}
                  height={1041}
                  draggable={false}
                  style={{
                    width: "100%",
                    height: "auto",
                    objectFit: "contain",
                    display: "block",
                    aspectRatio: "1510 / 1041",
                    borderRadius: 6,
                  }}
                />
              </div>

              {/* Action Bar */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  marginTop: 8,
                  paddingTop: 8,
                  borderTop: "1px dashed #cbd5e1",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                  <span style={{ fontSize: 11.5, color: "#166534", fontWeight: 700 }}>Sample Donation Certificate – For Reference Only</span>
                </div>
                {/* TEMP-DISABLED: membership */}
                {/* <button
                  type="button"
                  onClick={() => onNavigate("membership")}
                  style={{
                    background: "#15803d",
                    color: "#fff",
                    border: "none",
                    borderRadius: 4,
                    padding: "5px 12px",
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#166534")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "#15803d")}
                >
                  <span>Card Benefits</span>
                  <span style={{ fontSize: 11 }}>➔</span>
                </button> */}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Notifications + Cards — Mobile ── */}
      <div
        className="notif-cards-mobile"
        style={{
          display: "none",
          gap: 16,
          padding: "18px 12px",
          background: "#f8fafc",
          alignItems: "stretch",
          flexDirection: "column",
          borderTop: "1px solid #e2e8f0",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <NotificationTicker
            notifications={notifications}
            onSeeMore={() => onNavigate("notifications")}
            isMobile={true}
          />
        </div>

        {/* Mobile Membership Card Preview Box */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            borderRadius: 12,
            border: "1.5px solid #dcfce7",
            background: "#fff",
            overflow: "hidden",
            boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
          }}
        >
          {/* Mobile Card Header */}
          <div
            style={{
              background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)",
              padding: "10px 14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              borderBottom: "2px solid #166534",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <Award size={18} color="#fff" strokeWidth={2.2} style={{ flexShrink: 0 }} />
              <div>
                <h2 style={{ color: "#fff", fontWeight: 800, fontSize: 13, margin: 0, lineHeight: 1.2 }}>
                  Dummy Donation Certificate
                </h2>
                <div style={{ color: "#dcfce7", fontSize: 9.5, fontWeight: 600, marginTop: 1 }}>
                  दान प्रमाण पत्र का नमूना
                </div>
              </div>
            </div>
            <span
              style={{
                background: "#dc2626",
                color: "#fff",
                fontSize: 8.5,
                fontWeight: 800,
                padding: "2px 6px",
                borderRadius: 3,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              SAMPLE PREVIEW
            </span>
          </div>

          <div
            style={{
              padding: "6px",
              background: "linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: "100%",
                borderRadius: 6,
                overflow: "hidden",
                boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                border: "1px solid #e2e8f0",
                // TEMP-DISABLED: membership
                // cursor: "pointer",
              }}
            // TEMP-DISABLED: membership
            // onClick={() => onNavigate("membership")}
            >
              <img
                src={cardImg1}
                alt="Dummy Donation Certificate Preview"
                width={1510}
                height={1041}
                draggable={false}
                style={{
                  width: "100%",
                  height: "auto",
                  objectFit: "contain",
                  display: "block",
                  aspectRatio: "1510 / 1041",
                  borderRadius: 5,
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                marginTop: 8,
                paddingTop: 8,
                borderTop: "1px dashed #cbd5e1",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                <span style={{ fontSize: 10.5, color: "#166534", fontWeight: 700 }}>Sample Donation Certificate – For Reference Only</span>
              </div>
              {/* TEMP-DISABLED: membership */}
              {/* <button
                type="button"
                onClick={() => onNavigate("membership")}
                style={{
                  background: "#15803d",
                  color: "#fff",
                  border: "none",
                  borderRadius: 4,
                  padding: "4px 9px",
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Card Details ➔
              </button> */}
            </div>
          </div>
        </div>
      </div>

      {/* Intro Section */}
      <div
        className="intro-section"
        style={{
          padding: "40px 0",
          background: "#F4F9F5",
          marginTop: 24,
        }}
      >
        <div className="intro-container">
          <div className="intro-header">
            <div className="intro-eyebrow">
              <span className="intro-eyebrow-dot" aria-hidden="true" />
              <span>ABOUT THE INITIATIVE</span>
            </div>
            <h2 className="intro-main-title">Jan Arogya Pariyojana</h2>
            <div className="intro-hindi-title">जन आरोग्य परियोजना</div>
            <div className="intro-title-underline" aria-hidden="true" />
          </div>

          <div className="intro-inner">
            {/* English Card */}
            <div className="intro-card">
              <div className="intro-block-head">
                <div className="intro-icon-box" aria-hidden="true">
                  <BookOpen size={18} strokeWidth={2} />
                </div>
                <h3 className="intro-card-title">Introduction</h3>
              </div>
              <p className="intro-body-text">
                Jan Arogya Pariyojana is a public-interest-oriented health awareness and support initiative whose main objective is to assist common citizens in accessing health-related information, primary health awareness, and available health facilities.
              </p>

              <hr className="intro-divider" />

              <div className="intro-purpose-wrap">
                <div className="intro-block-head">
                  <div className="intro-icon-box" aria-hidden="true">
                    <Target size={18} strokeWidth={2} />
                  </div>
                  <h3 className="intro-card-title">Our Purpose</h3>
                </div>
                <p className="intro-body-text">
                  To increase health awareness among the general public, deliver health-related information in rural areas, and collaborate in organizing free and accessible health awareness camps.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate("about")}
                  className="intro-read-btn"
                >
                  <span>Read More</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            {/* Hindi Card */}
            <div className="intro-card">
              <div className="intro-block-head">
                <div className="intro-icon-box" aria-hidden="true">
                  <BookOpen size={18} strokeWidth={2} />
                </div>
                <h3 className="intro-card-title">परिचय</h3>
              </div>
              <p className="intro-body-text">
                जन आरोग्य परियोजना एक जनहित आधारित स्वास्थ्य जागरूकता एवं सहायता पहल है, जिसका मुख्य उद्देश्य आम नागरिकों को स्वास्थ्य संबंधी जानकारी, प्राथमिक स्वास्थ्य जागरूकता तथा उपलब्ध स्वास्थ्य सुविधाओं तक पहुँचने में सहयोग प्रदान करना है।
              </p>

              <hr className="intro-divider" />

              <div className="intro-purpose-wrap">
                <div className="intro-block-head">
                  <div className="intro-icon-box" aria-hidden="true">
                    <Target size={18} strokeWidth={2} />
                  </div>
                  <h3 className="intro-card-title">हमारा उद्देश्य</h3>
                </div>
                <p className="intro-body-text">
                  आम नागरिकों में स्वास्थ्य जागरूकता बढ़ाना। ग्रामीण क्षेत्रों में स्वास्थ्य संबंधी जानकारी पहुँचाना। निःशुल्क एवं सुलभ स्वास्थ्य जागरूकता शिविर आयोजित करने में सहयोग।
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate("about")}
                  className="intro-read-btn"
                >
                  <span>अधिक पढ़ें</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <style>
          {`
    .intro-container { max-width: 1400px; margin: 0 auto; padding: 0 40px; box-sizing: border-box; }
    .intro-header { text-align: center; margin-bottom: 24px; }
    .intro-eyebrow {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      color: #15803D;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .intro-eyebrow-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #15803D;
      display: inline-block;
    }
    .intro-main-title {
      margin: 6px 0 3px;
      font-size: 28px;
      font-weight: 800;
      color: #14532D;
      line-height: 1.25;
      letter-spacing: -0.01em;
    }
    .intro-hindi-title {
      font-size: 21px;
      font-weight: 700;
      color: #15803D;
      line-height: 1.3;
      margin-bottom: 10px;
    }
    .intro-title-underline {
      width: 48px;
      height: 3px;
      background: #15803D;
      border-radius: 2px;
      margin: 0 auto;
    }
    .intro-inner {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
      align-items: stretch;
    }
    .intro-card {
      background: #FFFFFF;
      border: 1px solid #D1E7D5;
      border-radius: 12px;
      padding: 24px 26px;
      box-shadow: 0 1px 3px rgba(20, 83, 45, 0.04);
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      min-width: 0;
    }
    .intro-block-head {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 10px;
    }
    .intro-icon-box {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: #EBF5ED;
      color: #14532D;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .intro-card-title {
      margin: 0;
      font-size: 18px;
      font-weight: 700;
      color: #14532D;
      line-height: 1.3;
    }
    .intro-body-text {
      margin: 0;
      font-size: 15px;
      line-height: 1.75;
      color: #374151;
      word-break: normal;
      overflow-wrap: break-word;
    }
    .intro-divider {
      border: none;
      border-top: 1px solid #E2EFE5;
      margin: 18px 0;
      width: 100%;
    }
    .intro-purpose-wrap {
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .intro-read-btn {
      margin-top: auto;
      padding: 14px 0 0;
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: none;
      border: none;
      color: #15803D;
      font-size: 14.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .intro-read-btn:hover {
      color: #14532D;
      text-decoration: underline;
    }
    @media (max-width: 767px) {
      .intro-section { padding: 28px 0 !important; }
      .intro-container { padding: 0 14px; }
      .intro-header { margin-bottom: 18px; }
      .intro-main-title { font-size: 22px; }
      .intro-hindi-title { font-size: 18px; }
      .intro-inner { grid-template-columns: 1fr; gap: 16px; }
      .intro-card { padding: 18px 16px; }
      .intro-card-title { font-size: 16px; }
      .intro-body-text { font-size: 14px; line-height: 1.65; }
      .intro-divider { margin: 14px 0; }
      .intro-read-btn { font-size: 14px; padding-top: 12px; }
    }
    `}
        </style>
      </div>

      {/* Certificates */}
      <div
        className="cert-section"
        style={{
          padding: "28px 40px",
          background: "#f8f8f8",
          marginTop: 24,
        }}
      >
        <div style={{ maxWidth: 1400, margin: "0 auto" }}>
          <CertSlider />
          {/* TEMP-DISABLED: enquiry, broucher, services buttons
          <div
            style={{
              display: "grid",
              // TEMP-DISABLED: membership
              // gridTemplateColumns: "repeat(4, 1fr)",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 10,
            }}
            className="cert-btn-grid"
          >
            {[
              { label: "Enquiry", page: "enquiry" },
              { label: "Broucher", page: null, pdf: brochurePDF },
              // TEMP-DISABLED: membership
              // { label: "Membership", page: "membership" },
              { label: "Services", page: "services" },
            ].map((btn, i) => (
              <button
                key={i}
                className="cert-btn"
                onClick={() => {
                  if (btn.page) onNavigate(btn.page);
                  else if (btn.pdf) window.open(btn.pdf, "_blank");
                }}
                style={{
                  background: GREEN,
                  color: "#000",
                  fontWeight: 900,
                  padding: "14px 4px",
                  borderRadius: 4,
                  border: "none",
                  cursor: btn.page || btn.pdf ? "pointer" : "default",
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>
          */}
        </div>
      </div>

      {activeCamps.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <CampSlider camps={activeCamps} isFullWidth={true} />
        </div>
      )}

      {/* ── LATEST FEEDS & UPDATES ── */}
      {(loadingFeeds || (feeds && feeds.length > 0)) && (
        <div className="cert-section" style={{ background: "#f8f9fa", padding: "28px 40px", marginTop: 24, borderTop: "1px solid #eee", borderBottom: "1px solid #eee" }}>
          <div style={{ maxWidth: 1400, margin: "0 auto" }}>
            {/* ── BALANCED LEFT-ALIGNED HEADING ── */}
            <div style={{ marginBottom: 28, textAlign: "left" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#15803d" }} />
                <span style={{ fontSize: "0.76rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "#15803d" }}>
                  Community & Healthcare Updates
                </span>
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 28,
                  fontWeight: 900,
                  color: "#1a2a4a",
                  textTransform: "uppercase",
                  letterSpacing: "0.02em",
                  lineHeight: 1.25,
                  textAlign: "left",
                }}
              >
                LATEST FEEDS & UPDATES
              </h2>
              <div style={{ width: 48, height: 3.5, background: "linear-gradient(90deg, #15803d, #4ade80)", borderRadius: 2, marginTop: 10 }} />
            </div>

            {loadingFeeds ? (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 200 }}>
                <style>{`@keyframes feedspin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                <div style={{ width: 40, height: 40, borderRadius: "50%", border: "4px solid #eee", borderTopColor: "#15803d", animation: "feedspin 1s linear infinite" }} />
              </div>
            ) : (
              <>
                <FeedSlider feeds={feeds} setSelectedFeed={setSelectedFeed} />
                <div style={{ textAlign: "center", marginTop: 32 }}>
                  <button
                    onClick={() => onNavigate("feeds")}
                    style={{
                      background: "#15803d",
                      color: "#fff",
                      border: "none",
                      padding: "12px 32px",
                      fontSize: 15,
                      fontWeight: "bold",
                      borderRadius: 25,
                      cursor: "pointer",
                      boxShadow: "0 4px 14px rgba(21, 128, 61, 0.25)",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => { e.target.style.background = "#16a34a"; e.target.style.transform = "translateY(-1px)"; }}
                    onMouseLeave={(e) => { e.target.style.background = "#15803d"; e.target.style.transform = "translateY(0)"; }}
                  >
                    View All Feeds
                  </button>
                </div>
              </>
            )}
          </div>

          {selectedFeed && (() => {
            const BASE_URL = import.meta.env.VITE_API_URL
              ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "")
              : "http://localhost:3005";
            const getImageUrl = (url) => {
              if (!url) return "";
              if (url.startsWith("http")) return url;
              if (url.startsWith("/")) return `${BASE_URL}${url}`;
              return `${BASE_URL}/${url}`;
            };
            return (
              <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={() => setSelectedFeed(null)}>
                <div style={{ background: "#fff", borderRadius: 8, padding: 0, maxWidth: 600, width: "100%", maxHeight: "90vh", overflowY: "auto", position: "relative", display: "flex", flexDirection: "column", borderTop: "4px solid #0aca00" }} onClick={e => e.stopPropagation()}>
                  <div style={{ position: "sticky", top: 0, background: "#fff", zIndex: 10, padding: "16px 24px", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h3 style={{ margin: 0, color: "#0aca00", fontSize: 20 }}>Feed Details</h3>
                    <button onClick={() => setSelectedFeed(null)} style={{ background: "none", border: "none", fontSize: 28, cursor: "pointer", color: "#555", lineHeight: 1 }}>&times;</button>
                  </div>
                  <div style={{ padding: 24 }}>
                    {selectedFeed.image && (
                      <div style={{ width: "100%", height: 300, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8f9fa", borderRadius: 8, marginBottom: 20 }}>
                        <div style={{ position: "absolute", top: -20, left: -20, right: -20, bottom: -20, backgroundImage: `url(${getImageUrl(selectedFeed.image)})`, backgroundSize: "cover", backgroundPosition: "center", filter: "blur(15px)", opacity: 0.5, zIndex: 0 }} />
                        <img src={getImageUrl(selectedFeed.image)} alt="Feed" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", position: "relative", zIndex: 1 }} />
                      </div>
                    )}
                    {selectedFeed.images && selectedFeed.images.length > 0 && !selectedFeed.image && (
                      <div style={{ width: "100%", height: 300, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8f9fa", borderRadius: 8, marginBottom: 20 }}>
                        <div style={{ position: "absolute", top: -20, left: -20, right: -20, bottom: -20, backgroundImage: `url(${getImageUrl(selectedFeed.images[0])})`, backgroundSize: "cover", backgroundPosition: "center", filter: "blur(15px)", opacity: 0.5, zIndex: 0 }} />
                        <img src={getImageUrl(selectedFeed.images[0])} alt="Feed" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", position: "relative", zIndex: 1 }} />
                      </div>
                    )}
                    <style>{`
                    .feed-modal-text::-webkit-scrollbar { width: 6px; }
                    .feed-modal-text::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 4px; }
                    .feed-modal-text::-webkit-scrollbar-thumb { background: #0aca00; border-radius: 4px; }
                  `}</style>
                    <div className="feed-modal-text" style={{ maxHeight: "30vh", overflowY: "auto", paddingRight: 8, marginBottom: 20 }}>
                      <p style={{ margin: 0, color: "#333", fontSize: 16, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                        {selectedFeed.text}
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, borderTop: "1px solid #eee", paddingTop: 16 }}>
                      <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#0aca00", overflow: "hidden", flexShrink: 0, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "bold", fontSize: 14, letterSpacing: 0.5 }}>
                        <span>{selectedFeed.author?.name ? selectedFeed.author.name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('').toUpperCase() : "U"}</span>
                        {selectedFeed.author?.photo && (
                          <img
                            src={getImageUrl(selectedFeed.author.photo)}
                            alt=""
                            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 1 }}
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        )}
                      </div>
                      <div style={{ overflow: "hidden" }}>
                        <div style={{ fontWeight: 600, fontSize: 15, color: "#111", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {selectedFeed.author?.name || "Jan Arogya Pariyojana Member"}
                        </div>
                        <div style={{ fontSize: 13, color: "#777" }}>
                          {new Date(selectedFeed.createdAt).toLocaleDateString("en-US", { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

        </div>
      )}

      <div
        className="accred-section"
        style={{
          background: "#fff",
          borderTop: "1px solid #eee",
          marginTop: 24,
          padding: "32px 0",
        }}
      >
        <div
          style={{
            margin: "0 auto",
            maxWidth: 1200,
            width: "100%",
            padding: "0 24px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <p
            className="accred-label"
            style={{
              fontWeight: 700,
              color: "#aaa",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              marginBottom: 18,
              textAlign: "center",
            }}
          >
            ACCREDITATIONS &amp; FOLLOWS GUIDELINES
          </p>
          <div
            className="accred-logos"
            style={{
              display: "flex",
              justifyContent: "space-around",
              alignItems: "center",
              gap: 32,
              flexWrap: "wrap",
              width: "100%",
            }}
          >
            {[myGovLogo, unicefLogo, nitiAayogLogo, msmeLogo].map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`accreditation-${i}`}
                className="accred-logo"
                style={{ width: "auto", objectFit: "contain" }}
              />
            ))}
          </div>
        </div>
        <style>
          {`
      @media (max-width:767px){
        .accred-label{ font-size:11px; }
        .accred-logos{ flex-wrap: wrap !important; justify-content: center !important; gap: 16px 24px !important; }
        .accred-logo{ height: 48px !important; width: auto !important; max-width: 110px !important; }
      }
    `}
        </style>
      </div>
    </>
  );
}
/* ─── FEEDS PAGE (COMMUNITY UPDATES) ─── */
function FeedsPage() {
  const [feeds, setFeeds] = useState([]);
  const [selectedFeed, setSelectedFeed] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFeeds = async () => {
      try {
        setLoading(true);
        const res = await apiRequest(`/feeds/public/all?page=${page}&limit=12`, { method: "GET" });
        if (res.success && res.data) {
          if (page === 1) {
            setFeeds(res.data);
          } else {
            setFeeds(prev => [...prev, ...res.data]);
          }
          if (res.pagination) {
            setTotalPages(res.pagination.pages);
          }
        }
      } catch (err) {
        console.error("Failed to fetch feeds:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeeds();
  }, [page]);

  const BASE_URL = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "")
    : "http://localhost:3005";
  const getImageUrl = (rawUrl) => {
    if (!rawUrl) return "";
    const url = rawUrl.replace(/\\/g, "/");
    if (url.startsWith("http")) return url;
    if (url.startsWith("/")) return `${BASE_URL}${url}`;
    return `${BASE_URL}/${url}`;
  };

  return (
    <div style={{ background: "#f8faf8", padding: "50px 24px 80px", minHeight: "85vh" }}>
      <style>{`
        .feeds-page-card {
          background: #ffffff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 16px -2px rgba(0, 0, 0, 0.05);
          border: 1px solid #e2ece2;
          display: flex;
          flex-direction: column;
          height: 100%;
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
        }
        .feeds-page-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 28px -4px rgba(20, 83, 45, 0.12);
          border-color: #86efac;
        }
        .feed-view-more-link {
          color: #15803d;
          font-weight: 700;
          cursor: pointer;
          font-size: 13px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: color 0.15s ease;
        }
        .feed-view-more-link:hover {
          color: #166534;
          text-decoration: underline;
        }
        .feed-modal-scroll::-webkit-scrollbar { width: 6px; }
        .feed-modal-scroll::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; }
        .feed-modal-scroll::-webkit-scrollbar-thumb { background: #15803d; border-radius: 4px; }
      `}</style>

      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* ── HEADING SECTION ── */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            padding: "6px 16px",
            borderRadius: 999,
            marginBottom: 12
          }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#15803d" }} />
            <span style={{ fontSize: "0.78rem", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#15803d" }}>
              Community &amp; Healthcare Updates
            </span>
          </div>

          <h2 style={{
            margin: "0 0 12px",
            fontSize: "clamp(26px, 3.5vw, 34px)",
            fontWeight: 900,
            color: "#1a2a4a",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            lineHeight: 1.25
          }}>
            LATEST FEEDS & UPDATES
          </h2>

          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            marginTop: 4
          }}>
            <div style={{ width: 36, height: 3, background: "#15803d", borderRadius: 2 }} />
            <div style={{ width: 8, height: 3, background: "#FF9933", borderRadius: 2 }} />
            <div style={{ width: 36, height: 3, background: "#15803d", borderRadius: 2 }} />
          </div>
        </div>

        {/* ── FEED LIST / GRID ── */}
        {loading && page === 1 ? (
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "40vh", gap: 14 }}>
            <style>{`@keyframes feedspin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            <div style={{ width: 44, height: 44, borderRadius: "50%", border: "4px solid #dcfce7", borderTopColor: "#15803d", animation: "feedspin 0.9s linear infinite" }} />
            <span style={{ color: "#64748b", fontSize: 14, fontWeight: 600 }}>Loading latest feeds...</span>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
            gap: 24
          }}>
            {feeds.map((feed, i) => (
              <div key={feed._id || i} className="feeds-page-card">
                {/* Image Section */}
                {(feed.image || (feed.images && feed.images.length > 0)) && (
                  <div style={{
                    width: "100%",
                    height: 220,
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#f0fdf4"
                  }}>
                    <div style={{
                      position: "absolute",
                      top: -20,
                      left: -20,
                      right: -20,
                      bottom: -20,
                      backgroundImage: `url(${getImageUrl(feed.image || feed.images[0])})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      filter: "blur(14px)",
                      opacity: 0.35,
                      zIndex: 0
                    }} />
                    <img
                      src={getImageUrl(feed.image || feed.images[0])}
                      alt="Feed"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                        position: "relative",
                        zIndex: 1
                      }}
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>
                )}

                {/* Content Section */}
                <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between" }}>
                  <div>
                    <div style={{
                      margin: "0 0 10px 0",
                      color: "#334155",
                      fontSize: 14,
                      lineHeight: 1.65,
                      display: "-webkit-box",
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      minHeight: "4.8em",
                      whiteSpace: "pre-wrap"
                    }}>
                      {feed.text}
                    </div>

                    {feed.text && feed.text.length > 80 ? (
                      <div style={{ marginBottom: 16 }}>
                        <span
                          onClick={() => setSelectedFeed(feed)}
                          className="feed-view-more-link"
                        >
                          View More →
                        </span>
                      </div>
                    ) : (
                      <div style={{ marginBottom: 16, height: 20 }}></div>
                    )}
                  </div>

                  {/* Author & Likes Meta */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    borderTop: "1px solid #f1f5f9",
                    paddingTop: 14
                  }}>
                    <div style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #15803d, #16a34a)",
                      overflow: "hidden",
                      flexShrink: 0,
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: 13,
                      letterSpacing: 0.5,
                      boxShadow: "0 2px 6px rgba(21, 128, 61, 0.2)"
                    }}>
                      <span>
                        {feed.author?.name
                          ? feed.author.name.split(" ").filter(Boolean).slice(0, 2).map(n => n[0]).join("").toUpperCase()
                          : "U"}
                      </span>
                      {feed.author?.photo && (
                        <img
                          src={getImageUrl(feed.author.photo)}
                          alt=""
                          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 1 }}
                          onError={(e) => { e.target.style.display = "none"; }}
                        />
                      )}
                    </div>

                    <div style={{ overflow: "hidden", flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: "#1a2a4a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {feed.author?.name || "Jan Arogya Pariyojana Member"}
                      </div>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                        {new Date(feed.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </div>
                    </div>

                    {/* Like Count */}
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      color: "#15803d",
                      background: "#f0fdf4",
                      border: "1px solid #dcfce7",
                      padding: "4px 10px",
                      borderRadius: 999,
                      fontSize: 12.5,
                      fontWeight: "bold",
                      flexShrink: 0
                    }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                      </svg>
                      <span>{feed.likes?.length || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── DETAIL MODAL ── */}
        {selectedFeed && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(15, 23, 42, 0.65)",
              backdropFilter: "blur(4px)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 20
            }}
            onClick={() => setSelectedFeed(null)}
          >
            <div
              style={{
                background: "#ffffff",
                borderRadius: 14,
                padding: 0,
                maxWidth: 620,
                width: "100%",
                maxHeight: "90vh",
                overflowY: "auto",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                borderTop: "4px solid #15803d",
                boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)"
              }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{
                position: "sticky",
                top: 0,
                background: "#ffffff",
                zIndex: 10,
                padding: "16px 24px",
                borderBottom: "1px solid #e2e8f0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#15803d" }} />
                  <h3 style={{ margin: 0, color: "#14532D", fontSize: 18, fontWeight: 800 }}>
                    Feed Details / विवरण
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedFeed(null)}
                  style={{
                    background: "#f1f5f9",
                    border: "none",
                    borderRadius: "50%",
                    width: 32,
                    height: 32,
                    fontSize: 20,
                    cursor: "pointer",
                    color: "#475569",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    lineHeight: 1
                  }}
                  aria-label="Close"
                >
                  &times;
                </button>
              </div>

              <div style={{ padding: 24 }}>
                {(selectedFeed.image || (selectedFeed.images && selectedFeed.images.length > 0)) && (
                  <div style={{
                    width: "100%",
                    height: 300,
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#f0fdf4",
                    borderRadius: 10,
                    marginBottom: 20
                  }}>
                    <div style={{
                      position: "absolute",
                      top: -20,
                      left: -20,
                      right: -20,
                      bottom: -20,
                      backgroundImage: `url(${getImageUrl(selectedFeed.image || selectedFeed.images[0])})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      filter: "blur(14px)",
                      opacity: 0.35,
                      zIndex: 0
                    }} />
                    <img
                      src={getImageUrl(selectedFeed.image || selectedFeed.images[0])}
                      alt="Feed"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        display: "block",
                        position: "relative",
                        zIndex: 1
                      }}
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  </div>
                )}

                <div className="feed-modal-scroll" style={{ maxHeight: "30vh", overflowY: "auto", paddingRight: 8, marginBottom: 20 }}>
                  <p style={{ margin: 0, color: "#334155", fontSize: 15, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                    {selectedFeed.text}
                  </p>
                </div>

                <div style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderTop: "1px solid #e2e8f0",
                  paddingTop: 16
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #15803d, #16a34a)",
                      overflow: "hidden",
                      flexShrink: 0,
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontWeight: "bold",
                      fontSize: 14,
                      letterSpacing: 0.5
                    }}>
                      <span>
                        {selectedFeed.author?.name
                          ? selectedFeed.author.name.split(" ").filter(Boolean).slice(0, 2).map(n => n[0]).join("").toUpperCase()
                          : "U"}
                      </span>
                      {selectedFeed.author?.photo && (
                        <img
                          src={getImageUrl(selectedFeed.author.photo)}
                          alt=""
                          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 1 }}
                          onError={(e) => { e.target.style.display = "none"; }}
                        />
                      )}
                    </div>
                    <div style={{ overflow: "hidden" }}>
                      <div style={{ fontWeight: 700, fontSize: 14.5, color: "#1a2a4a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {selectedFeed.author?.name || "Jan Arogya Pariyojana Member"}
                      </div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>
                        {new Date(selectedFeed.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </div>
                    </div>
                  </div>

                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    color: "#15803d",
                    background: "#f0fdf4",
                    border: "1px solid #dcfce7",
                    padding: "6px 12px",
                    borderRadius: 999,
                    fontSize: 13,
                    fontWeight: "bold"
                  }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                    <span>{selectedFeed.likes?.length || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── LOAD MORE BUTTON ── */}
        {page < totalPages && (
          <div style={{ textAlign: "center", marginTop: 44 }}>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={loading}
              style={{
                background: "#15803d",
                color: "#ffffff",
                border: "none",
                padding: "13px 36px",
                fontSize: 15,
                fontWeight: 800,
                borderRadius: 999,
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: "0 4px 14px rgba(21, 128, 61, 0.25)",
                opacity: loading ? 0.7 : 1,
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.background = "#16a34a";
                  e.target.style.transform = "translateY(-1px)";
                  e.target.style.boxShadow = "0 6px 18px rgba(21, 128, 61, 0.35)";
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.target.style.background = "#15803d";
                  e.target.style.transform = "translateY(0)";
                  e.target.style.boxShadow = "0 4px 14px rgba(21, 128, 61, 0.25)";
                }
              }}
            >
              {loading ? "Loading..." : "Load More Feeds"}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

/* ─── Authentic 24-Spoke Ashoka Chakra (Indian National Emblem) ─── */
function AshokaChakra({ size = 44 }) {
  // Exactly 24 evenly spaced spokes (every 15 degrees from 0 to 345)
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ display: "block", flexShrink: 0 }}
      aria-label="Ashoka Chakra"
    >
      {/* Outer Rim */}
      <circle cx="50" cy="50" r="46" fill="none" stroke="#000080" strokeWidth="3.5" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="#000080" strokeWidth="1" opacity="0.35" />
      {/* 24 Evenly Spaced Spokes */}
      {spokes.map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const x2 = 50 + 42 * Math.cos(rad);
        const y2 = 50 + 42 * Math.sin(rad);
        return (
          <line
            key={i}
            x1="50"
            y1="50"
            x2={x2}
            y2={y2}
            stroke="#000080"
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}
      {/* Central Hub */}
      <circle cx="50" cy="50" r="8" fill="#000080" />
      <circle cx="50" cy="50" r="3" fill="#ffffff" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════
   MAIN EXPORT
   ══════════════════════════════════════════════════════ */
import { useLandingConfig } from "../context/LandingConfigContext";

export default function JSSAbhiyan() {
  const routerNavigate = useNavigate();
  const location = useLocation();
  const activePage = PATH_TO_PAGE[location.pathname] || "home";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { landingConfig, loadingConfig } = useLandingConfig();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navigate = (page) => {
    setMobileMenuOpen(false);
    const path = PAGE_TO_PATH[page] || "/";
    if (page === "donation") {
      const params = new URLSearchParams(location.search);
      const currentLang = params.get("lang");
      const lang = currentLang === "hi" || currentLang === "en" ? currentLang : "en";
      routerNavigate(`${path}?lang=${lang}`);
    } else {
      routerNavigate(path);
    }
    window.scrollTo(0, 0);
  };

  const renderPage = () => {
    switch (activePage) {
      case "about":
        return <AboutPage onNavigate={navigate} />;
      case "feeds":
        return <FeedsPage />;
      // TEMP-DISABLED: membership
      // case "membership":
      //   return <MembershipPage />;
      case "services":
        return <ServicesPage />;
      case "jobs":
        return <JobsPage />;
      case "notifications":
        return <NotificationsPage />;
      case "gallery":
        return <GalleryPage />;
      case "verification":
        return <VerificationPage />;
      case "contacts":
        return <ContactsPage />;
      case "privacy":
        return <PrivacyPolicy />;
      case "refund":
        return <RefundPage />;
      case "terms":
        return <TermsPage />;
      case "enquiry":
        return <EnquiryPage />;
      case "donation":
        return <DonationPage />;
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  const socialLinks = [
    {
      name: "Facebook",
      bg: "#1877F2",
      url: landingConfig?.socialMedia?.facebook || "https://www.facebook.com/",
      content: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="white">
          <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
        </svg>
      ),
    },
    {
      name: "Instagram",
      bg: "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
      url: landingConfig?.socialMedia?.instagram || "https://www.instagram.com/",
      content: (
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      ),
    },
    {
      name: "YouTube",
      bg: "#FF0000",
      url: landingConfig?.socialMedia?.youtube || "https://www.youtube.com/",
      content: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="white">
          <path d="M21.58 7.19c-.23-.86-.91-1.54-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42c-.86.23-1.54.91-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81c.23.86.91 1.54 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42c.86-.23 1.54-.91 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81zM10 15V9l5.2 3-5.2 3z" />
        </svg>
      ),
    },
  ];

  const activeNavItem = navLinks.find((n) => n.page === activePage) || navLinks[0];

  return (
    <div
      style={{
        fontFamily: "'Segoe UI', sans-serif",
        color: "#333",
        background: "#fff",
        overflowX: "clip",
        width: "100%",
        maxWidth: "100%",
        margin: 0,
        padding: 0,
      }}
    >
      {/* Top Contact Bar */}
      <div
        className="tb-topbar"
        style={{
          background: "#ffffff",
          boxSizing: "border-box",
          position: "relative",
          width: "100%",
          padding: 0,
          margin: 0,
        }}
      >
        <div
          className="tb-topbar-inner"
          style={{
            background: GREEN,
            borderRadius: "0 0 40px 40px",
            width: "fit-content",
            maxWidth: "calc(100% - 16px)",
            margin: "0 auto",
            padding: "10px 30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            boxSizing: "border-box",
          }}
        >
          {/* Phone + Email */}
          <div
            className="tb-left"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
              flexWrap: "wrap",
            }}
          >
            <a
              href={`tel:${landingConfig?.contactUs?.phones?.[0] || "+919546599311"}`}
              className="tb-phone"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                color: "#000000",
                fontSize: 13.5,
                fontWeight: 600,
                whiteSpace: "nowrap",
                textDecoration: "none",
              }}
              title="Call Jan Arogya Pariyojana"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000000"
                strokeWidth="2.2"
                style={{ flexShrink: 0 }}
              >
                <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" />
              </svg>
              {landingConfig?.contactUs?.phones?.[0] || "+91-9801060798"}
            </a>
            <a
              href={`mailto:${landingConfig?.contactUs?.emails?.[0] || "support@janarogyapariyojana.com"}`}
              className="tb-email"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                color: "#000000",
                fontSize: 13.5,
                fontWeight: 600,
                whiteSpace: "nowrap",
                textDecoration: "none",
              }}
              title="Email Jan Arogya Pariyojana Support"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000000"
                strokeWidth="2.2"
                style={{ flexShrink: 0 }}
              >
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M2 7l10 7 10-7" />
              </svg>
              {landingConfig?.contactUs?.emails?.[0] || "support@janarogyapariyojana.com"}
            </a>
          </div>
        </div>
      </div>

      {/* Desktop & Tablet Header (>= 768px) */}
      <header
        className="hdr-desktop"
        style={{
          background: "#ffffff",
          borderBottom: "1.5px solid #e2ece2",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <div
          className="hdr-desktop-inner"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",
            alignItems: "center",
            gap: 3,
            maxWidth: 1400,
            margin: "0 auto",
            padding: "8px 28px",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          {/* LEFT AREA: Jan Arogya Pariyojana Complete Logo */}
          <div style={{ display: "flex", alignItems: "center", justifySelf: "start", minWidth: 0 }}>
            <button
              onClick={() => navigate("home")}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
                display: "flex",
                alignItems: "center",
                textAlign: "left",
                maxWidth: "100%",
              }}
              title="Jan Arogya Pariyojana - Home"
            >
              <img
                src={janArogyaFullLogo}
                alt="Jan Arogya Pariyojana Logo"
                className="header-brand-logo"
                style={{
                  height: 148,
                  width: "auto",
                  maxWidth: 470,
                  objectFit: "contain",
                  display: "block",
                  filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.04))",
                }}
              />
            </button>
          </div>

          {/* CENTER AREA: Ashoka Chakra & Tricolour Hindi Slogan */}
          <div
            className="header-center-slogan"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              justifySelf: "center",
            }}
          >
            <AshokaChakra size={40} />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                whiteSpace: "nowrap",
                lineHeight: 1.2,
              }}
              className="slogan-text-row"
            >
              <span
                style={{
                  color: "#FF9933",
                  fontWeight: 800,
                  fontSize: 16.5,
                  letterSpacing: "0.02em",
                  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                }}
                className="slogan-word-saffron"
              >
                स्वस्थ नागरिक
              </span>
              <span style={{ color: "#94A3B8", fontWeight: 600, fontSize: 13 }}>–</span>
              <span
                style={{
                  color: "#000080",
                  fontWeight: 800,
                  fontSize: 16.5,
                  letterSpacing: "0.02em",
                  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                }}
                className="slogan-word-navy"
              >
                सशक्त समाज
              </span>
              <span style={{ color: "#94A3B8", fontWeight: 600, fontSize: 13 }}>–</span>
              <span
                style={{
                  color: "#138808",
                  fontWeight: 800,
                  fontSize: 16.5,
                  letterSpacing: "0.02em",
                  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                }}
                className="slogan-word-green"
              >
                स्वस्थ भारत
              </span>
            </div>
            <div
              className="slogan-subtext"
              style={{
                fontSize: "clamp(10.5px, 1.05vw, 13.5px)",
                fontWeight: 600,
                color: "#14532D",
                letterSpacing: "normal",
                lineHeight: 1.3,
                textAlign: "center",
                fontFamily: "'Noto Sans Devanagari', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                wordBreak: "normal",
                overflowWrap: "break-word",
                maxWidth: "100%",
              }}
            >
              संस्था केवल परियोजना की सह-संयोजक मात्र है।
            </div>
            <div
              style={{
                display: "flex",
                width: 130,
                height: 3,
                borderRadius: 2,
                overflow: "hidden",
              }}
              className="slogan-tricolour-bar"
            >
              <div style={{ flex: 1, background: "#FF9933" }} />
              <div style={{ width: 14, background: "#000080" }} />
              <div style={{ flex: 1, background: "#138808" }} />
            </div>
          </div>

          {/* RIGHT AREA: JOIN US CTA + Swachh Bharat + Social Media */}
          <div
            className="header-right-area"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              justifyContent: "center",
              gap: 10,
              justifySelf: "end",
            }}
          >
            <a
              href={`${import.meta.env.VITE_ACCOUNT_LOGIN_URL || (import.meta.env.DEV ? "http://localhost:5174/login" : "https://profile.janarogyapariyojana.com/")}?role=applicant`}
              className="header-joinus-btn"
              style={{
                background: "#07552E",
                border: "none",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: 13.5,
                padding: "5px 14px 5px 6px",
                borderRadius: "9999px",
                cursor: "pointer",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                letterSpacing: "0.01em",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
                boxShadow: "0 2px 8px rgba(7, 85, 46, 0.18)",
                transition: "all 0.22s ease",
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "9999px",
                  background: "#ffffff",
                  color: "#07552E",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </span>
              <span>My Profile</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, opacity: 0.92 }}>
                <line x1="7" y1="17" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </a>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <img
                src={swachhBharat}
                alt="Swachh Bharat"
                style={{ height: 68, width: "auto", objectFit: "contain", display: "block" }}
              />
              <div
                className="social-group"
                style={{
                  display: "flex",
                  gap: 7,
                  alignItems: "center",
                }}
              >
                {socialLinks.map((s, i) => (
                  <a
                    key={i}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-icon-btn"
                    style={{
                      background: s.bg,
                      borderRadius: 6,
                      width: 29,
                      height: 29,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      textDecoration: "none",
                      flexShrink: 0,
                      boxShadow: "0 2px 5px rgba(0,0,0,0.08)",
                      transition: "transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 4px 10px rgba(0,0,0,0.15)";
                      e.currentTarget.style.filter = "brightness(1.08)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 2px 5px rgba(0,0,0,0.08)";
                      e.currentTarget.style.filter = "brightness(1)";
                    }}
                    aria-label={s.name}
                  >
                    {s.content}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Purpose-Built Mobile Header (< 768px) */}
      <header
        className="hdr-mobile"
        style={{
          display: "none",
          flexDirection: "column",
          background: "#ffffff",
          borderBottom: "1.5px solid #e2ece2",
          padding: "10px 12px",
          gap: 9,
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* ROW 1: Dedicated Centered Large Complete Brand Logo */}
        <button
          onClick={() => navigate("home")}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "2px 0",
          }}
          title="Jan Arogya Pariyojana - Home"
        >
          <img
            src={janArogyaFullLogo}
            alt="Jan Arogya Pariyojana Logo"
            className="hdr-logo-mobile-img"
            style={{
              width: "100%",
              maxWidth: 340,
              height: "auto",
              aspectRatio: "2170 / 725",
              objectFit: "contain",
              display: "block",
            }}
          />
        </button>

        {/* ROW 2: Ashoka Chakra + Tricolour Slogan + JOIN US Button */}
        <div
          className="hdr-mobile-row2"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
            width: "100%",
            padding: "7px 10px",
            border: "1px solid #dce8dc",
            background: "#f8faf7",
            borderRadius: 8,
            boxSizing: "border-box",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, flex: "1 1 auto", minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center", minWidth: 0 }}>
              <AshokaChakra size={20} />
              <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 800, flexWrap: "wrap", justifyContent: "center", lineHeight: 1.25 }}>
                <span style={{ color: "#FF9933", whiteSpace: "nowrap" }}>स्वस्थ नागरिक</span>
                <span style={{ color: "#94A3B8" }}>–</span>
                <span style={{ color: "#000080", whiteSpace: "nowrap" }}>सशक्त समाज</span>
                <span style={{ color: "#94A3B8" }}>–</span>
                <span style={{ color: "#138808", whiteSpace: "nowrap" }}>स्वस्थ भारत</span>
              </div>
            </div>
            <div
              style={{
                fontSize: "clamp(10px, 2.7vw, 11.5px)",
                fontWeight: 600,
                color: "#14532D",
                letterSpacing: "normal",
                lineHeight: 1.3,
                textAlign: "center",
                fontFamily: "'Noto Sans Devanagari', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                wordBreak: "normal",
                overflowWrap: "break-word",
                maxWidth: "100%",
              }}
            >
              संस्था केवल परियोजना की सह-संयोजक मात्र है।
            </div>
            <div
              style={{
                display: "flex",
                width: 90,
                height: 2.5,
                borderRadius: 2,
                overflow: "hidden",
              }}
            >
              <div style={{ flex: 1, background: "#FF9933" }} />
              <div style={{ width: 10, background: "#000080" }} />
              <div style={{ flex: 1, background: "#138808" }} />
            </div>
          </div>
          <a
            href={`${import.meta.env.VITE_ACCOUNT_LOGIN_URL || (import.meta.env.DEV ? "http://localhost:5174/login" : "https://profile.janarogyapariyojana.com/")}?role=applicant`}
            className="header-joinus-btn-mobile"
            style={{
              background: "#07552E",
              border: "none",
              color: "#ffffff",
              fontWeight: 600,
              fontSize: 11.5,
              padding: "4px 10px 4px 4px",
              borderRadius: "9999px",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              whiteSpace: "nowrap",
              lineHeight: 1.2,
              letterSpacing: "0.01em",
              boxShadow: "0 2px 6px rgba(7, 85, 46, 0.18)",
              transition: "all 0.22s ease",
              flexShrink: 0,
            }}
          >
            <span
              style={{
                width: 20,
                height: 20,
                borderRadius: "9999px",
                background: "#ffffff",
                color: "#07552E",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </span>
            <span>My Profile</span>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, opacity: 0.92 }}>
              <line x1="7" y1="17" x2="17" y2="7"></line>
              <polyline points="7 7 17 7 17 17"></polyline>
            </svg>
          </a>
        </div>

        {/* ROW 3: Swachh Bharat Emblem + Social Media Icons */}
        <div
          className="hdr-mobile-row3"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            width: "100%",
          }}
        >
          <img
            src={swachhBharat}
            alt="Swachh Bharat"
            style={{
              height: 36,
              width: "auto",
              objectFit: "contain",
              flexShrink: 0,
            }}
          />
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            {socialLinks.map((s, i) => (
              <a
                key={i}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: s.bg,
                  borderRadius: 6,
                  width: 28,
                  height: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textDecoration: "none",
                  flexShrink: 0,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
                aria-label={s.name}
              >
                <span
                  style={{
                    transform: "scale(0.88)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {s.content}
                </span>
              </a>
            ))}
          </div>
        </div>
      </header>

      {/* Navigation Bar */}
      <nav
        aria-label="Main Navigation"
        style={{
          background: GREEN,
          width: "100%",
          boxSizing: "border-box",
          position: "relative",
        }}
      >
        {/* Desktop & Tablet Horizontal Menu (>= 768px) */}
        <ul
          className="nav-list"
          style={{
            margin: "0 auto",
            maxWidth: 1400,
            listStyle: "none",
            boxSizing: "border-box",
          }}
        >
          {navLinks.map((item, i) => {
            const isActive = activePage === item.page || (item.page === "home" && (activePage === "home" || !activePage));
            return (
              <li key={i} className="nav-item">
                <button
                  onClick={() => navigate(item.page)}
                  className={`nav-btn ${isActive ? "nav-btn-active" : ""}`}
                  style={{
                    display: "block",
                    color: isActive ? "#ffffff" : "#111827",
                    backgroundColor: isActive ? "#077000" : "transparent",
                    fontWeight: 800,
                    letterSpacing: "0.02em",
                    textAlign: "center",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    outline: "none",
                    transition: "all 200ms ease",
                    boxShadow: isActive ? "0 2px 4px rgba(0,0,0,0.15)" : "none",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.09)";
                      e.currentTarget.style.color = "#000000";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = "transparent";
                      e.currentTarget.style.color = "#111827";
                    }
                  }}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Mobile Hamburger Top Strip (< 768px) */}
        <div
          className="nav-mobile-bar"
          style={{
            display: "none",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "7px 12px",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <span
            style={{
              background: "#077000",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: 12,
              padding: "6px 12px",
              borderRadius: 6,
              letterSpacing: "0.02em",
              maxWidth: "calc(100% - 115px)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {activeNavItem?.label || "HOME"}
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="nav-hamburger-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              background: "#077000",
              color: "#ffffff",
              border: "1.5px solid rgba(255,255,255,0.45)",
              borderRadius: 7,
              padding: "7px 12px",
              minHeight: 38,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.04em",
              cursor: "pointer",
              touchAction: "manipulation",
              boxShadow: "0 2px 5px rgba(0,0,0,0.12)",
            }}
          >
            {mobileMenuOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
            <span>{mobileMenuOpen ? "CLOSE" : "MENU"}</span>
          </button>
        </div>

        {/* Mobile Expandable Drawer */}
        {mobileMenuOpen && (
          <div
            className="nav-mobile-drawer"
            style={{
              background: "#ffffff",
              borderTop: "2px solid #077000",
              borderBottom: "3px solid #077000",
              boxShadow: "0 10px 24px rgba(0, 0, 0, 0.12)",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            <ul
              style={{
                listStyle: "none",
                margin: 0,
                padding: "8px 12px 12px",
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              {navLinks.map((item, i) => {
                const isActive = activePage === item.page || (item.page === "home" && (activePage === "home" || !activePage));
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => navigate(item.page)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        minHeight: 44,
                        padding: "10px 14px",
                        borderRadius: 8,
                        border: isActive ? "1px solid #077000" : "1px solid #e2ece2",
                        backgroundColor: isActive ? "#077000" : "#f8faf7",
                        color: isActive ? "#ffffff" : "#0f172a",
                        fontWeight: 800,
                        fontSize: 13,
                        letterSpacing: "0.02em",
                        textAlign: "left",
                        cursor: "pointer",
                        touchAction: "manipulation",
                      }}
                    >
                      <span>{item.label}</span>
                      <span style={{ fontSize: 16, opacity: isActive ? 1 : 0.45 }}>›</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </nav>

      {renderPage()}
      <FloatingButtons />

      {/* Footer — Redesigned Option 1 */}
      <footer
        style={{
          background: "#F0F7F1",
          borderTop: "3.5px solid #15803D",
          color: "#263238",
          width: "100%",
          boxSizing: "border-box",
          padding: 0,
        }}
      >
        <div
          className="footer-inner"
          style={{
            maxWidth: 1400,
            margin: "0 auto",
            padding: "48px 32px 36px",
            boxSizing: "border-box",
            display: "grid",
            gridTemplateColumns: "1.25fr 1fr 1.15fr",
            gap: 36,
            alignItems: "start",
          }}
        >
          {/* LEFT COLUMN — BRAND IDENTITY */}
          <div
            className="ft-brand-col"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          >
            <div
              style={{
                width: 90,
                height: 90,
                borderRadius: "50%",
                background: "#ffffff",
                padding: 4,
                border: "2px solid #bbf7d0",
                boxShadow: "0 4px 14px rgba(20,83,45,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={logo1}
                alt="Jan Arogya Pariyojana Logo"
                className="ft-logo-img"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  borderRadius: "50%",
                }}
              />
            </div>

            <div
              style={{
                fontSize: 21,
                fontWeight: 900,
                color: "#14532D",
                marginTop: 14,
                letterSpacing: "0.01em",
                lineHeight: 1.25,
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
              }}
            >
              जन आरोग्य परियोजना
            </div>

            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "#15803D",
                marginTop: 4,
                lineHeight: 1.4,
              }}
            >
              A Project of Healthcare Research &amp; Development Board
            </div>

            <div
              style={{
                fontSize: 13,
                fontWeight: 800,
                color: "#263238",
                marginTop: 14,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#ffffff",
                padding: "6px 14px",
                borderRadius: 20,
                border: "1.5px solid #bbf7d0",
                boxShadow: "0 2px 6px rgba(20,83,45,0.05)",
              }}
              className="ft-tagline-badge"
            >
              <span style={{ color: "#FF9933", fontWeight: 800 }}>स्वस्थ नागरिक</span>
              <span style={{ color: "#000080", fontWeight: 700 }}>–</span>
              <span style={{ color: "#000080", fontWeight: 800 }}>सशक्त समाज</span>
              <span style={{ color: "#000080", fontWeight: 700 }}>–</span>
              <span style={{ color: "#15803D", fontWeight: 800 }}>स्वस्थ भारत</span>
            </div>
          </div>

          {/* CENTER COLUMN — QUICK LINKS */}
          <div className="ft-links-col">
            <h4
              className="ft-heading"
              style={{
                fontSize: 17,
                fontWeight: 900,
                color: "#14532D",
                margin: "0 0 18px",
                letterSpacing: "0.04em",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  width: 4,
                  height: 18,
                  background: "#DC2626",
                  borderRadius: 2,
                  display: "inline-block",
                }}
              />
              QUICK LINKS
            </h4>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
              className="ft-list"
            >
              {[
                { label: "About Us", page: "about" },
                // TEMP-DISABLED: membership
                // { label: "Membership & Benefits", page: "membership" },
                { label: "View Jobs & Career", page: "jobs" },
                { label: "View Our Services", page: "services" },
                { label: "Our Privacy Policy", page: "privacy" },
                // { label: "Refund & Cancellation", page: "refund" },
                { label: "Terms & Conditions", page: "terms" },
              ].map((l, i) => (
                <li key={i}>
                  <button
                    onClick={() => navigate(l.page)}
                    className="ft-link"
                    style={{
                      color: "#263238",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      padding: "3px 0",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 14.5,
                      fontWeight: 600,
                      transition: "all 0.2s ease",
                    }}
                  >
                    <span style={{ color: "#15803D", fontSize: 13, fontWeight: 800 }}>›</span>
                    <span>{l.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* RIGHT COLUMN — CONTACT INFORMATION */}
          <div className="ft-contact-col">
            <h4
              className="ft-heading"
              style={{
                fontSize: 17,
                fontWeight: 900,
                color: "#14532D",
                margin: "0 0 18px",
                letterSpacing: "0.04em",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  width: 4,
                  height: 18,
                  background: "#DC2626",
                  borderRadius: 2,
                  display: "inline-block",
                }}
              />
              CONTACT INFO
            </h4>

            <div
              className="ft-contact"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {loadingConfig ? (
                <>
                  <div className="ft-skeleton" style={{ width: "200px", height: "18px", marginBottom: "8px" }} />
                  <div className="ft-skeleton" style={{ width: "220px", height: "18px", marginBottom: "8px" }} />
                </>
              ) : (
                <>
                  {/* Helpline Phones */}
                  {(landingConfig?.contactUs?.phones && landingConfig.contactUs.phones.length > 0
                    ? landingConfig.contactUs.phones
                    : ["+91-9801060798"]
                  ).map((phone, idx) => (
                    <div className="ft-contact-item" key={`phone-${idx}`} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          background: "#ffffff",
                          border: "1px solid #bbf7d0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#15803D",
                          flexShrink: 0,
                        }}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                      </div>
                      <a
                        href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
                        style={{
                          color: "#263238",
                          textDecoration: "none",
                          fontSize: 14.5,
                          fontWeight: 600,
                        }}
                        className="ft-contact-anchor"
                      >
                        <strong style={{ color: "#14532D" }}>Helpline No. {idx + 1}:</strong> {phone}
                      </a>
                    </div>
                  ))}

                  {/* Emails */}
                  {(landingConfig?.contactUs?.emails && landingConfig.contactUs.emails.length > 0
                    ? landingConfig.contactUs.emails
                    : ["support@janarogyapariyojana.com"]
                  ).map((email, idx) => (
                    <div className="ft-contact-item" key={`email-${idx}`} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          background: "#ffffff",
                          border: "1px solid #bbf7d0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#15803D",
                          flexShrink: 0,
                        }}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                      </div>
                      <a
                        href={`mailto:${email}`}
                        style={{
                          color: "#263238",
                          textDecoration: "none",
                          fontSize: 14.5,
                          fontWeight: 600,
                        }}
                        className="ft-contact-anchor"
                      >
                        <strong style={{ color: "#14532D" }}>Email:</strong> {email}
                      </a>
                    </div>
                  ))}
                </>
              )}

              {/* Office Branch Address Navigation Link */}
              <button
                onClick={() => navigate("contacts")}
                className="ft-contact-link"
                style={{
                  color: "#15803D",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  padding: "4px 0",
                  lineHeight: 1.5,
                  fontSize: 13.5,
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  marginTop: 4,
                  transition: "all 0.2s",
                }}
              >
                <span>To know our all office branch addresses click here</span>
                <span>➔</span>
              </button>

              {/* Social Media Links */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginTop: 8,
                  flexWrap: "wrap",
                }}
                className="ft-social-row"
              >
                {socialLinks.map((s, idx) => (
                  <a
                    key={idx}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    title={s.name}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: s.bg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      textDecoration: "none",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                      transition: "transform 0.2s, box-shadow 0.2s",
                    }}
                    className="ft-social-btn"
                  >
                    {s.content}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* PROPOSED BY — HIGHLIGHTED ORGANISATION IDENTITY SECTION */}
        <div
          className="ft-proposed-section-wrap"
          style={{
            maxWidth: 1400,
            margin: "0 auto",
            padding: "0 32px 32px",
            boxSizing: "border-box",
            width: "100%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            className="ft-proposed-card"
            style={{
              width: "100%",
              maxWidth: 920,
              background: "linear-gradient(135deg, #ffffff 0%, #F4FAF5 100%)",
              border: "1.5px solid #bbf7d0",
              borderRadius: 14,
              boxShadow: "0 4px 16px rgba(20, 83, 45, 0.06)",
              padding: "20px 28px",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              boxSizing: "border-box",
              position: "relative",
            }}
          >
            {/* Small uppercase label */}
            <div
              className="ft-proposed-label"
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: "#15803D",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                marginBottom: 6,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#E8F5E9",
                padding: "3px 14px",
                borderRadius: 20,
                border: "1px solid #c8e6c9",
              }}
            >
              Owned BY
            </div>

            {/* Main organisation name heading */}
            <div
              className="ft-proposed-heading"
              style={{
                fontSize: 24,
                fontWeight: 900,
                color: "#14532D",
                letterSpacing: "0.02em",
                lineHeight: 1.3,
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                textTransform: "uppercase",
                margin: "4px 0 10px",
              }}
            >
              JAN KALYAN EDUCATION AND HEALTH COUNCIL
            </div>

            <div
              className="ft-proposed-sub"
              style={{
                fontSize: "clamp(13.5px, 2.2vw, 17px)",
                fontWeight: 600,
                color: "#15803D",
                letterSpacing: "normal",
                lineHeight: 1.45,
                textAlign: "center",
                margin: "0 0 10px",
                padding: "0 8px",
                wordBreak: "normal",
                overflowWrap: "break-word",
              }}
            >
              संस्था केवल परियोजना की सह-संयोजक मात्र है।
            </div>

            {/* Thin decorative green accent line below organisation name */}
            <div
              className="ft-proposed-accent"
              style={{
                width: 72,
                height: 2.5,
                background: "linear-gradient(90deg, transparent, #15803D, transparent)",
                borderRadius: 2,
              }}
            />
          </div>
        </div>

        {/* 3. COPYRIGHT SECTION — Separate Full-Width Deep Green Strip */}
        <div
          className="ft-copyright"
          style={{
            background: "#14532D",
            color: "#FFFFFF",
            textAlign: "center",
            padding: "18px 24px",
            fontSize: 13.5,
            fontWeight: 600,
            lineHeight: 1.6,
            borderTop: "1px solid #166534",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          © 2026 Jan Arogya Pariyojana. All Rights Reserved. Trademark &amp; Brands are
          property of their respective owner.
        </div>
      </footer>

      <style>{`
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          max-width: 100% !important;
          overflow-x: clip !important;
        }
        #root {
          margin: 0 !important;
          padding: 0 !important;
          max-width: 100% !important;
        }
        * { box-sizing: border-box; }
        nav::-webkit-scrollbar { height: 3px; }
        nav::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.3); border-radius: 2px; }
        .slider-dots-bar::-webkit-scrollbar { display: none; }

        .ft-skeleton {
          background: #4a5a6c;
          animation: pulse-skeleton 1.5s infinite;
          border-radius: 4px;
        }
        @keyframes pulse-skeleton {
          0% { opacity: 0.6; }
          50% { opacity: 0.3; }
          100% { opacity: 0.6; }
        }

        .coming-soon-badge {
          background-color: #2ecc1a;
          color: #000;
          padding: 12px 24px;
          font-weight: 800;
          font-size: 0.95rem;
          box-shadow: 0 8px 24px rgba(46, 204, 26, 0.4);
          border: 2px solid #fff;
          text-transform: uppercase;
          letter-spacing: 1px;
          text-align: center;
          border-radius: 5px;
          line-height: 1.5;
        }

        @keyframes newBadge {
          0%   { background: #e53e3e; }
          25%  { background: #d97706; }
          50%  { background: #7c3aed; }
          75%  { background: #0369a1; }
          100% { background: #e53e3e; }
        }
        @keyframes marquee-scroll { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        .marquee-inner { animation: marquee-scroll 30s linear infinite; }
        .marquee-inner:hover { animation-play-state: paused; }
        @keyframes blink-red-green {
          0%   { background: #e53e3e; }
          50%  { background: #0aca00; }
          100% { background: #e53e3e; }
        }
        .login-blink { animation: blink-red-green 2s ease-in-out infinite; }

        /* ── Header My Profile CTA Hover/Active ── */
        .header-joinus-btn:hover,
        .header-joinus-btn-mobile:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(7, 85, 46, 0.28) !important;
          background: #096839 !important;
        }
        .header-joinus-btn:active,
        .header-joinus-btn-mobile:active {
          transform: scale(0.98);
        }
        @media (prefers-reduced-motion: reduce) {
          .header-joinus-btn,
          .header-joinus-btn-mobile,
          .pn-rotating-logo-img {
            animation: none !important;
          }
        }

        .corporate-login-btn { transition: all 0.2s ease !important; }
        .corporate-login-btn:hover {
          background-color: #055000 !important;
          box-shadow: 0 4px 12px rgba(7, 112, 0, 0.35) !important;
          transform: translateY(-1px);
        }
        .corporate-login-btn:active {
          transform: translateY(0);
          box-shadow: 0 2px 4px rgba(7, 112, 0, 0.2) !important;
        }
        .corporate-login-btn-mobile:active {
          background-color: #055000 !important;
          transform: scale(0.98);
        }
        .app-step-card:hover {
          transform: translateY(-2px);
          border-color: #077000 !important;
          box-shadow: 0 6px 18px rgba(7, 112, 0, 0.12) !important;
          background-color: #fcfffc !important;
        }
        .app-step-card:hover .step-icon-wrap {
          transform: scale(1.08);
          background-color: rgba(7, 112, 0, 0.15) !important;
        }
        .app-step-card:hover .step-arrow { transform: translateX(4px); }
        .app-step-card:active { transform: translateY(0); }

        .service-card:hover {
          transform: translateY(-2px);
          border-color: #16803D !important;
          box-shadow: 0 8px 20px rgba(20, 83, 45, 0.12) !important;
        }
        .service-card:hover .service-icon-wrap {
          transform: scale(1.08);
          background-color: rgba(22, 128, 61, 0.15) !important;
        }
        @keyframes rotate-jssa-logo {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .pn-rotating-logo-img {
          animation: rotate-jssa-logo 25s linear infinite;
          will-change: transform;
        }
        .pn-card:hover {
          transform: translateY(-2px);
          border-color: #16803D !important;
          box-shadow: 0 6px 16px rgba(20, 83, 45, 0.1) !important;
        }

        /* ── Base Desktop Visibility & Components ── */
        .hdr-desktop     { display: block !important; }
        .hdr-mobile      { display: none !important; }
        .nav-list        { display: flex !important; }
        .nav-mobile-bar  { display: none !important; }
        .tb-left         { display: flex !important; }
        .tb-phone        { display: inline-flex !important; }
        .tb-email        { display: inline-flex !important; }
        .notif-cards-desktop { display: flex !important; }
        .notif-cards-mobile  { display: none !important; }

        .slider-stats-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 20px 28px 24px;
          background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
          gap: 18px;
          box-sizing: border-box;
          width: 100%;
        }
        .slider-area {
          width: 100%;
          max-width: 1400px;
          position: relative;
          overflow: hidden;
          height: 440px;
          min-height: 360px;
          max-height: 480px;
          border-radius: 14px;
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(0, 0, 0, 0.06);
        }
        .stats-area {
          width: 100%;
          max-width: 1400px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          box-sizing: border-box;
          background: transparent;
          border: none;
        }
        .stat-cell {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          padding: 14px 18px;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
          border: 1px solid rgba(0, 0, 0, 0.06);
          box-sizing: border-box;
          min-width: 0;
        }
        .stat-cell:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
          border-color: rgba(58, 176, 0, 0.25);
        }
        .stat-content-wrapper {
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: flex-start;
          gap: 14px;
          width: 100%;
          text-align: left;
          min-width: 0;
        }
        .stat-icon-bg {
          width: 48px;
          height: 48px;
          min-width: 48px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.03);
          transition: transform 0.3s ease, background 0.3s ease;
          flex-shrink: 0;
        }
        .stat-cell:hover .stat-icon-bg {
          transform: scale(1.05);
          background: rgba(58, 176, 0, 0.08);
        }
        .stat-text-wrap {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          text-align: left;
          min-width: 0;
        }
        .stat-num {
          font-size: 26px;
          font-weight: 800;
          color: #1e293b;
          line-height: 1.15;
          font-family: 'Inter', system-ui, sans-serif;
        }
        .stat-icon-desktop { display: flex; align-items: center; justify-content: center; }
        .stat-icon-mobile  { display: none; }
        .stat-label {
          font-size: 13px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-top: 3px;
        }

        .nav-list {
          width: 100%;
          align-items: center;
          justify-content: space-between;
          padding: 6px 28px;
          gap: 6px;
          box-sizing: border-box;
        }
        .nav-item { flex: 0 1 auto; display: flex; }
        .nav-btn {
          width: auto;
          font-size: 13px;
          padding: 9px 14px;
          border-radius: 8px;
          font-weight: 800;
          letter-spacing: 0.02em;
          text-transform: uppercase;
          transition: all 200ms ease;
          border: none;
          cursor: pointer;
          white-space: nowrap;
          text-align: center;
          color: #111827;
          background-color: transparent;
        }
        .nav-btn:hover:not(.nav-btn-active) {
          background-color: rgba(0, 0, 0, 0.09) !important;
          color: #000000 !important;
        }
        .nav-btn-active {
          background-color: #077000 !important;
          color: #ffffff !important;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15) !important;
        }

        .body-text       { font-size: 15px; }
        .action-btn      { font-size: 13px; }
        .public-notice-inner { padding: 0 40px; }
        .pub-notice-title{ font-size: 16px; }
        .section-heading { font-size: 15px; }
        .cert-btn        { font-size: 15px; }
        .accred-label    { font-size: 11px; }
        .accred-logo     { height: 86px; }
        .app-img { width: 31%; }
        .intro-inner { flex-direction: row; }
        .ft-link:hover {
          color: #15803D !important;
          transform: translateX(4px);
        }
        .ft-contact-anchor:hover {
          color: #15803D !important;
          text-decoration: underline !important;
        }
        .ft-contact-link:hover {
          color: #14532D !important;
          transform: translateX(3px);
        }
        .ft-social-btn:hover {
          transform: translateY(-2px) scale(1.08) !important;
          box-shadow: 0 4px 10px rgba(0,0,0,0.25) !important;
        }

        /* ── Large Desktop (>= 1440px) ── */
        @media (min-width: 1440px) {
          .hdr-desktop-inner {
            grid-template-columns: auto 1fr auto !important;
            gap: 16px !important;
          }
          .header-brand-logo {
            height: 150px !important;
            max-width: 470px !important;
          }
          .nav-btn {
            font-size: 13px !important;
            padding: 9px 14px !important;
          }
          .slider-area {
            height: 460px !important;
          }
        }

        /* ── Standard Laptop (1200px - 1439px) ── */
        @media (max-width: 1439px) and (min-width: 1200px) {
          .hdr-desktop-inner {
            padding: 8px 24px !important;
            gap: 16px !important;
            grid-template-columns: auto 1fr auto !important;
          }
          .header-brand-logo {
            height: 132px !important;
            max-width: 420px !important;
          }
          .slogan-word-saffron,
          .slogan-word-navy,
          .slogan-word-green {
            font-size: 15.5px !important;
          }
          .nav-list {
            padding: 5px 20px !important;
            gap: 4px !important;
          }
          .nav-btn {
            font-size: 11.5px !important;
            padding: 8px 9px !important;
          }
          .slider-stats-wrap {
            padding: 18px 24px 22px !important;
          }
          .slider-area {
            height: 410px !important;
          }
          .app-process-inner,
          .about-services-inner,
          .public-notice-section-inner {
            padding: 0 32px !important;
          }
        }

        /* ── Small Laptop (1024px - 1199px) ── */
        @media (max-width: 1199px) and (min-width: 1024px) {
          .tb-topbar-inner {
            padding: 9px 28px !important;
          }
          .hdr-desktop-inner {
            padding: 8px 20px !important;
            gap: 12px !important;
            grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) !important;
          }
          .header-brand-logo {
            height: 110px !important;
            max-width: 350px !important;
          }
          .slogan-word-saffron,
          .slogan-word-navy,
          .slogan-word-green {
            font-size: 14px !important;
          }
          .header-joinus-btn {
            font-size: 12.5px !important;
            padding: 4px 12px 4px 5px !important;
          }
          .header-right-area img[alt="Swachh Bharat"] {
            height: 68px !important;
          }
          .social-group a {
            width: 26px !important;
            height: 26px !important;
          }
          .nav-list {
            padding: 5px 14px !important;
            gap: 2px !important;
            justify-content: space-between !important;
          }
          .nav-item {
            flex: 0 1 auto !important;
          }
          .nav-btn {
            font-size: 10.5px !important;
            padding: 7px 6px !important;
            letter-spacing: 0.01em !important;
          }
          .slider-stats-wrap {
            padding: 16px 20px !important;
            gap: 14px !important;
          }
          .slider-area {
            height: 350px !important;
            min-height: 320px !important;
          }
          .stat-num { font-size: 20px !important; }
          .stat-label { font-size: 11px !important; }
          .stat-icon-bg { width: 40px !important; height: 40px !important; min-width: 40px !important; }
          .app-process-inner,
          .about-services-inner,
          .public-notice-section-inner {
            padding: 0 20px !important;
          }
          .services-cards-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }

        /* ── Tablet Portrait (768px - 1023px) ── */
        @media (max-width: 1023px) and (min-width: 768px) {
          .tb-topbar-inner {
            padding: 8px 26px !important;
          }
          .hdr-desktop {
            display: block !important;
          }
          .hdr-mobile {
            display: none !important;
          }
          .hdr-desktop-inner {
            padding: 8px 16px !important;
            gap: 14px !important;
            grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) !important;
          }
          .header-brand-logo {
            height: 80px !important;
          }
          .header-center-slogan svg {
            width: 28px !important;
            height: 28px !important;
          }
          .slogan-word-saffron,
          .slogan-word-navy,
          .slogan-word-green {
            font-size: 11px !important;
          }
          .slogan-tricolour-bar {
            width: 90px !important;
            height: 2.5px !important;
          }
          .header-joinus-btn {
            font-size: 11.5px !important;
            padding: 4px 10px 4px 4px !important;
            gap: 6px !important;
          }
          .header-right-area img[alt="Swachh Bharat"] {
            height: 60px !important;
          }
          .social-group { gap: 4px !important; }
          .social-group a {
            width: 23px !important;
            height: 23px !important;
          }
          .nav-list {
            display: flex !important;
            flex-wrap: wrap !important;
            justify-content: center !important;
            padding: 6px 10px !important;
            gap: 4px 6px !important;
          }
          .nav-item {
            flex: 0 1 auto !important;
          }
          .nav-btn {
            width: auto !important;
            font-size: 11px !important;
            padding: 6px 10px !important;
            border-radius: 6px !important;
          }
          .slider-stats-wrap {
            padding: 14px 16px !important;
            gap: 14px !important;
          }
          .slider-area {
            height: 320px !important;
            min-height: 280px !important;
            border-radius: 12px !important;
          }
          .stats-area {
            grid-template-columns: repeat(4, 1fr) !important;
            gap: 10px !important;
          }
          .stat-cell { padding: 10px 10px !important; }
          .stat-content-wrapper { gap: 8px !important; }
          .stat-icon-bg { width: 34px !important; height: 34px !important; min-width: 34px !important; }
          .stat-num { font-size: 18px !important; }
          .stat-label { font-size: 9.5px !important; }
          .app-process-inner,
          .about-services-inner,
          .public-notice-section-inner {
            padding: 0 18px !important;
          }
          .app-process-img {
            max-width: 220px !important;
            max-height: 190px !important;
          }
          .services-cards-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 14px !important;
          }
          .pn-three-col-layout {
            gap: 16px !important;
          }
          .pn-rotating-logo-frame {
            width: 115px !important;
            height: 115px !important;
          }
          .pn-main-img { max-height: 210px !important; }
          .pn-secondary-img-wrap { max-width: 170px !important; }
          .notif-cards-desktop-inner { padding: 0 18px !important; }
          .cert-section { padding: 24px 18px !important; }
          .footer-inner {
            grid-template-columns: 1.2fr 1fr 1.2fr !important;
            gap: 24px !important;
            padding: 36px 20px 28px !important;
          }
          .ft-heading { font-size: 15.5px !important; margin-bottom: 14px !important; }
          .ft-link { font-size: 13.5px !important; }
          .ft-contact-item { font-size: 13px !important; }
          .ft-proposed-section-wrap { padding: 0 20px 28px !important; }
          .ft-proposed-heading { font-size: 21px !important; }
        }

        /* ── Mobile Layout (< 768px) ── */
        @media (max-width: 767px) {
          .hdr-desktop     { display: none !important; }
          .hdr-mobile      { display: flex !important; }
          .nav-list        { display: none !important; }
          .nav-mobile-bar  { display: flex !important; }

          .tb-topbar-inner {
            padding: 8px 22px !important;
            border-radius: 0 0 28px 28px !important;
            width: fit-content !important;
            max-width: calc(100% - 16px) !important;
            margin: 0 auto !important;
            justify-content: center !important;
            min-height: 30px !important;
          }
          .tb-left {
            gap: 4px 14px !important;
            flex-wrap: wrap !important;
            justify-content: center !important;
            width: auto !important;
            max-width: 100% !important;
          }
          .tb-phone,
          .tb-email {
            font-size: 11.5px !important;
            gap: 5px !important;
          }
          .tb-phone svg,
          .tb-email svg {
            width: 12.5px !important;
            height: 12.5px !important;
          }

          .slider-stats-wrap {
            background: transparent !important;
            padding: 10px 10px !important;
            gap: 10px !important;
          }
          .slider-area {
            height: 210px !important;
            min-height: 195px !important;
            max-height: 230px !important;
            border-radius: 10px !important;
          }
          .slider-arrow-btn {
            width: 32px !important;
            height: 32px !important;
            font-size: 19px !important;
          }
          .slider-arrow-prev { left: 8px !important; }
          .slider-arrow-next { right: 8px !important; }
          .slider-dots-bar {
            bottom: 8px !important;
            padding: 4px 8px !important;
            gap: 4px !important;
            max-width: calc(100% - 16px) !important;
          }
          .slider-dot {
            width: 5px !important;
            height: 5px !important;
          }
          .slider-dot-active {
            width: 14px !important;
          }

          .stats-area {
            grid-template-columns: 1fr 1fr !important;
            gap: 8px !important;
          }
          .stat-cell {
            transform: none !important;
            padding: 10px 10px !important;
            border-radius: 10px !important;
            border: 1px solid #e2e8f0 !important;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
          }
          .stat-cell:hover { transform: none !important; }
          .stat-content-wrapper { gap: 8px !important; }
          .stat-icon-desktop { display: none !important; }
          .stat-icon-mobile  { display: flex !important; align-items: center !important; }
          .stat-icon-bg {
            width: 34px !important;
            height: 34px !important;
            min-width: 34px !important;
            border-radius: 8px !important;
          }
          .stat-num {
            font-size: 16.5px !important;
            font-weight: 800 !important;
            color: #1e293b !important;
            line-height: 1.15 !important;
          }
          .stat-label {
            font-size: 10px !important;
            font-weight: 700 !important;
            letter-spacing: 0.02em !important;
            margin-top: 1px !important;
            color: #64748b !important;
          }

          .notif-cards-desktop { display: none !important; }
          .notif-cards-mobile  { display: flex !important; flex-direction: column !important; padding: 18px 12px !important; width: 100% !important; box-sizing: border-box !important; }

          .app-process-wrap, .notice-app-wrap { padding: 20px 0 !important; }
          .app-process-inner, .notice-app-inner { padding: 0 12px !important; }
          .app-process-grid {
            display: flex !important;
            flex-direction: column !important;
            gap: 16px !important;
          }
          .app-process-steps { width: 100% !important; gap: 10px !important; }
          .app-step-card { padding: 12px 14px !important; }
          .app-process-imgs-wrapper {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 10px !important;
            width: 100% !important;
            justify-items: center !important;
          }
          .app-process-img-col { width: 100% !important; padding: 0 !important; }
          .app-process-img { max-width: 155px !important; max-height: 140px !important; }

          .about-services-wrap { padding: 24px 0 !important; }
          .about-services-inner { padding: 0 12px !important; }
          .about-services-header {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 14px !important;
            margin-bottom: 20px !important;
          }
          .about-services-header > div:last-child { align-items: flex-start !important; }
          .services-cards-grid {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
          .service-commitment-panel { padding: 18px 14px !important; }

          .public-notice-section-wrap { padding: 24px 0 !important; }
          .public-notice-section-inner { padding: 0 12px !important; }
          .pn-three-col-layout {
            flex-direction: column !important;
            gap: 20px !important;
            margin-bottom: 20px !important;
          }
          .pn-left-area, .pn-center-area, .pn-right-area {
            flex: none !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          .pn-center-area { justify-content: center !important; }
          .pn-rotating-logo-frame { width: 105px !important; height: 105px !important; }
          .pn-right-area { justify-content: center !important; padding-bottom: 20px !important; }
          .pn-main-img-wrap { width: 100% !important; max-width: 340px !important; margin: 0 auto !important; }
          .pn-secondary-img-wrap { left: 8% !important; width: 48% !important; max-width: 165px !important; bottom: -8px !important; }
          .pn-advisory-strip { padding: 14px 12px !important; }

          .notice-text { font-size: 13px !important; line-height: 1.55 !important; margin-bottom: 14px !important; text-align: left !important; }
          .notice-important { font-size: 13px !important; padding: 12px !important; margin-bottom: 16px !important; }
          .cert-section { padding: 20px 12px !important; }
          .cert-btn-grid { grid-template-columns: repeat(2, 1fr) !important; gap: 8px !important; }
          .cert-btn { font-size: 12px !important; padding: 10px 6px !important; }

          .accred-section { padding: 20px 0 !important; }

          footer { padding: 0 !important; }
          .footer-inner {
            display: flex !important;
            flex-direction: column !important;
            align-items: stretch !important;
            text-align: left !important;
            gap: 28px !important;
            padding: 28px 16px 24px !important;
          }
          .ft-brand-col {
            align-items: center !important;
            text-align: center !important;
          }
          .ft-tagline-badge {
            justify-content: center !important;
          }
          .ft-heading { font-size: 15px !important; margin-bottom: 12px !important; }
          .ft-list { gap: 8px !important; }
          .ft-link { font-size: 13.5px !important; }
          .ft-contact-col { align-items: flex-start !important; }
          .ft-contact { gap: 10px !important; align-items: flex-start !important; }
          .ft-contact-item { font-size: 13px !important; word-break: break-word !important; }
          .ft-contact-link { font-size: 13px !important; margin-top: 4px !important; }
          .ft-social-row { justify-content: flex-start !important; }
          .ft-proposed-section-wrap { padding: 0 16px 24px !important; }
          .ft-proposed-card { padding: 16px 14px !important; border-radius: 10px !important; }
          .ft-proposed-label { font-size: 9.5px !important; letter-spacing: 0.12em !important; padding: 2.5px 10px !important; }
          .ft-proposed-heading { font-size: 16.5px !important; line-height: 1.35 !important; margin: 4px 0 8px !important; }
          .ft-proposed-accent { width: 50px !important; height: 2px !important; }
          .ft-copyright { font-size: 11.5px !important; padding: 14px 16px calc(16px + env(safe-area-inset-bottom, 0px)) !important; line-height: 1.5 !important; }

          .floating-phone-wrap {
            left: 12px !important;
            bottom: calc(14px + env(safe-area-inset-bottom, 0px)) !important;
          }
          .floating-whatsapp-wrap {
            right: 12px !important;
            bottom: calc(14px + env(safe-area-inset-bottom, 0px)) !important;
          }
          .floating-action-btn {
            width: 42px !important;
            height: 42px !important;
          }
          .floating-action-btn svg {
            width: 21px !important;
            height: 21px !important;
          }
        }

        /* ── Wider Mobile Services Grid (480px - 767px) ── */
        @media (min-width: 480px) and (max-width: 767px) {
          .services-cards-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 12px !important;
          }
        }

        /* ── Compact Phone Sizing (<= 400px, including 360px & 390px) ── */
        @media (max-width: 400px) {
          .tb-topbar-inner { padding: 7px 16px !important; border-radius: 0 0 24px 24px !important; }
          .tb-left { gap: 4px 10px !important; }
          .tb-phone, .tb-email { font-size: 10.5px !important; }
          .tb-phone svg, .tb-email svg { width: 11px !important; height: 11px !important; }

          .hdr-mobile { padding: 8px 10px !important; gap: 8px !important; }
          .hdr-mobile-row2 { padding: 6px 8px !important; justify-content: center !important; }
          .header-joinus-btn-mobile { font-size: 10.5px !important; padding: 3px 9px 3px 4px !important; gap: 5px !important; }
          .slider-stats-wrap { padding: 8px 8px !important; }
          .slider-area { height: 195px !important; min-height: 185px !important; }
          .stat-num { font-size: 15px !important; }
          .stat-label { font-size: 9px !important; }
        }

        /* ── Homepage slogan pop / sparkle animation (visual-only) ── */
        @keyframes sliderSloganBurst {
          0%, 100% {
            opacity: 0;
            transform: translateY(10px) scale(0.72);
            filter: blur(3px);
          }
          5% {
            opacity: 1;
            transform: translateY(-3px) scale(1.08);
            filter: blur(0);
          }
          9% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
          23% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
          31% {
            opacity: 0;
            transform: translateY(-8px) scale(0.88);
            filter: blur(2px);
          }
          32%, 99% {
            opacity: 0;
            transform: translateY(10px) scale(0.72);
            filter: blur(3px);
          }
        }
        @keyframes sliderSloganSpark {
          0%, 100% { opacity: 0; transform: scale(0.2) rotate(-35deg); }
          7% { opacity: 1; transform: scale(1.25) rotate(0deg); }
          18% { opacity: 0.75; transform: scale(0.9) rotate(18deg); }
          30%, 99% { opacity: 0; transform: scale(0.2) rotate(35deg); }
        }
        .slider-slogan-layer {
          position: absolute;
          inset: 0;
          z-index: 5;
          pointer-events: none;
          overflow: hidden;
        }
        .slider-slogan-card {
          position: absolute;
          display: flex;
          align-items: center;
          gap: 8px;
          width: clamp(175px, 20%, 265px);
          padding: 11px 14px;
          border: 1px solid rgba(255,255,255,0.88);
          border-left: 4px solid #16a34a;
          border-radius: 12px;
          background: linear-gradient(115deg, rgba(255,255,255,0.96), rgba(245,255,247,0.92));
          color: #123b25;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: clamp(12px, 1.05vw, 15px);
          font-weight: 800;
          line-height: 1.35;
          letter-spacing: 0.01em;
          box-shadow: 0 8px 22px rgba(5, 46, 22, 0.20), 0 0 18px rgba(255,255,255,0.25);
          backdrop-filter: blur(7px);
          -webkit-backdrop-filter: blur(7px);
          opacity: 0;
          animation: sliderSloganBurst 6.4s ease-in-out infinite;
          will-change: opacity, transform, filter;
        }
        .slider-slogan-card::after {
          content: "✦";
          position: absolute;
          top: -13px;
          right: -10px;
          color: #fbbf24;
          font-size: 22px;
          line-height: 1;
          text-shadow: 0 0 8px rgba(251,191,36,0.9), 0 0 16px rgba(255,255,255,0.9);
          animation: sliderSloganSpark 6.4s ease-in-out infinite;
          pointer-events: none;
        }
        .slider-slogan-mark {
          flex: 0 0 auto;
          color: #d97706;
          font-size: 17px;
          line-height: 1;
          text-shadow: 0 1px 5px rgba(217,119,6,0.18);
        }
        .slider-slogan-left { left: 2.2%; }
        .slider-slogan-right { right: 2.2%; }
        .slider-slogan-left-top { top: 22%; animation-delay: 0s; }
        .slider-slogan-left-bottom { top: 62%; animation-delay: 1.6s; }
        .slider-slogan-right-top { top: 22%; animation-delay: 3.2s; }
        .slider-slogan-right-bottom { top: 62%; animation-delay: 4.8s; }
        .slider-slogan-left-top::after { animation-delay: 0s; }
        .slider-slogan-left-bottom::after { animation-delay: 1.6s; }
        .slider-slogan-right-top::after { animation-delay: 3.2s; }
        .slider-slogan-right-bottom::after { animation-delay: 4.8s; }

        /* ── Stats cards: visual refresh; CounterNumber and data remain untouched ── */
        .stat-cell {
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(22, 101, 52, 0.16) !important;
          border-bottom: 3px solid rgba(22, 163, 74, 0.55) !important;
          background: linear-gradient(145deg, #ffffff 0%, #f7fcf8 100%) !important;
          box-shadow: 0 5px 16px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255,255,255,0.9) !important;
        }
        .stat-cell::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 3px;
          background: linear-gradient(90deg, #16a34a, #f59e0b, #2563eb);
          opacity: 0.85;
        }
        .stat-icon-bg {
          background: linear-gradient(145deg, #f0fdf4, #eff6ff) !important;
          border: 1px solid rgba(22, 163, 74, 0.12);
          box-shadow: inset 0 1px 3px rgba(255,255,255,0.9), 0 3px 8px rgba(15,23,42,0.05);
        }
        @keyframes statNumberGlow {
          0%, 100% { text-shadow: 0 0 0 rgba(22,163,74,0); }
          50% { text-shadow: 0 0 11px rgba(37,99,235,0.22); }
        }
        @keyframes statNumberHue {
          0%, 100% { filter: hue-rotate(0deg); }
          35% { filter: hue-rotate(115deg); }
          70% { filter: hue-rotate(245deg); }
        }
        .stat-num {
          animation: statNumberGlow 3.8s ease-in-out infinite, statNumberHue 5.4s ease-in-out infinite;
          font-variant-numeric: tabular-nums;
          transition: text-shadow 0.3s ease;
        }
        .stat-cell:hover .stat-num {
          text-shadow: 0 0 12px rgba(22,163,74,0.22);
        }

        @media (max-width: 767px) {
          .slider-slogan-card {
            width: 26%;
            min-width: 0;
            gap: 4px;
            padding: 6px 7px;
            border-left-width: 3px;
            border-radius: 8px;
            font-size: clamp(8px, 2.15vw, 10px);
            line-height: 1.25;
            box-shadow: 0 4px 12px rgba(5,46,22,0.16);
            backdrop-filter: blur(4px);
            -webkit-backdrop-filter: blur(4px);
          }
          .slider-slogan-card::after { font-size: 15px; top: -9px; right: -6px; }
          .slider-slogan-mark { font-size: 11px; }
          .slider-slogan-left { left: 2%; }
          .slider-slogan-right { right: 2%; }
          .slider-slogan-left-top,
          .slider-slogan-right-top { top: 18%; }
          .slider-slogan-left-bottom,
          .slider-slogan-right-bottom { top: 64%; }
        }
        @media (prefers-reduced-motion: reduce) {
          .slider-slogan-card,
          .slider-slogan-card::after,
          .stat-num { animation: none !important; }
          .slider-slogan-card { opacity: 1; transform: none; filter: none; }
          .slider-slogan-card::after { opacity: 0; }
        }
      `}</style>
    </div>
  );
}

