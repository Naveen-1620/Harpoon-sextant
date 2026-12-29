"use strict";

(() => {
  const WIDTH = 960;
  const HEIGHT = 500;
  const TENSION_LOW = 34;
  const TENSION_HIGH = 68;
  const SAVE_KEY = "harpoon-sextant-voyages-v2";

  const LEVELS = [
    {
      id: "three-node-passage",
      title: "Three-Node Passage",
      skill: "NAVIGATION",
      summary: "Read the shoal drift, sail through three sextant nodes in sequence, and reach the harbor.",
      brief: "The lanterns only answer in order. Watch how the quick shoals sweep across the channel, steer into each lit node, then tap E to lock it before heading for the harbor.",
      objectives: ["Reach and lock the first sextant node.", "Follow the route signal and lock the middle node.", "Lock the final node, then dock at the harbor."],
      mode: "nodes",
      fog: false,
      speed: 116,
      start: { x: 86, y: 244 },
      nodes: [
        { x: 245, y: 145, name: "Outer mark" },
        { x: 480, y: 328, name: "Crossing mark" },
        { x: 725, y: 154, name: "Harbor mark" }
      ],
      dock: { x: 872, y: 338, name: "Harbor" },
      shoals: [
        { x: 328, y: 238, r: 47, vx: 132, vy: 39, phase: 0.4 },
        { x: 632, y: 285, r: 58, vx: -110, vy: -46, phase: 1.8 },
        { x: 770, y: 245, r: 43, vx: 94, vy: 64, phase: 3.2 }
      ]
    },
    {
      id: "tension-and-mirrors",
      title: "Tension in the Line",
      skill: "INSTRUMENTS",
      summary: "Keep cable tension in the safe band while aligning each mirror to carry a signal to the harbor.",
      brief: "A slack or over-tight cable makes the sextant wander. Pay out or reel in to keep tension in the green band. Click each mirror and rotate it until its beam meets the next lantern.",
      objectives: ["Manage the cable to keep tension stable.", "Align each mirror to pass its beam forward.", "Keep the tether stable and light the harbor beacon."],
      mode: "mirrors",
      fog: false,
      speed: 70,
      start: { x: 115, y: 365 },
      nodes: [
        { x: 232, y: 136, name: "Source lantern" },
        { x: 477, y: 328, name: "Relay lantern" },
        { x: 748, y: 147, name: "Harbor beacon" }
      ],
      mirrors: [
        { x: 262, y: 250, angle: -22, name: "Entrance mirror" },
        { x: 506, y: 188, angle: 34, name: "Relay mirror" },
        { x: 726, y: 300, angle: -38, name: "Harbor mirror" }
      ],
      shoals: [
        { x: 370, y: 247, r: 56, vx: 61, vy: 22, phase: 0.3 },
        { x: 679, y: 253, r: 51, vx: -55, vy: 31, phase: 2.2 }
      ]
    },
    {
      id: "vanishing-channel",
      title: "The Vanishing Channel",
      skill: "ADVANCED",
      summary: "Navigate by mirror signals as fast shoals, drifting fog, and an unstable tether close in around the route.",
      brief: "The fog hides distant marks and the shoals are quick. Use the pulse from the last locked mirror to predict where to sail next. Keep tether tension in the green; only a steady line can lock a node.",
      objectives: ["Read the visible mirror signal and predict shoal movement.", "Keep the unstable tether in the safe tension band.", "Lock all three nodes and reach the harbor before visibility closes."],
      mode: "combined",
      fog: true,
      fogLimit: 110,
      speed: 148,
      start: { x: 82, y: 252 },
      nodes: [
        { x: 235, y: 143, name: "Fog bell" },
        { x: 482, y: 345, name: "Hidden relay" },
        { x: 728, y: 148, name: "Outer light" }
      ],
      dock: { x: 878, y: 341, name: "Safe harbor" },
      shoals: [
        { x: 308, y: 240, r: 59, vx: 150, vy: 52, phase: 0.7 },
        { x: 572, y: 260, r: 65, vx: -142, vy: -56, phase: 2.4 },
        { x: 782, y: 252, r: 53, vx: 126, vy: -45, phase: 4.1 }
      ]
    },
    {
      id: "crosscurrent-run",
      title: "Crosscurrent Run",
      skill: "HELM MASTERY",
      summary: "Steer four navigation marks through a shifting crosscurrent and crowded shoals.",
      brief: "The tide will push your ship sideways. Follow the moving arrows, steer against the current when needed, lock all four marks in order, and reach the harbor before the shoals wear through your tow line.",
      objectives: ["Lock the first two marks while reading the tide arrows.", "Counter the crosscurrent and lock the final two marks.", "Reach the harbor with your tow line intact."],
      mode: "current",
      speed: 142,
      tide: { x: 17, y: 0, swingX: 9, swingY: 24, period: 3.8 },
      start: { x: 76, y: 249 },
      nodes: [
        { x: 215, y: 118, name: "West gate" },
        { x: 405, y: 365, name: "Tide turn" },
        { x: 612, y: 132, name: "Cloud cut" },
        { x: 788, y: 354, name: "East gate" }
      ],
      dock: { x: 892, y: 187, name: "Outer harbor" },
      shoals: [
        { x: 301, y: 243, r: 48, vx: 78, vy: 43, phase: 0.5 },
        { x: 492, y: 242, r: 52, vx: -68, vy: 38, phase: 1.7 },
        { x: 682, y: 244, r: 49, vx: 73, vy: -42, phase: 2.8 },
        { x: 835, y: 258, r: 43, vx: -56, vy: 35, phase: 4.2 }
      ]
    }
  ];

  LEVELS[1].mirrors.forEach((mirror, index) => {
    const target = LEVELS[1].nodes[index];
    mirror.targetAngle = Math.atan2(target.y - mirror.y, target.x - mirror.x) * 180 / Math.PI;
    mirror.initialAngle = mirror.angle;
  });

  const canvas = document.getElementById("sea-canvas");
  const ctx = canvas.getContext("2d");
  const $ = (id) => document.getElementById(id);
  const ui = {
    gamePanel: $("game-panel"),
    levelTitle: $("level-title"),
    routeState: $("route-state"),
    overlay: $("overlay"),
    overlayTitle: $("overlay-title"),
    overlayCopy: $("overlay-copy"),
    startButton: $("start-button"),
    statusLabel: $("status-label"),
    hudPosition: $("hud-position"),
    tensionMeter: $("tension-meter"),
    tensionValue: $("tension-value"),
    towLineValue: $("tow-line-value"),
    visibilityValue: $("visibility-value"),
    signalValue: $("signal-value"),
    missionHeading: $("mission-heading"),
    missionTag: $("mission-tag"),
    missionDescription: $("mission-description"),
    objectiveList: $("objective-list"),
    feedback: $("feedback"),
    levelList: $("level-list"),
    routeSteps: $("route-steps"),
    activityLog: $("activity-log"),
    controlsPanel: $("controls-panel"),
    fullscreenButton: $("fullscreen-button"),
    restartButton: $("restart-button"),
    payoutButton: $("payout-button"),
    reelButton: $("reel-button"),
    rotateLeftButton: $("align-left-button"),
    rotateRightButton: $("align-right-button"),
    mobileInteract: $("mobile-interact")
  };
  const controlsHome = {
    parent: ui.controlsPanel.parentElement,
    next: ui.controlsPanel.nextElementSibling
  };

  const game = {
    levelIndex: 0,
    level: LEVELS[0],
    status: "ready",
    player: { x: LEVELS[0].start.x, y: LEVELS[0].start.y, vx: 0, vy: 0 },
    shoals: [],
    nodeIndex: 0,
    tension: 50,
    selectedMirror: 0,
    time: 0,
    fogTime: 0,
    lastFrame: 0,
    lastDrift: 0,
    hitCount: 0,
    hitCooldown: 0,
    lastStable: null,
    tensionAdjusted: false,
    keys: new Set(),
    log: [],
    toastTimer: 0,
    saved: loadSaved()
  };

  function loadSaved() {
    try {
      const value = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
      return value && typeof value === "object" ? value : {};
    } catch (error) {
      console.warn("Could not read saved voyage progress.", error);
      return {};
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(game.saved));
    } catch (error) {
      console.warn("Could not save voyage progress.", error);
      showToast("Progress could not be saved in this browser.");
    }
  }

  function init() {
    renderLevelPicker();
    attachEvents();
    resizeCanvas();
    selectLevel(0);
    requestAnimationFrame(frame);
  }

  function attachEvents() {
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", () => game.keys.clear());
    document.addEventListener("fullscreenchange", syncFullscreen);
    ui.startButton.addEventListener("click", startVoyage);
    ui.fullscreenButton.addEventListener("click", toggleFullscreen);
    ui.restartButton.addEventListener("click", () => selectLevel(game.levelIndex, true));
    ui.payoutButton.addEventListener("click", () => adjustTension(-9, "Cable paid out."));
    ui.reelButton.addEventListener("click", () => adjustTension(9, "Cable reeled in."));
    ui.rotateLeftButton.addEventListener("click", () => rotateMirror(-5));
    ui.rotateRightButton.addEventListener("click", () => rotateMirror(5));
    ui.mobileInteract.addEventListener("click", interact);
    canvas.addEventListener("pointerdown", onCanvasPointer);

    document.querySelectorAll("[data-move]").forEach((button) => {
      const key = button.dataset.move;
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        game.keys.add(key);
        button.setPointerCapture(event.pointerId);
      });
      const release = () => game.keys.delete(key);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
    });
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === ui.gamePanel) await document.exitFullscreen();
      else await ui.gamePanel.requestFullscreen();
    } catch (error) {
      console.warn("Could not toggle game fullscreen mode.", error);
      ui.feedback.textContent = "Fullscreen is unavailable. You can still play in the chart window.";
    }
  }

  function syncFullscreen() {
    const active = document.fullscreenElement === ui.gamePanel;
    ui.fullscreenButton.textContent = active ? "EXIT FULL SCREEN" : "FULL SCREEN";
    ui.fullscreenButton.setAttribute("aria-label", active ? "Exit full screen game" : "Play game in full screen");
    if (active) {
      ui.gamePanel.appendChild(ui.controlsPanel);
    } else if (ui.controlsPanel.parentElement === ui.gamePanel) {
      controlsHome.parent.insertBefore(ui.controlsPanel, controlsHome.next);
    }
    resizeCanvas();
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
    draw();
  }

  function renderLevelPicker() {
    ui.levelList.innerHTML = LEVELS.map((level, index) => {
      const complete = Boolean(game.saved[level.id]);
      return `<button class="level-card" type="button" data-level="${index}" aria-pressed="false">
        <span class="level-symbol" aria-hidden="true">${["⌖", "⌁", "✧", "⇝"][index]}</span>
        <span class="level-copy"><strong>${escapeHTML(level.title)}</strong><small>${escapeHTML(level.skill)}</small></span>
        <span class="level-check" aria-hidden="true">${complete ? "✓" : ""}</span>
      </button>`;
    }).join("");

    ui.levelList.querySelectorAll("[data-level]").forEach((button) => {
      button.addEventListener("click", () => selectLevel(Number(button.dataset.level)));
    });
  }

  function selectLevel(index, restart = false) {
    if (!LEVELS[index]) return;
    game.levelIndex = index;
    game.level = LEVELS[index];
    game.status = game.saved[game.level.id] && !restart ? "won" : "ready";
    game.player = { ...game.level.start, vx: 0, vy: 0 };
    game.shoals = game.level.shoals.map((shoal) => ({ ...shoal, originX: shoal.x, originY: shoal.y }));
    game.nodeIndex = 0;
    game.tension = 50;
    game.selectedMirror = 0;
    game.time = 0;
    game.fogTime = 0;
    game.lastDrift = 0;
    game.hitCount = 0;
    game.hitCooldown = 0;
    game.lastStable = null;
    game.tensionAdjusted = false;
    game.keys.clear();
    game.log = [];
    game.level.mirrors?.forEach((mirror) => {
      mirror.angle = mirror.initialAngle;
      mirror.aligned = false;
    });

    document.querySelectorAll(".level-card").forEach((button) => {
      const active = Number(button.dataset.level) === index;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    ui.levelTitle.textContent = game.level.title;
    ui.missionHeading.textContent = game.level.title;
    ui.missionTag.textContent = game.level.skill;
    ui.missionDescription.textContent = game.level.brief;
    ui.feedback.textContent = game.level.brief;
    renderRouteSteps();
    renderObjectives();
    renderLog();
    updateHUD();

    if (game.status === "won") {
      showOverlay("VOYAGE COMPLETE", `You charted ${game.level.title.toLowerCase()}. Sail it again or choose another route.`, "SAIL AGAIN");
      addLog("Safe route already charted. Replay any time.");
    } else {
      showOverlay("READY TO CAST OFF?", game.level.brief, "BEGIN VOYAGE");
    }
    draw();
  }

  function renderObjectives() {
    const complete = game.status === "won";
    const alignedCount = game.level.mirrors?.filter((mirror) => mirror.aligned).length || 0;
    const progress = game.level.mode === "mirrors"
      ? [game.tensionAdjusted && isTensionStable(), alignedCount > 0, alignedCount === game.level.mirrors.length && isTensionStable()]
      : game.level.mode === "combined"
        ? [game.nodeIndex >= 1, game.nodeIndex >= 2 && isTensionStable(), game.status === "won"]
        : game.level.mode === "current"
          ? [game.nodeIndex >= 2, game.nodeIndex >= 4, game.status === "won"]
          : [game.nodeIndex >= 1, game.nodeIndex >= 2, game.status === "won"];
    ui.objectiveList.innerHTML = game.level.objectives.map((objective, index) => {
      const done = complete || Boolean(progress[index]);
      return `<div class="objective${done ? " is-done" : ""}"><span class="objective-mark">${done ? "✓" : String(index + 1)}</span><span>${escapeHTML(objective)}</span></div>`;
    }).join("");
  }

  function renderRouteSteps() {
    const route = getRouteMarks();
    ui.routeSteps.innerHTML = route.map((mark, index) => {
      const done = game.level.mode === "mirrors"
        ? Boolean(mark.aligned) || game.status === "won"
        : index < game.nodeIndex || game.status === "won";
      const current = game.level.mode === "mirrors"
        ? index === game.selectedMirror && game.status !== "won" && !done
        : index === game.nodeIndex && game.status !== "won";
      return `<div class="route-step${done ? " is-done" : ""}${current ? " is-current" : ""}">
        <span class="route-step-icon">${done ? "✓" : current ? "●" : "·"}</span>
        <strong>${escapeHTML(mark.name)}</strong>
        <small>${done ? "ALIGNED" : current ? game.level.mode === "mirrors" ? "SELECTED" : "NEXT" : "WAIT"}</small>
      </div>`;
    }).join("");
  }

  function getRouteMarks() {
    if (game.level.mode === "mirrors") return game.level.mirrors;
    return [...game.level.nodes, game.level.dock];
  }

  function startVoyage() {
    if (game.status === "won" || game.status === "lost") {
      selectLevel(game.levelIndex, true);
    }
    game.status = "playing";
    game.lastFrame = performance.now();
    ui.overlay.hidden = true;
    ui.statusLabel.textContent = "UNDER WAY";
    ui.routeState.textContent = "ROUTE IN PROGRESS";
    ui.routeState.classList.remove("is-good");
    ui.feedback.textContent = game.level.brief;
    addLog("Under way. Mind the shoals and watch the line.");
    updateHUD();
    draw();
  }

  function showOverlay(title, copy, button) {
    ui.overlayTitle.textContent = title;
    ui.overlayCopy.textContent = copy;
    ui.startButton.innerHTML = `${button} <span aria-hidden="true">→</span>`;
    ui.overlay.hidden = false;
  }

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    if (key === "e" || key === " ") {
      if (!event.repeat && game.status === "playing") interact();
      return;
    }
    if (key === "q" && !event.repeat) adjustTension(-9, "Cable paid out.");
    if (key === "r" && !event.repeat) adjustTension(9, "Cable reeled in.");
    if (game.level.mode === "mirrors" && key === "arrowleft" && !event.repeat) rotateMirror(-5);
    if (game.level.mode === "mirrors" && key === "arrowright" && !event.repeat) rotateMirror(5);
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) game.keys.add(key);
  }

  function onKeyUp(event) {
    game.keys.delete(event.key.toLowerCase());
  }

  function onCanvasPointer(event) {
    if (game.status !== "playing" || game.level.mode !== "mirrors") return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * WIDTH / rect.width;
    const y = (event.clientY - rect.top) * HEIGHT / rect.height;
    let nearest = -1;
    let nearestDistance = 48;
    game.level.mirrors.forEach((mirror, index) => {
      const distance = Math.hypot(mirror.x - x, mirror.y - y);
      if (distance < nearestDistance) {
        nearest = index;
        nearestDistance = distance;
      }
    });
    if (nearest !== -1) {
      game.selectedMirror = nearest;
      const mirror = game.level.mirrors[nearest];
      ui.feedback.textContent = `${mirror.name} selected. Follow its beam to the next lantern.`;
      renderRouteSteps();
      updateHUD();
      draw();
    }
  }

  function adjustTension(amount, message) {
    if (game.status !== "playing") return;
    game.tension = clamp(game.tension + amount, 8, 92);
    game.tensionAdjusted = true;
    addLog(`${message} Tension ${Math.round(game.tension)}%.`);
    renderObjectives();
    updateHUD();
    draw();
  }

  function rotateMirror(amount) {
    if (game.status !== "playing" || game.level.mode !== "mirrors") return;
    if (!isTensionStable()) {
      ui.feedback.textContent = "Tether is unstable. Pay out or reel in until tension is in the green band before adjusting a mirror.";
      showToast("Steady the tether before aligning.");
      return;
    }
    const mirror = game.level.mirrors[game.selectedMirror];
    mirror.angle = normalizeAngle(mirror.angle + amount);
    mirror.aligned = Math.abs(angleDifference(mirror.angle, mirror.targetAngle)) <= 8;
    if (mirror.aligned) {
      ui.feedback.textContent = `${mirror.name} has a clean signal to the next lantern.`;
    } else {
      ui.feedback.textContent = `${mirror.name} beam is off target. Follow the lantern signal and adjust in small steps.`;
    }
    renderRouteSteps();
    renderObjectives();
    updateHUD();
    draw();
  }

  function interact() {
    if (game.status !== "playing") return;
    if (game.level.mode === "mirrors") {
      const mirror = game.level.mirrors[game.selectedMirror];
      mirror.aligned = Math.abs(angleDifference(mirror.angle, mirror.targetAngle)) <= 8;
      if (!mirror.aligned) {
        showToast("The reflected signal is still off target.");
        return;
      }
      if (!isTensionStable()) {
        showToast("Tether tension must be steady to lock a mirror.");
        return;
      }
      if (game.level.mirrors.every((item) => item.aligned)) winLevel();
      else showToast("Mirror locked. Select the next mirror.");
      renderRouteSteps();
      renderObjectives();
      draw();
      return;
    }

    const next = game.level.nodes[game.nodeIndex];
    if (next && distance(game.player, next) <= 38) {
      if (game.level.mode === "combined" && !isTensionStable()) {
        showToast("Tether is unstable. Steady it before locking this node.");
        return;
      }
      game.nodeIndex += 1;
      const completed = game.level.nodes[game.nodeIndex - 1];
      ui.feedback.textContent = `${completed.name} locked. Follow its mirror signal to the next mark.`;
      addLog(`${completed.name} locked. Navigation signal updated.`);
      renderRouteSteps();
      renderObjectives();
      updateHUD();
      draw();
      return;
    }

    if (game.nodeIndex >= game.level.nodes.length && distance(game.player, game.level.dock) <= 43) {
      winLevel();
      return;
    }
    showToast(next ? `Sail closer to ${next.name} to lock it.` : "Sail closer to the harbor to dock.");
  }

  function frame(now) {
    const delta = game.lastFrame ? Math.min((now - game.lastFrame) / 1000, 0.05) : 0;
    game.lastFrame = now;
    if (game.status === "playing") update(delta);
    draw();
    requestAnimationFrame(frame);
  }

  function update(delta) {
    game.time += delta;
    game.hitCooldown = Math.max(0, game.hitCooldown - delta);
    const moving = game.level.mode !== "mirrors";

    if (moving) {
      const dx = (game.keys.has("d") || game.keys.has("arrowright") || game.keys.has("right") ? 1 : 0) -
        (game.keys.has("a") || game.keys.has("arrowleft") || game.keys.has("left") ? 1 : 0);
      const dy = (game.keys.has("s") || game.keys.has("arrowdown") || game.keys.has("down") ? 1 : 0) -
        (game.keys.has("w") || game.keys.has("arrowup") || game.keys.has("up") ? 1 : 0);
      const length = Math.hypot(dx, dy) || 1;
      const speed = isTensionStable() ? game.level.speed : game.level.speed * 0.68;
      const targetVx = dx / length * speed;
      const targetVy = dy / length * speed;
      game.player.vx += (targetVx - game.player.vx) * Math.min(1, delta * 5);
      game.player.vy += (targetVy - game.player.vy) * Math.min(1, delta * 5);
      if (!dx && !dy) {
        game.player.vx *= Math.pow(0.02, delta);
        game.player.vy *= Math.pow(0.02, delta);
      }
      game.player.x = clamp(game.player.x + game.player.vx * delta, 24, WIDTH - 24);
      game.player.y = clamp(game.player.y + game.player.vy * delta, 33, HEIGHT - 33);
      if (game.level.tide) {
        const drift = getTideDrift();
        game.player.x = clamp(game.player.x + drift.x * delta, 24, WIDTH - 24);
        game.player.y = clamp(game.player.y + drift.y * delta, 33, HEIGHT - 33);
      }
      if (game.level.mode === "combined") {
        game.tension = clamp(game.tension + delta * (0.35 + Math.hypot(game.player.vx, game.player.vy) * 0.001), 8, 92);
        if (!isTensionStable()) {
          game.player.x = clamp(game.player.x + Math.sign(game.tension - 50) * Math.min(20, Math.abs(game.tension - 50) * 0.12) * delta, 24, WIDTH - 24);
        }
      }
    } else {
      game.tension = clamp(game.tension + delta * 0.5, 8, 92);
    }

    game.shoals.forEach((shoal) => {
      shoal.x += shoal.vx * delta;
      shoal.y += shoal.vy * delta + Math.sin(game.time * 1.3 + shoal.phase) * 13 * delta;
      if (shoal.x < 70 || shoal.x > WIDTH - 70) shoal.vx *= -1;
      if (shoal.y < 90 || shoal.y > HEIGHT - 85) shoal.vy *= -1;
      shoal.x = clamp(shoal.x, 70, WIDTH - 70);
      shoal.y = clamp(shoal.y, 90, HEIGHT - 85);
    });

    if (game.level.mode === "combined") {
      game.fogTime += delta;
      if (game.tension > TENSION_HIGH || game.tension < TENSION_LOW) {
        if (game.time - game.lastDrift > 0.48) {
          game.lastDrift = game.time;
          game.level.nodes.forEach((node, index) => {
            if (index >= game.nodeIndex) node.signalDrift = (node.signalDrift || 0) + (index % 2 ? -1 : 1);
          });
        }
      }
    }

    if (moving && game.hitCooldown === 0) {
      const collision = game.shoals.find((shoal) => distance(game.player, shoal) < shoal.r * 0.66 + 11);
      if (collision) handleCollision();
    }
    if (game.status !== "playing") return;

    if (game.level.mode === "combined" && game.fogTime >= game.level.fogLimit) {
      game.status = "lost";
      showOverlay("FOG CLOSED THE CHANNEL", "The harbor signal faded before the route was complete. Restart and read the shoal rhythm earlier.", "TRY AGAIN");
      ui.statusLabel.textContent = "VISIBILITY LOST";
      ui.routeState.textContent = "ROUTE LOST";
      ui.feedback.textContent = "The fog has closed the channel. Restart the voyage to try a new approach.";
      addLog("Visibility lost. The channel is closed.");
      return;
    }

    const stable = isTensionStable();
    if (game.lastStable !== stable) {
      game.lastStable = stable;
      renderObjectives();
    }
    updateHUD();
  }

  function handleCollision() {
    game.hitCooldown = 1.35;
    game.hitCount += 1;
    game.player.vx *= -0.65;
    game.player.vy *= -0.65;
    if (game.level.mode === "combined") game.tension = clamp(game.tension + 13, 8, 92);
    ui.feedback.textContent = "A shoal wake knocked the sextant off course. Read its drift and steer around the cloud.";
    addLog(`Shoal wake crossed the bow. Watch the drift. (${game.hitCount})`);
    if (game.hitCount >= 4) {
      game.status = "lost";
      showOverlay("LOST IN THE SHOALS", "Four hard crossings exhausted the tow line. Restart and watch the clouds before committing to a heading.", "TRY AGAIN");
      ui.statusLabel.textContent = "TETHER IN DANGER";
      ui.routeState.textContent = "ROUTE LOST";
    }
    updateHUD();
  }

  function winLevel() {
    if (game.status !== "playing") return;
    game.status = "won";
    game.saved[game.level.id] = true;
    saveProgress();
    renderLevelPicker();
    document.querySelectorAll(".level-card").forEach((button) => {
      const active = Number(button.dataset.level) === game.levelIndex;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    renderObjectives();
    renderRouteSteps();
    ui.routeState.textContent = "SAFE ROUTE CHARTED";
    ui.routeState.classList.add("is-good");
    ui.statusLabel.textContent = "SAFE PASSAGE CONFIRMED";
    ui.feedback.textContent = "Safe route charted. Choose another voyage or sail this one again.";
    addLog("Safe route charted. Passage confirmed.");
    showOverlay("SAFE ROUTE CHARTED", "Excellent navigation. The harbor is open and this route is saved.", "SAIL AGAIN");
    updateHUD();
  }

  function updateHUD() {
    const tension = Math.round(game.tension);
    const next = game.level.nodes?.[game.nodeIndex];
    const docked = game.level.mode === "mirrors"
      ? `${game.level.mirrors.filter((mirror) => mirror.aligned).length} / ${game.level.mirrors.length} MIRRORS`
      : next ? next.name.toUpperCase() : game.level.dock.name.toUpperCase();
    ui.hudPosition.textContent = game.status === "ready" ? "DOCKED" : game.status === "won" ? "HARBOR REACHED" : docked;
    ui.tensionMeter.style.width = `${tension}%`;
    ui.tensionMeter.classList.toggle("is-warning", tension < TENSION_LOW || tension > TENSION_HIGH);
    ui.tensionMeter.classList.toggle("is-danger", tension < 20 || tension > 82);
    ui.tensionValue.textContent = `${tension}%`;
    const remaining = Math.max(0, 4 - game.hitCount);
    ui.towLineValue.textContent = `${remaining} / 4`;
    ui.towLineValue.classList.toggle("is-warning", remaining <= 2);
    ui.towLineValue.classList.toggle("is-danger", remaining <= 1);

    let visibility = "CLEAR";
    if (game.level.mode === "combined") {
      const fog = game.fogTime / game.level.fogLimit;
      visibility = fog >= 0.8 ? "CLOSING" : fog >= 0.48 ? "HAZY" : "CLEAR";
    }
    ui.visibilityValue.textContent = game.level.mode === "combined"
      ? `${visibility} · ${Math.max(0, Math.ceil(game.level.fogLimit - game.fogTime))}s`
      : visibility;
    ui.visibilityValue.classList.toggle("is-warning", visibility === "HAZY");
    ui.visibilityValue.classList.toggle("is-danger", visibility === "CLOSING");
    ui.signalValue.textContent = game.level.mode === "mirrors"
      ? `${game.level.mirrors[game.selectedMirror]?.name.toUpperCase() || "MIRROR"} · ${game.level.mirrors[game.selectedMirror]?.aligned ? "CLEAN" : "ADJUST"}`
      : game.nodeIndex >= game.level.nodes.length ? "HARBOR" : "NODE PULSE";

    if (game.status === "playing" && game.level.mode === "combined") {
      const secondsLeft = Math.max(0, Math.ceil(game.level.fogLimit - game.fogTime));
      ui.feedback.dataset.timer = `${secondsLeft}s of visibility`;
    } else {
      delete ui.feedback.dataset.timer;
    }
  }

  function draw() {
    if (!ctx || !canvas.width) return;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawSea();
    if (game.level.tide) drawCurrent();
    drawRouteSignal();
    if (game.level.mode === "mirrors") drawMirrorSystem();
    else drawNavigationMarks();
    game.shoals.forEach(drawShoal);
    drawFog();
    drawShip();
    drawCompass();
  }

  function drawSea() {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, "#183a45");
    gradient.addColorStop(0.53, "#0e303a");
    gradient.addColorStop(1, "#09232e");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const glow = ctx.createRadialGradient(690, 130, 10, 690, 130, 340);
    glow.addColorStop(0, "rgba(133, 186, 152, 0.11)");
    glow.addColorStop(1, "rgba(133, 186, 152, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.strokeStyle = "rgba(163, 205, 194, 0.075)";
    ctx.lineWidth = 1;
    for (let y = 55; y < HEIGHT; y += 52) {
      ctx.beginPath();
      for (let x = 0; x <= WIDTH; x += 16) {
        const wave = Math.sin(x * 0.012 + y * 0.035 + game.time * 0.4) * 4;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(214, 231, 211, .42)";
    for (let i = 0; i < 34; i += 1) {
      const x = (i * 193 + 61) % WIDTH;
      const y = (i * 83 + 27) % HEIGHT;
      ctx.globalAlpha = 0.24 + (Math.sin(game.time + i) + 1) * 0.12;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawNavigationMarks() {
    const marks = game.level.nodes;
    marks.forEach((node, index) => {
      const active = index === game.nodeIndex && game.status !== "won";
      const done = index < game.nodeIndex || game.status === "won";
      const pulse = active ? 5 + Math.sin(game.time * 4) * 2 : 0;
      const radius = 15 + pulse;
      ctx.save();
      ctx.strokeStyle = done ? "rgba(119, 223, 193, .68)" : active ? "rgba(231, 201, 135, .92)" : "rgba(155, 190, 177, .4)";
      ctx.lineWidth = active ? 2 : 1;
      ctx.setLineDash(active ? [] : [5, 6]);
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = done ? "#9df3cf" : active ? "#efd191" : "#b5cec1";
      ctx.beginPath();
      ctx.arc(node.x, node.y, done ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
      const obscured = isBehindShoal(node);
      if (!obscured && (!game.level.fog || game.fogTime / game.level.fogLimit < 0.58)) {
        drawLabel(node.name, node.x, node.y - 24, active ? "#f5dfad" : "#a8c3b4");
      }
      ctx.restore();
    });

    const dock = game.level.dock;
    drawHarbor(dock.x, dock.y, game.nodeIndex >= marks.length || game.status === "won");
    if (!isBehindShoal(dock)) drawLabel(dock.name, dock.x, dock.y + 35, "#b8d5c5");
  }

  function drawRouteSignal() {
    if (!game.level.nodes?.length || game.level.mode === "mirrors") return;
    const from = game.nodeIndex === 0 ? game.level.start : game.level.nodes[game.nodeIndex - 1];
    const to = game.level.nodes[game.nodeIndex] || game.level.dock;
    if (!to) return;
    const hidden = isBehindShoal(to);
    const fogged = game.level.fog && game.fogTime / game.level.fogLimit > 0.58;
    ctx.save();
    ctx.setLineDash([9, 9]);
    ctx.lineDashOffset = -game.time * 24;
    ctx.strokeStyle = hidden || fogged ? "rgba(153, 222, 193, .28)" : "rgba(153, 222, 193, .58)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
  }

  function getTideDrift() {
    const tide = game.level.tide;
    const phase = game.time * Math.PI * 2 / tide.period;
    return {
      x: tide.x + Math.cos(phase) * tide.swingX,
      y: tide.y + Math.sin(phase) * tide.swingY
    };
  }

  function drawCurrent() {
    const drift = getTideDrift();
    const angle = Math.atan2(drift.y, drift.x);
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = "rgba(133, 225, 203, .45)";
    ctx.lineWidth = 2;
    for (let x = 132; x <= 852; x += 144) {
      const y = 248 + Math.sin(game.time * 0.75 + x * 0.012) * 112;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(17, 0);
      ctx.lineTo(8, -7);
      ctx.moveTo(17, 0);
      ctx.lineTo(8, 7);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    drawLabel("TIDAL FLOW", WIDTH / 2, 35, "#9edac5");
  }

  function drawMirrorSystem() {
    const mirrors = game.level.mirrors;
    const start = game.level.start;
    game.level.nodes.forEach((node, index) => {
      const active = mirrors[index]?.aligned;
      ctx.beginPath();
      ctx.arc(node.x, node.y, active ? 9 : 6, 0, Math.PI * 2);
      ctx.fillStyle = active ? "#a5f2d2" : "#dfc88e";
      ctx.shadowColor = active ? "#8ff2c7" : "#e6ce93";
      ctx.shadowBlur = active ? 13 : 7;
      ctx.fill();
      ctx.shadowBlur = 0;
      drawLabel(node.name, node.x, node.y - 20, active ? "#a5f2d2" : "#d1c49c");
    });
    ctx.save();
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = "rgba(167, 202, 185, .2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    mirrors.forEach((mirror) => ctx.lineTo(mirror.x, mirror.y));
    ctx.lineTo(game.level.nodes[game.level.nodes.length - 1].x, game.level.nodes[game.level.nodes.length - 1].y);
    ctx.stroke();
    ctx.restore();

    mirrors.forEach((mirror, index) => {
      const selected = index === game.selectedMirror;
      const next = game.level.nodes[Math.min(index + 1, game.level.nodes.length - 1)];
      const currentRadians = mirror.angle * Math.PI / 180;
      const desiredRadians = mirror.targetAngle * Math.PI / 180;
      const beamLength = 100;
      const aligned = Math.abs(angleDifference(mirror.angle, mirror.targetAngle)) <= 8;
      const endpoint = { x: mirror.x + Math.cos(currentRadians) * beamLength, y: mirror.y + Math.sin(currentRadians) * beamLength };
      const targetEndpoint = { x: mirror.x + Math.cos(desiredRadians) * beamLength, y: mirror.y + Math.sin(desiredRadians) * beamLength };

      ctx.save();
      ctx.strokeStyle = selected ? "rgba(234, 205, 146, .3)" : "rgba(234, 205, 146, .16)";
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(mirror.x, mirror.y);
      ctx.lineTo(targetEndpoint.x, targetEndpoint.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = aligned ? "rgba(133, 255, 207, .92)" : selected ? "rgba(241, 205, 133, .91)" : "rgba(213, 203, 160, .64)";
      ctx.lineWidth = selected ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(mirror.x, mirror.y);
      ctx.lineTo(endpoint.x, endpoint.y);
      ctx.stroke();

      ctx.translate(mirror.x, mirror.y);
      ctx.rotate(currentRadians);
      ctx.shadowColor = aligned ? "#7ce6bc" : "#f2db9e";
      ctx.shadowBlur = selected ? 15 : 8;
      ctx.fillStyle = aligned ? "#9af4ce" : "#e4d7a4";
      ctx.fillRect(-18, -4, 36, 8);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = selected ? "#f4e3af" : "#718b7f";
      ctx.lineWidth = 1;
      ctx.strokeRect(-18, -4, 36, 8);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(mirror.x, mirror.y, selected ? 23 : 18, 0, Math.PI * 2);
      ctx.strokeStyle = selected ? "rgba(241, 211, 149, .62)" : "rgba(150, 192, 173, .35)";
      ctx.lineWidth = 1;
      ctx.stroke();
      drawLabel(`${mirror.name}${aligned ? " · SIGNAL" : ""}`, mirror.x, mirror.y + 34, aligned ? "#a5f2d2" : selected ? "#f1d398" : "#a8c3b4");
      if (next && aligned) drawSignalSpark(endpoint.x, endpoint.y);
    });

    drawHarbor(game.level.nodes[game.level.nodes.length - 1].x, game.level.nodes[game.level.nodes.length - 1].y, mirrors.every((mirror) => mirror.aligned));
  }

  function drawSignalSpark(x, y) {
    ctx.save();
    ctx.fillStyle = "#b2ffe0";
    ctx.shadowColor = "#8ff2c7";
    ctx.shadowBlur = 11;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawShoal(shoal) {
    const r = shoal.r;
    ctx.save();
    ctx.translate(shoal.x, shoal.y);
    ctx.fillStyle = "rgba(167, 198, 194, .17)";
    ctx.strokeStyle = "rgba(186, 218, 204, .25)";
    ctx.lineWidth = 1;
    ctx.shadowColor = "rgba(172, 212, 204, .23)";
    ctx.shadowBlur = 13;
    ctx.beginPath();
    ctx.ellipse(0, 4, r, r * .46, 0, 0, Math.PI * 2);
    ctx.moveTo(-r * .62, 1);
    ctx.arc(-r * .38, -9, r * .38, Math.PI * .92, Math.PI * 1.98);
    ctx.arc(r * .06, -17, r * .46, Math.PI, Math.PI * 1.92);
    ctx.arc(r * .55, -4, r * .4, Math.PI * 1.12, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.fillStyle = "rgba(221, 239, 223, .14)";
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.arc(i * r * .19 + Math.sin(game.time + i) * 3, 5 + (i % 2) * 5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFog() {
    if (!game.level.fog) return;
    const density = clamp(game.fogTime / game.level.fogLimit, 0, 1);
    if (density <= 0) return;
    ctx.save();
    const clearRadius = Math.max(68, 225 - density * 120);
    const veil = ctx.createRadialGradient(game.player.x, game.player.y, 18, game.player.x, game.player.y, clearRadius);
    veil.addColorStop(0, `rgba(177, 203, 202, ${density * 0.045})`);
    veil.addColorStop(0.5, `rgba(177, 203, 202, ${density * 0.24})`);
    veil.addColorStop(1, `rgba(177, 203, 202, ${0.08 + density * 0.43})`);
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
  }

  function drawShip() {
    const ship = game.player;
    const angle = Math.atan2(ship.vy, ship.vx);
    const idle = Math.hypot(ship.vx, ship.vy) < 4;
    ctx.save();
    ctx.translate(ship.x, ship.y);
    if (!idle) ctx.rotate(angle);
    ctx.globalAlpha = game.hitCooldown > 0 && Math.floor(game.time * 13) % 2 === 0 ? .4 : 1;

    ctx.strokeStyle = isTensionStable() ? "rgba(122, 224, 188, .58)" : "rgba(239, 160, 115, .65)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(-25, 0);
    ctx.lineTo(-64, 15 + Math.sin(game.time * 5) * 5);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.shadowColor = "#96efd0";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#d7e8d7";
    ctx.strokeStyle = "#31584f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-11, -11);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-11, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#58b793";
    ctx.beginPath();
    ctx.arc(1, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHarbor(x, y, active) {
    ctx.save();
    ctx.translate(x, y);
    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 32);
    glow.addColorStop(0, active ? "rgba(124, 255, 202, .65)" : "rgba(238, 203, 133, .34)");
    glow.addColorStop(1, "rgba(124, 255, 202, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = active ? "#9ff4ce" : "#dec58d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = active ? "#b1ffde" : "#edcd8c";
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLabel(text, x, y, color) {
    ctx.save();
    ctx.font = "11px Cascadia Code, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(5, 18, 24, .82)";
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawCompass() {
    ctx.save();
    ctx.fillStyle = "rgba(215, 234, 219, .52)";
    ctx.font = "11px Cascadia Code, Consolas, monospace";
    ctx.textAlign = "right";
    ctx.fillText("N ↑", WIDTH - 20, 27);
    ctx.restore();
  }

  function isBehindShoal(point) {
    return game.shoals.some((shoal) => distance(point, shoal) < shoal.r * .8);
  }

  function isTensionStable() {
    return game.tension >= TENSION_LOW && game.tension <= TENSION_HIGH;
  }

  function addLog(message) {
    game.log.unshift(message);
    game.log = game.log.slice(0, 5);
    renderLog();
  }

  function renderLog() {
    ui.activityLog.innerHTML = (game.log.length ? game.log : ["Awaiting your command."])
      .map((item) => `<li>${escapeHTML(item)}</li>`).join("");
  }

  function showToast(message) {
    ui.feedback.textContent = message;
    ui.feedback.classList.add("is-alert");
    ui.toastTimer = window.setTimeout(() => ui.feedback.classList.remove("is-alert"), 1400);
  }

  function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function normalizeAngle(value) { return ((value + 180) % 360 + 360) % 360 - 180; }
  function angleDifference(a, b) { return normalizeAngle(a - b); }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    })[character]);
  }

  init();
})();
