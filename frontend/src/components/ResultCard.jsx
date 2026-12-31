import React, { useState } from "react";
import { Bookmark, UtensilsCrossed } from "lucide-react";
import PlatformBadge from "./PlatformBadge.jsx";

function formatDate(dateStr) {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ResultCard({
  item,
  isPreviewed,
  isSaved,
  onHover,
  onOpenSaveModal,
}) {
  const [imgError, setImgError] = useState(false);
  const formattedDate = formatDate(item.published_date);

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`result-card ${isPreviewed ? "is-previewed" : ""}`}
      onMouseEnter={() => onHover(item)}
      onFocus={() => onHover(item)}
    >
      <div className="result-thumb">
        {item.image && !imgError ? (
          <img
            src={item.image}
            alt=""
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <UtensilsCrossed size={26} />
        )}
      </div>

      <div className="result-content">
        <div className="result-top-row">
          <div className="result-badges">
            <PlatformBadge platform={item.platform} />
            {item.author ? (
              <span className="result-meta-text">by {item.author}</span>
            ) : null}
            {formattedDate ? (
              <span className="result-meta-text">• {formattedDate}</span>
            ) : null}
          </div>

          <button
            type="button"
            className={`save-btn ${isSaved ? "is-saved" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onOpenSaveModal(item);
            }}
          >
            <Bookmark size={13} fill={isSaved ? "currentColor" : "none"} />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </button>
        </div>

        <h3 className="result-title">{item.title}</h3>
        <div className="result-url">{item.url}</div>
        {item.snippet ? <p className="result-snippet">{item.snippet}</p> : null}
      </div>
    </a>
  );
}
