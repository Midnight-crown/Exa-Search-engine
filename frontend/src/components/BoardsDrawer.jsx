import React, { useState } from "react";
import { ArrowLeft, ExternalLink, FolderPlus, Trash2 } from "lucide-react";
import PlatformBadge from "./PlatformBadge.jsx";

export default function BoardsDrawer({
  boards,
  onCreateBoard,
  onDeleteBoard,
  onRemoveItem,
  onBackToSearch,
}) {
  const [selectedBoardId, setSelectedBoardId] = useState(
    boards[0]?.id || null
  );
  const [newName, setNewName] = useState("");

  const activeBoard =
    boards.find((b) => b.id === selectedBoardId) || boards[0] || null;

  function handleCreate(e) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const createdId = onCreateBoard(trimmed);
    setSelectedBoardId(createdId);
    setNewName("");
  }

  return (
    <section className="boards-view">
      <div className="boards-top">
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            type="button"
            className="pill-icon-btn"
            onClick={onBackToSearch}
          >
            <ArrowLeft size={15} />
            <span>Back to Search</span>
          </button>
          <h2 className="brand-title" style={{ fontSize: "1.6rem" }}>
            Saved Recipe Boards
          </h2>
        </div>

        <form className="new-board-row" onSubmit={handleCreate}>
          <input
            type="text"
            className="new-board-input"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Create new board..."
          />
          <button
            type="submit"
            className="search-submit-btn"
            disabled={!newName.trim()}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 18px",
            }}
          >
            <FolderPlus size={15} />
            <span>New Board</span>
          </button>
        </form>
      </div>

      <div className="board-tabs">
        {boards.map((board) => (
          <button
            key={board.id}
            type="button"
            className={`board-tab ${
              activeBoard?.id === board.id ? "is-active" : ""
            }`}
            onClick={() => setSelectedBoardId(board.id)}
          >
            <span>{board.name}</span>
            <span className="count-badge">{board.items.length}</span>
          </button>
        ))}
      </div>

      {activeBoard ? (
        <>
          <div className="results-meta-bar">
            <span>
              {activeBoard.name} — {activeBoard.items.length}{" "}
              {activeBoard.items.length === 1 ? "recipe" : "recipes"}
            </span>
            {boards.length > 1 ? (
              <button
                type="button"
                className="text-link-btn"
                onClick={() => {
                  onDeleteBoard(activeBoard.id);
                  const next = boards.find((b) => b.id !== activeBoard.id);
                  setSelectedBoardId(next?.id || null);
                }}
              >
                Delete board
              </button>
            ) : null}
          </div>

          {activeBoard.items.length === 0 ? (
            <div className="preview-placeholder">
              No recipes saved in "{activeBoard.name}" yet. Click Save on any
              search result to collect it here.
            </div>
          ) : (
            <div className="board-items-grid">
              {activeBoard.items.map((item) => (
                <article key={item.url} className="board-recipe-card">
                  <div className="result-badges">
                    <PlatformBadge platform={item.platform} />
                    {item.author ? (
                      <span className="result-meta-text">by {item.author}</span>
                    ) : null}
                  </div>
                  <h3 className="result-title">{item.title}</h3>
                  {item.snippet ? (
                    <p className="result-snippet">{item.snippet}</p>
                  ) : null}
                  <div className="board-recipe-actions">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link-btn"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        textDecoration: "none",
                      }}
                    >
                      <span>Open Recipe</span>
                      <ExternalLink size={13} />
                    </a>
                    <button
                      type="button"
                      className="clear-input-btn"
                      onClick={() => onRemoveItem(activeBoard.id, item.url)}
                      title="Remove from board"
                      aria-label="Remove from board"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : null}
    </section>
  );
}
