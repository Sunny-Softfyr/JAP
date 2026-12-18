import { useEffect } from "react";
import { Calendar, X } from "lucide-react";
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

export default function BlogDetailModal({ blog, onClose }) {
  useEffect(() => {
    if (!blog) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [blog, onClose]);

  if (!blog) return null;

  const imgUrl = resolveImageUrl(blog.image);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={blog.title || "Blog Details"}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12000,
        background: "rgba(15, 23, 42, 0.68)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(10px, 2.5vw, 24px)",
        boxSizing: "border-box",
      }}
    >
      <style>{`
        .jap-blog-modal-html img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
        }
        .jap-blog-modal-html table {
          max-width: 100%;
          display: block;
          overflow-x: auto;
        }
        .jap-blog-modal-html p {
          margin: 0 0 12px;
        }
      `}</style>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#ffffff",
          borderRadius: 18,
          maxWidth: 780,
          width: "100%",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.3)",
          border: "1px solid #dcfce7",
        }}
      >
        {/* Sticky / Pinned Green Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close blog"
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            zIndex: 20,
            width: 38,
            height: 38,
            borderRadius: "50%",
            border: "2px solid #ffffff",
            background: "#15803D",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 4px 14px rgba(21, 128, 61, 0.35)",
          }}
        >
          <X size={20} strokeWidth={2.5} />
        </button>

        {/* Independently Scrollable Content Area */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            overflowX: "hidden",
            padding: "clamp(16px, 3vw, 28px)",
            paddingTop: "clamp(20px, 3.5vw, 30px)",
            boxSizing: "border-box",
          }}
        >
          {imgUrl && (
            <div
              style={{
                width: "100%",
                aspectRatio: "16 / 9",
                maxHeight: 340,
                background: "#f0fdf4",
                borderRadius: 12,
                overflow: "hidden",
                marginBottom: 18,
              }}
            >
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
            </div>
          )}

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12.5,
              color: "#15803D",
              fontWeight: 700,
              marginBottom: 8,
              background: "#F0FDF4",
              border: "1px solid #BBF7D0",
              padding: "4px 10px",
              borderRadius: 999,
            }}
          >
            <Calendar size={13} />
            <span>{formatBlogDate(blog.createdAt)}</span>
          </div>

          <h3
            style={{
              margin: "0 0 12px",
              fontSize: "clamp(19px, 2.4vw, 25px)",
              fontWeight: 800,
              color: "#0f172a",
              lineHeight: 1.3,
              overflowWrap: "break-word",
            }}
          >
            {blog.title}
          </h3>

          {blog.description && (
            <p
              style={{
                margin: "0 0 16px",
                fontSize: 15,
                color: "#334155",
                lineHeight: 1.65,
                fontWeight: 500,
                overflowWrap: "break-word",
              }}
            >
              {blog.description}
            </p>
          )}

          {blog.htmlContent && (
            <div
              className="jap-blog-modal-html"
              style={{
                fontSize: 14.5,
                color: "#1e293b",
                lineHeight: 1.75,
                overflowWrap: "break-word",
                borderTop: "1px solid #e2e8f0",
                paddingTop: 16,
              }}
              dangerouslySetInnerHTML={{ __html: blog.htmlContent }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
