import { useEffect, useState } from "react";
import { ArrowRight, Calendar, FileText } from "lucide-react";
import { blogAPI } from "../utils/api.js";
import { resolveImageUrl } from "./Gallerypage.jsx";
import BlogDetailModal from "../components/BlogDetailModal.jsx";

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

const PAGE_SIZE = 12;

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeBlog, setActiveBlog] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    let active = true;
    const loadBlogs = async () => {
      try {
        setLoading(true);
        setError(false);
        const res = await blogAPI.getAll();
        if (!active) return;
        if (res?.success && Array.isArray(res.data)) {
          const published = res.data.filter((b) => {
            if (b?.isPublished === false) return false;
            const st = String(b?.status || "").toLowerCase();
            if (st === "draft" || st === "unpublished" || st === "archived") return false;
            return true;
          });
          const sorted = [...published].sort(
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

  const visibleBlogs = blogs.slice(0, visibleCount);
  const hasMore = visibleCount < blogs.length;

  return (
    <div style={{ background: "#f8fafc", minHeight: "65vh", overflowX: "hidden" }}>
      <style>{`
        .jap-blogs-page-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 24px;
        }
        @media (max-width: 1023px) {
          .jap-blogs-page-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px;
          }
        }
        @media (max-width: 639px) {
          .jap-blogs-page-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
        }
        .jap-blogs-page-card {
          background: #ffffff;
          border: 1px solid #dcfce7;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
          display: flex;
          flex-direction: column;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          min-width: 0;
        }
        @media (hover: hover) {
          .jap-blogs-page-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 26px rgba(21, 128, 61, 0.13);
          }
        }
      `}</style>

      {/* Hero Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #14532D 0%, #15803D 100%)",
          color: "#ffffff",
          padding: "clamp(28px, 4vw, 48px) 0",
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            width: "100%",
            margin: "0 auto",
            padding: "0 clamp(16px, 3vw, 40px)",
            boxSizing: "border-box",
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background: "rgba(255, 255, 255, 0.16)",
              padding: "4px 12px",
              borderRadius: 999,
              marginBottom: 10,
            }}
          >
            Jan Arogya Pariyojana
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: "clamp(24px, 3vw, 36px)",
              fontWeight: 800,
              lineHeight: 1.2,
            }}
          >
            Blogs &amp; Updates
          </h1>
          <p
            style={{
              margin: "8px 0 0",
              fontSize: "clamp(13.5px, 1.4vw, 15.5px)",
              color: "#dcfce7",
              maxWidth: 680,
              lineHeight: 1.55,
            }}
          >
            Health awareness articles, project stories, and community updates from our ongoing initiatives.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div
        style={{
          maxWidth: 1400,
          width: "100%",
          margin: "0 auto",
          padding: "clamp(24px, 3.5vw, 44px) clamp(16px, 3vw, 40px)",
          boxSizing: "border-box",
        }}
      >
        {loading ? (
          <div className="jap-blogs-page-grid" data-testid="blogs-page-loading">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 14,
                  overflow: "hidden",
                  background: "#ffffff",
                }}
              >
                <div style={{ aspectRatio: "16 / 10", background: "#e2e8f0" }} />
                <div style={{ padding: 18 }}>
                  <div style={{ height: 14, width: "38%", background: "#e2e8f0", borderRadius: 4, marginBottom: 10 }} />
                  <div style={{ height: 18, width: "85%", background: "#e2e8f0", borderRadius: 4, marginBottom: 8 }} />
                  <div style={{ height: 13, width: "100%", background: "#e2e8f0", borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        ) : error || blogs.length === 0 ? (
          <div
            data-testid="blogs-page-empty"
            style={{
              background: "#F0FDF4",
              border: "1px solid #BBF7D0",
              borderRadius: 14,
              padding: "40px 20px",
              textAlign: "center",
              color: "#166534",
            }}
          >
            <FileText size={32} style={{ margin: "0 auto 10px", opacity: 0.75 }} />
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>
              No blogs available at the moment.
            </p>
            <p style={{ margin: "6px 0 0", fontSize: 13.5, color: "#475569" }}>
              Please check back soon for new articles and updates.
            </p>
          </div>
        ) : (
          <>
            <div className="jap-blogs-page-grid" data-testid="blogs-page-list">
              {visibleBlogs.map((blog) => {
                const imgUrl = resolveImageUrl(blog.image);
                return (
                  <article
                    key={blog._id || blog.id || blog.title}
                    className="jap-blogs-page-card"
                  >
                    <div
                      onClick={() => setActiveBlog(blog)}
                      style={{
                        width: "100%",
                        aspectRatio: "16 / 10",
                        background: "#f0fdf4",
                        overflow: "hidden",
                        cursor: "pointer",
                      }}
                    >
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
                    <div
                      style={{
                        padding: "16px 18px 18px",
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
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
                      <h2
                        onClick={() => setActiveBlog(blog)}
                        style={{
                          margin: "0 0 8px",
                          fontSize: 17,
                          fontWeight: 800,
                          color: "#0f172a",
                          lineHeight: 1.35,
                          cursor: "pointer",
                          overflowWrap: "break-word",
                        }}
                      >
                        {blog.title}
                      </h2>
                      <p
                        style={{
                          margin: "0 0 16px",
                          fontSize: 13.5,
                          color: "#475569",
                          lineHeight: 1.55,
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          overflowWrap: "break-word",
                        }}
                      >
                        {blog.description}
                      </p>
                      <div style={{ marginTop: "auto" }}>
                        <button
                          type="button"
                          onClick={() => setActiveBlog(blog)}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "8px 14px",
                            borderRadius: 8,
                            border: "1px solid #bbf7d0",
                            background: "#f0fdf4",
                            color: "#15803D",
                            fontSize: 13,
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          <span>Read More</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {hasMore && (
              <div style={{ marginTop: 28, textAlign: "center" }}>
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  style={{
                    padding: "10px 22px",
                    borderRadius: 10,
                    border: "none",
                    background: "#15803D",
                    color: "#ffffff",
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: "pointer",
                    boxShadow: "0 4px 12px rgba(21, 128, 61, 0.2)",
                  }}
                >
                  Load More Blogs
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <BlogDetailModal blog={activeBlog} onClose={() => setActiveBlog(null)} />
    </div>
  );
}
