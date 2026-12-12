/**
 * Visual entities, vector renderers, particles, and live K-line background.
 */

const LEEK_QUOTES = {
  normal: ["老師帶我飛!", "歐印啦!", "這次不一樣", "底部已現!", "我也要買!", "追高必勝!"],
  golden: ["百倍開滿!!", "財富自由!", "梭哈槓桿!", "All-in!"],
  diamond: ["我不賣不算賠", "價值投資!", "長期持有!", "死抱不放!"],
  diamondCracked: ["套牢了...", "再撐一下!", "攤平救我!"],
  fever: ["牛市來了!!", "全面漲停!!", "噴射起飛!!"],
  bomb: ["查水表!", "金管稽查!", "立刻停牌!", "舉手投降!"],
  shark: ["反手做空你!", "想割機構?", "空軍降臨!", "吞掉你的錢!"],
  ad: ["免費領飆股!", "點我加群!", "明天漲停!", "勝率99%!"],
  halt: ["觸發熔斷!", "暫停交易!", "跌停鎖死!", "拔掉4秒!"],
  lawsuit: ["學員集體提告!", "存證信函!", "收益打5折!", "法院見!"],
  teacher: ["我是祥老師!", "會員費5978!", "別砍我啊!!", "老師帶你飛?"]
};

const HAZARD_TYPES = new Set(["bomb", "shark", "ad", "halt", "lawsuit", "teacher"]);

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Live animated candlestick chart in the canvas background.
 */
class KlineBackground {
  constructor() {
    this.candles = [];
    this.maxCandles = 38;
    this.price = 100;
    this.timer = 0;
    this.pendingDelta = 0;
    this.seedInitial();
  }

  seedInitial() {
    this.candles = [];
    let p = 100;
    for (let i = 0; i < this.maxCandles; i++) {
      const delta = (Math.random() - 0.48) * 9;
      const open = p;
      const close = Math.max(40, Math.min(170, open + delta));
      const high = Math.max(open, close) + Math.random() * 6;
      const low = Math.min(open, close) - Math.random() * 6;
      this.candles.push({ open, close, high, low });
      p = close;
    }
    this.price = p;
  }

  nudge(delta) {
    this.pendingDelta += delta;
  }

  update(dt) {
    this.timer += dt;
    if (this.timer >= 0.42) {
      this.timer = 0;
      const drift = (Math.random() - 0.5) * 6 + this.pendingDelta;
      this.pendingDelta *= 0.25;
      const open = this.price;
      let close = open + drift;
      // Gently mean-revert so chart stays framed
      close += (100 - close) * 0.08;
      close = Math.max(30, Math.min(180, close));
      const high = Math.max(open, close) + Math.random() * 5;
      const low = Math.min(open, close) - Math.random() * 5;
      this.candles.push({ open, close, high, low });
      if (this.candles.length > this.maxCandles) {
        this.candles.shift();
      }
      this.price = close;
    }
  }

