import React, { useState } from "react";
import { Check, FolderPlus, X } from "lucide-react";

export default function SaveToBoardModal({
  item,
  boards,
  onToggleInBoard,
  onCreateBoard,
  onClose,
}) {
  const [newBoardName, setNewBoardName] = useState("");

  if (!item) return null;

  function handleCreate(e) {
    e.preventDefault();
    const trimmed = newBoardName.trim();
    if (!trimmed) return;
    onCreateBoard(trimmed, item);
    setNewBoardName("");
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Save recipe to board"
      >
        <div className="modal-header">
          <h3 className="modal-title">Save to Board</h3>
          <button
            type="button"
            className="clear-input-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="result-meta-text" style={{ lineHeight: 1.4 }}>
          {item.title}
        </div>

        <div className="board-checklist">
          {boards.map((board) => {
            const exists = board.items.some((saved) => saved.url === item.url);
            return (
              <button
                key={board.id}
                type="button"
                className={`board-option ${exists ? "is-selected" : ""}`}
                onClick={() => onToggleInBoard(board.id, item)}
              >
                <span>
                  {board.name}{" "}
                  <span className="result-meta-text">
                    ({board.items.length})
                  </span>
                </span>
                {exists ? <Check size={16} /> : null}
              </button>
            );
          })}
        </div>

        <form className="new-board-row" onSubmit={handleCreate}>
          <input
            type="text"
            className="new-board-input"
            value={newBoardName}
            onChange={(e) => setNewBoardName(e.target.value)}
            placeholder="New category name..."
          />
          <button
            type="submit"
            className="search-submit-btn"
            disabled={!newBoardName.trim()}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 16px",
            }}
          >
            <FolderPlus size={15} />
            <span>Add</span>
          </button>
        </form>
      </div>
    </div>
  );
}
