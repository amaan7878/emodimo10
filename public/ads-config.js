/**
 * emodimo10 — Central Adsterra Configuration (All 9 Selected Formats)
 *
 * How to go live:
 * 1. Copy the ad snippet from your Adsterra publisher dashboard.
 * 2. Paste it into the `code` template string of the matching unit below.
 * 3. Change `enabled` to `true`.
 * 4. Optional: set `showPlaceholders: false` once your live ads are pasted.
 */
window.EMODIMO_ADS_CONFIG = {
  showPlaceholders: true,
  units: {
    "popunder": {
      label: "Popunder",
      size: "Global Script",
      type: "script-head",
      placement: "Global (fires on user interaction)",
      enabled: false,
      code: ""
    },
    "social-bar": {
      label: "Social Bar",
      size: "Floating Widget",
      type: "script-body",
      placement: "Global floating overlay",
      enabled: false,
      code: ""
    },
    "native-banner": {
      label: "Native Banner",
      size: "Responsive Grid",
      type: "container",
      placement: "Between Hero & Games Grid",
      enabled: false,
      code: ""
    },
    "banner-728x90": {
      label: "Banner 728×90",
      size: "728×90",
      type: "container",
      placement: "Top Leaderboard",
      enabled: false,
      code: ""
    },
    "banner-468x60": {
      label: "Banner 468×60",
      size: "468×60",
      type: "container",
      placement: "Below Active Game / Bottom Feed",
      enabled: false,
      code: ""
    },
    "banner-320x50": {
      label: "Banner 320×50",
      size: "320×50",
      type: "container",
      placement: "Sticky Bottom Bar (Mobile & Desktop)",
      enabled: false,
      code: ""
    },
    "banner-300x250": {
      label: "Banner 300×250",
      size: "300×250",
      type: "container",
      placement: "Hero Card / Active Game Sidebar",
      enabled: false,
      code: ""
    },
    "banner-160x600": {
      label: "Banner 160×600",
      size: "160×600",
      type: "container",
      placement: "Right Desktop Skyscraper Rail",
      enabled: false,
      code: ""
    },
    "banner-160x300": {
      label: "Banner 160×300",
      size: "160×300",
      type: "container",
      placement: "Left Desktop Skyscraper Rail",
      enabled: false,
      code: ""
    }
  }
};
