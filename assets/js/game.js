/* =========================================================
   game.js — "Seagull vs Tourist"
   A tiny self-contained canvas arcade game. No libraries.

   Goal: fly the gull, grab chips (+points), avoid tourists
   (they cost points and briefly stun you). Beat the clock.
   ========================================================= */

(function () {
  "use strict";

  var canvas = document.getElementById("game-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");

  var W = canvas.width;   // logical width  (800)
  var H = canvas.height;  // logical height (500)
  var SEA_LINE = H * 0.55; // horizon between sea (top) and beach (bottom)

  var els = {
    score: document.getElementById("score"),
    best: document.getElementById("best"),
    time: document.getElementById("time"),
    overlay: document.getElementById("overlay"),
    overlayTitle: document.getElementById("overlay-title"),
    overlayText: document.getElementById("overlay-text"),
    startBtn: document.getElementById("start-btn")
  };

  var BEST_KEY = "seagull-vs-tourist-best";
  var ROUND_SECONDS = 45;

  // -------- Game state --------
  var state = "idle"; // idle | playing | paused | over
  var score = 0;
  var timeLeft = ROUND_SECONDS;
  var best = 0;
  try { best = parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e) { best = 0; }
  if (els.best) els.best.textContent = best;

  var gull = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: 20, stun: 0, flap: 0 };
  var chips = [];
  var tourists = [];
  var keys = {};
  var pointer = { active: false, x: 0, y: 0 };
  var lastTs = 0;
  var timeAccum = 0;
  var spawnAccum = 0;

  // -------- Input --------
  function isGameKey(k) {
    return ["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d","p"].indexOf(k) !== -1;
  }
  window.addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase();
    if (!isGameKey(k)) return;
    if (state === "playing" || state === "paused") e.preventDefault();
    if (k === "p") { togglePause(); return; }
    keys[k] = true;
  });
  window.addEventListener("keyup", function (e) { keys[e.key.toLowerCase()] = false; });

  function canvasPoint(e) {
    var rect = canvas.getBoundingClientRect();
    var t = e.touches && e.touches[0] ? e.touches[0] : e;
    return {
      x: (t.clientX - rect.left) * (W / rect.width),
      y: (t.clientY - rect.top) * (H / rect.height)
    };
  }
  function onPointerDown(e) {
    if (state === "idle" || state === "over") return;
    pointer.active = true;
    var p = canvasPoint(e); pointer.x = p.x; pointer.y = p.y;
    if (e.cancelable) e.preventDefault();
  }
  function onPointerMove(e) {
    if (!pointer.active) return;
    var p = canvasPoint(e); pointer.x = p.x; pointer.y = p.y;
    if (e.cancelable) e.preventDefault();
  }
  function onPointerUp() { pointer.active = false; }

  canvas.addEventListener("mousedown", onPointerDown);
  window.addEventListener("mousemove", onPointerMove);
  window.addEventListener("mouseup", onPointerUp);
  canvas.addEventListener("touchstart", onPointerDown, { passive: false });
  canvas.addEventListener("touchmove", onPointerMove, { passive: false });
  window.addEventListener("touchend", onPointerUp);

  if (els.startBtn) els.startBtn.addEventListener("click", startGame);

  // -------- Spawning --------
  function rand(min, max) { return min + Math.random() * (max - min); }

  function spawnChip() {
    chips.push({ x: rand(30, W - 30), y: rand(30, H - 30), r: 9, bob: rand(0, Math.PI * 2) });
  }
  function spawnTourist() {
    var fromLeft = Math.random() < 0.5;
    tourists.push({
      x: fromLeft ? -30 : W + 30,
      y: rand(SEA_LINE + 20, H - 30),
      vx: (fromLeft ? 1 : -1) * rand(50, 95),
      vy: rand(-18, 18),
      r: 22,
      hue: Math.floor(rand(0, 360))
    });
  }

  // -------- Lifecycle --------
  function resetGame() {
    score = 0; timeLeft = ROUND_SECONDS; timeAccum = 0; spawnAccum = 0;
    gull.x = W / 2; gull.y = H / 2; gull.vx = 0; gull.vy = 0; gull.stun = 0;
    chips = []; tourists = [];
    for (var i = 0; i < 4; i++) spawnChip();
    for (var j = 0; j < 3; j++) spawnTourist();
    updateHud();
  }

  function startGame() {
    resetGame();
    state = "playing";
    hideOverlay();
    lastTs = 0;
    requestAnimationFrame(loop);
  }

  function togglePause() {
    if (state === "playing") {
      state = "paused";
      showOverlay("Paused", "Take a breath. Press P or tap Start to resume.", "Resume");
    } else if (state === "paused") {
      state = "playing";
      hideOverlay();
      lastTs = 0;
      requestAnimationFrame(loop);
    }
  }

  function endGame() {
    state = "over";
    if (score > best) {
      best = score;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {}
      if (els.best) els.best.textContent = best;
    }
    showOverlay(
      "Time! 🍟 " + score + " chips",
      score > 0
        ? "Nice swooping. Your best is " + best + ". Fancy another round?"
        : "The tourists won that one. Try again — grab the golden chips!",
      "Play again"
    );
  }

  // -------- Update --------
  function update(dt) {
    // Timer
    timeAccum += dt;
    if (timeAccum >= 1) {
      timeLeft -= Math.floor(timeAccum);
      timeAccum -= Math.floor(timeAccum);
      if (timeLeft <= 0) { timeLeft = 0; updateHud(); endGame(); return; }
      updateHud();
    }

    // Steady stream of new tourists; keep chips topped up
    spawnAccum += dt;
    if (spawnAccum >= 2.2) { spawnAccum = 0; if (tourists.length < 9) spawnTourist(); }
    while (chips.length < 5) spawnChip();

    // Gull control
    var accel = 900;
    var ax = 0, ay = 0;
    if (pointer.active) {
      var dx = pointer.x - gull.x, dy = pointer.y - gull.y;
      var d = Math.hypot(dx, dy) || 1;
      ax = (dx / d) * accel; ay = (dy / d) * accel;
    } else {
      if (keys.arrowleft || keys.a) ax -= accel;
      if (keys.arrowright || keys.d) ax += accel;
      if (keys.arrowup || keys.w) ay -= accel;
      if (keys.arrowdown || keys.s) ay += accel;
    }
    var control = gull.stun > 0 ? 0.25 : 1;
    gull.vx += ax * dt * control;
    gull.vy += ay * dt * control;
    // Drag
    gull.vx *= 0.90; gull.vy *= 0.90;
    gull.x += gull.vx * dt; gull.y += gull.vy * dt;
    if (gull.stun > 0) gull.stun -= dt;
    gull.flap += dt * (6 + Math.hypot(gull.vx, gull.vy) * 0.02);

    // Walls
    var m = gull.r;
    if (gull.x < m) { gull.x = m; gull.vx = Math.abs(gull.vx) * 0.4; }
    if (gull.x > W - m) { gull.x = W - m; gull.vx = -Math.abs(gull.vx) * 0.4; }
    if (gull.y < m) { gull.y = m; gull.vy = Math.abs(gull.vy) * 0.4; }
    if (gull.y > H - m) { gull.y = H - m; gull.vy = -Math.abs(gull.vy) * 0.4; }

    // Chips
    for (var i = chips.length - 1; i >= 0; i--) {
      var c = chips[i];
      c.bob += dt * 4;
      if (Math.hypot(c.x - gull.x, c.y - gull.y) < gull.r + c.r) {
        chips.splice(i, 1);
        score += 1;
        updateHud();
      }
    }

    // Tourists
    for (var t = tourists.length - 1; t >= 0; t--) {
      var tr = tourists[t];
      tr.x += tr.vx * dt; tr.y += tr.vy * dt;
      if (tr.y < SEA_LINE + 15 || tr.y > H - 15) tr.vy *= -1;
      // Off-screen removal
      if (tr.x < -60 || tr.x > W + 60) { tourists.splice(t, 1); continue; }
      // Collision with gull
      if (gull.stun <= 0 && Math.hypot(tr.x - gull.x, tr.y - gull.y) < gull.r + tr.r) {
        score = Math.max(0, score - 2);
        gull.stun = 0.7;
        // knockback
        var kx = gull.x - tr.x, ky = gull.y - tr.y, kd = Math.hypot(kx, ky) || 1;
        gull.vx = (kx / kd) * 380; gull.vy = (ky / kd) * 380;
        updateHud();
      }
    }
  }

  // -------- Render --------
  function drawBackground() {
    // Sea
    ctx.fillStyle = "#5fb2d8";
    ctx.fillRect(0, 0, W, SEA_LINE);
    // simple wave lines
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2;
    for (var y = 24; y < SEA_LINE - 6; y += 26) {
      ctx.beginPath();
      for (var x = 0; x <= W; x += 20) {
        var yy = y + Math.sin((x + y) * 0.05) * 3;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // Beach
    ctx.fillStyle = "#e9d29a";
    ctx.fillRect(0, SEA_LINE, W, H - SEA_LINE);
    // wet-sand line
    ctx.fillStyle = "rgba(210,190,140,0.9)";
    ctx.fillRect(0, SEA_LINE, W, 10);
  }

  function drawChip(c) {
    var y = c.y + Math.sin(c.bob) * 2;
    ctx.save();
    ctx.translate(c.x, y);
    ctx.fillStyle = "#f4c430";
    ctx.strokeStyle = "#c8951f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-c.r, -c.r * 0.55, c.r * 2, c.r * 1.1, 3);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawTourist(tr) {
    ctx.save();
    ctx.translate(tr.x, tr.y);
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.beginPath(); ctx.ellipse(0, tr.r * 0.9, tr.r * 0.8, tr.r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    // body
    ctx.fillStyle = "hsl(" + tr.hue + ",55%,55%)";
    ctx.beginPath();
    ctx.roundRect(-tr.r * 0.6, -tr.r * 0.2, tr.r * 1.2, tr.r * 1.1, 6);
    ctx.fill();
    // head
    ctx.fillStyle = "#e8b98f";
    ctx.beginPath(); ctx.arc(0, -tr.r * 0.55, tr.r * 0.45, 0, Math.PI * 2); ctx.fill();
    // sun hat
    ctx.fillStyle = "#f2f2f2";
    ctx.beginPath(); ctx.ellipse(0, -tr.r * 0.85, tr.r * 0.7, tr.r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawGull() {
    ctx.save();
    ctx.translate(gull.x, gull.y);
    if (gull.vx < -5) ctx.scale(-1, 1);
    if (gull.stun > 0) ctx.globalAlpha = 0.55 + Math.sin(gull.flap * 3) * 0.25;

    var wing = Math.sin(gull.flap) * 10;
    // body
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#c9d4dc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, gull.r * 0.95, gull.r * 0.65, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // wings
    ctx.strokeStyle = "#8b98a3";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-2, -4);
    ctx.quadraticCurveTo(-gull.r * 0.9, -wing - 6, -gull.r * 1.5, -wing * 0.4);
    ctx.moveTo(-2, -4);
    ctx.quadraticCurveTo(gull.r * 0.4, -wing - 6, gull.r * 1.0, -wing * 0.4);
    ctx.stroke();
    // head
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(gull.r * 0.75, -gull.r * 0.35, gull.r * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.stroke();
    // beak
    ctx.fillStyle = "#f2a541";
    ctx.beginPath();
    ctx.moveTo(gull.r * 1.05, -gull.r * 0.45);
    ctx.lineTo(gull.r * 1.5, -gull.r * 0.3);
    ctx.lineTo(gull.r * 1.05, -gull.r * 0.18);
    ctx.closePath(); ctx.fill();
    // eye
    ctx.fillStyle = "#16232e";
    ctx.beginPath(); ctx.arc(gull.r * 0.85, -gull.r * 0.42, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function render() {
    drawBackground();
    for (var i = 0; i < chips.length; i++) drawChip(chips[i]);
    for (var t = 0; t < tourists.length; t++) drawTourist(tourists[t]);
    drawGull();
  }

  // -------- Main loop --------
  function loop(ts) {
    if (state !== "playing") return;
    if (!lastTs) lastTs = ts;
    var dt = Math.min((ts - lastTs) / 1000, 0.05); // clamp for tab-switches
    lastTs = ts;
    update(dt);
    if (state === "playing") { render(); requestAnimationFrame(loop); }
  }

  // -------- HUD / overlay --------
  function updateHud() {
    if (els.score) els.score.textContent = score;
    if (els.time) els.time.textContent = timeLeft;
  }
  function showOverlay(title, text, btn) {
    if (!els.overlay) return;
    els.overlayTitle.textContent = title;
    els.overlayText.textContent = text;
    els.startBtn.textContent = btn || "Start game";
    els.overlay.classList.remove("hidden");
  }
  function hideOverlay() { if (els.overlay) els.overlay.classList.add("hidden"); }

  // roundRect polyfill for older engines
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      if (typeof r === "number") r = { tl: r, tr: r, br: r, bl: r };
      else r = r || { tl: 0, tr: 0, br: 0, bl: 0 };
      this.beginPath();
      this.moveTo(x + (r.tl || r), y);
      this.arcTo(x + w, y, x + w, y + h, r.tr || r);
      this.arcTo(x + w, y + h, x, y + h, r.br || r);
      this.arcTo(x, y + h, x, y, r.bl || r);
      this.arcTo(x, y, x + w, y, r.tl || r);
      this.closePath();
      return this;
    };
  }

  // Paint an idle frame behind the start overlay.
  resetGame();
  render();
})();
