import React, { useEffect, useRef, useState } from "react";
import { Clock, Search, ShieldOff, Sparkles, X } from "lucide-react";
import { BRAND, PLATFORMS } from "../config/brand.js";
import { InstagramIcon, TikTokIcon } from "./PlatformBadge.jsx";

const SEARCH_MODES = [
  { id: "auto", label: "Auto" },
  { id: "neural", label: "Neural" },
  { id: "keyword", label: "Keyword" },
];

export default function SearchBar({
  query,
  onQueryChange,
  onSubmit,
  onResetHome,
  isHome,
  isLoading,
  activePlatforms,
  onTogglePlatform,
  searchType,
  onSearchTypeChange,
  excludeSites,
  onExcludeSitesChange,
  history,
  onSelectHistory,
  onClearHistory,
}) {
  const [showHistory, setShowHistory] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setShowHistory(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleFormSubmit(e) {
    e.preventDefault();
    setShowHistory(false);
    onSubmit(query);
  }

  return (
    <section className={`search-stage ${isHome ? "is-home" : "is-results"}`}>
      <div className="brand-header">
        <div
          className="brand-mark"
          onClick={onResetHome}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && onResetHome()}
          title="Back to home"
        >
          {BRAND.logoImageUrl ? (
            <img
              src={BRAND.logoImageUrl}
              alt={BRAND.name}
              className="brand-logo-img"
            />
          ) : (
            <Sparkles size={isHome ? 22 : 16} />
          )}
        </div>
        <div>
          <h1 className="brand-title" onClick={onResetHome}>
            {BRAND.name}
          </h1>
          {isHome && BRAND.tagline ? (
            <p className="brand-tagline">{BRAND.tagline}</p>
          ) : null}
        </div>
      </div>

      <div className="search-form-wrap" ref={wrapRef}>
        <form className="search-bar-pill" onSubmit={handleFormSubmit}>
          <Search size={19} className="search-input-icon" />
          <input
            type="text"
            className="search-input"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onFocus={() => history.length > 0 && setShowHistory(true)}
            placeholder={BRAND.searchPlaceholder}
            aria-label="Search recipes"
          />
          {query ? (
            <button
              type="button"
              className="clear-input-btn"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          ) : null}
          <button
            type="submit"
            className="search-submit-btn"
            disabled={isLoading || !query.trim()}
          >
            Search
          </button>
        </form>

        {showHistory && history.length > 0 ? (
          <div className="history-dropdown">
            <div className="history-header">
              <span>Recent Searches</span>
              <button
                type="button"
                className="text-link-btn"
                onClick={onClearHistory}
              >
                Clear
              </button>
            </div>
            <div className="history-list">
              {history.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="history-item"
                  onClick={() => {
                    setShowHistory(false);
                    onSelectHistory(term);
                  }}
                >
                  <span className="history-item-left">
                    <Clock size={14} color="#E37383" />
                    <span>{term}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="controls-row">
        <div className="platform-chips" role="group" aria-label="Platforms">
          {PLATFORMS.map((platform) => {
            const active = activePlatforms.includes(platform.id);
            return (
              <button
                key={platform.id}
                type="button"
                className={`platform-chip chip-${platform.id} ${
                  active ? "is-active" : ""
                }`}
                onClick={() => onTogglePlatform(platform.id)}
                aria-pressed={active}
              >
                {platform.id === "tiktok" ? (
                  <TikTokIcon size={13} />
                ) : (
                  <InstagramIcon size={13} />
                )}
                <span>{platform.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mode-switch" role="group" aria-label="Search mode">
          {SEARCH_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`mode-btn ${searchType === mode.id ? "is-active" : ""}`}
              onClick={() => onSearchTypeChange(mode.id)}
              aria-pressed={searchType === mode.id}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="exclude-box" title="Comma-separated domains to exclude">
          <ShieldOff size={14} color="#E37383" />
          <input
            type="text"
            className="exclude-input"
            value={excludeSites}
            onChange={(e) => onExcludeSitesChange(e.target.value)}
            placeholder="Exclude sites (e.g. pinterest.com)"
            aria-label="Exclude sites"
          />
        </div>
      </div>
    </section>
  );
}