  draw(ctx, width, height, feverAlpha) {
    // Subtle financial grid
    ctx.save();
    ctx.strokeStyle = feverAlpha > 0
      ? `rgba(251, 146, 60, ${0.08 + feverAlpha * 0.1})`
      : "rgba(148, 163, 184, 0.06)";
    ctx.lineWidth = 1;

    const cols = 10;
    const rows = 6;
    for (let i = 1; i < cols; i++) {
      const x = (width / cols) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const y = (height / rows) * j;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Candlesticks (TW stock colors: Red = Up, Green = Down)
    const padX = 24;
    const step = (width - padX * 2) / this.maxCandles;
    const bodyW = Math.max(4, step * 0.52);

    const mapY = (val) => {
      const norm = (val - 20) / 170;
      return height * 0.88 - norm * (height * 0.68);
    };

    for (let i = 0; i < this.candles.length; i++) {
      const c = this.candles[i];
      const x = padX + i * step + step * 0.5;
      const isUp = c.close >= c.open;
      const color = isUp ? "rgba(244, 63, 94, 0.22)" : "rgba(34, 197, 94, 0.18)";
      const wickColor = isUp ? "rgba(244, 63, 94, 0.28)" : "rgba(34, 197, 94, 0.24)";

      const yHigh = mapY(c.high);
      const yLow = mapY(c.low);
      const yOpen = mapY(c.open);
      const yClose = mapY(c.close);

      ctx.strokeStyle = wickColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, yHigh);
      ctx.lineTo(x, yLow);
      ctx.stroke();

      ctx.fillStyle = color;
      const top = Math.min(yOpen, yClose);
      const h = Math.max(3, Math.abs(yClose - yOpen));
      ctx.fillRect(x - bodyW / 2, top, bodyW, h);
    }

    // Fever warm glow overlay
    if (feverAlpha > 0) {
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.55,
        width * 0.1,
        width * 0.5,
        height * 0.55,
        Math.max(width, height) * 0.72
      );
      grad.addColorStop(0, `rgba(245, 158, 11, ${0.14 * feverAlpha})`);
      grad.addColorStop(0.65, `rgba(225, 29, 72, ${0.18 * feverAlpha})`);
      grad.addColorStop(1, `rgba(225, 29, 72, ${0.28 * feverAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }
}

/**
 * Draw the expressive leek vector illustration (whole or sliced half).
 * part: "whole" | "top" | "bottom"
 */
function drawLeekVector(ctx, target, part = "whole") {
  const r = target.radius;
  const isGolden = target.type === "golden";
  const isDiamond = target.type === "diamond";
  const isFever = target.type === "fever";
  const cracked = target.cracked;

  ctx.save();

  if (part === "top") {
    ctx.beginPath();
    ctx.rect(-r * 2.2, -r * 2.5, r * 4.4, r * 2.5);
    ctx.clip();
  } else if (part === "bottom") {
    ctx.beginPath();
    ctx.rect(-r * 2.2, 0, r * 4.4, r * 2.6);
    ctx.clip();
  }

  // Aura glow for special leeks
  if (part === "whole" && (isGolden || isDiamond || isFever)) {
    const glowColor = isGolden
      ? "rgba(250, 204, 21, 0.34)"
      : isFever
      ? "rgba(251, 113, 133, 0.42)"
      : "rgba(192, 132, 252, 0.3)";
    const grad = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.65);
    grad.addColorStop(0, glowColor);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.fill();
  }

  // Palette by type
  let leafDark = "#15803d";
  let leafMid = "#22c55e";
  let leafBright = "#4ade80";
  let stalkColor = "#ecfdf5";
  let stalkShade = "#bbf7d0";

  if (isGolden) {
    leafDark = "#b45309";
    leafMid = "#f59e0b";
    leafBright = "#fef08a";
    stalkColor = "#fffbeb";
    stalkShade = "#fde68a";
  } else if (isDiamond) {
    leafDark = "#581c87";
    leafMid = "#9333ea";
    leafBright = "#d8b4fe";
    stalkColor = "#f5f3ff";
    stalkShade = "#ddd6fe";
  } else if (isFever) {
    leafDark = "#9f1239";
    leafMid = "#f43f5e";
    leafBright = "#fbbf24";
    stalkColor = "#fff1f2";
    stalkShade = "#fecdd3";
  }

  // Back leafy blades (3 playful sweeping leek leaves)
  ctx.fillStyle = leafDark;
  ctx.beginPath();
  ctx.moveTo(-r * 0.25, -r * 0.2);
  ctx.quadraticCurveTo(-r * 0.95, -r * 0.95, -r * 0.55, -r * 1.48);
  ctx.quadraticCurveTo(-r * 0.1, -r * 0.95, 0, -r * 0.25);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(r * 0.25, -r * 0.2);
  ctx.quadraticCurveTo(r * 0.95, -r * 0.95, r * 0.6, -r * 1.44);
  ctx.quadraticCurveTo(r * 0.1, -r * 0.92, 0, -r * 0.25);
  ctx.closePath();
  ctx.fill();

  // Center main tall leaf
  const leafGrad = ctx.createLinearGradient(0, -r * 1.55, 0, r * 0.3);
  leafGrad.addColorStop(0, leafBright);
  leafGrad.addColorStop(0.55, leafMid);
  leafGrad.addColorStop(1, leafDark);
  ctx.fillStyle = leafGrad;
  ctx.beginPath();
  ctx.moveTo(-r * 0.34, r * 0.1);
  ctx.quadraticCurveTo(-r * 0.38, -r * 0.85, 0, -r * 1.62);
  ctx.quadraticCurveTo(r * 0.38, -r * 0.85, r * 0.34, r * 0.1);
  ctx.closePath();
  ctx.fill();

  // White/pale leek stalk (chubby cute body)
  const stalkGrad = ctx.createLinearGradient(-r * 0.38, 0, r * 0.38, 0);
  stalkGrad.addColorStop(0, stalkShade);
  stalkGrad.addColorStop(0.45, stalkColor);
  stalkGrad.addColorStop(1, stalkShade);
  ctx.fillStyle = stalkGrad;
  ctx.beginPath();
  ctx.moveTo(-r * 0.34, -r * 0.18);
  ctx.quadraticCurveTo(-r * 0.44, r * 0.55, -r * 0.28, r * 0.95);
  ctx.quadraticCurveTo(0, r * 1.12, r * 0.28, r * 0.95);
  ctx.quadraticCurveTo(r * 0.44, r * 0.55, r * 0.34, -r * 0.18);
  ctx.closePath();
  ctx.fill();

  // Subtle green-to-white neck blend
  ctx.fillStyle = leafMid;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.16, r * 0.34, r * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny roots at bottom
  ctx.strokeStyle = "#d6d3d1";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * r * 0.08, r * 0.96);
    ctx.quadraticCurveTo(i * r * 0.13, r * 1.14, i * r * 0.18, r * 1.24);
    ctx.stroke();
  }

  // Expressive Meme Face on the stalk
  const faceY = r * 0.32;
  if (isGolden) {
    // Cool 100x sunglasses
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-r * 0.28, faceY - r * 0.12, r * 0.23, r * 0.15);
    ctx.fillRect(r * 0.05, faceY - r * 0.12, r * 0.23, r * 0.15);
    ctx.fillRect(-r * 0.05, faceY - r * 0.09, r * 0.1, r * 0.05);
    // Shine on glasses
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-r * 0.24, faceY - r * 0.09, r * 0.06, r * 0.04);
    ctx.fillRect(r * 0.09, faceY - r * 0.09, r * 0.06, r * 0.04);
    // Smug grin
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, faceY + r * 0.12, r * 0.13, 0.15, Math.PI - 0.15);
    ctx.stroke();
    // "100x" badge on leaf
    ctx.fillStyle = "#fef08a";
    ctx.font = `900 ${Math.round(r * 0.34)}px Consolas, monospace`;
    ctx.textAlign = "center";
    ctx.fillText("100x", 0, -r * 0.56);
  } else if (isDiamond) {
    // Headband
    ctx.fillStyle = cracked ? "#f43f5e" : "#38bdf8";
    ctx.fillRect(-r * 0.34, faceY - r * 0.26, r * 0.68, r * 0.12);
    // Diamond gem on headband
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.moveTo(0, faceY - r * 0.33);
    ctx.lineTo(r * 0.11, faceY - r * 0.2);
    ctx.lineTo(0, faceY - r * 0.08);
    ctx.lineTo(-r * 0.11, faceY - r * 0.2);
    ctx.closePath();
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#1e1b4b";
    if (cracked) {
      // Panicked spiral/wide eyes
      ctx.beginPath();
      ctx.arc(-r * 0.14, faceY + r * 0.04, r * 0.08, 0, Math.PI * 2);
      ctx.arc(r * 0.14, faceY + r * 0.04, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-r * 0.14, faceY + r * 0.04, r * 0.03, 0, Math.PI * 2);
      ctx.arc(r * 0.14, faceY + r * 0.04, r * 0.03, 0, Math.PI * 2);
      ctx.fill();
      // Wavy nervous mouth
      ctx.strokeStyle = "#1e1b4b";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, faceY + r * 0.27, r * 0.1, Math.PI + 0.3, -0.3);
      ctx.stroke();
    } else {
      // Determined eyebrows
      ctx.beginPath();
      ctx.arc(-r * 0.14, faceY + r * 0.04, r * 0.065, 0, Math.PI * 2);
      ctx.arc(r * 0.14, faceY + r * 0.04, r * 0.065, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1e1b4b";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.23, faceY - r * 0.05);
      ctx.lineTo(-r * 0.06, faceY - r * 0.01);
      ctx.moveTo(r * 0.23, faceY - r * 0.05);
      ctx.lineTo(r * 0.06, faceY - r * 0.01);
      ctx.stroke();
      // Firm straight mouth
      ctx.beginPath();
      ctx.moveTo(-r * 0.11, faceY + r * 0.21);
      ctx.lineTo(r * 0.11, faceY + r * 0.21);
      ctx.stroke();
    }

    // Shield ring if uncracked
    if (!cracked && part === "whole") {
      ctx.strokeStyle = "rgba(192, 132, 252, 0.85)";
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  } else if (isFever) {
    // Rocket flames & star eyes
    ctx.fillStyle = "#fbbf24";
    ctx.font = `900 ${Math.round(r * 0.38)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("★ ★", 0, faceY + r * 0.08);
    ctx.fillStyle = "#be123c";
    ctx.beginPath();
    ctx.arc(0, faceY + r * 0.22, r * 0.13, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `900 ${Math.round(r * 0.3)}px sans-serif`;
    ctx.fillText("BULL", 0, -r * 0.56);
  } else {
    // Classic starry-eyed retail leek
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-r * 0.14, faceY, r * 0.075, 0, Math.PI * 2);
    ctx.arc(r * 0.14, faceY, r * 0.075, 0, Math.PI * 2);
    ctx.fill();
    // Cute eye sparkles
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-r * 0.16, faceY - r * 0.025, r * 0.028, 0, Math.PI * 2);
    ctx.arc(r * 0.12, faceY - r * 0.025, r * 0.028, 0, Math.PI * 2);
    ctx.fill();
    // Blush cheeks
    ctx.fillStyle = "rgba(251, 113, 133, 0.45)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.23, faceY + r * 0.09, r * 0.06, r * 0.035, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.23, faceY + r * 0.09, r * 0.06, r * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();
    // Happy naive smile
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, faceY + r * 0.08, r * 0.11, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // Fresh cut highlight edge when sliced
  if (part !== "whole") {
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, 0);
    ctx.lineTo(r * 0.38, 0);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draw Regulatory Iron Fist / Bomb hazard.
 */
function drawBombVector(ctx, target, timeSec) {
  const r = target.radius;
  const pulse = 1 + Math.sin(timeSec * 14) * 0.07;

  ctx.save();
  ctx.scale(pulse, pulse);

  // Red danger aura
  const grad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.6);
  grad.addColorStop(0, "rgba(244, 63, 94, 0.55)");
  grad.addColorStop(0.65, "rgba(225, 29, 72, 0.2)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Spiky hazard octagon / seal
  ctx.fillStyle = "#1e1b2e";
  ctx.strokeStyle = "#f43f5e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  const spikes = 12;
  for (let i = 0; i < spikes * 2; i++) {
    const rad = i % 2 === 0 ? r * 1.06 : r * 0.86;
    const angle = (i * Math.PI) / spikes;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner red ring
  ctx.fillStyle = "#881337";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.fill();

  // Iron fist emoji / icon + label
  ctx.font = `${Math.round(r * 0.82)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("👊", 0, -r * 0.08);

  ctx.fillStyle = "#fecdd3";
  ctx.font = `900 ${Math.round(r * 0.34)}px "Noto Sans TC", sans-serif`;
  ctx.fillText("監管", 0, r * 0.52);

  ctx.restore();
}

/**
 * Draw Short-Selling Shark (🦈 做空大鱷: -15% profit + reset multiplier).
 */
function drawSharkVector(ctx, target, timeSec) {
  const r = target.radius;
  const pulse = 1 + Math.sin(timeSec * 11) * 0.05;

  ctx.save();
  ctx.scale(pulse, pulse);

  const grad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.55);
  grad.addColorStop(0, "rgba(14, 165, 233, 0.45)");
  grad.addColorStop(0.65, "rgba(30, 58, 138, 0.22)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
  ctx.fill();

  // Metallic serrated jaws shield
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Danger red inner rim
  ctx.strokeStyle = "#f43f5e";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = `${Math.round(r * 0.84)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🦈", 0, -r * 0.12);

  ctx.fillStyle = "#7dd3fc";
  ctx.font = `900 ${Math.round(r * 0.34)}px Consolas, "Noto Sans TC", sans-serif`;
  ctx.fillText("-15%", 0, r * 0.52);

  ctx.restore();
}

/**
 * Draw Scam Stock Spam Ad (📢 反指標彈窗廣告: blocks vision with popups).
 */
function drawAdVector(ctx, target, timeSec) {
  const r = target.radius;
  const flash = Math.sin(timeSec * 18) > 0;

  ctx.save();

  const grad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.5);
  grad.addColorStop(0, "rgba(236, 72, 153, 0.48)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Loud retro scam banner card
  const w = r * 1.88;
  const h = r * 1.48;
  ctx.fillStyle = flash ? "#facc15" : "#ec4899";
  ctx.strokeStyle = flash ? "#ec4899" : "#facc15";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 10);
  ctx.fill();
  ctx.stroke();

  // Fake tiny window titlebar
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.28, [6, 6, 0, 0]);
  ctx.fill();

  ctx.fillStyle = "#f43f5e";
  ctx.font = `900 ${Math.round(r * 0.24)}px Consolas, sans-serif`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText("×", w / 2 - 9, -h / 2 + h * 0.18);

  ctx.fillStyle = "#fef08a";
  ctx.textAlign = "left";
  ctx.fillText("AD", -w / 2 + 9, -h / 2 + h * 0.18);

  ctx.font = `${Math.round(r * 0.68)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("📢", 0, r * 0.02);

  ctx.fillStyle = "#0f172a";
  ctx.font = `900 ${Math.round(r * 0.31)}px "Noto Sans TC", sans-serif`;
  ctx.fillText("領飆股", 0, r * 0.5);

  ctx.restore();
}

/**
 * Draw Circuit Breaker Halt (❄️ 熔斷停牌: -4s time + brief frost freeze).
 */
function drawHaltVector(ctx, target, timeSec) {
  const r = target.radius;
  const spin = Math.sin(timeSec * 8) * 0.08;

  ctx.save();
  ctx.rotate(spin);

  const grad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.55);
  grad.addColorStop(0, "rgba(103, 232, 249, 0.52)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
  ctx.fill();

  // Icy hexagon crystal
  ctx.fillStyle = "#083344";
  ctx.strokeStyle = "#67e8f9";
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3 - Math.PI / 6;
    const px = Math.cos(angle) * r * 1.02;
    const py = Math.sin(angle) * r * 1.02;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.font = `${Math.round(r * 0.78)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("❄️", 0, -r * 0.1);

  ctx.fillStyle = "#cffafe";
  ctx.font = `900 ${Math.round(r * 0.34)}px Consolas, "Noto Sans TC", sans-serif`;
  ctx.fillText("-4秒", 0, r * 0.5);

  ctx.restore();
}

/**
 * Draw Class-Action Lawsuit Letter (📜 存證信函: 5s 0.5x earnings debuff).
 */
function drawLawsuitVector(ctx, target, timeSec) {
  const r = target.radius;
  const pulse = 1 + Math.sin(timeSec * 10) * 0.05;

  ctx.save();
  ctx.scale(pulse, pulse);

  const grad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.5);
  grad.addColorStop(0, "rgba(251, 146, 60, 0.45)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Parchment legal document with red wax seal border
  const w = r * 1.55;
  const h = r * 1.78;
  ctx.fillStyle = "#fef3c7";
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Red stamp strip at top
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(-w / 2 + 6, -h / 2 + 8, w - 12, r * 0.26);
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${Math.round(r * 0.22)}px "Noto Sans TC", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("存證信函", 0, -h / 2 + 8 + r * 0.13);

  ctx.font = `${Math.round(r * 0.68)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  ctx.fillText("📜", 0, r * 0.05);

  ctx.fillStyle = "#991b1b";
  ctx.font = `900 ${Math.round(r * 0.31)}px Consolas, "Noto Sans TC", sans-serif`;
  ctx.fillText("收益x0.5", 0, r * 0.58);

  ctx.restore();
}

/**
 * Draw Teacher Xiang (祥老師 — humanoid investment advisor in suit & red tie, -5978 pts).
 */
function drawTeacherVector(ctx, target, timeSec) {
  const r = target.radius;
  const pulse = 1 + Math.sin(timeSec * 12) * 0.05;

  ctx.save();
  ctx.scale(pulse, pulse);

  // Crimson-gold warning aura
  const grad = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 1.7);
  grad.addColorStop(0, "rgba(239, 68, 68, 0.52)");
  grad.addColorStop(0.6, "rgba(234, 179, 8, 0.24)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Circular portrait medallion frame
  ctx.fillStyle = "#1e1b2e";
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Clip character bust neatly inside inner medallion
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
  ctx.clip();

  // Studio TV backdrop gradient
  const bg = ctx.createLinearGradient(0, -r, 0, r);
  bg.addColorStop(0, "#312e81");
  bg.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = bg;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  // Suit shoulders (classic dark navy analyst suit)
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.moveTo(-r * 0.88, r * 1.02);
  ctx.quadraticCurveTo(-r * 0.78, r * 0.28, -r * 0.28, r * 0.22);
  ctx.lineTo(r * 0.28, r * 0.22);
  ctx.quadraticCurveTo(r * 0.78, r * 0.28, r * 0.88, r * 1.02);
  ctx.closePath();
  ctx.fill();

  // Suit lapels
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.moveTo(-r * 0.34, r * 0.22);
  ctx.lineTo(-r * 0.08, r * 0.72);
  ctx.lineTo(-r * 0.44, r * 0.54);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(r * 0.34, r * 0.22);
  ctx.lineTo(r * 0.08, r * 0.72);
  ctx.lineTo(r * 0.44, r * 0.54);
  ctx.closePath();
  ctx.fill();

  // White dress shirt V-neck
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.moveTo(-r * 0.24, r * 0.22);
  ctx.lineTo(0, r * 0.74);
  ctx.lineTo(r * 0.24, r * 0.22);
  ctx.closePath();
  ctx.fill();

  // Signature bright red investment-advisor tie
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.moveTo(-r * 0.08, r * 0.28);
  ctx.lineTo(r * 0.08, r * 0.28);
  ctx.lineTo(r * 0.11, r * 0.68);
  ctx.lineTo(0, r * 0.84);
  ctx.lineTo(-r * 0.11, r * 0.68);
  ctx.closePath();
  ctx.fill();
  // Tie knot
  ctx.fillStyle = "#b91c1c";
  ctx.fillRect(-r * 0.07, r * 0.24, r * 0.14, r * 0.1);

  // Neck
  ctx.fillStyle = "#f3c69f";
  ctx.fillRect(-r * 0.13, r * 0.08, r * 0.26, r * 0.2);

  // Ears
  ctx.fillStyle = "#eab68c";
  ctx.beginPath();
  ctx.arc(-r * 0.39, -r * 0.22, r * 0.09, 0, Math.PI * 2);
  ctx.arc(r * 0.39, -r * 0.22, r * 0.09, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = "#fbd3b0";
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.24, r * 0.38, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swept-back slicked hair (投顧西裝油頭)
  ctx.fillStyle = "#18181b";
  ctx.beginPath();
  ctx.moveTo(-r * 0.4, -r * 0.3);
  ctx.quadraticCurveTo(-r * 0.44, -r * 0.76, 0, -r * 0.74);
  ctx.quadraticCurveTo(r * 0.44, -r * 0.74, r * 0.4, -r * 0.3);
  ctx.quadraticCurveTo(r * 0.24, -r * 0.52, -r * 0.12, -r * 0.48);
  ctx.quadraticCurveTo(-r * 0.3, -r * 0.46, -r * 0.4, -r * 0.3);
  ctx.closePath();
  ctx.fill();
  // Hair highlight streak
  ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-r * 0.04, -r * 0.54, r * 0.18, Math.PI * 1.15, Math.PI * 1.75);
  ctx.stroke();

  // Eyebrows
  ctx.strokeStyle = "#18181b";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-r * 0.27, -r * 0.37);
  ctx.lineTo(-r * 0.07, -r * 0.34);
  ctx.moveTo(r * 0.27, -r * 0.37);
  ctx.lineTo(r * 0.07, -r * 0.34);
  ctx.stroke();

  // Rectangular glasses with slick shine
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.2;
  ctx.fillRect(-r * 0.3, -r * 0.3, r * 0.24, r * 0.15);
  ctx.strokeRect(-r * 0.3, -r * 0.3, r * 0.24, r * 0.15);
  ctx.fillRect(r * 0.06, -r * 0.3, r * 0.24, r * 0.15);
  ctx.strokeRect(r * 0.06, -r * 0.3, r * 0.24, r * 0.15);
  // Glasses bridge
  ctx.beginPath();
  ctx.moveTo(-r * 0.06, -r * 0.23);
  ctx.lineTo(r * 0.06, -r * 0.23);
  ctx.stroke();

  // Eyes behind glasses
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(-r * 0.18, -r * 0.22, r * 0.04, 0, Math.PI * 2);
  ctx.arc(r * 0.18, -r * 0.22, r * 0.04, 0, Math.PI * 2);
  ctx.fill();

  // Confident charismatic TV salesman smile
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -r * 0.04, r * 0.16, 0.1, Math.PI - 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny handheld pointer stick on right side
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r * 0.56, r * 0.62);
  ctx.lineTo(r * 0.84, r * 0.1);
  ctx.stroke();
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(r * 0.84, r * 0.1, r * 0.07, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Crisp bottom nameplate pill: "祥老師 -5978"
  const tagW = r * 2.15;
  const tagH = r * 0.54;
  ctx.fillStyle = "#dc2626";
  ctx.strokeStyle = "#fef08a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-tagW / 2, r * 0.62, tagW, tagH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fef08a";
  ctx.font = `900 ${Math.round(r * 0.31)}px "Noto Sans TC", Consolas, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("祥老師 -5978", 0, r * 0.62 + tagH / 2 + 0.5);

  ctx.restore();
}

/**
 * Draw floating meme speech tag above a target.
 */
function drawSpeechBubble(ctx, x, y, text, isDanger) {
  ctx.save();
  ctx.font = '700 12px "Noto Sans TC", sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 8;
  const w = metrics.width + padX * 2;
  const h = 22;

  ctx.fillStyle = isDanger ? "rgba(159, 18, 57, 0.9)" : "rgba(15, 23, 42, 0.82)";
  ctx.strokeStyle = isDanger ? "rgba(251, 113, 133, 0.75)" : "rgba(148, 163, 184, 0.35)";
  ctx.lineWidth = 1;

  const bx = x - w / 2;
  const by = y - h / 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isDanger ? "#ffe4e6" : "#f1f5f9";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

/**
 * Target entity launched into the air.
 */
class TargetEntity {
  constructor({ type, x, y, vx, vy, radius, rotSpeed }) {
    this.type = type; // "normal" | "golden" | "diamond" | "fever" | "bomb"
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.rotation = (Math.random() - 0.5) * 0.45;
    this.rotSpeed = rotSpeed;
    this.hp = type === "diamond" ? 2 : 1;
    this.cracked = false;
    this.hitCooldown = 0;
    this.alive = true;
    this.quote = randomFrom(LEEK_QUOTES[type] || LEEK_QUOTES.normal);
  }

  update(dt, gravity) {
    this.vy += gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += this.rotSpeed * dt;
    if (this.hitCooldown > 0) {
      this.hitCooldown -= dt;
    }
  }

  draw(ctx, timeSec) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    if (this.type === "bomb") {
      drawBombVector(ctx, this, timeSec);
    } else if (this.type === "shark") {
      drawSharkVector(ctx, this, timeSec);
    } else if (this.type === "ad") {
      drawAdVector(ctx, this, timeSec);
    } else if (this.type === "halt") {
      drawHaltVector(ctx, this, timeSec);
    } else if (this.type === "lawsuit") {
      drawLawsuitVector(ctx, this, timeSec);
    } else if (this.type === "teacher") {
      drawTeacherVector(ctx, this, timeSec);
    } else {
      drawLeekVector(ctx, this, "whole");
    }
    ctx.restore();

    // Upright meme speech bubble above target
    drawSpeechBubble(
      ctx,
      this.x,
      this.y - this.radius * 1.48,
      this.quote,
      HAZARD_TYPES.has(this.type)
    );
  }
}

/**
 * Sliced flying half after a successful cut.
 */
class SlicedHalf {
  constructor(target, part, sliceAngle) {
    this.type = target.type;
    this.radius = target.radius;
    this.cracked = target.cracked;
    this.part = part; // "top" | "bottom"
    this.x = target.x;
    this.y = target.y;
    const dir = part === "top" ? -1 : 1;
    const perpX = Math.cos(sliceAngle + Math.PI / 2) * dir;
    const perpY = Math.sin(sliceAngle + Math.PI / 2) * dir;
    this.vx = target.vx + perpX * 150 + (Math.random() - 0.5) * 60;
    this.vy = target.vy + perpY * 110 - (part === "top" ? 95 : 20);
    this.rotation = target.rotation;
    this.rotSpeed = dir * (4.5 + Math.random() * 3.5);
    this.alpha = 1;
  }

  update(dt, gravity) {
    this.vy += gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += this.rotSpeed * dt;
    this.alpha = Math.max(0, this.alpha - dt * 1.15);
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    drawLeekVector(ctx, this, this.part);
    ctx.restore();
  }
}

/**
 * Particles (leaf bits, gold coins, dollar bills, red sparks).
 */
class Particle {
  constructor({ x, y, vx, vy, size, color, life, shape = "circle", text = "" }) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.size = size;
    this.color = color;
    this.life = life;
    this.maxLife = life;
    this.shape = shape; // "circle" | "leaf" | "bill"
    this.text = text;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 9;
  }

  update(dt, gravity) {
    this.vy += gravity * 0.45 * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += this.rotSpeed * dt;
    this.life -= dt;
  }

  draw(ctx) {
    const t = Math.max(0, this.life / this.maxLife);
    ctx.save();
    ctx.globalAlpha = t;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    if (this.shape === "leaf") {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, this.size * 1.6, this.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.shape === "bill") {
      ctx.fillStyle = "#16a34a";
      ctx.strokeStyle = "#bbf7d0";
      ctx.lineWidth = 1.5;
      ctx.fillRect(-10, -6, 20, 12);
      ctx.strokeRect(-10, -6, 20, 12);
      ctx.fillStyle = "#fef08a";
      ctx.font = "900 10px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("$", 0, 0.5);
    } else {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, this.size * t, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

/**
 * Floating score & meme callout text.
 */
class FloatingText {
  constructor({ x, y, text, color = "#facc15", size = 24, life = 0.95 }) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.size = size;
    this.life = life;
    this.maxLife = life;
    this.vy = -78;
  }

  update(dt) {
    this.y += this.vy * dt;
    this.vy *= 0.95;
    this.life -= dt;
  }

  draw(ctx) {
    const t = Math.max(0, this.life / this.maxLife);
    const popScale = t > 0.8 ? 1 + (1 - t) * 1.6 : 1;
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 1.4);
    ctx.translate(this.x, this.y);
    ctx.scale(popScale, popScale);
    ctx.font = `900 ${this.size}px "Noto Sans TC", Consolas, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(4, 7, 14, 0.88)";
    ctx.strokeText(this.text, 0, 0);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, 0, 0);
    ctx.restore();
  }
}

window.KlineBackground = KlineBackground;
window.TargetEntity = TargetEntity;
window.SlicedHalf = SlicedHalf;
window.Particle = Particle;
window.FloatingText = FloatingText;
window.LEEK_QUOTES = LEEK_QUOTES;
window.HAZARD_TYPES = HAZARD_TYPES;
