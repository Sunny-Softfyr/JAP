import { useEffect, useState } from "react";
import { Calendar, FileText, X } from "lucide-react";
import { blogAPI } from "../utils/api.js";
import { resolveImageUrl } from "../pages/Gallerypage.jsx";

function formatBlogDate(dateStr) {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function HomeBlogsSection() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeBlog, setActiveBlog] = useState(null);

  useEffect(() => {
    let active = true;
    const loadBlogs = async () => {
      try {
        setLoading(true);
        setError(false);
        const res = await blogAPI.getAll();
        if (!active) return;
        if (res?.success && Array.isArray(res.data)) {
          const sorted = [...res.data].sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          );
          setBlogs(sorted);
        } else {
          setBlogs([]);
        }
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadBlogs();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="home-blogs-section"
      style={{
        background: "#ffffff",
        padding: "42px 0",
        borderTop: "1px solid #e2e8f0",
        borderBottom: "1px solid #e2e8f0",
      }}
    >
      <style>{`
        .jap-blogs-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }
        @media (max-width: 1023px) {
          .jap-blogs-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 639px) {
          .jap-blogs-grid {
            grid-template-columns: 1fr;
          }
        }
        .jap-blog-card {
          background: #ffffff;
          border: 1px solid #dcfce7;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
          display: flex;
          flex-direction: column;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          cursor: pointer;
          text-align: left;
          padding: 0;
        }
        .jap-blog-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 24px rgba(21, 128, 61, 0.12);
        }
      `}</style>

      <div
        style={{
          maxWidth: 1400,
          width: "100%",
          margin: "0 auto",
          padding: "0 clamp(16px, 3vw, 40px)",
          boxSizing: "border-box",
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <h2
            style={{
              margin: 0,
              fontSize: "clamp(20px, 2.2vw, 28px)",
              fontWeight: 800,
              color: "#14532D",
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          >
            Latest Blogs &amp; Updates
          </h2>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: 14,
              color: "#475569",
            }}
          >
            Health awareness articles, project stories, and community updates.
          </p>
        </div>

        {loading ? (
          <div className="jap-blogs-grid" data-testid="home-blogs-loading">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 14,
                  overflow: "hidden",
                  background: "#f8fafc",
                }}
              >
                <div style={{ height: 185, background: "#e2e8f0" }} />
                <div style={{ padding: 16 }}>
                  <div style={{ height: 14, width: "40%", background: "#e2e8f0", borderRadius: 4, marginBottom: 10 }} />
                  <div style={{ height: 18, width: "85%", background: "#e2e8f0", borderRadius: 4, marginBottom: 8 }} />
                  <div style={{ height: 13, width: "100%", background: "#e2e8f0", borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        ) : error || blogs.length === 0 ? (
          <div
            data-testid="home-blogs-empty"
            style={{
              background: "#F0FDF4",
              border: "1px solid #BBF7D0",
              borderRadius: 12,
              padding: "28px 20px",
              textAlign: "center",
              color: "#166534",
            }}
          >
            <FileText size={28} style={{ margin: "0 auto 8px", opacity: 0.75 }} />
            <p style={{ margin: 0, fontWeight: 700, fontSize: 15 }}>
              No blogs available at the moment.
            </p>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#475569" }}>
              Please check back soon for new articles and updates.
            </p>
          </div>
        ) : (
          <div className="jap-blogs-grid" data-testid="home-blogs-list">
            {blogs.map((blog) => {
              const imgUrl = resolveImageUrl(blog.image);
              return (
                <button
                  key={blog._id || blog.id || blog.title}
                  type="button"
                  className="jap-blog-card"
                  onClick={() => setActiveBlog(blog)}
                >
                  <div style={{ width: "100%", height: 195, background: "#f0fdf4", overflow: "hidden" }}>
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={blog.title || "Blog image"}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    ) : null}
                  </div>
                  <div style={{ padding: "16px 18px 18px", flex: 1, display: "flex", flexDirection: "column" }}>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#15803D",
                        marginBottom: 8,
                      }}
                    >
                      <Calendar size={13} />
                      <span>{formatBlogDate(blog.createdAt)}</span>
                    </div>
                    <h3
                      style={{
                        margin: "0 0 8px",
                        fontSize: 16.5,
                        fontWeight: 800,
                        color: "#0f172a",
                        lineHeight: 1.35,
                      }}
                    >
                      {blog.title}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 13.5,
                        color: "#475569",
                        lineHeight: 1.5,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {blog.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {activeBlog && (
        <div
          onClick={() => setActiveBlog(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 12000,
            background: "rgba(15, 23, 42, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#ffffff",
              borderRadius: 16,
              maxWidth: 760,
              width: "100%",
              maxHeight: "88vh",
              overflowY: "auto",
              padding: 24,
              position: "relative",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
            }}
          >
            <button
              type="button"
              onClick={() => setActiveBlog(null)}
              aria-label="Close blog"
              style={{
                position: "absolute",
                top: 14,
                right: 14,
                width: 34,
                height: 34,
                borderRadius: "50%",
                border: "1px solid #e2e8f0",
                background: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <X size={18} />
            </button>
            {activeBlog.image && (
              <img
                src={resolveImageUrl(activeBlog.image)}
                alt={activeBlog.title}
                style={{
                  width: "100%",
                  maxHeight: 320,
                  objectFit: "cover",
                  borderRadius: 10,
                  marginBottom: 16,
                }}
              />
            )}
            <div style={{ fontSize: 12.5, color: "#15803D", fontWeight: 700, marginBottom: 6 }}>
              {formatBlogDate(activeBlog.createdAt)}
            </div>
            <h3 style={{ margin: "0 0 10px", fontSize: 22, fontWeight: 800, color: "#0f172a" }}>
              {activeBlog.title}
            </h3>
            <p style={{ margin: "0 0 16px", fontSize: 14.5, color: "#475569", lineHeight: 1.6 }}>
              {activeBlog.description}
            </p>
            {activeBlog.htmlContent && (
              <div
                style={{ fontSize: 14.5, color: "#1e293b", lineHeight: 1.7 }}
                dangerouslySetInnerHTML={{ __html: activeBlog.htmlContent }}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
