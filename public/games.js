(function () {
  // Simple Web Audio SFX helper
  let soundEnabled = true;
  let audioCtx = null;

  function playTone(freq, duration = 0.08, type = "sine", gainVal = 0.06) {
    if (!soundEnabled) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = gainVal;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  window.emodimoSfx = {
    get enabled() { return soundEnabled; },
    toggle() { soundEnabled = !soundEnabled; return soundEnabled; },
    point() { playTone(620, 0.07, "triangle", 0.07); },
    win() { playTone(520, 0.08, "triangle"); setTimeout(() => playTone(780, 0.14, "triangle"), 90); },
    lose() { playTone(210, 0.22, "sawtooth", 0.05); },
    tap() { playTone(460, 0.04, "sine", 0.04); }
  };

  // High score store
  const SCORE_KEY = "emodimo10_scores_v1";
  const PLAYS_KEY = "emodimo10_plays_v1";

  function loadScores() {
    try { return JSON.parse(localStorage.getItem(SCORE_KEY) || "{}"); } catch { return {}; }
  }
  function saveBest(gameId, score) {
    const scores = loadScores();
    if (score > (scores[gameId] || 0)) {
      scores[gameId] = score;
      localStorage.setItem(SCORE_KEY, JSON.stringify(scores));
      window.dispatchEvent(new CustomEvent("emodimo:scores"));
      return true;
    }
    return false;
  }
  function getBest(gameId) { return loadScores()[gameId] || 0; }
  function bumpPlays() {
    const n = Number(localStorage.getItem(PLAYS_KEY) || "0") + 1;
    localStorage.setItem(PLAYS_KEY, String(n));
    window.dispatchEvent(new CustomEvent("emodimo:scores"));
  }

  window.emodimoScores = { loadScores, getBest, saveBest, bumpPlays, getPlays: () => Number(localStorage.getItem(PLAYS_KEY) || "0") };

  // =========================================================================
  // 1. SNAKE RUSH
  // =========================================================================
  function mountSnake(mount) {
    const grid = 18;
    const size = 342;
    const cell = size / grid;

    mount.innerHTML = `
      <div class="game-hud">
        <div class="hud-pills">
          <span class="hud-pill">Score: <strong id="snScore">0</strong></span>
          <span class="hud-pill">Best: <strong id="snBest">${getBest("snake")}</strong></span>
        </div>
        <span style="color:var(--text-muted);font-size:0.78rem;">Arrows / WASD / D-Pad</span>
      </div>
      <canvas class="game-canvas" id="snCanvas" width="${size}" height="${size}"></canvas>
      <div class="dpad" aria-label="Snake controls">
        <span></span><button data-dir="0,-1" type="button">⬆</button><span></span>
        <button data-dir="-1,0" type="button">⬅</button>
        <button data-dir="0,1" type="button">⬇</button>
        <button data-dir="1,0" type="button">➡</button>
      </div>
      <div id="snMsg" style="font-size:0.86rem;color:var(--accent-3);min-height:1.2em;"></div>
    `;

    const canvas = mount.querySelector("#snCanvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = mount.querySelector("#snScore");
    const bestEl = mount.querySelector("#snBest");
    const msgEl = mount.querySelector("#snMsg");

    let snake = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = spawnFood();
    let score = 0;
    let alive = true;
    let speed = 135;
    let timer = null;

    function spawnFood() {
      let p;
      do {
        p = { x: Math.floor(Math.random() * grid), y: Math.floor(Math.random() * grid) };
      } while (snake.some((s) => s.x === p.x && s.y === p.y));
      return p;
    }

    function setDir(x, y) {
      if (x === -dir.x && y === -dir.y) return;
      nextDir = { x, y };
    }

    function draw() {
      ctx.fillStyle = "#0b1020";
      ctx.fillRect(0, 0, size, size);

      // Subtle grid
      ctx.strokeStyle = "rgba(148,163,184,0.06)";
      for (let i = 1; i < grid; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, size);
        ctx.moveTo(0, i * cell); ctx.lineTo(size, i * cell);
        ctx.stroke();
      }

      // Food
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell * 0.38, 0, Math.PI * 2);
      ctx.fill();

      // Snake
      snake.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? "#38bdf8" : i % 2 === 0 ? "#22d3ee" : "#0ea5e9";
        ctx.beginPath();
        ctx.roundRect(seg.x * cell + 2, seg.y * cell + 2, cell - 4, cell - 4, 5);
        ctx.fill();
      });
    }

    function tick() {
      if (!alive) return;
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      // Wrap walls for extra fun
      if (head.x < 0) head.x = grid - 1;
      if (head.x >= grid) head.x = 0;
      if (head.y < 0) head.y = grid - 1;
      if (head.y >= grid) head.y = 0;

      if (snake.some((s) => s.x === head.x && s.y === head.y)) {
        alive = false;
        window.emodimoSfx.lose();
        msgEl.textContent = `Game Over! Final score: ${score}. Press Restart to play again.`;
        clearTimeout(timer);
        return;
      }

      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreEl.textContent = score;
        if (saveBest("snake", score)) bestEl.textContent = score;
        window.emodimoSfx.point();
        food = spawnFood();
        speed = Math.max(70, speed - 3);
      } else {
        snake.pop();
      }

      draw();
      timer = setTimeout(tick, speed);
    }

    const onKey = (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") setDir(0, -1);
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") setDir(0, 1);
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") setDir(-1, 0);
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") setDir(1, 0);
    };

    window.addEventListener("keydown", onKey);
    mount.querySelectorAll(".dpad button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [x, y] = btn.dataset.dir.split(",").map(Number);
        setDir(x, y);
        window.emodimoSfx.tap();
      });
    });

    draw();
    timer = setTimeout(tick, speed);

    return () => {
      alive = false;
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }

  // =========================================================================
  // 2. 2048 EMOJI
  // =========================================================================
  function mount2048(mount) {
    const emojiMap = {
      2: "🌱", 4: "🍀", 8: "🔥", 16: "⚡", 32: "💎", 64: "🚀",
      128: "🌟", 256: "👑", 512: "🦄", 1024: "🪐", 2048: "🏆"
    };
    const bgMap = {
      0: "rgba(255,255,255,0.04)",
      2: "#1e293b", 4: "#1e3a5f", 8: "#7c2d12", 16: "#9a3412",
      32: "#0369a1", 64: "#6d28d9", 128: "#a21caf", 256: "#b45309",
      512: "#be123c", 1024: "#0f766e", 2048: "#eab308"
    };

    mount.innerHTML = `
      <div class="game-hud">
        <div class="hud-pills">
          <span class="hud-pill">Score: <strong id="g2Score">0</strong></span>
          <span class="hud-pill">Best: <strong id="g2Best">${getBest("emoji2048")}</strong></span>
        </div>
        <button class="btn btn-secondary" id="g2Undo" type="button" style="padding:5px 10px;font-size:0.78rem;">↩ Undo</button>
      </div>
      <div class="board-2048" id="g2Board"></div>
      <div class="dpad" aria-label="2048 controls">
        <span></span><button data-mv="up" type="button">⬆</button><span></span>
        <button data-mv="left" type="button">⬅</button>
        <button data-mv="down" type="button">⬇</button>
        <button data-mv="right" type="button">➡</button>
      </div>
      <div id="g2Msg" style="font-size:0.84rem;color:var(--text-muted);">Merge matching emoji tiles to reach 2048!</div>
    `;

    let board = Array(16).fill(0);
    let score = 0;
    let prevState = null;

    const boardEl = mount.querySelector("#g2Board");
    const scoreEl = mount.querySelector("#g2Score");
    const bestEl = mount.querySelector("#g2Best");
    const msgEl = mount.querySelector("#g2Msg");

    function addTile() {
      const empties = board.map((v, i) => (v === 0 ? i : -1)).filter((i) => i !== -1);
      if (!empties.length) return;
      board[empties[Math.floor(Math.random() * empties.length)]] = Math.random() < 0.9 ? 2 : 4;
    }

    function slideLine(line) {
      let arr = line.filter((v) => v !== 0);
      let gained = 0;
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] === arr[i + 1]) {
          arr[i] *= 2;
          gained += arr[i];
          arr.splice(i + 1, 1);
        }
      }
      while (arr.length < 4) arr.push(0);
      return { arr, gained };
    }

    function move(dir) {
      const snapBoard = board.slice();
      const snapScore = score;
      let moved = false;

      for (let i = 0; i < 4; i++) {
        let idxs = [];
        for (let j = 0; j < 4; j++) {
          if (dir === "left") idxs.push(i * 4 + j);
          if (dir === "right") idxs.push(i * 4 + (3 - j));
          if (dir === "up") idxs.push(j * 4 + i);
          if (dir === "down") idxs.push((3 - j) * 4 + i);
        }
        const orig = idxs.map((k) => board[k]);
        const { arr, gained } = slideLine(orig);
        if (arr.some((v, k) => v !== orig[k])) moved = true;
        idxs.forEach((k, p) => (board[k] = arr[p]));
        score += gained;
      }

      if (!moved) return;
      prevState = { board: snapBoard, score: snapScore };
      addTile();
      window.emodimoSfx.point();
      scoreEl.textContent = score;
      if (saveBest("emoji2048", score)) bestEl.textContent = score;
      render();
      if (board.includes(2048)) {
        msgEl.textContent = "🎉 You hit 2048! Keep going for an even bigger score!";
        window.emodimoSfx.win();
      }
    }

    function render() {
      boardEl.innerHTML = board
        .map(
          (v) => `
          <div class="tile-2048" style="background:${bgMap[v] || "#334155"};color:${v === 2048 ? "#111" : "#fff"};">
            ${v ? `<span class="tile-emoji">${emojiMap[v] || "✨"}</span><span class="tile-num">${v}</span>` : ""}
          </div>`
        )
        .join("");
    }

    const onKey = (e) => {
      const map = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right", ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down" };
      if (map[e.key]) {
        e.preventDefault();
        move(map[e.key]);
      }
    };

    window.addEventListener("keydown", onKey);
    mount.querySelectorAll("[data-mv]").forEach((btn) => btn.addEventListener("click", () => move(btn.dataset.mv)));
    mount.querySelector("#g2Undo").addEventListener("click", () => {
      if (!prevState) return;
      board = prevState.board;
      score = prevState.score;
      prevState = null;
      scoreEl.textContent = score;
      render();
    });

    addTile();
    addTile();
    render();

    return () => window.removeEventListener("keydown", onKey);
  }

  // =========================================================================
  // 3. BRICK BREAKER
  // =========================================================================
  function mountBrick(mount) {
    const W = 440, H = 300;
    mount.innerHTML = `
      <div class="game-hud">
        <div class="hud-pills">
          <span class="hud-pill">Score: <strong id="brScore">0</strong></span>
          <span class="hud-pill">Lives: <strong id="brLives">3</strong></span>
          <span class="hud-pill">Best: <strong id="brBest">${getBest("brick")}</strong></span>
        </div>
        <span style="color:var(--text-muted);font-size:0.78rem;">Move mouse / touch / arrows</span>
      </div>
      <canvas class="game-canvas" id="brCanvas" width="${W}" height="${H}"></canvas>
      <div id="brMsg" style="font-size:0.86rem;color:var(--accent-3);min-height:1.2em;"></div>
    `;

    const canvas = mount.querySelector("#brCanvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = mount.querySelector("#brScore");
    const livesEl = mount.querySelector("#brLives");
    const bestEl = mount.querySelector("#brBest");
    const msgEl = mount.querySelector("#brMsg");

    const rows = 4, cols = 8;
    const bw = 48, bh = 18, pad = 5, offX = 10, offY = 30;
    const colors = ["#38bdf8", "#a855f7", "#22c55e", "#f59e0b"];
    let bricks = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({ x: offX + c * (bw + pad), y: offY + r * (bh + pad), alive: true, color: colors[r] });
      }
    }

    let paddleX = W / 2 - 42;
    const pw = 84, ph = 11;
    let bx = W / 2, by = H - 40, dx = 3.2, dy = -3.4;
    let score = 0, lives = 3, raf = null, running = true;
    const keys = { left: false, right: false };

    function loop() {
      if (!running) return;
      if (keys.left) paddleX -= 6;
      if (keys.right) paddleX += 6;
      paddleX = Math.max(0, Math.min(W - pw, paddleX));

      bx += dx; by += dy;
      if (bx < 7 || bx > W - 7) dx = -dx;
      if (by < 7) dy = -dy;

      // Paddle bounce
      if (by + 7 >= H - 20 && by - 7 <= H - 20 + ph && bx >= paddleX && bx <= paddleX + pw && dy > 0) {
        const hit = (bx - (paddleX + pw / 2)) / (pw / 2);
        dx = hit * 4.5;
        dy = -Math.abs(dy);
        window.emodimoSfx.tap();
      }

      // Brick collisions
      bricks.forEach((b) => {
        if (!b.alive) return;
        if (bx > b.x && bx < b.x + bw && by > b.y && by < b.y + bh) {
          b.alive = false;
          dy = -dy;
          score += 20;
          scoreEl.textContent = score;
          if (saveBest("brick", score)) bestEl.textContent = score;
          window.emodimoSfx.point();
        }
      });

      if (bricks.every((b) => !b.alive)) {
        msgEl.textContent = `🏆 Board cleared! Score: ${score}`;
        window.emodimoSfx.win();
        running = false;
      }

      if (by > H + 10) {
        lives -= 1;
        livesEl.textContent = lives;
        if (lives <= 0) {
          msgEl.textContent = `Game Over! Final score: ${score}`;
          window.emodimoSfx.lose();
          running = false;
        } else {
          bx = W / 2; by = H - 40; dx = 3.2; dy = -3.4;
        }
      }

      // Render
      ctx.fillStyle = "#0b1020";
      ctx.fillRect(0, 0, W, H);
      bricks.forEach((b) => {
        if (!b.alive) return;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, bw, bh, 4);
        ctx.fill();
      });
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.roundRect(paddleX, H - 20, pw, ph, 6);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.fill();

      if (running) raf = requestAnimationFrame(loop);
    }

    const onMove = (clientX) => {
      const rect = canvas.getBoundingClientRect();
      paddleX = ((clientX - rect.left) / rect.width) * W - pw / 2;
    };
    const mouseHandler = (e) => onMove(e.clientX);
    const touchHandler = (e) => { if (e.touches[0]) onMove(e.touches[0].clientX); };
    const keyDown = (e) => { if (e.key === "ArrowLeft") keys.left = true; if (e.key === "ArrowRight") keys.right = true; };
    const keyUp = (e) => { if (e.key === "ArrowLeft") keys.left = false; if (e.key === "ArrowRight") keys.right = false; };

    canvas.addEventListener("mousemove", mouseHandler);
    canvas.addEventListener("touchmove", touchHandler, { passive: true });
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);

    raf = requestAnimationFrame(loop);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("mousemove", mouseHandler);
      canvas.removeEventListener("touchmove", touchHandler);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
    };
  }

  // =========================================================================
  // 4. EMOJI MATCH
  // =========================================================================
  function mountMemory(mount) {
    const pool = ["🚀", "🍕", "🎧", "⚡", "🦄", "🎮", "🍩", "🌈", "🔥", "🐼", "💎", "🎯"];
    let pairsCount = 8;

    mount.innerHTML = `
      <div class="game-hud">
        <div class="hud-pills">
          <span class="hud-pill">Moves: <strong id="mmMoves">0</strong></span>
          <span class="hud-pill">Time: <strong id="mmTime">0s</strong></span>
          <span class="hud-pill">Best Score: <strong id="mmBest">${getBest("memory")}</strong></span>
        </div>
        <select id="mmDiff" class="search-input" style="min-width:110px;padding:4px 10px;">
          <option value="6">Easy (12)</option>
          <option value="8" selected>Medium (16)</option>
          <option value="12">Hard (24)</option>
        </select>
      </div>
      <div class="memory-grid" id="mmGrid"></div>
      <div id="mmMsg" style="font-size:0.86rem;color:var(--accent-3);min-height:1.2em;"></div>
    `;

    const gridEl = mount.querySelector("#mmGrid");
    const movesEl = mount.querySelector("#mmMoves");
    const timeEl = mount.querySelector("#mmTime");
    const bestEl = mount.querySelector("#mmBest");
    const msgEl = mount.querySelector("#mmMsg");
    const diffEl = mount.querySelector("#mmDiff");

    let cards = [], flipped = [], matched = 0, moves = 0, secs = 0, lock = false, timer = null;

    function start() {
      clearInterval(timer);
      pairsCount = Number(diffEl.value);
      const chosen = pool.slice(0, pairsCount);
      cards = [...chosen, ...chosen].sort(() => Math.random() - 0.5).map((emoji, i) => ({ id: i, emoji, open: false, done: false }));
      flipped = []; matched = 0; moves = 0; secs = 0; lock = false;
      movesEl.textContent = "0"; timeEl.textContent = "0s"; msgEl.textContent = "";
      gridEl.style.gridTemplateColumns = `repeat(${pairsCount === 12 ? 6 : 4}, 1fr)`;
      timer = setInterval(() => { secs++; timeEl.textContent = `${secs}s`; }, 1000);
      render();
    }

    function render() {
      gridEl.innerHTML = cards
        .map(
          (c) => `<button class="memory-card ${c.open ? "flipped" : ""} ${c.done ? "matched" : ""}" data-id="${c.id}" type="button">${c.open || c.done ? c.emoji : "?"}</button>`
        )
        .join("");
      gridEl.querySelectorAll(".memory-card").forEach((btn) => {
        btn.addEventListener("click", () => flip(Number(btn.dataset.id)));
      });
    }

    function flip(id) {
      const c = cards[id];
      if (lock || c.open || c.done) return;
      c.open = true;
      flipped.push(c);
      window.emodimoSfx.tap();
      render();

      if (flipped.length === 2) {
        moves++;
        movesEl.textContent = moves;
        const [a, b] = flipped;
        if (a.emoji === b.emoji) {
          a.done = b.done = true;
          matched++;
          flipped = [];
          window.emodimoSfx.point();
          render();
          if (matched === pairsCount) {
            clearInterval(timer);
            const score = Math.max(50, Math.round((pairsCount * 150) - moves * 6 - secs * 2));
            if (saveBest("memory", score)) bestEl.textContent = score;
            msgEl.textContent = `🎉 Matched all pairs in ${moves} moves & ${secs}s! Score: ${score}`;
            window.emodimoSfx.win();
          }
        } else {
          lock = true;
          setTimeout(() => {
            a.open = b.open = false;
            flipped = [];
            lock = false;
            render();
          }, 600);
        }
      }
    }

    diffEl.addEventListener("change", start);
    start();
    return () => clearInterval(timer);
  }

  // =========================================================================
  // 5. TAP BLITZ
  // =========================================================================
  function mountBlitz(mount) {
    mount.innerHTML = `
      <div class="game-hud">
        <div class="hud-pills">
          <span class="hud-pill">Score: <strong id="tbScore">0</strong></span>
          <span class="hud-pill">Combo: <strong id="tbCombo">x1</strong></span>
          <span class="hud-pill">Time: <strong id="tbTime">25s</strong></span>
          <span class="hud-pill">Best: <strong id="tbBest">${getBest("blitz")}</strong></span>
        </div>
      </div>
      <div class="blitz-arena" id="tbArena"></div>
      <div id="tbMsg" style="font-size:0.86rem;color:var(--text-muted);">Tap glowing emojis fast! Avoid 💣 bombs.</div>
    `;

    const arena = mount.querySelector("#tbArena");
    const scoreEl = mount.querySelector("#tbScore");
    const comboEl = mount.querySelector("#tbCombo");
    const timeEl = mount.querySelector("#tbTime");
    const bestEl = mount.querySelector("#tbBest");
    const msgEl = mount.querySelector("#tbMsg");

    const icons = ["⭐", "💎", "⚡", "🍒", "🔥", "🎯"];
    let score = 0, combo = 1, timeLeft = 25, alive = true;
    let spawnTimer = null, clockTimer = null;

    function spawn() {
      if (!alive) return;
      const isBomb = Math.random() < 0.2;
      const el = document.createElement("button");
      el.type = "button";
      el.className = `blitz-target ${isBomb ? "bomb" : ""}`;
      el.textContent = isBomb ? "💣" : icons[Math.floor(Math.random() * icons.length)];
      el.style.left = `${10 + Math.random() * 80}%`;
      el.style.top = `${16 + Math.random() * 68}%`;

      const life = setTimeout(() => el.remove(), isBomb ? 1300 : 1050);

      el.addEventListener("click", () => {
        clearTimeout(life);
        el.remove();
        if (isBomb) {
          score = Math.max(0, score - 25);
          combo = 1;
          window.emodimoSfx.lose();
          msgEl.textContent = "💥 Boom! -25 points, combo reset.";
        } else {
          score += 10 * combo;
          combo = Math.min(8, combo + 1);
          window.emodimoSfx.point();
          msgEl.textContent = `Nice hit! Combo x${combo}`;
        }
        scoreEl.textContent = score;
        comboEl.textContent = `x${combo}`;
        if (saveBest("blitz", score)) bestEl.textContent = score;
      });

      arena.appendChild(el);
      spawnTimer = setTimeout(spawn, 520);
    }

    clockTimer = setInterval(() => {
      timeLeft -= 1;
      timeEl.textContent = `${timeLeft}s`;
      if (timeLeft <= 0) {
        alive = false;
        clearInterval(clockTimer);
        clearTimeout(spawnTimer);
        arena.innerHTML = `<div style="height:100%;display:grid;place-items:center;font-family:var(--font-display);font-size:1.4rem;">Time's up! Score: ${score}</div>`;
        window.emodimoSfx.win();
      }
    }, 1000);

    spawn();
    return () => {
      alive = false;
      clearInterval(clockTimer);
      clearTimeout(spawnTimer);
    };
  }

  // =========================================================================
  // 6. TIC-TAC-TOE AI
  // =========================================================================
  function mountTTT(mount) {
    mount.innerHTML = `
      <div class="game-hud">
        <div class="hud-pills">
          <span class="hud-pill">Wins: <strong id="ttWins">${getBest("ttt")}</strong></span>
          <span class="hud-pill">Turn: <strong id="ttTurn">You (❌)</strong></span>
        </div>
        <select id="ttMode" class="search-input" style="min-width:130px;padding:4px 10px;">
          <option value="hard" selected>vs AI (Smart)</option>
          <option value="easy">vs AI (Easy)</option>
          <option value="pvp">2 Player Local</option>
        </select>
      </div>
      <div class="ttt-grid" id="ttGrid"></div>
      <div id="ttMsg" style="font-size:0.9rem;color:var(--accent-3);min-height:1.2em;"></div>
    `;

    const gridEl = mount.querySelector("#ttGrid");
    const turnEl = mount.querySelector("#ttTurn");
    const winsEl = mount.querySelector("#ttWins");
    const msgEl = mount.querySelector("#ttMsg");
    const modeEl = mount.querySelector("#ttMode");

    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    let board = Array(9).fill(null);
    let turn = "X";
    let over = false;
    let streak = getBest("ttt");

    function winner(b) {
      for (const [a, c, d] of lines) {
        if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
      }
      return b.every(Boolean) ? "draw" : null;
    }

    function bestMove(b) {
      for (const p of ["O", "X"]) {
        for (let i = 0; i < 9; i++) {
          if (!b[i]) {
            const copy = b.slice();
            copy[i] = p;
            if (winner(copy) === p) return i;
          }
        }
      }
      if (!b[4]) return 4;
      const empties = b.map((v, i) => (v ? -1 : i)).filter((i) => i !== -1);
      return empties[Math.floor(Math.random() * empties.length)];
    }

    function play(i) {
      if (over || board[i]) return;
      board[i] = turn;
      window.emodimoSfx.tap();
      const res = winner(board);
      if (res) {
        over = true;
        if (res === "draw") {
          msgEl.textContent = "It's a draw! Press Restart.";
        } else {
          msgEl.textContent = `${res === "X" ? "❌ Player X" : "⭕ Player O"} wins!`;
          window.emodimoSfx.win();
          if (res === "X") {
            streak += 1;
            saveBest("ttt", streak);
            winsEl.textContent = streak;
          }
        }
        render();
        return;
      }

      turn = turn === "X" ? "O" : "X";
      render();

      if (turn === "O" && modeEl.value !== "pvp") {
        setTimeout(() => {
          if (over) return;
          const empties = board.map((v, k) => (v ? -1 : k)).filter((k) => k !== -1);
          const pick = modeEl.value === "hard"
            ? bestMove(board)
            : empties[Math.floor(Math.random() * empties.length)];
          play(pick);
        }, 280);
      }
    }

    function render() {
      turnEl.textContent = over ? "Done" : turn === "X" ? "You (❌)" : modeEl.value === "pvp" ? "P2 (⭕)" : "AI (⭕)";
      gridEl.innerHTML = board
        .map((v, i) => `<button class="ttt-cell" data-i="${i}" ${v || over ? "disabled" : ""} type="button">${v === "X" ? "❌" : v === "O" ? "⭕" : ""}</button>`)
        .join("");
      gridEl.querySelectorAll(".ttt-cell").forEach((btn) => btn.addEventListener("click", () => play(Number(btn.dataset.i))));
    }

    modeEl.addEventListener("change", () => { board = Array(9).fill(null); turn = "X"; over = false; msgEl.textContent = ""; render(); });
    render();
    return () => {};
  }

  window.EMODIMO_GAMES = [
    { id: "snake", title: "Snake Rush", emoji: "🐍", category: "arcade", desc: "Wrap-around neon snake that speeds up with every bite.", mount: mountSnake },
    { id: "emoji2048", title: "2048 Emoji", emoji: "💎", category: "puzzle", desc: "Slide & merge emoji tiles to unlock the golden trophy.", mount: mount2048 },
    { id: "brick", title: "Brick Breaker", emoji: "🧱", category: "arcade", desc: "Smash glowing rows of bricks with smooth paddle physics.", mount: mountBrick },
    { id: "memory", title: "Emoji Match", emoji: "🃏", category: "puzzle", desc: "Flip cards and match pairs fast across 3 difficulty levels.", mount: mountMemory },
    { id: "blitz", title: "Tap Blitz", emoji: "⚡", category: "quick", desc: "Hit glowing targets for combos and dodge the red bombs.", mount: mountBlitz },
    { id: "ttt", title: "Tic-Tac-Toe AI", emoji: "❌", category: "quick", desc: "Challenge the smart AI or play 2-player on one device.", mount: mountTTT }
  ];
})();
