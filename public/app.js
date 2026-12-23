(function () {
  const games = window.EMODIMO_GAMES || [];
  let activeFilter = "all";
  let searchQuery = "";
  let currentGame = null;
  let cleanupFn = null;

  const gridEl = document.getElementById("gamesGrid");
  const stageEl = document.getElementById("gameStage");
  const mountEl = document.getElementById("gameMount");
  const stageEmoji = document.getElementById("stageEmoji");
  const stageTitle = document.getElementById("stageTitle");
  const stageDesc = document.getElementById("stageDesc");
  const totalPlaysEl = document.getElementById("totalPlays");
  const topScoreEl = document.getElementById("topScore");
  const soundIcon = document.getElementById("soundIcon");

  function refreshStats() {
    const scores = window.emodimoScores.loadScores();
    const values = Object.values(scores);
    const maxScore = values.length ? Math.max(...values) : 0;
    if (totalPlaysEl) totalPlaysEl.textContent = String(window.emodimoScores.getPlays());
    if (topScoreEl) topScoreEl.textContent = String(maxScore);
  }

  function renderGrid() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = games.filter((g) => {
      const catOk = activeFilter === "all" || g.category === activeFilter;
      const qOk = !q || g.title.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q) || g.category.includes(q);
      return catOk && qOk;
    });

    if (!filtered.length) {
      gridEl.innerHTML = `<div style="grid-column:1/-1;padding:28px;text-align:center;color:var(--text-muted);background:var(--bg-card);border-radius:16px;border:1px dashed var(--border);">No games match "${q}". Try clearing your search.</div>`;
      return;
    }

    gridEl.innerHTML = filtered
      .map((g) => {
        const best = window.emodimoScores.getBest(g.id);
        return `
          <article class="game-card">
            <div class="game-card-top">
              <div class="game-emoji" aria-hidden="true">${g.emoji}</div>
              <span class="game-cat">${g.category}</span>
            </div>
            <h3>${g.title}</h3>
            <p>${g.desc}</p>
            <div class="game-card-foot">
              <span class="best-score">Best: ${best}</span>
              <button class="play-btn" type="button" data-launch="${g.id}">Play ▶</button>
            </div>
          </article>
        `;
      })
      .join("");

    gridEl.querySelectorAll("[data-launch]").forEach((btn) => {
      btn.addEventListener("click", () => launchGame(btn.dataset.launch));
    });
  }

  function launchGame(gameId) {
    const g = games.find((x) => x.id === gameId);
    if (!g) return;
    if (cleanupFn) {
      cleanupFn();
      cleanupFn = null;
    }
    currentGame = g;
    window.emodimoScores.bumpPlays();

    stageEmoji.textContent = g.emoji;
    stageTitle.textContent = g.title;
    stageDesc.textContent = g.desc;
    stageEl.classList.add("active");
    window.emodimoAds?.moveGameSlots(true);

    mountEl.innerHTML = "";
    cleanupFn = g.mount(mountEl);

    stageEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function closeGame() {
    if (cleanupFn) {
      cleanupFn();
      cleanupFn = null;
    }
    currentGame = null;
    mountEl.innerHTML = "";
    stageEl.classList.remove("active");
    window.emodimoAds?.moveGameSlots(false);
    renderGrid();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("yearNow").textContent = String(new Date().getFullYear());

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeFilter = btn.dataset.filter;
        renderGrid();
      });
    });

    document.getElementById("gameSearch")?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderGrid();
    });

    document.getElementById("playRandomBtn")?.addEventListener("click", () => {
      const pick = games[Math.floor(Math.random() * games.length)];
      if (pick) launchGame(pick.id);
    });

    document.getElementById("restartGameBtn")?.addEventListener("click", () => {
      if (currentGame) launchGame(currentGame.id);
    });

    document.getElementById("closeGameBtn")?.addEventListener("click", closeGame);

    document.getElementById("soundToggle")?.addEventListener("click", () => {
      const on = window.emodimoSfx.toggle();
      soundIcon.textContent = on ? "🔊" : "🔇";
    });

    window.addEventListener("emodimo:scores", () => {
      refreshStats();
      if (!currentGame) renderGrid();
    });

    refreshStats();
    renderGrid();
  });
})();
