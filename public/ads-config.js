/**
 * emodimo10 — Central Adsterra Configuration (All 9 Selected Formats)
 */
window.EMODIMO_ADS_CONFIG = {
  showPlaceholders: false,
  units: {
    "popunder": {
      label: "Popunder",
      size: "Global Script",
      type: "script-head",
      placement: "Global (fires on user interaction)",
      enabled: true,
      code: `<script data-cfasync="false" src="https://abscloud.org/1/6da3632def44b336d6b9ef9ad09abda8"></script>`
    },
    "social-bar": {
      label: "Social Bar",
      size: "Floating Widget",
      type: "script-body",
      placement: "Global floating overlay",
      enabled: true,
      code: `<script data-cfasync="false" src="https://bauval.org/14/5846ee20d71999489997894a6cb8888e"></script>`
    },
    "native-banner": {
      label: "Native Banner",
      size: "Responsive Grid",
      type: "container",
      placement: "Between Hero & Games Grid",
      enabled: true,
      code: `<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/916e41a16be3000781965d334569810a"></script><div id="container-916e41a16be3000781965d334569810a"></div>`
    },
    "banner-728x90": {
      label: "Banner 728×90",
      size: "728×90",
      type: "container",
      placement: "Top Leaderboard",
      enabled: true,
      code: `<script>atOptions = {'key':'1b6781f605440a5d5556d4204f825505','format':'iframe','height':90,'width':728,'params':{}};</script><script data-cfasync="false" src="https://bauval.org/22/1b6781f605440a5d5556d4204f825505"></script>`
    },
    "banner-468x60": {
      label: "Banner 468×60",
      size: "468×60",
      type: "container",
      placement: "Below Active Game / Bottom Feed",
      enabled: true,
      code: `<script>atOptions = {'key':'0e82257131b974ee53da54b7ed68a60d','format':'iframe','height':60,'width':468,'params':{}};</script><script data-cfasync="false" src="https://bauval.org/22/0e82257131b974ee53da54b7ed68a60d"></script>`
    },
    "banner-320x50": {
      label: "Banner 320×50",
      size: "320×50",
      type: "container",
      placement: "Sticky Bottom Bar (Mobile & Desktop)",
      enabled: true,
      code: `<script>atOptions = {'key':'1ac3c65eb904136a87b352a3d4aac76d','format':'iframe','height':50,'width':320,'params':{}};</script><script data-cfasync="false" src="https://bauval.org/22/1ac3c65eb904136a87b352a3d4aac76d"></script>`
    },
    "banner-300x250": {
      label: "Banner 300×250",
      size: "300×250",
      type: "container",
      placement: "Hero Card / Active Game Sidebar",
      enabled: true,
      code: `<script>atOptions = {'key':'40f9fefa5a25c1031df6ef3311412280','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync="false" src="https://bauval.org/22/40f9fefa5a25c1031df6ef3311412280"></script>`
    },
    "banner-160x600": {
      label: "Banner 160×600",
      size: "160×600",
      type: "container",
      placement: "Right Desktop Skyscraper Rail",
      enabled: true,
      code: `<script>atOptions = {'key':'be530a3fa1dbb00daa0fc84dc7c941b6','format':'iframe','height':600,'width':160,'params':{}};</script><script data-cfasync="false" src="https://bauval.org/22/be530a3fa1dbb00daa0fc84dc7c941b6"></script>`
    },
    "banner-160x300": {
      label: "Banner 160×300",
      size: "160×300",
      type: "container",
      placement: "Left Desktop Skyscraper Rail",
      enabled: true,
      code: `<script>atOptions = {'key':'d9fe41f4df276cca95e9e525f61d6148','format':'iframe','height':300,'width':160,'params':{}};</script><script data-cfasync="false" src="https://bauval.org/22/d9fe41f4df276cca95e9e525f61d6148"></script>`
    }
  }
};
