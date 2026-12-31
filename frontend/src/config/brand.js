/**
 * Easy Branding & Platform Configuration
 * --------------------------------------
 * Update your search engine's name, tagline, logo, or searchable platforms here!
 * No other files need to be edited for basic branding changes.
 */

export const BRAND = {
  // Change this whenever you pick a name for your recipe search engine
  name: "Your Recipe Finder",
  // Shown in the retro browser address bar & header
  addressBarLabel: "recipes.local / search",
  // Optional short tagline (leave "" to keep the home screen ultra-minimal)
  tagline: "",
  // Optional logo image path (e.g., "/logo.png" placed inside frontend/public/)
  logoImageUrl: "",
  // Search input placeholder
  searchPlaceholder: "Search recipes on TikTok & Instagram...",
};

/**
 * Searchable platforms shown as toggleable filter chips.
 * Add more entries here anytime to expand beyond TikTok & Instagram.
 */
export const PLATFORMS = [
  {
    id: "tiktok",
    label: "TikTok",
    domain: "tiktok.com",
    defaultEnabled: true,
  },
  {
    id: "instagram",
    label: "Instagram",
    domain: "instagram.com",
    defaultEnabled: true,
  },
];

/**
 * Default Pinterest-style recipe boards for first-time visitors.
 * Users can create, rename, and delete boards anytime in the UI.
 */
export const DEFAULT_BOARDS = [
  { id: "board-quick-dinners", name: "Quick Dinners", items: [] },
  { id: "board-desserts", name: "Sweet Treats", items: [] },
  { id: "board-want-to-try", name: "Want to Try", items: [] },
];
