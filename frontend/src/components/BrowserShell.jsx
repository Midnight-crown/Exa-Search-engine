import React from "react";
import { Bookmark, Cloud, Moon, Sun } from "lucide-react";
import { BRAND } from "../config/brand.js";

export default function BrowserShell({
  theme,
  onToggleTheme,
  showBoards,
  onToggleBoards,
  savedCount,
  children,
}) {
  return (
    <div className="app-viewport">
      <div className="browser-window">
        <header className="browser-chrome">
          <div className="browser-dots" aria-hidden="true">
            <span className="browser-dot dot-rose" />
            <span className="browser-dot dot-blush" />
            <span className="browser-dot dot-cream" />
          </div>

          <div className="browser-address-bar">
            <Cloud size={14} color="#E37383" />
            <span>{BRAND.addressBarLabel}</span>
          </div>

          <div className="browser-chrome-actions">
            <button
              type="button"
              className={`pill-icon-btn ${showBoards ? "active" : ""}`}
              onClick={onToggleBoards}
            >
              <Bookmark size={15} />
              <span>Saved Boards</span>
              <span className="count-badge">{savedCount}</span>
            </button>

            <button
              type="button"
              className="pill-icon-btn"
              onClick={onToggleTheme}
              aria-label="Toggle light and dark mode"
              title={
                theme === "light"
                  ? "Switch to dark mode"
                  : "Switch to light mode"
              }
            >
              {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
              <span>{theme === "light" ? "Dark" : "Light"}</span>
            </button>
          </div>
        </header>

        <main className="browser-body">{children}</main>
      </div>
    </div>
  );
}
