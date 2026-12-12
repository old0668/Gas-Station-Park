/**
 * Main game loop, wave spawner, scythe slicing physics, combo engine, and UI binding.
 */
(() => {
  const GAME_DURATION = 60;
  const MAX_LIVES = 3;
  const STORAGE_KEY = "leek_reaper_best_score_v1";

  const TICKER_NEWS = [
    { tag: "快訊", text: "某財經名師高喊「這次絕對不一樣」，散戶進場意願暴增", trend: "+88%", up: true },
    { tag: "幣圈", text: "神秘富豪發了一張綠色蔬菜梗圖，韭菜幣 5 分鐘暴漲", trend: "+420%", up: true },
    { tag: "警訊", text: "金管會宣布啟動盤中不定期稽查，請各位莊家注意安全", trend: "稽查中", up: false },
    { tag: "社群", text: "LINE 飆股群人數突破十萬大關，群主正在挑選新跑車", trend: "+66%", up: true },
    { tag: "行情", text: "百倍合約多軍集體喊單「財富自由就在今晚」", trend: "100x", up: true },
    { tag: "分析", text: "資深鑽石手宣言：「只要我不賣，帳面虧損都是幻覺」", trend: "-45%", up: false }
  ];

  const COMBO_CALLOUTS = [
    "",
    "",
    "",
    "精準出貨！",
    "主力收割！",
    "割到見骨！",
    "華爾街天花板！"
  ];

  const SCAM_ADS = [
    {
      bar: "🔥 免費領飆股｜廣告",
      title: "明天 9:00 準時鎖漲停！",
      sub: "王牌老師私房籌碼流出，限量 30 名",
      cta: "立即加 LINE 領代碼"
    },
    {
      bar: "💎 VIP 財富密碼群",
      title: "勝率 99.8%！跟單一週換跑車",
      sub: "別再自己亂買了，主力親自帶你飛",
      cta: "免費入群（倒數 5 秒）"
    },
    {
      bar: "🚨 獨家內線快報",
      title: "這檔神秘飆股主力已吃貨 80%！",
      sub: "現在不進場，明天買不到",
      cta: "點我領取翻倍名單"
    },
    {
      bar: "📈 AI 量化必勝班",
      title: "手機點兩下，月領 50 萬被動收入",
      sub: "完全免費教學，絕不收費（才怪）",
      cta: "立刻預約名額"
    },
    {
      bar: "💰 幣圈百倍合約通知",
      title: "神秘大戶剛剛歐印這顆空氣幣！",
      sub: "專家預測今晚直接破前高 1000%",
      cta: "一鍵跟單梭哈"
    }
  ];

  // DOM References
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const tickerTrack = document.getElementById("ticker-track");
  const adSpamLayer = document.getElementById("ad-spam-layer");

  const hudEl = document.getElementById("hud");
  const profitCard = document.querySelector(".profit-card");
  const scoreEl = document.getElementById("hud-score");
  const multiplierCard = document.getElementById("multiplier-card");
  const multiplierEl = document.getElementById("hud-multiplier");
  const timerPill = document.getElementById("timer-pill");
  const timeEl = document.getElementById("hud-time");
  const feverBanner = document.getElementById("fever-banner");
  const lawsuitBanner = document.getElementById("lawsuit-banner");
  const livesEl = document.getElementById("hud-lives");
  const btnSliceMode = document.getElementById("btn-slice-mode");
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const btnMute = document.getElementById("btn-mute");

  const startOverlay = document.getElementById("start-overlay");
  const startBestEl = document.getElementById("start-best-score");
  const btnStart = document.getElementById("btn-start");
  const sliceModeRadios = document.querySelectorAll('input[name="sliceMode"]');

  const gameOverOverlay = document.getElementById("gameover-overlay");
  const reportBadge = document.getElementById("report-badge");
  const reportTitle = document.getElementById("report-title");
  const reportComment = document.getElementById("report-comment");
  const statScore = document.getElementById("stat-score");
  const statBest = document.getElementById("stat-best");
  const statLeeks = document.getElementById("stat-leeks");
  const statMaxCombo = document.getElementById("stat-max-combo");
  const statGolden = document.getElementById("stat-golden");
  const statBombs = document.getElementById("stat-bombs");
  const newRecordBanner = document.getElementById("new-record-banner");
  const btnRestart = document.getElementById("btn-restart");
  const btnBackMenu = document.getElementById("btn-back-menu");

  // Audio & Background
  const sound = new SoundEngine();
  const klineBg = new KlineBackground();

  // Viewport dimensions (CSS pixels)
  let viewW = window.innerWidth;
  let viewH = window.innerHeight - 36;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let isTouchInput = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

  // Game State
  let running = false;
  let sliceMode = "drag"; // "drag" | "hover"
  let timeLeft = GAME_DURATION;
  let score = 0;
  let bestScore = loadBestScore();
  let lives = MAX_LIVES;
  let streak = 0;
  let multiplier = 1.0;
  let feverTime = 0;
  let feverAlpha = 0;
  let lawsuitTime = 0;
  let freezeTime = 0;
  let hitStop = 0;
  let shakeTime = 0;
  let shakeMagnitude = 0;
  let screenFlash = 0;
  let screenFlashColor = "255, 255, 255";
  let adTimers = [];

  // Stats
  let leeksCut = 0;
  let goldenCut = 0;
  let bombsHit = 0;
  let maxMultiCut = 0;

  // Multi-slice combo burst tracker
  let burstCount = 0;
  let burstTimer = 0;
  let burstX = 0;
  let burstY = 0;

  // Spawner
  let spawnTimer = 0.6;
  let elapsed = 0;

  // Entities
  let targets = [];
  let halves = [];
  let particles = [];
  let floatTexts = [];
  let slashFlashes = [];

  // Multi-touch Pointers & Independent Scythe Trails
  // Map<pointerKey, { x, y, pointerType }>
  const activePointers = new Map();
  // Map<pointerKey, Array<{ x, y, age, isNewStroke }>>
  const trails = new Map();

  function triggerHaptic(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === "function") {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore on unsupported browsers
    }
  }

  function loadBestScore() {
    try {
      const saved = parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);
      return Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      return 0;
    }
  }

  function saveBestScore(val) {
    try {
      localStorage.setItem(STORAGE_KEY, String(val));
    } catch {
      // Ignore storage errors in private mode
    }
  }

  function formatMoney(val) {
    const sign = val < 0 ? "-" : "";
    return `${sign}$${Math.abs(Math.round(val)).toLocaleString("en-US")}`;
  }

  function initTicker() {
    const html = [...TICKER_NEWS, ...TICKER_NEWS]
      .map(
        (item) =>
          `<span class="ticker-item"><strong>[${item.tag}]</strong> ${item.text} <span class="${
            item.up ? "up" : "down"
          }">${item.trend}</span></span>`
      )
      .join("");
    tickerTrack.innerHTML = html;
  }

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    viewW = Math.max(320, rect.width);
    viewH = Math.max(320, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function syncSliceModeUI() {
    btnSliceMode.textContent = sliceMode === "drag" ? "🖱️ 按住滑動" : "✨ 自由揮舞";
    sliceModeRadios.forEach((r) => {
      r.checked = r.value === sliceMode;
    });
  }

  function getEffectiveMultiplier() {
    const feverFactor = feverTime > 0 ? 2 : 1;
    const lawsuitFactor = lawsuitTime > 0 ? 0.5 : 1;
    return multiplier * feverFactor * lawsuitFactor;
  }

  function clearAdPopups() {
    adTimers.forEach((id) => clearTimeout(id));
    adTimers = [];
    adSpamLayer.innerHTML = "";
  }

  function spawnAdPopups(count = 3) {
    // Cap total popups on screen so vision stays challenging but playable
    while (adSpamLayer.children.length > 4) {
      adSpamLayer.firstElementChild.remove();
    }

    const shuffled = [...SCAM_ADS].sort(() => Math.random() - 0.5);
    const isNarrow = viewW < 640;
    for (let i = 0; i < count; i++) {
      const ad = shuffled[i % shuffled.length];
      const el = document.createElement("div");
      el.className = "spam-popup";

      let leftPct;
      let topPct;
      if (isNarrow) {
        // Portrait phone: spread vertically across 3 rows and keep inside horizontal bounds
        leftPct = 6 + Math.random() * 22;
        topPct = 17 + i * 23 + (Math.random() * 6 - 3);
      } else {
        // Tablet / desktop: spread horizontally across 3 lanes
        const laneStart = 6 + i * 28;
        leftPct = Math.min(66, Math.max(4, laneStart + (Math.random() * 12 - 4)));
        topPct = 16 + Math.random() * 48;
      }
      const rot = (Math.random() - 0.5) * (isNarrow ? 9 : 14);

      el.style.left = `${leftPct}%`;
      el.style.top = `${topPct}%`;
      el.style.setProperty("--ad-rot", `${rot.toFixed(1)}deg`);

      el.innerHTML = `
        <div class="spam-popup-bar">
          <span>${ad.bar}</span>
          <span class="spam-popup-close">×</span>
        </div>
        <div class="spam-popup-body">
          <p class="spam-popup-title">${ad.title}</p>
          <p class="spam-popup-sub">${ad.sub}</p>
          <span class="spam-popup-cta">${ad.cta}</span>
        </div>
      `;

      adSpamLayer.appendChild(el);

      const fadeTimer = setTimeout(() => {
        el.classList.add("fade-out");
      }, 2250);
      const removeTimer = setTimeout(() => {
        el.remove();
      }, 2650);
      adTimers.push(fadeTimer, removeTimer);
    }
  }

  function updateHUD() {
    scoreEl.textContent = formatMoney(score);
    if (profitCard) {
      profitCard.classList.toggle("negative", score < 0);
    }
    const effectiveMult = getEffectiveMultiplier();
    multiplierEl.textContent = `x${effectiveMult.toFixed(1)}`;
    multiplierCard.classList.toggle("debuff", lawsuitTime > 0);
    multiplierCard.classList.toggle("hot", lawsuitTime <= 0 && (effectiveMult >= 2.0 || feverTime > 0));

    timeEl.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;
    timerPill.classList.toggle("urgent", timeLeft <= 10 && running);
    timerPill.classList.toggle("frozen", freezeTime > 0 && running);
    feverBanner.classList.toggle("hidden", feverTime <= 0);
    lawsuitBanner.classList.toggle("hidden", lawsuitTime <= 0);
    if (lawsuitTime > 0) {
      lawsuitBanner.textContent = `⚖️ 官司纏身 收益 x0.5 (${lawsuitTime.toFixed(1)}s)`;
    }

    const hearts = "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, MAX_LIVES - lives));
    livesEl.textContent = hearts;
  }

  function resetGame() {
    timeLeft = GAME_DURATION;
    score = 0;
    lives = MAX_LIVES;
    streak = 0;
    multiplier = 1.0;
    feverTime = 0;
    feverAlpha = 0;
    lawsuitTime = 0;
    freezeTime = 0;
    hitStop = 0;
    shakeTime = 0;
    shakeMagnitude = 0;
    screenFlash = 0;
    clearAdPopups();

    leeksCut = 0;
    goldenCut = 0;
    bombsHit = 0;
    maxMultiCut = 0;
    burstCount = 0;
    burstTimer = 0;

    spawnTimer = 0.45;
    elapsed = 0;

    targets = [];
    halves = [];
    particles = [];
    floatTexts = [];
    slashFlashes = [];
    activePointers.clear();
    trails.clear();

    klineBg.seedInitial();
    updateHUD();
  }

  function startGame() {
    sound.ensureContext();
    sound.playBell();
    resetGame();
    running = true;
    startOverlay.classList.add("hidden");
    gameOverOverlay.classList.add("hidden");
    hudEl.classList.remove("hidden");
    spawnWave(true);
  }

  function getTitleAndComment(finalScore, busted) {
    if (busted) {
      return {
        badge: "監管強制停牌",
        badgeClass: "danger",
        title: "🚔 喜提銀手鐲",
        comment: "割太張揚被金管會連夜查水表，下次記得躲開監管鐵拳！"
      };
    }
    if (finalScore < 0) {
      return {
        badge: "帳面嚴重虧損",
        badgeClass: "danger",
        title: "💸 倒賠交學費",
        comment: "沒割到韭菜還倒賠一屁股！下次千萬別砍到祥老師！"
      };
    }
    if (finalScore < 3000) {
      return {
        badge: "收盤結算單",
        badgeClass: "gold",
        title: "🌱 菜鳥帶單員",
        comment: "手速還有點生疏，小心明天反而被散戶反割喔！"
      };
    }
    if (finalScore < 9000) {
      return {
        badge: "收盤結算單",
        badgeClass: "gold",
        title: "📈 財富密碼群主",
        comment: "穩健割草、節奏不錯，群組學員對你深信不疑！"
      };
    }
    if (finalScore < 18000) {
      return {
        badge: "收盤結算單",
        badgeClass: "gold",
        title: "💰 華爾街割草機",
        comment: "刀法犀利、精準出貨，今天全市場的 K 線都聽你的！"
      };
    }
    if (finalScore < 30000) {
      return {
        badge: "傳奇戰績",
        badgeClass: "gold",
        title: "👑 傳奇主力大莊家",
        comment: "連割行雲流水，散戶邊哭邊喊「老師好準」！"
      };
    }
    return {
      badge: "神級戰績",
      badgeClass: "gold",
      title: "⚡ 鐮刀之神",
      comment: "生態毀滅級收割效率，建議直接發行自己的空氣幣！"
    };
  }

  function endGame(busted = false) {
    running = false;
    flushBurstCombo();
    clearAdPopups();
    sound.playBell();

    const isNewRecord = score > bestScore && score > 0;
    if (isNewRecord) {
      bestScore = score;
      saveBestScore(bestScore);
      startBestEl.textContent = formatMoney(bestScore);
    }

    const rank = getTitleAndComment(score, busted);
    reportBadge.textContent = rank.badge;
    reportBadge.className = `pill-tag ${rank.badgeClass}`;
    reportTitle.textContent = rank.title;
    reportComment.textContent = rank.comment;

    statScore.textContent = formatMoney(score);
    statBest.textContent = formatMoney(bestScore);
    statLeeks.textContent = `${leeksCut} 根`;
    statMaxCombo.textContent = `${maxMultiCut} 連割`;
    statGolden.textContent = `${goldenCut} 根`;
    statBombs.textContent = `${bombsHit} 次`;
    newRecordBanner.classList.toggle("hidden", !isNewRecord);

    hudEl.classList.add("hidden");
    gameOverOverlay.classList.remove("hidden");
  }

  // Physics helpers
  function getGravity() {
    return Math.max(720, viewH * 1.48);
  }

  function pickHazardType(progress) {
    const r = Math.random();
    if (progress < 0.17) {
      // Early game: Iron Fist + Spam Ad + Teacher Xiang
      if (r < 0.42) return "bomb";
      if (r < 0.72) return "ad";
      return "teacher";
    }
    if (progress < 0.42) {
      // Mid-early: Unlock Shark & Lawsuit
      if (r < 0.28) return "bomb";
      if (r < 0.48) return "shark";
      if (r < 0.65) return "ad";
      if (r < 0.80) return "lawsuit";
      return "teacher";
    }
    // Mid-to-late: All 6 hazards active including Circuit Breaker Halt & Teacher Xiang
    if (r < 0.21) return "bomb";
    if (r < 0.38) return "shark";
    if (r < 0.53) return "ad";
    if (r < 0.68) return "halt";
    if (r < 0.82) return "lawsuit";
    return "teacher";
  }

  function spawnOneTarget(forcedType = null) {
    const gravity = getGravity();
    const progress = elapsed / GAME_DURATION; // 0 -> 1
    let type = forcedType;

    if (!type) {
      const r = Math.random();
      if (feverTime > 0) {
        // Fever mode: NO hazards, lots of normal & golden leeks!
        if (r < 0.25) type = "golden";
        else if (r < 0.35) type = "diamond";
        else type = "normal";
      } else {
        const hazardChance = progress < 0.18 ? 0.14 : progress < 0.65 ? 0.24 : 0.29;
        const feverChance = 0.055;
        const goldenChance = 0.12;
        const diamondChance = progress < 0.15 ? 0.06 : 0.13;

        if (r < hazardChance) type = pickHazardType(progress);
        else if (r < hazardChance + feverChance) type = "fever";
        else if (r < hazardChance + feverChance + goldenChance) type = "golden";
        else if (r < hazardChance + feverChance + goldenChance + diamondChance) type = "diamond";
        else type = "normal";
      }
    }

    const minDim = Math.min(viewW, viewH);
    const isPortrait = viewH > viewW;
    const baseRadius = isTouchInput
      ? Math.max(35, Math.min(50, minDim * 0.088))
      : Math.max(30, Math.min(44, minDim * 0.062));
    const radius =
      type === "golden"
        ? baseRadius * 0.92
        : type === "diamond"
        ? baseRadius * 1.08
        : HAZARD_TYPES.has(type)
        ? baseRadius * 0.96
        : baseRadius;

    const marginX = isPortrait ? Math.max(52, viewW * 0.14) : Math.max(70, viewW * 0.12);
    const x = marginX + Math.random() * Math.max(40, viewW - marginX * 2);
    const y = viewH + radius + 16;

    // Aim apex between 60% and 84% of viewport height (staying safely below mobile HUD)
    const apexMin = isPortrait ? 0.56 : 0.62;
    const apexSpan = isPortrait ? 0.23 : 0.24;
    const apexRatio = type === "golden" ? apexMin + 0.14 + Math.random() * 0.08 : apexMin + Math.random() * apexSpan;
    const apexHeight = viewH * apexRatio;
    const vy = -Math.sqrt(2 * gravity * apexHeight);

    // Keep horizontal arc tighter on narrow portrait screens so targets stay inside viewport
    const centerBias = (viewW * 0.5 - x) * (isPortrait ? 0.38 + Math.random() * 0.2 : 0.28 + Math.random() * 0.25);
    const vxJitter = isPortrait ? Math.min(110, viewW * 0.18) : Math.min(220, viewW * 0.24);
    const vx = centerBias + (Math.random() - 0.5) * vxJitter;
    const rotSpeed = (Math.random() - 0.5) * 3.4;

    targets.push(new TargetEntity({ type, x, y, vx, vy, radius, rotSpeed }));
  }

  function spawnWave(isOpening = false) {
    if (isOpening) {
      spawnOneTarget("normal");
      spawnOneTarget("normal");
      spawnOneTarget("golden");
      return;
    }

    const progress = elapsed / GAME_DURATION;
    if (feverTime > 0) {
      const count = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        spawnOneTarget();
      }
      return;
    }

    const minCount = progress < 0.3 ? 2 : progress < 0.7 ? 3 : 4;
    const maxCount = progress < 0.3 ? 4 : progress < 0.7 ? 5 : 7;
    const count = minCount + Math.floor(Math.random() * (maxCount - minCount + 1));

    let hazardsInWave = 0;
    for (let i = 0; i < count; i++) {
      // Cap total hazards per wave to at most 2 so waves always feel fair
      if (hazardsInWave >= 2) {
        spawnOneTarget(Math.random() < 0.18 ? "golden" : "normal");
      } else {
        spawnOneTarget();
        if (HAZARD_TYPES.has(targets[targets.length - 1].type)) {
          hazardsInWave++;
        }
      }
    }
  }

  // Geometry: shortest distance from point (px, py) to segment (x1, y1)-(x2, y2)
  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function spawnSliceParticles(x, y, type) {
    const isGolden = type === "golden";
    const isDiamond = type === "diamond";
    const isFever = type === "fever";
    const isHazard = HAZARD_TYPES.has(type);

    const leafColor = isGolden
      ? "#facc15"
      : isDiamond
      ? "#c084fc"
      : isFever
      ? "#fb7185"
      : type === "shark"
      ? "#38bdf8"
      : type === "ad"
      ? "#ec4899"
      : type === "halt"
      ? "#67e8f9"
      : type === "lawsuit"
      ? "#f59e0b"
      : type === "teacher"
      ? "#ef4444"
      : type === "bomb"
      ? "#f43f5e"
      : "#4ade80";

    const count = isGolden || isFever || isHazard ? 20 : 13;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 110 + Math.random() * 290;
      const shape = isHazard
        ? "circle"
        : i % 4 === 0
        ? "bill"
        : i % 2 === 0
        ? "leaf"
        : "circle";

      particles.push(
        new Particle({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          size: 4 + Math.random() * 5,
          color: shape === "circle" && isGolden ? "#fef08a" : leafColor,
          life: 0.45 + Math.random() * 0.45,
          shape
        })
      );
    }
  }

  function flushBurstCombo() {
    if (burstCount >= 3) {
      maxMultiCut = Math.max(maxMultiCut, burstCount);
      const rawBonus = burstCount * 150;
      const bonus = Math.round(rawBonus * (lawsuitTime > 0 ? 0.5 : 1));
      score += bonus;
      const label = COMBO_CALLOUTS[Math.min(COMBO_CALLOUTS.length - 1, burstCount)];
      floatTexts.push(
        new FloatingText({
          x: Math.max(120, Math.min(viewW - 120, burstX)),
          y: Math.max(110, Math.min(viewH - 80, burstY - 24)),
          text: `⚡ ${burstCount} 連割！${label} +$${bonus}`,
          color: "#facc15",
          size: 27,
          life: 1.25
        })
      );
      sound.playComboFanfare(burstCount);
      triggerHaptic([14, 24, 18]);
      klineBg.nudge(12 + burstCount * 3);
      hitStop = Math.max(hitStop, 0.025);
    }
    burstCount = 0;
    burstTimer = 0;
  }

  function handleSliceHit(target, sliceAngle) {
    // 1. Regulatory Iron Fist (👊 監管鐵拳)
    if (target.type === "bomb") {
      target.alive = false;
      bombsHit += 1;
      lives -= 1;
      streak = 0;
      multiplier = 1.0;
      burstCount = 0;
      burstTimer = 0;
      if (score > 0) {
        score = Math.max(0, score - 500);
      }

      sound.playBomb();
      triggerHaptic([55, 35, 75]);
      spawnSliceParticles(target.x, target.y, "bomb");
      klineBg.nudge(-30);
      shakeTime = 0.35;
      shakeMagnitude = 16;
      screenFlash = 0.45;
      screenFlashColor = "244, 63, 94";

      floatTexts.push(
        new FloatingText({
          x: target.x,
          y: target.y,
          text: "👊 遭監管稽查! -$500",
          color: "#fb7185",
          size: 26,
          life: 1.15
        })
      );

      updateHUD();
      if (lives <= 0) {
        endGame(true);
      }
      return;
    }

    // 2. Short-Selling Shark (🦈 做空大鱷: -15% profit or min -$600 + reset multiplier)
    if (target.type === "shark") {
      target.alive = false;
      bombsHit += 1;
      streak = 0;
      multiplier = 1.0;
      burstCount = 0;
      burstTimer = 0;
      const loss = Math.max(600, Math.round(Math.max(0, score) * 0.15));
      const actualLoss = score > 0 ? Math.min(score, loss) : loss;
      score = score > 0 ? Math.max(0, score - loss) : score;

      sound.playSharkBite();
      triggerHaptic([45, 30, 50]);
      spawnSliceParticles(target.x, target.y, "shark");
      klineBg.nudge(-26);
      shakeTime = 0.3;
      shakeMagnitude = 14;
      screenFlash = 0.36;
      screenFlashColor = "56, 189, 248";

      floatTexts.push(
        new FloatingText({
          x: target.x,
          y: target.y,
          text: `🦈 被反手做空! -${formatMoney(actualLoss || loss)}`,
          color: "#7dd3fc",
          size: 26,
          life: 1.2
        })
      );
      updateHUD();
      return;
    }

    // 3. Scam Stock Spam Ad (📢 反指標彈窗廣告: -$200 + 3 popups blocking view)
    if (target.type === "ad") {
      target.alive = false;
      bombsHit += 1;
      if (score > 0) {
        score = Math.max(0, score - 200);
      }
      burstCount = 0;
      burstTimer = 0;

      sound.playAdPopup();
      triggerHaptic([25, 25, 25]);
      spawnSliceParticles(target.x, target.y, "ad");
      spawnAdPopups(3);
      klineBg.nudge(-10);
      shakeTime = 0.18;
      shakeMagnitude = 8;
      screenFlash = 0.25;
      screenFlashColor = "236, 72, 153";

      floatTexts.push(
        new FloatingText({
          x: target.x,
          y: target.y,
          text: "📢 飆股廣告糊臉! -$200",
          color: "#f472b6",
          size: 24,
          life: 1.1
        })
      );
      updateHUD();
      return;
    }

    // 4. Circuit Breaker Halt (❄️ 熔斷停牌: -4.0s remaining time + brief freeze)
    if (target.type === "halt") {
      target.alive = false;
      bombsHit += 1;
      timeLeft = Math.max(0, timeLeft - 4.0);
      freezeTime = 0.9;
      burstCount = 0;
      burstTimer = 0;

      sound.playCircuitHalt();
      triggerHaptic(65);
      spawnSliceParticles(target.x, target.y, "halt");
      klineBg.nudge(-22);
      shakeTime = 0.26;
      shakeMagnitude = 12;
      screenFlash = 0.38;
      screenFlashColor = "103, 232, 249";

      floatTexts.push(
        new FloatingText({
          x: target.x,
          y: target.y,
          text: "❄️ 觸發熔斷！時間 -4.0秒",
          color: "#67e8f9",
          size: 26,
          life: 1.25
        })
      );
      updateHUD();
      return;
    }

    // 5. Class-Action Lawsuit (📜 集體訴訟存證信函: 5s 0.5x earnings debuff)
    if (target.type === "lawsuit") {
      target.alive = false;
      bombsHit += 1;
      lawsuitTime = 5.0;
      burstCount = 0;
      burstTimer = 0;

      sound.playLawsuitGavel();
      triggerHaptic([35, 30, 35]);
      spawnSliceParticles(target.x, target.y, "lawsuit");
      klineBg.nudge(-18);
      shakeTime = 0.24;
      shakeMagnitude = 10;
      screenFlash = 0.32;
      screenFlashColor = "245, 158, 11";

      floatTexts.push(
        new FloatingText({
          x: target.x,
          y: target.y,
          text: "📜 存證信函！5秒收益打5折",
          color: "#fbbf24",
          size: 25,
          life: 1.25
        })
      );
      updateHUD();
      return;
    }

    // 6. Teacher Xiang (👨‍🏫 祥老師: heavy -5978 points penalty!)
    if (target.type === "teacher") {
      target.alive = false;
      bombsHit += 1;
      streak = 0;
      multiplier = 1.0;
      burstCount = 0;
      burstTimer = 0;
      score -= 5978;

      sound.playTeacherPenalty();
      triggerHaptic([60, 40, 60, 40, 90]);
      spawnSliceParticles(target.x, target.y, "teacher");
      klineBg.nudge(-40);
      shakeTime = 0.42;
      shakeMagnitude = 18;
      screenFlash = 0.48;
      screenFlashColor = "239, 68, 68";

      floatTexts.push(
        new FloatingText({
          x: Math.max(130, Math.min(viewW - 130, target.x)),
          y: target.y,
          text: "👨‍🏫 砍到祥老師！-$5,978",
          color: "#fef08a",
          size: 28,
          life: 1.45
        })
      );
      updateHUD();
      return;
    }

    // Diamond-hand leek requires 2 hits
    if (target.type === "diamond" && target.hp > 1) {
      target.hp -= 1;
      target.cracked = true;
      target.hitCooldown = 0.22;
      target.quote = randomFrom(LEEK_QUOTES.diamondCracked);
      target.vy = Math.min(target.vy, -240);
      target.rotSpeed *= -1.4;

      const chipReward = Math.round(150 * getEffectiveMultiplier());
      score += chipReward;
      sound.playDiamondCrack();
      spawnSliceParticles(target.x, target.y, "diamond");
      floatTexts.push(
        new FloatingText({
          x: target.x,
          y: target.y - 12,
          text: `💎 破防! +$${chipReward}`,
          color: "#d8b4fe",
          size: 22,
          life: 0.85
        })
      );
      updateHUD();
      return;
    }

    // Full harvest of a leek
    target.alive = false;
    leeksCut += 1;
    streak += 1;
    multiplier = Math.min(3.0, 1 + Math.floor(streak / 5) * 0.25);

    const isGolden = target.type === "golden";
    const isFever = target.type === "fever";
    if (isGolden) goldenCut += 1;

    let basePoints = 100;
    if (isGolden) basePoints = 500;
    else if (target.type === "diamond") basePoints = 400;
    else if (isFever) basePoints = 300;

    const earned = Math.round(basePoints * getEffectiveMultiplier());
    score += earned;

    // Register in current rapid swipe burst
    burstCount += 1;
    burstTimer = 0.22;
    burstX = target.x;
    burstY = target.y;

    // Spawn flying halves + slash flash + particles
    halves.push(new SlicedHalf(target, "top", sliceAngle));
    halves.push(new SlicedHalf(target, "bottom", sliceAngle));
    slashFlashes.push({
      x: target.x,
      y: target.y,
      angle: sliceAngle,
      len: target.radius * 3.1,
      life: 0.16,
      maxLife: 0.16,
      color: isGolden ? "#fef08a" : isFever ? "#fb7185" : "#4ade80"
    });
    spawnSliceParticles(target.x, target.y, target.type);

    klineBg.nudge(isGolden ? 16 : isFever ? 22 : 5);
    sound.playSlice(burstCount, isGolden);

    if (isGolden) {
      triggerHaptic(18);
      hitStop = Math.max(hitStop, 0.022);
      screenFlash = 0.22;
      screenFlashColor = "250, 204, 21";
      shakeTime = Math.max(shakeTime, 0.14);
      shakeMagnitude = Math.max(shakeMagnitude, 7);
    }

    if (isFever) {
      feverTime = 5.5;
      sound.playFeverStart();
      triggerHaptic([20, 20, 40]);
      screenFlash = 0.35;
      screenFlashColor = "251, 146, 60";
      shakeTime = 0.28;
      shakeMagnitude = 11;
      floatTexts.push(
        new FloatingText({
          x: viewW * 0.5,
          y: viewH * 0.34,
          text: "🚀 牛市狂歡 FEVER！雙倍收益 5 秒！",
          color: "#fbbf24",
          size: 30,
          life: 1.5
        })
      );
      // Immediately erupt a celebration wave
      spawnWave(false);
    }

    const color = isGolden
      ? "#facc15"
      : target.type === "diamond"
      ? "#d8b4fe"
      : isFever
      ? "#fb7185"
      : "#4ade80";

    floatTexts.push(
      new FloatingText({
        x: target.x,
        y: target.y,
        text: `+$${earned}`,
        color,
        size: isGolden ? 28 : 22,
        life: 0.85
      })
    );

    updateHUD();
  }

  function processBladeSegment(x1, y1, x2, y2, isTouchPointer = false) {
    if (!running) return;
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist < 3) return;

    if (dist > 24) {
      sound.playWhoosh(dist);
    }

    const sliceAngle = Math.atan2(y2 - y1, x2 - x1);
    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      if (!t.alive || t.hitCooldown > 0) continue;
      // Slightly generous hitbox for leeks (extra forgiving for finger tips), forgiving for hazards
      const hitRadius = HAZARD_TYPES.has(t.type)
        ? t.radius * (isTouchPointer ? 0.82 : 0.85)
        : t.radius * (isTouchPointer ? 1.28 : 1.18);
      if (distToSegment(t.x, t.y, x1, y1, x2, y2) <= hitRadius) {
        handleSliceHit(t, sliceAngle);
        if (!running) break;
      }
    }
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  function addTrailPoint(key, pt, isNewStroke = false) {
    let list = trails.get(key);
    if (!list) {
      list = [];
      trails.set(key, list);
    }
    list.push({ x: pt.x, y: pt.y, age: 0, isNewStroke });
    if (list.length > 24) {
      list.shift();
    }
  }

  // Prevent browser pull-to-refresh / pinch-zoom / elastic bounce on iOS & Android
  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (running) e.preventDefault();
    },
    { passive: false }
  );
  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (running) e.preventDefault();
    },
    { passive: false }
  );

  // Multi-touch Pointer event handlers (works smoothly for Phone, Tablet, Mouse, Stylus)
  canvas.addEventListener("pointerdown", (e) => {
    if (!running) return;
    if (e.pointerType === "touch") isTouchInput = true;
    sound.ensureContext();

    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer cannot be captured
    }

    const pt = getCanvasCoords(e);
    activePointers.set(e.pointerId, { x: pt.x, y: pt.y, pointerType: e.pointerType });
    addTrailPoint(e.pointerId, pt, true);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!running) return;
    const isTouch = e.pointerType === "touch";
    if (isTouch) isTouchInput = true;

    const pt = getCanvasCoords(e);

    // Active pressed pointer (supports unlimited simultaneous fingers!)
    if (activePointers.has(e.pointerId)) {
      const prev = activePointers.get(e.pointerId);
      processBladeSegment(prev.x, prev.y, pt.x, pt.y, isTouch);
      activePointers.set(e.pointerId, { x: pt.x, y: pt.y, pointerType: e.pointerType });
      addTrailPoint(e.pointerId, pt, false);
      return;
    }

    // Desktop hover-slice mode (mouse moving without pressing button)
    if (sliceMode === "hover" && !isTouch) {
      const hoverKey = "mouse-hover";
      const prev = activePointers.get(hoverKey);
      const isNewStroke = !prev;
      if (prev) {
        processBladeSegment(prev.x, prev.y, pt.x, pt.y, false);
      }
      activePointers.set(hoverKey, { x: pt.x, y: pt.y, pointerType: "mouse" });
      addTrailPoint(hoverKey, pt, isNewStroke);
    }
  });

  function stopPointer(e) {
    activePointers.delete(e.pointerId);
  }

  canvas.addEventListener("pointerup", stopPointer);
  canvas.addEventListener("pointercancel", stopPointer);
  canvas.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "touch") {
      activePointers.delete("mouse-hover");
    }
  });

  // UI Controls
  btnStart.addEventListener("click", startGame);
  btnRestart.addEventListener("click", startGame);
  btnBackMenu.addEventListener("click", () => {
    gameOverOverlay.classList.add("hidden");
    startOverlay.classList.remove("hidden");
  });

  sliceModeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.checked) {
        sliceMode = radio.value;
        syncSliceModeUI();
      }
    });
  });

  btnSliceMode.addEventListener("click", () => {
    sliceMode = sliceMode === "drag" ? "hover" : "drag";
    activePointers.delete("mouse-hover");
    syncSliceModeUI();
  });

  btnMute.addEventListener("click", () => {
    sound.setMuted(!sound.muted);
    btnMute.textContent = sound.muted ? "🔇" : "🔊";
  });

  // Optional Fullscreen toggle (shown on devices supporting Fullscreen API like Android/Tablet/Desktop)
  const canFullscreen =
    typeof document.documentElement.requestFullscreen === "function" &&
    document.fullscreenEnabled !== false;
  if (canFullscreen && btnFullscreen) {
    btnFullscreen.classList.remove("hidden");
    btnFullscreen.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });
    document.addEventListener("fullscreenchange", () => {
      btnFullscreen.textContent = document.fullscreenElement ? "🗗" : "⛶";
      setTimeout(resizeCanvas, 80);
    });
  }

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("orientationchange", () => setTimeout(resizeCanvas, 120));
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", resizeCanvas);
  }

  // Scythe blade trail renderer (renders every active finger trail independently)
  function drawBladeTrail() {
    if (trails.size === 0) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    trails.forEach((points) => {
      if (points.length < 2) return;
      for (let i = 1; i < points.length; i++) {
        const p0 = points[i - 1];
        const p1 = points[i];
        if (p1.isNewStroke) continue;
        const lifeRatio = 1 - p1.age / 0.16;
        if (lifeRatio <= 0) continue;

        const width = Math.max(1.5, (i / points.length) * (isTouchInput ? 16 : 14) * lifeRatio);
        // Outer golden-orange glow
        ctx.strokeStyle =
          feverTime > 0
            ? `rgba(251, 146, 60, ${0.65 * lifeRatio})`
            : `rgba(250, 204, 21, ${0.55 * lifeRatio})`;
        ctx.lineWidth = width + 7;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();

        // Razor white core
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * lifeRatio})`;
        ctx.lineWidth = Math.max(1.5, width * 0.48);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  function drawSlashFlashes() {
    ctx.save();
    for (let i = 0; i < slashFlashes.length; i++) {
      const s = slashFlashes[i];
      const t = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = t;
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      const halfLen = s.len * 0.5 * (1.2 - t * 0.2);

      ctx.strokeStyle = s.color;
      ctx.lineWidth = 8 * t;
      ctx.beginPath();
      ctx.moveTo(-halfLen, 0);
      ctx.lineTo(halfLen, 0);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3 * t;
      ctx.beginPath();
      ctx.moveTo(-halfLen * 0.85, 0);
      ctx.lineTo(halfLen * 0.85, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Main Animation Loop
  let lastFrame = performance.now();

  function tick(now) {
    const rawDt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const timeSec = now / 1000;

    // Brief hit-stop freeze for juicy impact, or icy slow-mo during circuit halt
    const timeScale = hitStop > 0 ? 0.15 : freezeTime > 0 ? 0.28 : 1;
    const dt = rawDt * timeScale;
    if (hitStop > 0) hitStop = Math.max(0, hitStop - rawDt);
    if (freezeTime > 0) freezeTime = Math.max(0, freezeTime - rawDt);

    // Update background K-line
    klineBg.update(dt);

    // Update multi-touch trail ages
    trails.forEach((points, key) => {
      for (let i = points.length - 1; i >= 0; i--) {
        points[i].age += rawDt;
        if (points[i].age >= 0.16) {
          points.splice(i, 1);
        }
      }
      if (points.length === 0 && !activePointers.has(key)) {
        trails.delete(key);
      }
    });

    if (running) {
      elapsed += rawDt;
      timeLeft -= rawDt;

      if (feverTime > 0) {
        feverTime = Math.max(0, feverTime - rawDt);
        feverAlpha = Math.min(1, feverAlpha + rawDt * 3.5);
      } else {
        feverAlpha = Math.max(0, feverAlpha - rawDt * 2.5);
      }

      if (lawsuitTime > 0) {
        lawsuitTime = Math.max(0, lawsuitTime - rawDt);
      }

      // Flush burst combo window
      if (burstTimer > 0) {
        burstTimer -= rawDt;
        if (burstTimer <= 0) {
          flushBurstCombo();
        }
      }

      // Wave spawning cadence speeds up over the 60s session
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnWave(false);
        const progress = elapsed / GAME_DURATION;
        if (feverTime > 0) {
          spawnTimer = 0.58;
        } else {
          const baseInterval = 1.65 - progress * 0.65;
          spawnTimer = Math.max(0.75, baseInterval + (Math.random() - 0.5) * 0.25);
        }
      }

      updateHUD();

      if (timeLeft <= 0) {
        timeLeft = 0;
        updateHUD();
        endGame(false);
      }
    }

    const gravity = getGravity();

    // Update active targets
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      t.update(dt, gravity);
      if (!t.alive || (t.y > viewH + t.radius * 3 && t.vy > 0)) {
        targets.splice(i, 1);
      }
    }

    // Update sliced halves
    for (let i = halves.length - 1; i >= 0; i--) {
      const h = halves[i];
      h.update(dt, gravity);
      if (h.alpha <= 0 || h.y > viewH + 140) {
        halves.splice(i, 1);
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update(dt, gravity);
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }

    // Update floating texts
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.update(rawDt);
      if (f.life <= 0) {
        floatTexts.splice(i, 1);
      }
    }

    // Update slash flashes
    for (let i = slashFlashes.length - 1; i >= 0; i--) {
      slashFlashes[i].life -= rawDt;
      if (slashFlashes[i].life <= 0) {
        slashFlashes.splice(i, 1);
      }
    }

    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - rawDt);
    if (screenFlash > 0) screenFlash = Math.max(0, screenFlash - rawDt * 1.8);

    // Render Frame
    ctx.clearRect(0, 0, viewW, viewH);

    ctx.save();
    if (shakeTime > 0) {
      const mag = shakeMagnitude * (shakeTime / 0.35);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    klineBg.draw(ctx, viewW, viewH, feverAlpha);

    for (let i = 0; i < halves.length; i++) halves[i].draw(ctx);
    for (let i = 0; i < targets.length; i++) targets[i].draw(ctx, timeSec);
    for (let i = 0; i < particles.length; i++) particles[i].draw(ctx);
    drawSlashFlashes();
    drawBladeTrail();
    for (let i = 0; i < floatTexts.length; i++) floatTexts[i].draw(ctx);

    if (freezeTime > 0) {
      const fAlpha = Math.min(1, freezeTime / 0.9);
      const frost = ctx.createRadialGradient(
        viewW * 0.5,
        viewH * 0.5,
        Math.min(viewW, viewH) * 0.25,
        viewW * 0.5,
        viewH * 0.5,
        Math.max(viewW, viewH) * 0.72
      );
      frost.addColorStop(0, "rgba(103, 232, 249, 0)");
      frost.addColorStop(1, `rgba(34, 211, 238, ${0.42 * fAlpha})`);
      ctx.fillStyle = frost;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    if (screenFlash > 0) {
      ctx.fillStyle = `rgba(${screenFlashColor}, ${screenFlash})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    ctx.restore();

    requestAnimationFrame(tick);
  }

  // Boot
  initTicker();
  resizeCanvas();
  startBestEl.textContent = formatMoney(bestScore);
  syncSliceModeUI();
  updateHUD();
  requestAnimationFrame(tick);
})();
