(function () {
  const cfg = window.EMODIMO_ADS_CONFIG || { showPlaceholders: true, units: {} };
  let showPlaceholders = Boolean(cfg.showPlaceholders);

  function injectHtmlWithScripts(targetEl, html, appendTo) {
    const template = document.createElement("template");
    template.innerHTML = html.trim();
    const fragment = template.content;
    const scripts = Array.from(fragment.querySelectorAll("script"));

    if (targetEl) {
      targetEl.innerHTML = "";
    }

    const host = appendTo || targetEl;
    Array.from(fragment.childNodes).forEach((node) => {
      if (node.nodeName !== "SCRIPT") {
        host.appendChild(node.cloneNode(true));
      }
    });

    scripts.forEach((oldScript) => {
      const s = document.createElement("script");
      Array.from(oldScript.attributes).forEach((attr) => {
        s.setAttribute(attr.name, attr.value);
      });
      s.text = oldScript.textContent;
      host.appendChild(s);
    });
  }

  function renderNativePlaceholder(el, unit) {
    el.innerHTML = `
      <div class="ad-native-grid">
        ${[1, 2, 3, 4]
          .map(
            (i) => `
          <div class="ad-native-card">
            <span class="ad-tag">Native #${i}</span>
            <span class="ad-title">${unit.label}</span>
            <span class="ad-meta">Paste snippet in ads-config.js</span>
          </div>`
          )
          .join("")}
      </div>
    `;
  }

  function renderBannerPlaceholder(el, unit) {
    const compact = unit.size === "320×50" || unit.size === "468×60";
    el.innerHTML = `
      <div class="ad-placeholder" style="${compact ? "flex-direction:row;gap:8px;padding:6px 10px;" : ""}">
        <span class="ad-tag">Adsterra</span>
        <span class="ad-title">${unit.label}</span>
        ${compact ? "" : `<span class="ad-meta">${unit.size} • Ready</span>`}
      </div>
    `;
  }

  function renderAllSlots() {
    const entries = Object.entries(cfg.units);
    let liveCount = 0;

    entries.forEach(([id, unit]) => {
      const isLive = Boolean(unit.enabled && unit.code && unit.code.trim().length > 0);
      if (isLive) liveCount += 1;

      if (unit.type === "script-head" || unit.type === "script-body") {
        if (isLive && !unit._injected) {
          injectHtmlWithScripts(null, unit.code, unit.type === "script-head" ? document.head : document.body);
          unit._injected = true;
        }
        return;
      }

      const el = document.querySelector(`[data-ad-slot="${id}"]`);
      if (!el) return;

      if (isLive) {
        el.classList.remove("is-hidden");
        el.classList.add("is-live");
        if (!unit._injected) {
          injectHtmlWithScripts(el, unit.code);
          unit._injected = true;
        }
      } else {
        el.classList.remove("is-live");
        if (showPlaceholders) {
          el.classList.remove("is-hidden");
          if (id === "native-banner") {
            renderNativePlaceholder(el, unit);
          } else {
            renderBannerPlaceholder(el, unit);
          }
        } else {
          el.classList.add("is-hidden");
          el.innerHTML = "";
        }
      }
    });

    // Social Bar preview pill
    const socialPreview = document.getElementById("socialBarPreview");
    const socialUnit = cfg.units["social-bar"];
    const socialLive = socialUnit && socialUnit.enabled && socialUnit.code && socialUnit.code.trim().length > 0;
    if (socialPreview) {
      socialPreview.classList.toggle("is-hidden", !showPlaceholders || Boolean(socialLive));
    }

    // Sticky bottom bar wrapper
    const stickyBar = document.getElementById("stickyMobileAd");
    const mobileUnit = cfg.units["banner-320x50"];
    const mobileLive = mobileUnit && mobileUnit.enabled && mobileUnit.code && mobileUnit.code.trim().length > 0;
    if (stickyBar) {
      stickyBar.style.display = showPlaceholders || mobileLive ? "flex" : "none";
    }

    // Status strip
    const summaryText = document.getElementById("adSummaryText");
    if (summaryText) {
      summaryText.textContent =
        liveCount === 0
          ? `${entries.length} ad slots ready (${showPlaceholders ? "placeholders shown" : "placeholders hidden"})`
          : `${liveCount} / ${entries.length} ad slots live`;
    }

    const chipList = document.getElementById("adChipList");
    if (chipList) {
      chipList.innerHTML = entries
        .map(([, u]) => {
          const live = Boolean(u.enabled && u.code && u.code.trim().length > 0);
          return `<span class="ad-mini-chip ${live ? "live" : ""}">${u.label}</span>`;
        })
        .join("");
    }

    // Inspector table
    const tbody = document.getElementById("adInspectorRows");
    if (tbody) {
      tbody.innerHTML = entries
        .map(([id, u], idx) => {
          const live = Boolean(u.enabled && u.code && u.code.trim().length > 0);
          return `
            <tr>
              <td style="font-family:var(--font-mono);color:var(--text-dim);">${idx + 1}</td>
              <td><strong>${u.label}</strong><div style="font-size:0.72rem;color:var(--text-dim);font-family:var(--font-mono);">${id}</div></td>
              <td style="font-family:var(--font-mono);font-size:0.78rem;">${u.size}</td>
              <td style="color:var(--text-muted);">${u.placement}</td>
              <td><span class="status-dot ${live ? "live" : ""}">${live ? "Live" : "Placeholder"}</span></td>
            </tr>`;
        })
        .join("");
    }

    const toggleBtn = document.getElementById("togglePlaceholdersBtn");
    if (toggleBtn) {
      toggleBtn.textContent = showPlaceholders ? "Hide Placeholders" : "Show Placeholders";
    }
  }

  function wireControls() {
    const modal = document.getElementById("adInspectorModal");
    const open = () => modal && modal.classList.add("open");
    const close = () => modal && modal.classList.remove("open");

    document.getElementById("openAdInspector")?.addEventListener("click", open);
    document.getElementById("footerInspectorBtn")?.addEventListener("click", open);
    document.getElementById("closeAdInspector")?.addEventListener("click", close);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });

    document.getElementById("togglePlaceholdersBtn")?.addEventListener("click", () => {
      showPlaceholders = !showPlaceholders;
      renderAllSlots();
    });

    document.getElementById("closeStickyAd")?.addEventListener("click", () => {
      const bar = document.getElementById("stickyMobileAd");
      if (bar) bar.style.display = "none";
    });

    document.getElementById("closeSocialPreview")?.addEventListener("click", () => {
      document.getElementById("socialBarPreview")?.classList.add("is-hidden");
    });
  }

  window.emodimoAds = {
    refresh: renderAllSlots,
    moveGameSlots(active) {
      const slot300 = document.querySelector('[data-ad-slot="banner-300x250"]');
      const slot468 = document.querySelector('[data-ad-slot="banner-468x60"]');
      const target300 = document.getElementById(active ? "stageSlot300Anchor" : "heroSlot300Anchor");
      const target468 = document.getElementById(active ? "stageSlot468Anchor" : "homeSlot468Anchor");
      if (slot300 && target300 && slot300.parentElement !== target300) {
        target300.appendChild(slot300);
      }
      if (slot468 && target468 && slot468.parentElement !== target468) {
        target468.appendChild(slot468);
      }
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    wireControls();
    renderAllSlots();
  });
})();
