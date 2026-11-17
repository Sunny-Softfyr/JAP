// import { useState, useEffect } from "react";
// import { notificationsAPI } from "../utils/api.js";

// export default function NotificationsPage() {
//   const [notifications, setNotifications] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchNotifications = async () => {
//       try {
//         setLoading(true);
//         const response = await notificationsAPI.getAll("true"); // Only fetch active notifications
//         if (response.success && response.data) {
//           setNotifications(response.data.notifications || []);
//         }
//       } catch (error) {
//         console.error("Failed to fetch notifications:", error);
//         setNotifications([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchNotifications();
//   }, []);

//   const formatDate = (dateString) => {
//     if (!dateString) return "";
//     const date = new Date(dateString);
//     return date.toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "long",
//       year: "numeric",
//     });
//   };

//   return (
//     <div
//       style={{
//         minHeight: "100vh",
//         background: "#f5f5f5",
//         padding: "32px 20px",
//         fontFamily: "'Segoe UI', 'Noto Sans', sans-serif",
//       }}
//     >
//       <div style={{ maxWidth: 1000, margin: "0 auto" }}>
//         <h1
//           style={{
//             fontSize: 28,
//             fontWeight: 700,
//             color: "#1a2a4a",
//             marginBottom: 24,
//             textAlign: "center",
//           }}
//         >
//           Notifications
//         </h1>

//         {loading ? (
//           <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
//             Loading notifications...
//           </div>
//         ) : notifications.length === 0 ? (
//           <div
//             style={{
//               textAlign: "center",
//               padding: "60px 20px",
//               background: "#fff",
//               borderRadius: 8,
//               boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//             }}
//           >
//             <p style={{ fontSize: 16, color: "#666" }}>No notifications available at the moment.</p>
//           </div>
//         ) : (
//           <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
//             {notifications.map((notification) => (
//               <div
//                 key={notification._id}
//                 style={{
//                   background: "#fff",
//                   borderRadius: 8,
//                   padding: "20px",
//                   boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//                   borderLeft: "4px solid #3AB000",
//                 }}
//               >
//                 <h3
//                   style={{
//                     fontSize: 18,
//                     fontWeight: 700,
//                     color: "#1a2a4a",
//                     marginBottom: 8,
//                   }}
//                 >
//                   {notification.title}
//                 </h3>
//                 {notification.url && (
//                   <div style={{ marginBottom: 8 }}>
//                     <a
//                       href={notification.url}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       style={{
//                         fontSize: 14,
//                         color: "#1e40af",
//                         textDecoration: "underline",
//                         display: "inline-flex",
//                         alignItems: "center",
//                         gap: 6,
//                       }}
//                     >
//                       🔗 {notification.url}
//                     </a>
//                   </div>
//                 )}
//                 <div
//                   style={{
//                     display: "flex",
//                     alignItems: "center",
//                     gap: 12,
//                     marginTop: 12,
//                     paddingTop: 12,
//                     borderTop: "1px solid #eee",
//                   }}
//                 >
//                   {notification.notificationDate && (
//                     <span
//                       style={{
//                         fontSize: 13,
//                         color: "#666",
//                         display: "flex",
//                         alignItems: "center",
//                         gap: 6,
//                       }}
//                     >
//                       📅 {formatDate(notification.notificationDate)}
//                     </span>
//                   )}
//                   {notification.notificationTime && (
//                     <span
//                       style={{
//                         fontSize: 13,
//                         color: "#666",
//                         display: "flex",
//                         alignItems: "center",
//                         gap: 6,
//                       }}
//                     >
//                       🕐 {notification.notificationTime}
//                     </span>
//                   )}
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
import { useState, useEffect } from "react";
import { notificationsAPI } from "../utils/api.js";

