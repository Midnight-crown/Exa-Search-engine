import React, { useEffect, useState } from "react";
import { Bookmark, ExternalLink, UtensilsCrossed } from "lucide-react";
import PlatformBadge from "./PlatformBadge.jsx";

function formatDate(dateStr) {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function HoverPreview({ item, isSaved, onOpenSaveModal }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [item?.url]);

  if (!item) {
    return (
      <aside className="preview-panel">
        <span className="preview-label">Hover Preview</span>
        <div className="preview-placeholder">
          Hover over any recipe on the left to inspect its preview here. Click a
          card to open it in a new tab.
        </div>
      </aside>
    );
  }

  const formattedDate = formatDate(item.published_date);

  return (
    <aside className="preview-panel">
      <span className="preview-label">Recipe Preview</span>

      <div className="preview-image-box">
        {item.image && !imgError ? (
          <img
            src={item.image}
            alt={item.title}
            onError={() => setImgError(true)}
          />
        ) : (
          <UtensilsCrossed size={38} />
        )}
      </div>

      <div className="result-badges">
        <PlatformBadge platform={item.platform} />
        {item.author ? (
          <span className="result-meta-text">by {item.author}</span>
        ) : null}
        {formattedDate ? (
          <span className="result-meta-text">• {formattedDate}</span>
        ) : null}
      </div>

      <h3 className="preview-title">{item.title}</h3>

      {item.snippet ? (
        <p className="preview-snippet">{item.snippet}</p>
      ) : (
        <p className="preview-snippet">
          No text excerpt was returned for this post. Click below to view the
          full recipe on the original platform.
        </p>
      )}

      <span className="preview-url-pill" title={item.url}>
        {item.url}
      </span>

      <div className="preview-actions">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="primary-pill-link"
        >
          <span>Open Recipe</span>
          <ExternalLink size={15} />
        </a>

        <button
          type="button"
          className={`save-btn ${isSaved ? "is-saved" : ""}`}
          onClick={() => onOpenSaveModal(item)}
        >
          <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} />
          <span>{isSaved ? "Saved" : "Save"}</span>
        </button>
      </div>
    </aside>
  );
}
