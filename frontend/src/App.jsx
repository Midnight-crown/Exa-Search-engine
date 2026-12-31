import React, { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { DEFAULT_BOARDS, PLATFORMS } from "./config/brand.js";
import BrowserShell from "./components/BrowserShell.jsx";
import SearchBar from "./components/SearchBar.jsx";
import HeartLoader from "./components/HeartLoader.jsx";
import BrokenHeartState from "./components/BrokenHeartState.jsx";
import ResultCard from "./components/ResultCard.jsx";
import HoverPreview from "./components/HoverPreview.jsx";
import SaveToBoardModal from "./components/SaveToBoardModal.jsx";
import BoardsDrawer from "./components/BoardsDrawer.jsx";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const STORAGE_KEYS = {
  theme: "recipe_finder_theme",
  history: "recipe_finder_history",
  boards: "recipe_finder_boards",
};
const PAGE_STEP = 5;

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState(() =>
    readStorage(STORAGE_KEYS.theme, "light")
  );
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const [activePlatforms, setActivePlatforms] = useState(() =>
    PLATFORMS.filter((p) => p.defaultEnabled).map((p) => p.id)
  );
  const [searchType, setSearchType] = useState("auto");
  const [excludeSites, setExcludeSites] = useState("");

  const [results, setResults] = useState([]);
  const [numResults, setNumResults] = useState(PAGE_STEP);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [previewItem, setPreviewItem] = useState(null);
  const [saveModalItem, setSaveModalItem] = useState(null);
  const [showBoards, setShowBoards] = useState(false);

  const [history, setHistory] = useState(() =>
    readStorage(STORAGE_KEYS.history, [])
  );
  const [boards, setBoards] = useState(() =>
    readStorage(STORAGE_KEYS.boards, DEFAULT_BOARDS)
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.boards, JSON.stringify(boards));
  }, [boards]);

  const savedUrls = useMemo(() => {
    const urls = new Set();
    boards.forEach((board) => board.items.forEach((item) => urls.add(item.url)));
    return urls;
  }, [boards]);

  function parseExcludedDomains(raw) {
    return raw
      .split(/[,\s]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  async function runSearch(searchTerm, targetCount = PAGE_STEP, appendMode = false) {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    setShowBoards(false);
    setHasSearched(true);
    setActiveQuery(trimmed);
    setErrorMsg("");

    if (appendMode) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
      setResults([]);
      setPreviewItem(null);
      setNumResults(targetCount);
      setHistory((prev) => [
        trimmed,
        ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 10));
    }

    const includeDomains = PLATFORMS.filter((p) =>
      activePlatforms.includes(p.id)
    ).map((p) => p.domain);

    try {
      const response = await fetch(`${API_BASE}/api/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          num_results: targetCount,
          search_type: searchType,
          include_domains: includeDomains,
          exclude_domains: parseExcludedDomains(excludeSites),
        }),
      });

      if (!response.ok) {
        let detail = "";
        try {
          const errData = await response.json();
          detail = errData.detail || "";
        } catch {
          detail = "";
        }
        throw new Error(detail || "Unable to reach the recipe search API.");
      }

      const data = await response.json();
      const incoming = data.results || [];
      setResults(incoming);
      setNumResults(targetCount);
      if (incoming.length > 0 && !appendMode) {
        setPreviewItem(incoming[0]);
      }
    } catch (err) {
      setErrorMsg(err.message || "Unable to complete your search right now.");
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }

  function handleTogglePlatform(platformId) {
    setActivePlatforms((prev) => {
      if (prev.includes(platformId)) {
        // Keep at least one platform selected so the filter stays meaningful
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== platformId);
      }
      return [...prev, platformId];
    });
  }

  function handleLoadMore() {
    const nextCount = Math.min(numResults + PAGE_STEP, 50);
    runSearch(activeQuery, nextCount, true);
  }

  function handleResetHome() {
    setShowBoards(false);
    setHasSearched(false);
    setQuery("");
    setActiveQuery("");
    setResults([]);
    setErrorMsg("");
    setPreviewItem(null);
  }

  function handleToggleInBoard(boardId, item) {
    setBoards((prev) =>
      prev.map((board) => {
        if (board.id !== boardId) return board;
        const exists = board.items.some((saved) => saved.url === item.url);
        return {
          ...board,
          items: exists
            ? board.items.filter((saved) => saved.url !== item.url)
            : [item, ...board.items],
        };
      })
    );
  }

  function handleCreateBoard(name, initialItem = null) {
    const newId = `board-${Date.now()}`;
    setBoards((prev) => [
      ...prev,
      { id: newId, name, items: initialItem ? [initialItem] : [] },
    ]);
    return newId;
  }

  function handleDeleteBoard(boardId) {
    setBoards((prev) => prev.filter((board) => board.id !== boardId));
  }

  function handleRemoveFromBoard(boardId, url) {
    setBoards((prev) =>
      prev.map((board) =>
        board.id === boardId
          ? { ...board, items: board.items.filter((i) => i.url !== url) }
          : board
      )
    );
  }

  return (
    <BrowserShell
      theme={theme}
      onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
      showBoards={showBoards}
      onToggleBoards={() => setShowBoards((prev) => !prev)}
      savedCount={savedUrls.size}
    >
      {showBoards ? (
        <BoardsDrawer
          boards={boards}
          onCreateBoard={(name) => handleCreateBoard(name)}
          onDeleteBoard={handleDeleteBoard}
          onRemoveItem={handleRemoveFromBoard}
          onBackToSearch={() => setShowBoards(false)}
        />
      ) : (
        <>
          <SearchBar
            query={query}
            onQueryChange={setQuery}
            onSubmit={(term) => runSearch(term, PAGE_STEP, false)}
            onResetHome={handleResetHome}
            isHome={!hasSearched}
            isLoading={isLoading}
            activePlatforms={activePlatforms}
            onTogglePlatform={handleTogglePlatform}
            searchType={searchType}
            onSearchTypeChange={setSearchType}
            excludeSites={excludeSites}
            onExcludeSitesChange={setExcludeSites}
            history={history}
            onSelectHistory={(term) => {
              setQuery(term);
              runSearch(term, PAGE_STEP, false);
            }}
            onClearHistory={() => setHistory([])}
          />

          {hasSearched && isLoading ? <HeartLoader /> : null}

          {hasSearched && !isLoading && errorMsg ? (
            <BrokenHeartState detail={errorMsg} />
          ) : null}

          {hasSearched && !isLoading && !errorMsg && results.length === 0 ? (
            <BrokenHeartState detail="No recipes matched that search. Try switching between Auto, Neural, and Keyword or broadening your query." />
          ) : null}

          {hasSearched && !isLoading && !errorMsg && results.length > 0 ? (
            <div className="results-workspace">
              <div className="results-list-col">
                <div className="results-meta-bar">
                  <span>
                    Showing {results.length} recipes for "{activeQuery}"
                  </span>
                  <span>Mode: {searchType}</span>
                </div>

                {results.map((item) => (
                  <ResultCard
                    key={item.url}
                    item={item}
                    isPreviewed={previewItem?.url === item.url}
                    isSaved={savedUrls.has(item.url)}
                    onHover={setPreviewItem}
                    onOpenSaveModal={setSaveModalItem}
                  />
                ))}

                {isLoadingMore ? (
                  <HeartLoader label="Loading more recipes..." />
                ) : numResults < 50 ? (
                  <div className="load-more-wrap">
                    <button
                      type="button"
                      className="load-more-btn"
                      onClick={handleLoadMore}
                    >
                      <Plus size={16} />
                      <span>Load More Recipes</span>
                    </button>
                  </div>
                ) : null}
              </div>

              <HoverPreview
                item={previewItem}
                isSaved={previewItem ? savedUrls.has(previewItem.url) : false}
                onOpenSaveModal={setSaveModalItem}
              />
            </div>
          ) : null}
        </>
      )}

      <SaveToBoardModal
        item={saveModalItem}
        boards={boards}
        onToggleInBoard={handleToggleInBoard}
        onCreateBoard={handleCreateBoard}
        onClose={() => setSaveModalItem(null)}
      />
    </BrowserShell>
  );
}