const GREEN = "#3AB000";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const dedupe = (items) => {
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
  };

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        // Fetch ALL notifications (active + inactive)
        const response = await notificationsAPI.getAll();
        if (response.success && response.data) {
          setNotifications(dedupe(response.data.notifications || []));
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const isNew = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    const diffDays = (Date.now() - date.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= 30;
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
      className="notif-wrap"
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Page Top Header Banner */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: 12,
            border: "1.5px solid #dcfce7",
            padding: "24px 28px",
            marginBottom: 24,
            boxShadow: "0 8px 24px -4px rgba(22, 163, 74, 0.06), 0 2px 8px -2px rgba(0,0,0,0.04)",
            display: "flex",
            flexDirection: "column",
            gap: 12,
            position: "relative",
            overflow: "hidden",
          }}
          className="notif-header-banner"
        >
          {/* Top Tricolour / Red-Green Accent Stripe */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: "linear-gradient(90deg, #dc2626 0%, #ffffff 30%, #16a34a 70%, #15803d 100%)",
            }}
          />

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  boxShadow: "0 4px 10px rgba(22, 163, 74, 0.25)",
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
              </div>

              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: "#ef4444",
                      boxShadow: "0 0 0 3px rgba(239, 68, 68, 0.25)",
                      display: "inline-block",
                    }}
                  />
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#dc2626", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    LIVE NOTIFICATION PORTAL
                  </span>
                </div>
                <h1
                  style={{
                    fontWeight: 900,
                    fontSize: 22,
                    color: "#0f172a",
                    margin: "3px 0 0",
                    letterSpacing: "-0.01em",
                  }}
                  className="notif-heading"
                >
                  Notifications &amp; Public Notices / सूचनाएं
                </h1>
              </div>
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                padding: "6px 14px",
                borderRadius: 20,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#16a34a", display: "inline-block" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "#166534" }}>
                {notifications.length} {notifications.length === 1 ? "Update Available" : "Updates Available"}
              </span>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: 13.5, color: "#475569", lineHeight: 1.6 }}>
            Official notices, recruitment bulletins, health camp schedules, and welfare announcements issued under <strong>Jan Arogya Pariyojana</strong>.
          </p>
        </div>

        {/* Content Section */}
        {loading ? (
          <div
            style={{
              padding: "60px 20px",
              textAlign: "center",
              background: "#ffffff",
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                border: "3.5px solid #dcfce7",
                borderTopColor: "#16a34a",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
                margin: "0 auto 16px",
              }}
            />
            <div style={{ color: "#1e293b", fontSize: 15, fontWeight: 700 }}>Loading official notifications...</div>
            <div style={{ color: "#64748b", fontSize: 12.5, marginTop: 4 }}>Please wait while records are fetched.</div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : notifications.length === 0 ? (
          <div
            style={{
              padding: "60px 20px",
              textAlign: "center",
              background: "#ffffff",
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
            }}
          >
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: "50%",
                background: "#f0fdf4",
                border: "1.5px solid #bbf7d0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                color: "#16a34a",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            </div>
            <h3 style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
              No Notifications At This Time
            </h3>
            <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
              There are currently no active public notices. Please check back soon.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {notifications.map((n, idx) => (
              <div
                key={n._id || idx}
                className="notif-card-item"
                style={{
                  background: "#ffffff",
                  borderRadius: 10,
                  border: "1px solid #e2e8f0",
                  borderLeft: "5px solid #16a34a",
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 16,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                  transition: "all 0.2s ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 14, minWidth: 0, flex: 1 }}>
                  {/* Indicator Icon */}
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "#f0fdf4",
                      border: "1.5px solid #bbf7d0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#15803d",
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                  </div>

                  {/* Body Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                      {isNew(n.notificationDate) && (
                        <span
                          style={{
                            background: "#dc2626",
                            color: "#ffffff",
                            fontSize: 9.5,
                            fontWeight: 900,
                            padding: "2px 7px",
                            borderRadius: 4,
                            letterSpacing: "0.06em",
                            boxShadow: "0 2px 4px rgba(220,38,38,0.25)",
                          }}
                        >
                          NEW
                        </span>
                      )}

                      {(n.notificationDate || n.notificationTime) && (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: "#64748b",
                            background: "#f8fafc",
                            border: "1px solid #e2e8f0",
                            padding: "2px 8px",
                            borderRadius: 4,
                          }}
                        >
                          <span>📅</span>
                          {n.notificationDate &&
                            new Date(n.notificationDate).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          {n.notificationDate && n.notificationTime && " • "}
                          {n.notificationTime}
                        </span>
                      )}
                    </div>

                    <h3
                      style={{
                        fontSize: 15.5,
                        fontWeight: 700,
                        color: "#0f172a",
                        margin: 0,
                        lineHeight: 1.5,
                        wordBreak: "break-word",
                      }}
                    >
                      {n.title}
                    </h3>
                  </div>
                </div>

                {/* Right Action: External Link Button if url exists */}
                {n.url && (
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      background: "#15803d",
                      color: "#ffffff",
                      fontSize: 12,
                      fontWeight: 700,
                      padding: "8px 14px",
                      borderRadius: 6,
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      flexShrink: 0,
                      whiteSpace: "nowrap",
                      boxShadow: "0 2px 6px rgba(21,128,61,0.25)",
                      transition: "all 0.2s",
                    }}
                    className="notif-link-btn"
                  >
                    <span>View Notice</span>
                    <span>↗</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .notif-wrap { padding: 36px 40px; }
        .notif-card-item:hover {
          border-left-color: #dc2626 !important;
          background: #ffffff !important;
          box-shadow: 0 8px 20px rgba(0,0,0,0.06) !important;
          transform: translateY(-1px);
        }
        .notif-link-btn:hover {
          background: #166534 !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 10px rgba(21,128,61,0.35) !important;
        }
        @media (max-width: 768px) {
          .notif-wrap { padding: 18px 12px !important; }
          .notif-header-banner { padding: 18px 14px !important; margin-bottom: 16px !important; }
          .notif-heading { font-size: 16px !important; }
          .notif-card-item {
            padding: 12px 14px !important;
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 12px !important;
          }
          .notif-link-btn {
            width: 100% !important;
            justify-content: center !important;
            padding: 8px 12px !important;
          }
        }
      `}</style>
    </div>
  );
}
