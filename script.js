(() => {
  "use strict";

  const WIDTH = 1280;
  const HEIGHT = 720;
  const STEP = 1 / 60;
  const LEVEL_COUNT = 4;
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });

  const STATE = Object.freeze({
    MENU: "MENU",
    PLAYING: "PLAYING",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    WIN: "WIN",
    LOSE: "LOSE"
  });

  const gameState = {
    mode: STATE.MENU,
    level: 0,
    elapsed: 0,
    fogTime: 60,
    fog: 0,
    lockProgress: [],
    selected: null,
    dragging: false,
    dragAngle: 0,
    precision: false,
    shake: 0,
    muted: false,
    cause: "",
    levels: [],
    rays: [],
    particles: [],
    sparks: [],
    clouds: [],
    stars: [],
    whales: [],
    wind: 0,
    helpDone: { rotate: false, reel: false, lock: false },
    lastHit: null,
    ui: {}
  };
  window.gameState = gameState;

  class SoundEngine {
    constructor() {
      this.audio = null;
      this.master = null;
      this.unlocked = false;
    }

    unlock() {
      if (this.unlocked) {
        if (this.audio && this.audio.state === "suspended") this.audio.resume();
        return;
      }
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.audio = new AudioContext();
      this.master = this.audio.createGain();
      this.master.gain.value = gameState.muted ? 0 : 0.16;
      this.master.connect(this.audio.destination);
      this.unlocked = true;
    }

    tone(frequency, duration, type, volume, endFrequency) {
      if (gameState.muted || !this.unlocked || !this.audio) return;
      const oscillator = this.audio.createOscillator();
      const gain = this.audio.createGain();
      const now = this.audio.currentTime;
      oscillator.type = type || "sine";
      oscillator.frequency.setValueAtTime(frequency, now);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
      gain.gain.setValueAtTime(volume || 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(now);
      oscillator.stop(now + duration);
    }

    toggle() {
      gameState.muted = !gameState.muted;
      if (this.master) this.master.gain.setTargetAtTime(gameState.muted ? 0 : 0.16, this.audio.currentTime, 0.04);
    }

    click() { this.tone(620, 0.045, "triangle", 0.035, 430); }
    ratchet() { this.tone(760, 0.035, "square", 0.018, 520); }
    reel() { this.tone(170, 0.12, "sawtooth", 0.025, 250); }
    snap() {
      this.tone(155, 0.32, "sawtooth", 0.13, 48);
      this.tone(840, 0.12, "triangle", 0.07, 230);
    }
    lock(progress) {
      if (progress > 0.05 && progress < 1.49 && Math.floor(progress * 3) !== Math.floor((progress - STEP) * 3)) {
        this.tone(300 + progress * 180, 0.22, "sine", 0.035, 500 + progress * 170);
      }
    }
  }

  const sound = new SoundEngine();

  class Pylon {
    constructor(x, y, side) {
      this.x = x;
      this.y = y;
      this.side = side;
      this.phase = Math.random() * Math.PI * 2;
    }

    draw(time) {
      const { x, y } = this;
      ctx.save();
      ctx.translate(x, y);
      ctx.shadowColor = "rgba(231, 173, 79, .28)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#182337";
      ctx.strokeStyle = "#b68b4c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-26, 34);
      ctx.lineTo(-18, -18);
      ctx.lineTo(-8, -31);
      ctx.lineTo(13, -31);
      ctx.lineTo(25, -14);
      ctx.lineTo(30, 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#84643d";
      ctx.fillRect(-32, 31, 65, 10);
      ctx.fillStyle = "#2f3b4c";
      ctx.fillRect(-10, -14, 21, 29);
      ctx.strokeStyle = "rgba(228, 185, 112, .85)";
      ctx.strokeRect(-10, -14, 21, 29);
      drawGear(ctx, -19, 0, 9, time * 0.5 * (this.side === "left" ? 1 : -1));
      drawGear(ctx, 19, 19, 7, -time * 0.7);
      const lanternPulse = 0.7 + 0.3 * Math.sin(time * 2 + this.phase);
      ctx.globalAlpha = lanternPulse;
      ctx.fillStyle = "#ffcf76";
      ctx.shadowColor = "#ffb946";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, -23, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "rgba(198, 169, 123, .65)";
      ctx.font = "10px 'DM Mono', monospace";
      ctx.textAlign = "center";
      const label = this.side === "left" ? "WEST DOCK"
        : this.side === "top" ? "UPPER WINCH"
          : this.side === "bottom" ? "LOWER WINCH" : "EAST DOCK";
      ctx.fillText(label, x, y + 58);
    }
  }

  class SextantNode {
    constructor(data) {
      this.id = data.id;
      this.name = data.name;
      this.anchorA = data.anchorA;
      this.anchorB = data.anchorB;
      this.t = data.t;
      this.targetT = data.t;
      this.angle = data.angle;
      this.x = data.x;
      this.y = data.y;
      this.vx = 0;
      this.vy = 0;
      this.prism = Boolean(data.prism);
      this.tension = 0;
      this.snappedA = false;
      this.snappedB = false;
      this.selected = false;
      this.harpoon = null;
      this.previousX = this.x;
      this.previousY = this.y;
    }

    update(dt, time, wind) {
      this.previousX = this.x;
      this.previousY = this.y;
      const a = this.anchorA;
      const b = this.anchorB;
      let targetX = a.x + (b.x - a.x) * this.targetT;
      let targetY = a.y + (b.y - a.y) * this.targetT + Math.sin(time * 1.15 + this.id) * 2;

      if (this.snappedA && !this.snappedB) {
        targetX = b.x + Math.cos(time * 0.9 + this.id) * 130;
        targetY = b.y + Math.sin(time * 0.9 + this.id) * 85 + 50;
      } else if (this.snappedB && !this.snappedA) {
        targetX = a.x + Math.cos(time * 0.9 + this.id) * 130;
        targetY = a.y + Math.sin(time * 0.9 + this.id) * 85 + 50;
      }
      if (this.harpoon) {
        targetX = this.harpoon.anchor.x;
        targetY = this.harpoon.anchor.y;
        this.harpoon.progress = Math.min(1, this.harpoon.progress + dt * 0.42);
        if (this.harpoon.progress >= 1) {
          if (this.harpoon.side === "A") {
            this.anchorA = this.harpoon.pylon;
            this.snappedA = false;
          } else {
            this.anchorB = this.harpoon.pylon;
            this.snappedB = false;
          }
          this.harpoon = null;
          burst(this.x, this.y, 13, "#ffd27d");
          sound.click();
        }
      }

      const dx = targetX - this.x;
      const dy = targetY - this.y;
        const spring = this.harpoon ? 10 : 4.5;
      this.vx += (dx * spring + wind * (this.prism ? 30 : 20)) * dt;
      this.vy += (dy * spring + Math.sin(time * 0.8 + this.id) * 18) * dt;
      this.vx *= Math.pow(0.89, dt * 60);
      this.vy *= Math.pow(0.89, dt * 60);
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.x = clamp(this.x, 70, WIDTH - 70);
      this.y = clamp(this.y, 155, HEIGHT - 85);

      const stretched = Math.hypot(dx, dy);
      const maxStrain = this.snappedA || this.snappedB ? 300 : 96;
      const currentLevel = levelConfig();
      const strain = stretched / maxStrain + Math.abs(wind) * 0.05;
      this.tension = currentLevel.snapping ? clamp(strain, 0, 1) : clamp(strain, 0, 0.9);
      if (currentLevel.snapping && this.tension >= 1 && !this.snappedA && !this.snappedB) snapNode(this);
    }

    draw() {
      if (!this.snappedA) drawCable(this.anchorA, this, "A", this.tension);
      if (!this.snappedB) drawCable(this, this.anchorB, "B", this.tension);
      if (this.harpoon) {
        const progress = this.harpoon.progress;
        ctx.strokeStyle = "#ffe0a2";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.harpoon.anchor.x, this.harpoon.anchor.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#f4cd83";
        ctx.beginPath();
        ctx.arc(this.x + (this.harpoon.anchor.x - this.x) * progress, this.y + (this.harpoon.anchor.y - this.y) * progress, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      drawSextant(this);
    }

    hitTest(x, y) {
      return Math.hypot(x - this.x, y - this.y) < 43;
    }
  }

  class TargetBeacon {
    constructor(data) {
      this.id = data.id;
      this.x = data.x;
      this.y = data.y;
      this.label = data.label;
      this.progress = 0;
      this.lit = false;
      this.radius = 22;
    }

    draw(time, visibility) {
      const glow = this.lit ? 1 : 0.35;
      ctx.save();
      ctx.globalAlpha = visibility;
      ctx.translate(this.x, this.y);
      ctx.strokeStyle = this.lit ? "#ffd889" : "rgba(184, 197, 205, .7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 17);
      ctx.lineTo(0, 55);
      ctx.stroke();
      ctx.fillStyle = "#172535";
      ctx.strokeStyle = "#c29a5b";
      ctx.beginPath();
      ctx.moveTo(-25, 50);
      ctx.lineTo(25, 50);
      ctx.lineTo(12, 61);
      ctx.lineTo(-12, 61);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowColor = this.lit ? "#ffc65e" : "#7fa7ae";
      ctx.shadowBlur = 24 * glow;
      ctx.fillStyle = this.lit ? "#ffe39a" : "#9ed2d3";
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255, 215, 144, .72)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 25 + Math.sin(time * 2 + this.id) * 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(this.progress / 1.5, 0, 1));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 31, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(209, 181, 133, .18)";
      ctx.stroke();
      ctx.fillStyle = "#ead8b8";
      ctx.font = "10px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(this.label, 0, 79);
      ctx.restore();
    }
  }

  class Shoal {
    constructor(data) {
      this.id = data.id;
      this.baseX = data.x;
      this.baseY = data.y;
      this.x = data.x;
      this.y = data.y;
      this.rx = data.rx;
      this.ry = data.ry;
      this.speed = data.speed;
      this.axis = data.axis;
      this.phase = data.phase;
      this.kind = data.kind || "cloud";
      this.previousX = this.x;
      this.previousY = this.y;
    }

    update(time) {
      this.previousX = this.x;
      this.previousY = this.y;
      const wave = Math.sin(time * this.speed + this.phase);
      const secondary = Math.cos(time * this.speed * 0.55 + this.phase);
      this.x = this.baseX + (this.axis === "horizontal" ? wave * 115 : secondary * 19);
      this.y = this.baseY + (this.axis === "vertical" ? wave * 95 : secondary * 20);
    }

    draw(time) {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.kind === "reef") {
        ctx.fillStyle = "#273748";
        ctx.strokeStyle = "rgba(128, 152, 162, .46)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-this.rx, this.ry * .35);
        ctx.lineTo(-this.rx * .73, -this.ry * .4);
        ctx.lineTo(-this.rx * .2, -this.ry);
        ctx.lineTo(this.rx * .25, -this.ry * .58);
        ctx.lineTo(this.rx, -this.ry * .14);
        ctx.lineTo(this.rx * .79, this.ry * .65);
        ctx.lineTo(0, this.ry);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(196, 159, 105, .2)";
        ctx.beginPath();
        ctx.moveTo(-12, -9);
        ctx.lineTo(3, -23);
        ctx.lineTo(12, -2);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(48, 62, 79, .9)";
        ctx.strokeStyle = "rgba(117, 142, 153, .38)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(-17, 3, this.rx * .55, this.ry * .64, 0, 0, Math.PI * 2);
        ctx.ellipse(4, -5, this.rx * .7, this.ry * .84, 0, 0, Math.PI * 2);
        ctx.ellipse(24, 4, this.rx * .48, this.ry * .6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawGear(target, x, y, radius, rotation) {
    target.save();
    target.translate(x, y);
    target.rotate(rotation);
    target.fillStyle = "#ad854c";
    target.strokeStyle = "#e0bd7d";
    target.lineWidth = 1;
    target.beginPath();
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      const r = i % 2 === 0 ? radius : radius * 0.77;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) target.moveTo(px, py);
      else target.lineTo(px, py);
    }
    target.closePath();
    target.fill();
    target.stroke();
    target.fillStyle = "#283244";
    target.beginPath();
    target.arc(0, 0, radius * .34, 0, Math.PI * 2);
    target.fill();
    target.restore();
  }

  function drawCable(a, b, side, tension) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const strain = clamp(tension, 0, 1);
    const sag = Math.max(4, Math.min(24, Math.abs(dx) * 0.027)) * (1 - strain * .72);
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2 + sag;
    const color = strain > .8 ? (Math.floor(performance.now() / 120) % 2 ? "#e84b4e" : "#ff9d47")
      : strain > .5 ? "#e58b48" : "#b79860";
    ctx.save();
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(midX, midY, b.x, b.y);
    ctx.strokeStyle = "rgba(9, 14, 23, .8)";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(midX, midY, b.x, b.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 1);
    ctx.quadraticCurveTo(midX, midY - 1, b.x, b.y - 1);
    ctx.strokeStyle = "rgba(255, 231, 172, .38)";
    ctx.lineWidth = 0.7;
    ctx.stroke();
    if (strain > .78 && Math.random() < .12) {
      const t = Math.random();
      const px = a.x + dx * t;
      const py = a.y + dy * t + sag * 0.45;
      burst(px, py, 1, "#ff6d43");
    }
    ctx.restore();
  }

  function drawSextant(node) {
    ctx.save();
    ctx.translate(node.x, node.y);
    ctx.rotate(node.angle * .2);
    ctx.shadowColor = node.selected ? "rgba(255, 207, 113, .8)" : "rgba(209, 166, 93, .3)";
    ctx.shadowBlur = node.selected ? 23 : 8;
    ctx.fillStyle = "#263043";
    ctx.strokeStyle = "#d1a96b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#a8814b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 31, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.lineWidth = 1;
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * 1.12 + i * Math.PI * .76 / 12;
      const inner = i % 3 === 0 ? 29 : 31;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * 35, Math.sin(a) * 35);
      ctx.stroke();
    }
    ctx.fillStyle = "#a8cfcc";
    ctx.globalAlpha = .68;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#ffe0a0";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-26 * Math.cos(node.angle), -26 * Math.sin(node.angle));
    ctx.lineTo(26 * Math.cos(node.angle), 26 * Math.sin(node.angle));
    ctx.stroke();
    ctx.strokeStyle = "#fff4d3";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-24 * Math.cos(node.angle), -24 * Math.sin(node.angle));
    ctx.lineTo(24 * Math.cos(node.angle), 24 * Math.sin(node.angle));
    ctx.stroke();
    drawGear(ctx, 0, 0, 6, performance.now() / 900);
    if (node.prism) {
      ctx.fillStyle = "#9ce5df";
      ctx.strokeStyle = "#e1ffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    if (node.selected) {
      ctx.save();
      ctx.strokeStyle = "rgba(239, 199, 124, .34)";
      ctx.setLineDash([3, 5]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(node.x, node.y, 49, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(255, 224, 160, .52)";
      ctx.beginPath();
      ctx.arc(node.x, node.y, 41, node.angle - .58, node.angle + .58);
      ctx.stroke();
      if (gameState.precision) {
        ctx.strokeStyle = "rgba(255, 227, 173, .62)";
        for (let i = 0; i <= 16; i++) {
          const angle = node.angle - .8 + i * .1;
          const inner = i % 4 === 0 ? 44 : 47;
          ctx.beginPath();
          ctx.moveTo(node.x + Math.cos(angle) * inner, node.y + Math.sin(angle) * inner);
          ctx.lineTo(node.x + Math.cos(angle) * 51, node.y + Math.sin(angle) * 51);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(255, 227, 173, .68)";
        ctx.font = "8px 'DM Mono', monospace";
        ctx.fillText("VERNIER", node.x, node.y - 48);
      }
      ctx.fillStyle = "#e9c78e";
      ctx.font = "10px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(node.prism ? "PRISM / SPLIT" : "MIRROR / " + Math.round(node.angle * 180 / Math.PI) + "°", node.x, node.y + 54);
      ctx.restore();
    }
  }

  function drawBackdrop(time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, "#111b31");
    gradient.addColorStop(.52, "#25374b");
    gradient.addColorStop(1, "#172637");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const glow = ctx.createRadialGradient(690, 360, 20, 690, 360, 520);
    glow.addColorStop(0, "rgba(244, 191, 119, .13)");
    glow.addColorStop(1, "rgba(244, 191, 119, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    for (const star of gameState.stars) {
      const alpha = .35 + .45 * (0.5 + 0.5 * Math.sin(time * star.speed + star.phase));
      ctx.fillStyle = "rgba(244, 226, 190, " + alpha + ")";
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }

    drawCloudLayer(time, 0.18, 455, "#334457", 34, 0.18);
    drawCloudLayer(time, 0.32, 537, "#26394b", 48, 0.25);
    for (const whale of gameState.whales) drawWhale(whale, time);

    ctx.fillStyle = "rgba(9, 17, 29, .45)";
    ctx.beginPath();
    ctx.moveTo(0, 610);
    for (let x = 0; x <= WIDTH; x += 80) {
      ctx.lineTo(x, 590 + Math.sin(x * .012 + time * .16) * 14);
    }
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fill();

    if (gameState.fog > 0) drawFog(time);
    for (const p of gameState.particles) drawDust(p);
  }

  function drawCloudLayer(time, speed, baseY, color, size, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (let i = 0; i < 8; i++) {
      const x = ((i * 205 + time * speed) % (WIDTH + 280)) - 140;
      const y = baseY + Math.sin(time * .12 + i * 1.7) * 17;
      ctx.beginPath();
      ctx.ellipse(x, y, size * 1.7, size * .5, 0, 0, Math.PI * 2);
      ctx.ellipse(x - size * .55, y - size * .12, size * .7, size * .52, 0, 0, Math.PI * 2);
      ctx.ellipse(x + size * .42, y - size * .16, size * .85, size * .62, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWhale(whale, time) {
    const x = ((whale.x + time * whale.speed) % (WIDTH + 350)) - 190;
    const y = whale.y + Math.sin(time * .35 + whale.phase) * 13;
    const fin = Math.sin(time * 1.1 + whale.phase) * .17;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = .17;
    ctx.fillStyle = "#0b1726";
    ctx.beginPath();
    ctx.ellipse(0, 0, whale.size, whale.size * .37, 0, 0, Math.PI * 2);
    ctx.moveTo(-whale.size * .72, 0);
    ctx.quadraticCurveTo(-whale.size * 1.1, -whale.size * .6, -whale.size * 1.24, -whale.size * .32 + fin * 20);
    ctx.quadraticCurveTo(-whale.size * 1.1, 0, -whale.size * 1.28, whale.size * .27 - fin * 20);
    ctx.quadraticCurveTo(-whale.size * .8, whale.size * .2, -whale.size * .5, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawFog(time) {
    const front = WIDTH - gameState.fog * 970;
    const fogGradient = ctx.createLinearGradient(front - 230, 0, front + 300, 0);
    fogGradient.addColorStop(0, "rgba(185, 198, 194, 0)");
    fogGradient.addColorStop(.45, "rgba(185, 198, 194, .08)");
    fogGradient.addColorStop(1, "rgba(194, 205, 197, .31)");
    ctx.fillStyle = fogGradient;
    ctx.fillRect(Math.max(0, front - 260), 110, WIDTH, 540);
    for (let i = 0; i < 12; i++) {
      const x = front + ((i * 97 + time * (8 + i % 3 * 3)) % 370) - 70;
      const y = 195 + (i * 47 % 385) + Math.sin(time * .32 + i) * 20;
      const g = ctx.createRadialGradient(x, y, 4, x, y, 80 + i % 3 * 15);
      g.addColorStop(0, "rgba(202, 211, 205, .12)");
      g.addColorStop(1, "rgba(202, 211, 205, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 95, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDust(p) {
    ctx.fillStyle = "rgba(255, 223, 166, " + p.alpha + ")";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRays() {
    for (const ray of gameState.rays) {
      const { a, b, color, charted } = ray;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      if (charted) {
        ctx.strokeStyle = "rgba(104, 224, 190, .23)";
        ctx.lineWidth = 17;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.strokeStyle = "rgba(156, 255, 219, .78)";
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 12]);
        ctx.lineDashOffset = -performance.now() / 70;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = color || "rgba(255, 176, 70, .2)";
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 185, 82, .72)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 250, 221, .98)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (gameState.mode === STATE.PLAYING && Math.random() < .48) {
      const ray = gameState.rays[Math.floor(Math.random() * gameState.rays.length)];
      if (ray) {
        const t = Math.random();
        gameState.particles.push({
          x: ray.a.x + (ray.b.x - ray.a.x) * t,
          y: ray.a.y + (ray.b.y - ray.a.y) * t,
          vx: (Math.random() - .5) * 10,
          vy: (Math.random() - .5) * 10,
          alpha: .56,
          size: Math.random() * 1.8 + .5,
          life: .7
        });
      }
    }
  }

  function drawBeaconWaypoints() {
    if (gameState.mode !== STATE.WIN && gameState.mode !== STATE.LEVEL_COMPLETE) return;
    for (const ray of gameState.rays) {
      for (let i = 1; i < 9; i++) {
        const t = i / 9;
        const x = ray.a.x + (ray.b.x - ray.a.x) * t;
        const y = ray.a.y + (ray.b.y - ray.a.y) * t;
        ctx.fillStyle = "rgba(125, 246, 202, .65)";
        ctx.beginPath();
        ctx.arc(x, y, 2 + Math.sin(performance.now() / 130 + i) * .7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawHud() {
    const config = levelConfig();
    ctx.save();
    ctx.fillStyle = "rgba(8, 15, 25, .79)";
    ctx.fillRect(0, 0, WIDTH, 104);
    ctx.fillStyle = "rgba(203, 164, 103, .28)";
    ctx.fillRect(0, 103, WIDTH, 1);

    ctx.fillStyle = "#d6b77d";
    ctx.font = "700 12px 'DM Mono', monospace";
    ctx.textAlign = "left";
    ctx.fillText("H A R P O O N   S E X T A N T", 38, 31);
    ctx.fillStyle = "#f6ead1";
    ctx.font = "700 19px Manrope, sans-serif";
    ctx.fillText(config.title, 38, 62);
    ctx.fillStyle = "#9eacb5";
    ctx.font = "11px 'DM Mono', monospace";
    ctx.fillText("SECTOR " + String(gameState.level + 1).padStart(2, "0"), 38, 83);

    const gaugeX = 440;
    const gaugeY = 37;
    const visibility = beaconVisibility();
    ctx.fillStyle = "#998562";
    ctx.font = "10px 'DM Mono', monospace";
    ctx.fillText("FOG FRONT", gaugeX, 26);
    ctx.fillStyle = "rgba(212, 199, 169, .15)";
    roundedRect(ctx, gaugeX, gaugeY, 190, 9, 5);
    ctx.fill();
    ctx.fillStyle = visibility < .3 ? "#e47764" : "#bda36d";
    roundedRect(ctx, gaugeX, gaugeY, 190 * gameState.fog, 9, 5);
    ctx.fill();
    ctx.fillStyle = visibility < .3 ? "#ee977d" : "#d7c6a2";
    ctx.fillText(Math.round(gameState.fog * 100) + "% DENSITY", gaugeX, 66);
    if (visibility < .3 && gameState.mode === STATE.PLAYING) {
      ctx.fillStyle = "#ee806d";
      ctx.fillText("VISIBILITY CRITICAL", gaugeX, 84);
    }

    const targetX = 700;
    ctx.fillStyle = "#998562";
    ctx.fillText("SEA LANE", targetX, 26);
    ctx.fillStyle = "rgba(212, 199, 169, .15)";
    roundedRect(ctx, targetX, 37, 155, 9, 5);
    ctx.fill();
    const maxProgress = levelConfig().targets.length * 1.5;
    const progress = gameState.lockProgress.reduce((sum, item) => sum + item, 0);
    ctx.fillStyle = "#80ccb0";
    roundedRect(ctx, targetX, 37, 155 * progress / maxProgress, 9, 5);
    ctx.fill();
    ctx.fillStyle = "#d7c6a2";
    ctx.fillText(levelConfig().targets.length === 1 ? "HOLD BEAM TO CHART LANE" : "CHART ALL RECEIVERS", targetX, 66);
    ctx.fillText("TIME  " + formatTime(Math.max(0, gameState.fogTime - gameState.elapsed)), targetX, 84);

    drawHudButton(1053, 26, 83, 43, "RESET", "R", "reset");
    drawHudButton(1145, 26, 95, 43, gameState.muted ? "SOUND OFF" : "SOUND ON", "M", "mute");
    ctx.fillStyle = "#99a6ac";
    ctx.font = "9px 'DM Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText("HARPOON  " + (config.snapping ? "1" : "∞"), 1238, 85);
    ctx.restore();
  }

  function drawHudButton(x, y, w, h, label, key, action) {
    gameState.ui[action] = { x, y, w, h };
    ctx.fillStyle = "rgba(25, 34, 47, .9)";
    ctx.strokeStyle = "rgba(203, 164, 103, .45)";
    ctx.lineWidth = 1;
    roundedRect(ctx, x, y, w, h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e4d3ad";
    ctx.font = "10px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, x + w / 2, y + 18);
    ctx.fillStyle = "#9d927c";
    ctx.font = "9px 'DM Mono', monospace";
    ctx.fillText("[" + key + "]", x + w / 2, y + 33);
  }

  function drawOnboarding() {
    if (gameState.level !== 0 || gameState.mode !== STATE.PLAYING) return;
    const node = levelConfig().nodes[0];
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "11px 'DM Mono', monospace";
    ctx.fillStyle = gameState.helpDone.rotate ? "rgba(229, 207, 166, .4)" : "#e5c992";
    ctx.fillText(gameState.helpDone.rotate ? "✓ DRAG TO ANGLE MIRROR" : "↗ DRAG TO ANGLE MIRROR", node.x, node.y - 67);
    ctx.fillStyle = gameState.helpDone.reel ? "rgba(229, 207, 166, .4)" : "#b9c4c0";
    ctx.fillText(gameState.helpDone.reel ? "✓ SCROLL / W-S TO REEL" : "SCROLL / W-S TO REEL", node.x, node.y + 77);
    const target = levelConfig().targets[0];
    ctx.strokeStyle = "rgba(229, 201, 146, .25)";
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(target.x, target.y - 46);
    ctx.lineTo(target.x - 24, target.y - 91);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = gameState.helpDone.lock ? "rgba(229, 207, 166, .4)" : "#e5c992";
    ctx.fillText(gameState.helpDone.lock ? "✓ HOLD BEAM TO CHART LANE" : "HOLD BEAM TO CHART LANE", target.x - 20, target.y - 98);
    ctx.restore();
  }

  function drawMenuOverlay() {
    ctx.fillStyle = "rgba(5, 10, 19, .45)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const panel = { x: 345, y: 170, w: 590, h: 400 };
    drawPanel(panel.x, panel.y, panel.w, panel.h);
    ctx.textAlign = "center";
    ctx.fillStyle = "#d4b277";
    ctx.font = "11px 'DM Mono', monospace";
    ctx.fillText("A SKYBOUND OPTICAL EXPEDITION", WIDTH / 2, 220);
    ctx.fillStyle = "#f4e8d0";
    ctx.font = "800 46px Manrope, sans-serif";
    ctx.fillText("Harpoon Sextant", WIDTH / 2, 279);
    ctx.fillStyle = "#abb8bc";
    ctx.font = "15px Manrope, sans-serif";
    ctx.fillText("Chart a safe passage through the clouds before the fog rolls in.", WIDTH / 2, 317);
    ctx.fillText("Turn brass mirrors. Catch the beam. Find the beacon.", WIDTH / 2, 342);
    drawActionButton(WIDTH / 2 - 112, 390, 224, 54, "LAUNCH EXPEDITION", "launch");
    ctx.fillStyle = "#a9a58f";
    ctx.font = "11px 'DM Mono', monospace";
    ctx.fillText("DRAG  ANGLE MIRRORS     •     W / S  REEL     •     SHIFT  PRECISION", WIDTH / 2, 484);
    ctx.fillText("R  RESET     •     M  MUTE     •     RIGHT-CLICK  RE-TETHER", WIDTH / 2, 507);
  }

  function drawResultOverlay() {
    const complete = gameState.mode === STATE.LEVEL_COMPLETE || gameState.mode === STATE.WIN;
    ctx.fillStyle = "rgba(5, 10, 19, .54)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const panel = { x: 390, y: 190, w: 500, h: 345 };
    drawPanel(panel.x, panel.y, panel.w, panel.h);
    ctx.textAlign = "center";
    ctx.fillStyle = complete ? "#a4dbbe" : "#e99b81";
    ctx.font = "11px 'DM Mono', monospace";
    ctx.fillText(complete ? "OPTICAL LOCK CONFIRMED" : "EXPEDITION LOST", WIDTH / 2, 242);
    ctx.fillStyle = "#f4e8d0";
    ctx.font = "800 32px Manrope, sans-serif";
    ctx.fillText(complete ? (gameState.mode === STATE.WIN ? "The lanes are charted." : "Sector charted.") : "The sky has closed.", WIDTH / 2, 293);
    ctx.fillStyle = "#b2bec1";
    ctx.font = "14px Manrope, sans-serif";
    if (complete) {
      const remaining = Math.max(0, gameState.fogTime - gameState.elapsed);
      ctx.fillText("Visibility remaining: " + formatTime(remaining), WIDTH / 2, 335);
      ctx.fillText("Winch cables saved: " + cablesSaved(), WIDTH / 2, 359);
    } else {
      ctx.fillText(gameState.cause || "The target is obscured by fog.", WIDTH / 2, 345);
      ctx.fillText("Your sextants are ready for another attempt.", WIDTH / 2, 370);
    }
    const next = complete && gameState.mode !== STATE.WIN;
    drawActionButton(WIDTH / 2 - 118, 411, 236, 54, complete ? (next ? "NEXT SECTOR" : "PLAY AGAIN") : "RETRY EXPEDITION", next ? "next" : "retry");
    ctx.fillStyle = "#a9a58f";
    ctx.font = "11px 'DM Mono', monospace";
    ctx.fillText("[R] RETRY", WIDTH / 2, 495);
  }

  function drawPanel(x, y, w, h) {
    ctx.save();
    ctx.fillStyle = "rgba(14, 23, 36, .96)";
    ctx.strokeStyle = "rgba(207, 167, 103, .82)";
    ctx.lineWidth = 1.5;
    roundedRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(207, 167, 103, .25)";
    roundedRect(ctx, x + 8, y + 8, w - 16, h - 16, 8);
    ctx.stroke();
    for (const [cx, cy] of [[x + 17, y + 17], [x + w - 17, y + 17], [x + 17, y + h - 17], [x + w - 17, y + h - 17]]) {
      ctx.fillStyle = "#d1ad70";
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawActionButton(x, y, w, h, text, action) {
    gameState.ui[action] = { x, y, w, h };
    ctx.save();
    ctx.fillStyle = "rgba(194, 149, 80, .18)";
    ctx.strokeStyle = "#d0ad73";
    ctx.lineWidth = 1.5;
    roundedRect(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f0d7a7";
    ctx.font = "700 12px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(text, x + w / 2, y + 33);
    ctx.restore();
  }

  function drawToast() {
    if (gameState.mode !== STATE.PLAYING || gameState.level === 0) return;
    ctx.fillStyle = "rgba(10, 17, 28, .72)";
    roundedRect(ctx, 464, 112, 353, 28, 4);
    ctx.fill();
    ctx.fillStyle = "#bad4cd";
    ctx.font = "10px 'DM Mono', monospace";
    ctx.textAlign = "center";
    const message = gameState.level === 1
      ? "GALE REEFS  /  PRISMATIC SPLIT  /  TWO RECEIVERS"
      : gameState.level === 2
        ? "AURORA VAULT  /  THREE RECEIVERS  /  LOWER WINCH"
        : "STARFALL CROWN  /  FOUR RECEIVERS  /  DUAL PRISMS";
    ctx.fillText(message, 640, 130);
  }

  function render(time) {
    gameState.ui = {};
    ctx.save();
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
    if (gameState.shake > 0) {
      const intensity = gameState.shake;
      ctx.translate((Math.random() - .5) * intensity, (Math.random() - .5) * intensity);
    }
    drawBackdrop(time);
    drawRays();
    drawBeaconWaypoints();
    const config = levelConfig();
    config.shoals.forEach(shoal => shoal.draw(time));
    gameState.levels[gameState.level].pylons.forEach(pylon => pylon.draw(time));
    config.targets.forEach(target => target.draw(time, beaconVisibility()));
    config.nodes.forEach(node => node.draw());
    for (const spark of gameState.sparks) drawSpark(spark);
    drawHud();
    drawToast();
    drawOnboarding();
    if (gameState.mode === STATE.MENU) drawMenuOverlay();
    else if ([STATE.LEVEL_COMPLETE, STATE.WIN, STATE.LOSE].includes(gameState.mode)) drawResultOverlay();
    ctx.restore();
  }

  function drawSpark(spark) {
    ctx.save();
    ctx.globalAlpha = clamp(spark.life / .45, 0, 1);
    ctx.strokeStyle = spark.color;
    ctx.lineWidth = spark.size;
    ctx.beginPath();
    ctx.moveTo(spark.x, spark.y);
    ctx.lineTo(spark.x - spark.vx * .08, spark.y - spark.vy * .08);
    ctx.stroke();
    ctx.restore();
  }

  function update(dt) {
    if (gameState.mode === STATE.PLAYING) {
      gameState.elapsed += dt;
      const windStrength = gameState.level === 0 ? .4 : gameState.level === 1 ? 1.2 : gameState.level === 2 ? 1.55 : 1.75;
      gameState.wind = Math.sin(gameState.elapsed * .45) * windStrength + Math.sin(gameState.elapsed * 1.7) * .12;
      gameState.fog = clamp(gameState.elapsed / gameState.fogTime, 0, 1);
      const config = levelConfig();
      config.nodes.forEach(node => node.update(dt, gameState.elapsed, gameState.wind));
      config.shoals.forEach(shoal => shoal.update(gameState.elapsed));
      checkCableClips(config);
      castSightingRays();
      updateLocks(dt);
      if (beaconVisibility() <= .015 && gameState.mode === STATE.PLAYING) {
        gameState.mode = STATE.LOSE;
        gameState.cause = "Target obscured by fog";
      } else if (gameState.elapsed >= gameState.fogTime && gameState.mode === STATE.PLAYING) {
        gameState.mode = STATE.LOSE;
        gameState.cause = "The fog swallowed the beacon";
      }
    } else {
      levelConfig().nodes.forEach(node => node.update(dt, gameState.elapsed, 0));
      levelConfig().shoals.forEach(shoal => shoal.update(gameState.elapsed));
    }

    for (const p of gameState.particles) {
      if (p.dust) {
        p.x += p.vx * dt;
        p.y -= p.speed * dt;
        if (p.y < 110) p.y = HEIGHT;
        if (p.x < 0) p.x = WIDTH;
        if (p.x > WIDTH) p.x = 0;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        p.alpha = Math.max(0, p.life);
      }
    }
    gameState.particles = gameState.particles.filter(p => p.dust || p.life > 0);
    for (const s of gameState.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 70 * dt;
      s.life -= dt;
    }
    gameState.sparks = gameState.sparks.filter(s => s.life > 0);
    gameState.shake = Math.max(0, gameState.shake - dt * 20);
  }

  function castSightingRays() {
    const config = levelConfig();
    const emitter = { x: 124, y: 368 };
    const rays = [];
    const lit = new Set();
    const queue = [{ origin: emitter, direction: { x: 1, y: 0 }, bounces: 0, ignore: null }];
    while (queue.length && rays.length < 14) {
      const ray = queue.shift();
      if (ray.bounces > 6) continue;
      const hit = findNearestHit(ray.origin, ray.direction, config, ray.ignore);
      const end = hit ? hit.point : rayEnd(ray.origin, ray.direction);
      rays.push({ a: ray.origin, b: end, charted: gameState.mode === STATE.LEVEL_COMPLETE || gameState.mode === STATE.WIN });
      if (!hit) continue;
      if (hit.type === "target") {
        lit.add(hit.target.id);
        continue;
      }
      if (hit.type === "shoal") {
        if (gameState.lastHit !== hit.shoal.id || Math.random() < .04) {
          burst(hit.point.x, hit.point.y, 2, "#efc77a");
          gameState.lastHit = hit.shoal.id;
        }
        continue;
      }
      if (hit.type === "mirror") {
        const node = hit.node;
        const surface = { x: Math.cos(node.angle), y: Math.sin(node.angle) };
        const face = node.angle < 0 ? -1 : 1;
        const normal = { x: -surface.y * face, y: surface.x * face };
        const facing = dot(ray.direction, normal) < 0;
        if (!facing) continue;
        const reflected = normalize({
          x: ray.direction.x - 2 * dot(ray.direction, normal) * normal.x,
          y: ray.direction.y - 2 * dot(ray.direction, normal) * normal.y
        });
        const nextOrigin = { x: hit.point.x + reflected.x * 2, y: hit.point.y + reflected.y * 2 };
        if (node.prism) {
          const refracted = { x: ray.direction.x, y: ray.direction.y };
          queue.push({ origin: { x: hit.point.x + refracted.x * 2, y: hit.point.y + refracted.y * 2 }, direction: refracted, bounces: ray.bounces + 1, ignore: node });
        }
        queue.push({ origin: nextOrigin, direction: reflected, bounces: ray.bounces + 1, ignore: node });
      }
    }
    gameState.rays = rays;
    for (const target of config.targets) target.lit = lit.has(target.id);
  }

  function checkCableClips(config) {
    if (!config.snapping) return;
    for (const node of config.nodes) {
      if (node.snappedA || node.snappedB) continue;
      for (const shoal of config.shoals) {
        if (shoal.speed < .55) continue;
        const radius = Math.min(shoal.rx, shoal.ry) * .38;
        if (pointSegmentDistance(shoal, node.anchorA, node) < radius ||
            pointSegmentDistance(shoal, node, node.anchorB) < radius) {
          snapNode(node);
          break;
        }
      }
    }
  }

  function pointSegmentDistance(point, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy || 1;
    const t = clamp(((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared, 0, 1);
    return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy));
  }

  function findNearestHit(origin, direction, config, ignoreNode) {
    let nearest = null;
    const consider = (distance, value) => {
      if (distance > .01 && (!nearest || distance < nearest.distance)) nearest = Object.assign({ distance }, value);
    };

    for (const node of config.nodes) {
      if (node === ignoreNode) continue;
      const surface = { x: Math.cos(node.angle), y: Math.sin(node.angle) };
      const half = node.prism ? 34 : 31;
      const a = { x: node.x - surface.x * half, y: node.y - surface.y * half };
      const b = { x: node.x + surface.x * half, y: node.y + surface.y * half };
      const hit = raySegment(origin, direction, a, b);
      if (hit) consider(hit.distance, { type: "mirror", point: hit.point, node });
    }

    for (const shoal of config.shoals) {
      const distance = rayCircle(origin, direction, shoal, Math.max(shoal.rx * .82, shoal.ry * .88));
      if (distance !== null) consider(distance, { type: "shoal", point: { x: origin.x + direction.x * distance, y: origin.y + direction.y * distance }, shoal });
    }

    for (const target of config.targets) {
      const distance = rayCircle(origin, direction, target, target.radius);
      if (distance !== null) consider(distance, { type: "target", point: { x: origin.x + direction.x * distance, y: origin.y + direction.y * distance }, target });
    }
    return nearest;
  }

  function updateLocks(dt) {
    const config = levelConfig();
    config.targets.forEach((target, index) => {
      const previous = gameState.lockProgress[index] || 0;
      gameState.lockProgress[index] = target.lit ? Math.min(1.5, previous + dt) : Math.max(0, previous - dt * .7);
      target.progress = gameState.lockProgress[index];
      sound.lock(gameState.lockProgress[index]);
      if (target.lit && gameState.lockProgress[index] > .2) gameState.helpDone.lock = true;
    });
    if (gameState.lockProgress.length && gameState.lockProgress.every(value => value >= 1.5)) {
      gameState.mode = gameState.level === LEVEL_COUNT - 1 ? STATE.WIN : STATE.LEVEL_COMPLETE;
      gameState.rays.forEach(ray => ray.charted = true);
      sound.tone(390, .7, "sine", .09, 780);
      burst(1120, 360, 38, "#a9f4d0");
    }
  }

  function raySegment(origin, direction, a, b) {
    const sx = b.x - a.x;
    const sy = b.y - a.y;
    const denominator = cross(direction.x, direction.y, sx, sy);
    if (Math.abs(denominator) < 1e-8) return null;
    const ax = a.x - origin.x;
    const ay = a.y - origin.y;
    const t = cross(ax, ay, sx, sy) / denominator;
    const u = cross(ax, ay, direction.x, direction.y) / denominator;
    if (t <= .01 || u < 0 || u > 1) return null;
    return { distance: t, point: { x: origin.x + direction.x * t, y: origin.y + direction.y * t } };
  }

  function rayCircle(origin, direction, circle, radius) {
    const ox = origin.x - circle.x;
    const oy = origin.y - circle.y;
    const b = 2 * (ox * direction.x + oy * direction.y);
    const c = ox * ox + oy * oy - radius * radius;
    const discriminant = b * b - 4 * c;
    if (discriminant < 0) return null;
    const root = Math.sqrt(discriminant);
    const t1 = (-b - root) / 2;
    const t2 = (-b + root) / 2;
    return t1 > .01 ? t1 : t2 > .01 ? t2 : null;
  }

  function rayEnd(origin, direction) {
    const distances = [];
    if (direction.x > 0) distances.push((WIDTH - origin.x) / direction.x);
    if (direction.x < 0) distances.push((0 - origin.x) / direction.x);
    if (direction.y > 0) distances.push((HEIGHT - origin.y) / direction.y);
    if (direction.y < 0) distances.push((0 - origin.y) / direction.y);
    const distance = Math.min(...distances.filter(value => value > 0));
    return { x: origin.x + direction.x * distance, y: origin.y + direction.y * distance };
  }

  function snapNode(node) {
    if (!levelConfig().snapping) return;
    node.snappedA = true;
    node.snappedB = false;
    node.vx += (Math.random() - .5) * 170;
    node.vy -= 80;
    gameState.shake = 8;
    burst(node.x, node.y, 20, "#ff9a54");
    sound.snap();
  }

  function fireHarpoon(node, x, y) {
    if (!levelConfig().snapping || (!node.snappedA && !node.snappedB) || node.harpoon) return false;
    const pylons = gameState.levels[gameState.level].pylons;
    let nearest = null;
    let nearestDistance = 75;
    pylons.forEach((pylon, index) => {
      const distance = Math.hypot(x - pylon.x, y - (pylon.y - 4));
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = { pylon, anchor: { x: pylon.x, y: pylon.y - 4 }, side: node.snappedA ? "A" : "B" };
      }
    });
    if (!nearest) return false;
    node.harpoon = { pylon: nearest.pylon, anchor: nearest.anchor, side: nearest.side, progress: 0 };
    burst(node.x, node.y, 12, "#ffd27d");
    gameState.shake = 3;
    return true;
  }

  function burst(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 28 + Math.random() * 110;
      gameState.sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: .25 + Math.random() * .28,
        size: .7 + Math.random() * 1.5,
        color
      });
    }
  }

  function makeLevel(index) {
    const isGale = index === 1;
    const isAurora = index === 2;
    const isStarfall = index === 3;
    const pylonA = new Pylon(70, 368, "left");
    const pylonB = new Pylon(1210, 368, "right");
    const pylonTop = new Pylon(640, 170, "top");
    const pylonBottom = new Pylon(640, 570, "bottom");
    const nodes = isStarfall
      ? [
          new SextantNode({ id: 1, name: "Dawn Prism", anchorA: pylonA, anchorB: pylonB, t: .32, x: 435, y: 368, angle: .34, prism: true }),
          new SextantNode({ id: 2, name: "Dusk Prism", anchorA: pylonA, anchorB: pylonB, t: .64, x: 800, y: 368, angle: 2.8, prism: true }),
          new SextantNode({ id: 3, name: "Crown Mirror", anchorA: pylonTop, anchorB: pylonBottom, t: .42, x: 640, y: 338, angle: .18 }),
          new SextantNode({ id: 4, name: "North Mirror", anchorA: pylonTop, anchorB: pylonB, t: .35, x: 840, y: 239, angle: 2.55 }),
          new SextantNode({ id: 5, name: "South Mirror", anchorA: pylonA, anchorB: pylonBottom, t: .68, x: 458, y: 505, angle: .22 })
        ]
      : isAurora
      ? [
          new SextantNode({ id: 1, name: "Wayfinder", anchorA: pylonA, anchorB: pylonB, t: .32, x: 445, y: 368, angle: -.16 }),
          new SextantNode({ id: 2, name: "Aurora Prism", anchorA: pylonTop, anchorB: pylonB, t: .48, x: 900, y: 255, angle: .28, prism: true }),
          new SextantNode({ id: 3, name: "Lower Lookout", anchorA: pylonA, anchorB: pylonBottom, t: .68, x: 458, y: 510, angle: .18 }),
          new SextantNode({ id: 4, name: "Crosswind Mirror", anchorA: pylonTop, anchorB: pylonBottom, t: .5, x: 640, y: 370, angle: .15 })
        ]
      : isGale
      ? [
              new SextantNode({ id: 1, name: "Wayfinder", anchorA: pylonA, anchorB: pylonB, t: .34, x: 458, y: 368, angle: -.12 }),
              new SextantNode({ id: 2, name: "Prism", anchorA: pylonTop, anchorB: pylonB, t: .45, x: 897, y: 259, angle: .33, prism: true }),
              new SextantNode({ id: 3, name: "Lookout", anchorA: pylonA, anchorB: pylonB, t: .55, x: 697, y: 368, angle: .1 })
        ]
      : [
          new SextantNode({ id: 1, name: "Wayfinder", anchorA: pylonA, anchorB: pylonB, t: .34, x: 458, y: 368, angle: .16 }),
          new SextantNode({ id: 2, name: "Lookout", anchorA: pylonA, anchorB: pylonB, t: .7, x: 868, y: 368, angle: .12 })
        ];
    const targets = isStarfall
      ? [
          new TargetBeacon({ id: 1, x: 1120, y: 155, label: "DAWN RECEIVER" }),
          new TargetBeacon({ id: 2, x: 1120, y: 285, label: "NORTH RECEIVER" }),
          new TargetBeacon({ id: 3, x: 1120, y: 455, label: "DUSK RECEIVER" }),
          new TargetBeacon({ id: 4, x: 1120, y: 585, label: "CROWN RECEIVER" })
        ]
      : isAurora
      ? [
          new TargetBeacon({ id: 1, x: 1120, y: 185, label: "NORTH RECEIVER" }),
          new TargetBeacon({ id: 2, x: 1120, y: 365, label: "AURORA RECEIVER" }),
          new TargetBeacon({ id: 3, x: 1120, y: 545, label: "SOUTH RECEIVER" })
        ]
      : isGale
      ? [
          new TargetBeacon({ id: 1, x: 1120, y: 195, label: "NORTH RECEIVER" }),
          new TargetBeacon({ id: 2, x: 1120, y: 465, label: "SOUTH RECEIVER" })
        ]
      : [new TargetBeacon({ id: 1, x: 1120, y: 462, label: "SAFE LANE BEACON" })];
    const shoals = isStarfall
      ? [
          new Shoal({ id: 1, x: 590, y: 260, rx: 51, ry: 30, speed: .51, axis: "vertical", phase: .7, kind: "reef" }),
          new Shoal({ id: 2, x: 770, y: 480, rx: 58, ry: 35, speed: .49, axis: "horizontal", phase: 2.3 }),
          new Shoal({ id: 3, x: 360, y: 540, rx: 54, ry: 31, speed: .53, axis: "vertical", phase: 1.4, kind: "reef" }),
          new Shoal({ id: 4, x: 1000, y: 300, rx: 46, ry: 29, speed: .5, axis: "horizontal", phase: 2.9 }),
          new Shoal({ id: 5, x: 990, y: 570, rx: 48, ry: 31, speed: .52, axis: "vertical", phase: 1.1, kind: "reef" })
        ]
      : isAurora
      ? [
          new Shoal({ id: 1, x: 568, y: 285, rx: 50, ry: 31, speed: .52, axis: "vertical", phase: .8, kind: "reef" }),
          new Shoal({ id: 2, x: 740, y: 465, rx: 60, ry: 34, speed: .48, axis: "horizontal", phase: 2.1 }),
          new Shoal({ id: 3, x: 335, y: 535, rx: 54, ry: 30, speed: .53, axis: "vertical", phase: 1.5, kind: "reef" }),
          new Shoal({ id: 4, x: 1000, y: 270, rx: 45, ry: 29, speed: .49, axis: "horizontal", phase: 2.8 }),
          new Shoal({ id: 5, x: 970, y: 560, rx: 48, ry: 30, speed: .54, axis: "vertical", phase: 1.2, kind: "reef" })
        ]
      : isGale
      ? [
          new Shoal({ id: 1, x: 568, y: 500, rx: 46, ry: 31, speed: .57, axis: "vertical", phase: .8, kind: "reef" }),
          new Shoal({ id: 2, x: 893, y: 558, rx: 57, ry: 34, speed: .49, axis: "horizontal", phase: 2.1 }),
          new Shoal({ id: 3, x: 318, y: 554, rx: 54, ry: 30, speed: .63, axis: "vertical", phase: 1.5, kind: "reef" }),
          new Shoal({ id: 4, x: 1030, y: 588, rx: 42, ry: 27, speed: .55, axis: "horizontal", phase: 2.8 })
        ]
      : [
          new Shoal({ id: 1, x: 620, y: 535, rx: 47, ry: 27, speed: .43, axis: "vertical", phase: .4 }),
          new Shoal({ id: 2, x: 960, y: 236, rx: 49, ry: 28, speed: .39, axis: "vertical", phase: 2.4, kind: "reef" })
        ];
    return {
      title: isStarfall ? "The Starfall Crown" : isAurora ? "The Aurora Vault" : isGale ? "The Gale Reefs" : "Calm Cloud Docks",
      time: isStarfall ? 45 : isAurora ? 50 : isGale ? 45 : 60,
      snapping: isGale || isAurora || isStarfall,
      nodes, targets, shoals,
      pylons: isStarfall || isAurora ? [pylonA, pylonB, pylonTop, pylonBottom]
        : isGale ? [pylonA, pylonB, pylonTop] : [pylonA, pylonB]
    };
  }

  function levelConfig() {
    return gameState.levels[gameState.level];
  }

  function loadLevel(index, startPlaying) {
    gameState.level = clamp(index, 0, LEVEL_COUNT - 1);
    gameState.elapsed = 0;
    gameState.wind = 0;
    gameState.fog = 0;
    gameState.rays = [];
    gameState.particles = [];
    gameState.sparks = [];
    gameState.lockProgress = [];
    gameState.lastHit = null;
    gameState.cause = "";
    gameState.selected = null;
    gameState.dragging = false;
    gameState.helpDone = { rotate: false, reel: false, lock: false };
    gameState.levels[gameState.level] = makeLevel(gameState.level);
    gameState.fogTime = levelConfig().time;
    gameState.mode = startPlaying ? STATE.PLAYING : STATE.MENU;
  }

  function restart() {
    loadLevel(gameState.level, true);
    sound.click();
  }

  function beaconVisibility() {
    return clamp(1 - gameState.fog * 1.16, 0, 1);
  }

  function cablesSaved() {
    return levelConfig().nodes.reduce((total, node) => total + (node.snappedA || node.snappedB ? 0 : 2), 0);
  }

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * WIDTH / rect.width,
      y: (event.clientY - rect.top) * HEIGHT / rect.height
    };
  }

  function contains(box, point) {
    return box && point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;
  }

  function handleAction(action) {
    if (action === "launch") {
      loadLevel(0, true);
      sound.unlock();
      sound.click();
    } else if (action === "next") {
      loadLevel(gameState.level + 1, true);
      sound.click();
    } else if (action === "retry" || action === "reset") {
      restart();
    } else if (action === "mute") {
      sound.toggle();
      sound.click();
    } else if (action === "back") {
      gameState.mode = STATE.MENU;
    }
  }

  canvas.addEventListener("pointerdown", event => {
    event.preventDefault();
    sound.unlock();
    const point = pointerPosition(event);
    if (event.button === 2) {
      if (gameState.selected) fireHarpoon(gameState.selected, point.x, point.y);
      return;
    }
    if (spaceDown && gameState.selected) {
      fireHarpoon(gameState.selected, point.x, point.y);
      return;
    }
    if (gameState.mode !== STATE.PLAYING) {
      for (const action of ["launch", "next", "retry"]) {
        if (contains(gameState.ui[action], point)) {
          handleAction(action);
          return;
        }
      }
      return;
    }
    for (const action of ["reset", "mute"]) {
      if (contains(gameState.ui[action], point)) {
        handleAction(action);
        return;
      }
    }
    const nodes = levelConfig().nodes;
    const node = [...nodes].reverse().find(item => item.hitTest(point.x, point.y));
    if (node) {
      if (event.shiftKey && (node.snappedA || node.snappedB)) fireHarpoon(node, point.x, point.y);
      node.selected = true;
      if (gameState.selected && gameState.selected !== node) gameState.selected.selected = false;
      gameState.selected = node;
      gameState.dragging = true;
      gameState.precision = event.shiftKey;
      gameState.dragAngle = Math.atan2(point.y - node.y, point.x - node.x);
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener("pointermove", event => {
    if (!gameState.dragging || !gameState.selected) return;
    const point = pointerPosition(event);
    const angle = Math.atan2(point.y - gameState.selected.y, point.x - gameState.selected.x);
    const delta = normalizeAngle(angle - gameState.dragAngle);
    gameState.selected.angle += delta * (event.shiftKey ? .25 : 1);
    gameState.dragAngle = angle;
    gameState.precision = event.shiftKey;
    gameState.helpDone.rotate = true;
    sound.ratchet();
  });

  canvas.addEventListener("pointerup", () => {
    gameState.dragging = false;
    gameState.precision = false;
  });
  canvas.addEventListener("pointercancel", () => {
    gameState.dragging = false;
    gameState.precision = false;
  });
  canvas.addEventListener("contextmenu", event => event.preventDefault());
  canvas.addEventListener("wheel", event => {
    if (gameState.mode !== STATE.PLAYING || !gameState.selected) return;
    event.preventDefault();
    reelNode(gameState.selected, event.deltaY > 0 ? .018 : -.018);
  }, { passive: false });

  function reelNode(node, amount) {
    if (node.snappedA || node.snappedB) return;
    node.targetT = clamp(node.targetT + amount, .08, .92);
    gameState.helpDone.reel = true;
    sound.reel();
  }

  let spaceDown = false;
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if ([" ", "arrowup", "arrowdown"].includes(key)) event.preventDefault();
    if (event.code === "Space") spaceDown = true;
    if (key === "r") {
      if (gameState.mode === STATE.MENU) loadLevel(0, true);
      else restart();
      return;
    }
    if (key === "m") {
      sound.toggle();
      sound.click();
      return;
    }
    if (gameState.mode !== STATE.PLAYING) {
      if (key === "enter" && gameState.mode === STATE.MENU) handleAction("launch");
      if (key === "enter" && gameState.mode === STATE.LEVEL_COMPLETE) handleAction("next");
      if (key === "enter" && gameState.mode === STATE.WIN) handleAction("retry");
      return;
    }
    if (!gameState.selected) return;
    if (key === "w" || key === "arrowup") reelNode(gameState.selected, -.012);
    if (key === "s" || key === "arrowdown") reelNode(gameState.selected, .012);
  });

  window.addEventListener("keyup", event => {
    if (event.code === "Space") spaceDown = false;
  });

  canvas.addEventListener("pointermove", event => {
    const point = pointerPosition(event);
    gameState.mouseX = point.x;
    gameState.mouseY = point.y;
  });

  function populateAtmosphere() {
    for (let i = 0; i < 85; i++) {
      gameState.stars.push({
        x: Math.random() * WIDTH,
        y: Math.random() * 440,
        size: Math.random() * 1.5 + .4,
        speed: Math.random() * 1.8 + .2,
        phase: Math.random() * 6
      });
    }
    gameState.whales = [
      { x: 80, y: 245, size: 77, speed: 8, phase: .4 },
      { x: 680, y: 302, size: 52, speed: 5, phase: 1.8 },
      { x: 1000, y: 200, size: 92, speed: 3.8, phase: 2.8 }
    ];
    for (let i = 0; i < 28; i++) {
      gameState.particles.push({
        x: Math.random() * WIDTH,
        y: Math.random() * HEIGHT,
        vx: (Math.random() - .5) * 4,
        vy: -5 - Math.random() * 8,
        alpha: .16 + Math.random() * .24,
        size: .5 + Math.random() * 1,
        speed: 4 + Math.random() * 8,
        life: 10,
        dust: true
      });
    }
  }

  function formatTime(seconds) {
    const whole = Math.ceil(seconds);
    return String(Math.floor(whole / 60)).padStart(2, "0") + ":" + String(whole % 60).padStart(2, "0");
  }

  function roundedRect(target, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    target.beginPath();
    target.moveTo(x + radius, y);
    target.arcTo(x + w, y, x + w, y + h, radius);
    target.arcTo(x + w, y + h, x, y + h, radius);
    target.arcTo(x, y + h, x, y, radius);
    target.arcTo(x, y, x + w, y, radius);
    target.closePath();
  }

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function dot(a, b) { return a.x * b.x + a.y * b.y; }
  function cross(ax, ay, bx, by) { return ax * by - ay * bx; }
  function normalize(v) {
    const length = Math.hypot(v.x, v.y) || 1;
    return { x: v.x / length, y: v.y / length };
  }
  function normalizeAngle(angle) {
    while (angle > Math.PI) angle -= Math.PI * 2;
    while (angle < -Math.PI) angle += Math.PI * 2;
    return angle;
  }

  function frame(timestamp) {
    if (!frame.last) frame.last = timestamp;
    const delta = Math.min((timestamp - frame.last) / 1000, .1);
    frame.last = timestamp;
    frame.accumulator = (frame.accumulator || 0) + delta;
    while (frame.accumulator >= STEP) {
      update(STEP);
      frame.accumulator -= STEP;
    }
    render(timestamp / 1000);
    requestAnimationFrame(frame);
  }

  populateAtmosphere();
  loadLevel(0, false);
  requestAnimationFrame(frame);
})();
