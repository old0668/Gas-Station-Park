// Main Game Engine for 香菇頭公主跳蘑菇 (Princess Mushroom Jump - Halloween Edition)

(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const WORLD_W = 1200;
  const WORLD_H = 540;
  const GROUND_Y = 452;
  const GRAVITY = 2050;
  const MAX_HEARTS = 3;
  const THEME_IDS = ['rainbow', 'morning', 'night'];

  // DOM Elements
  const heartsRowEl = document.getElementById('heartsRow');
  const themeBadgeEl = document.getElementById('themeBadge');
  const scoreValEl = document.getElementById('scoreVal');
  const pinkCountEl = document.getElementById('pinkCount');
  const redCountEl = document.getElementById('redCount');
  const yellowCountEl = document.getElementById('yellowCount');
  const fullscreenToggleEl = document.getElementById('fullscreenToggle');
  const musicToggleEl = document.getElementById('musicToggle');
  const soundToggleEl = document.getElementById('soundToggle');
  const pauseToggleEl = document.getElementById('pauseToggle');
  const rotateHintEl = document.getElementById('rotateHint');
  const rotateCloseEl = document.getElementById('rotateClose');

  const startOverlay = document.getElementById('startOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const startBtn = document.getElementById('startBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const restartPauseBtn = document.getElementById('restartPauseBtn');
  const retryBtn = document.getElementById('retryBtn');
  const btnJump = document.getElementById('btnJump');

  const bestScoreStartEl = document.getElementById('bestScoreStart');
  const bestScoreOverEl = document.getElementById('bestScoreOver');
  const finalScoreEl = document.getElementById('finalScore');
  const finalPinkEl = document.getElementById('finalPink');
  const finalRedEl = document.getElementById('finalRed');
  const finalYellowEl = document.getElementById('finalYellow');

  const audio = new PrincessAudio();

  // Persistent High Score
  let bestScore = 0;
  try {
    bestScore = Number(localStorage.getItem('princess_mushroom_best') || 0);
  } catch (_) {
    bestScore = 0;
  }
  const updateBestDisplay = () => {
    bestScoreStartEl.textContent = `最高紀錄：${bestScore.toLocaleString()} 分`;
    bestScoreOverEl.textContent = `最高紀錄：${bestScore.toLocaleString()} 分`;
  };
  updateBestDisplay();

  // Pick a random Halloween sky theme (彩虹天空 / 早晨 / 黑夜)
  function pickRandomTheme(excludeId = null) {
    const pool = excludeId ? THEME_IDS.filter((id) => id !== excludeId) : THEME_IDS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // Game State
  let gameState = 'title'; // 'title' | 'playing' | 'paused' | 'gameover'
  let time = 0;
  let scrollX = 0;
  let runSpeed = 290;
  let score = 0;
  let pinkCaught = 0;
  let redCaught = 0;
  let yellowCaught = 0;
  let currentTheme = pickRandomTheme();
  let themeSwitchTimer = 18;
  let themeFlashAlpha = 0;
  let shakeTimer = 0;
  let bannerText = '';
  let bannerTimer = 0;

  // Princess State
  const princess = {
    x: 215,
    y: GROUND_Y,
    vy: 0,
    grounded: true,
    jumpsUsed: 0,
    maxJumps: 2,
    hearts: MAX_HEARTS,
    invulnTimer: 0,
    hurtTimer: 0,
  };

  // Entities
  let monsters = [];
  let balloons = [];
  let particles = [];
  let floatTexts = [];
  let tapRipples = [];
  let monsterSpawnTimer = 1.4;
  let balloonSpawnTimer = 0.8;

  // Build Hearts HUD
  function buildHearts() {
    heartsRowEl.innerHTML = '';
    for (let i = 0; i < MAX_HEARTS; i++) {
      const span = document.createElement('span');
      span.className = 'heart-icon';
      span.textContent = '💖';
      heartsRowEl.appendChild(span);
    }
  }
  buildHearts();

  function syncHud() {
    const icons = heartsRowEl.children;
    for (let i = 0; i < MAX_HEARTS; i++) {
      icons[i].classList.toggle('lost', i >= princess.hearts);
    }
    const themeObj = SKY_THEMES[currentTheme] || SKY_THEMES.rainbow;
    themeBadgeEl.textContent = themeObj.label;
    scoreValEl.textContent = score.toLocaleString();
    pinkCountEl.textContent = pinkCaught;
    redCountEl.textContent = redCaught;
    yellowCountEl.textContent = yellowCaught;
  }

  function showBanner(text, duration = 2.4) {
    bannerText = text;
    bannerTimer = duration;
  }

  function spawnParticles(x, y, colors, count = 14, speed = 220) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.85) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 3 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0.4 + Math.random() * 0.35,
        maxLife: 0.75,
      });
    }
  }

  function addFloatText(x, y, text, color = '#ffffff', size = 20) {
    floatTexts.push({
      x,
      y,
      text,
      color,
      size,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  // Start / Restart Game
  function startGame() {
    audio.init();
    audio.startBgm();
    gameState = 'playing';
    scrollX = 0;
    runSpeed = 290;
    score = 0;
    pinkCaught = 0;
    redCaught = 0;
    yellowCaught = 0;
    currentTheme = pickRandomTheme();
    themeSwitchTimer = 17 + Math.random() * 6;
    themeFlashAlpha = 0.3;
    shakeTimer = 0;

    princess.y = GROUND_Y;
    princess.vy = 0;
    princess.grounded = true;
    princess.jumpsUsed = 0;
    princess.hearts = MAX_HEARTS;
    princess.invulnTimer = 0;
    princess.hurtTimer = 0;

    monsters = [];
    balloons = [];
    particles = [];
    floatTexts = [];
    tapRipples = [];
    monsterSpawnTimer = 1.2;
    balloonSpawnTimer = 0.5;

    // Seed a couple of welcoming balloons ahead right away!
    spawnBalloon(WORLD_W * 0.65, 'pink', GROUND_Y - 165);
    spawnBalloon(WORLD_W * 0.88, 'red', GROUND_Y - 210);

    startOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    pauseToggleEl.textContent = '⏸';

    showBanner(`✨ ${SKY_THEMES[currentTheme].label} 出發！按空白鍵跳躍！ ✨`, 2.6);
    syncHud();
  }

  function togglePause() {
    if (gameState === 'playing') {
      gameState = 'paused';
      audio.stopBgm();
      pauseOverlay.classList.remove('hidden');
      pauseToggleEl.textContent = '▶';
    } else if (gameState === 'paused') {
      gameState = 'playing';
      audio.startBgm();
      pauseOverlay.classList.add('hidden');
      pauseToggleEl.textContent = '⏸';
    }
  }

  function triggerGameOver() {
    gameState = 'gameover';
    audio.stopBgm();
    audio.playGameOver();
    if (score > bestScore) {
      bestScore = score;
      try {
        localStorage.setItem('princess_mushroom_best', String(bestScore));
      } catch (_) {}
    }
    updateBestDisplay();
    finalScoreEl.textContent = score.toLocaleString();
    finalPinkEl.textContent = pinkCaught;
    finalRedEl.textContent = redCaught;
    finalYellowEl.textContent = yellowCaught;
    gameOverOverlay.classList.remove('hidden');
  }

  // Princess Jump (Space / Click / Button - supports crisp double jump!)
  function doJump() {
    if (gameState !== 'playing') return;
    if (princess.jumpsUsed < princess.maxJumps) {
      const isDouble = princess.jumpsUsed === 1;
      princess.vy = isDouble ? -665 : -775;
      princess.grounded = false;
      princess.jumpsUsed += 1;
      audio.playJump(isDouble);
      spawnParticles(
        princess.x,
        princess.y - 4,
        isDouble ? ['#ff99cc', '#ffe066', '#ffffff'] : ['#ffd9eb', '#ffffff'],
        isDouble ? 12 : 8,
        150
      );
    }
  }

  // Spawn Mushroom Monster (蘑菇人) or Pumpkin Monster (南瓜怪獸)
  function spawnMonster() {
    const isPumpkin = Math.random() < 0.48;
    const scale = isPumpkin ? (0.96 + Math.random() * 0.2) : (0.95 + Math.random() * 0.22);
    const monsterX = WORLD_W + 65;

    monsters.push({
      type: isPumpkin ? 'pumpkin' : 'mushroom',
      variant: Math.random() < 0.4 ? 'purple' : 'red',
      x: monsterX,
      y: GROUND_Y,
      scale,
      speedBonus: isPumpkin ? 28 : 14,
      seed: Math.random() * 10,
      passed: false,
    });

    // Often place a tempting balloon arc right above the monster!
    if (Math.random() < 0.58) {
      const roll = Math.random();
      const color = roll < 0.5 ? 'pink' : (roll < 0.82 ? 'red' : 'yellow');
      const arcY = color === 'yellow' ? GROUND_Y - 255 : (color === 'red' ? GROUND_Y - 210 : GROUND_Y - 170);
      spawnBalloon(monsterX + 10, color, arcY);
    }
  }

  // Spawn Overhead Colored Balloon (粉紅 +10 / 紅 +30 / 黃 +50)
  function spawnBalloon(customX = null, customColor = null, customY = null) {
    let color = customColor;
    if (!color) {
      const r = Math.random();
      if (r < 0.5) color = 'pink';      // +10
      else if (r < 0.82) color = 'red'; // +30
      else color = 'yellow';            // +50
    }

    let y = customY;
    if (y === null) {
      if (color === 'pink') {
        y = GROUND_Y - 145 - Math.random() * 55;
      } else if (color === 'red') {
        y = GROUND_Y - 185 - Math.random() * 70;
      } else {
        y = GROUND_Y - 235 - Math.random() * 75;
      }
    }

    balloons.push({
      x: customX !== null ? customX : WORLD_W + 45,
      y,
      color,
      seed: Math.random() * 10,
    });
  }

  function hurtPrincess() {
    if (princess.invulnTimer > 0 || gameState !== 'playing') return;
    princess.hearts = Math.max(0, princess.hearts - 1);
    princess.invulnTimer = 1.5;
    princess.hurtTimer = 0.45;
    shakeTimer = 0.28;

    audio.playBump();
    spawnParticles(princess.x, princess.y - 45, ['#ff7eb6', '#ff9233', '#ffffff'], 16, 230);
    addFloatText(princess.x, princess.y - 108, '哎呀！ -1 💖', '#ff6b81', 20);
    syncHud();

    if (princess.hearts <= 0) {
      triggerGameOver();
    }
  }

  // --- MAIN UPDATE LOOP ---
  function update(dt) {
    time += dt;

    if (gameState === 'title') {
      scrollX += 85 * dt;
      return;
    }

    if (gameState !== 'playing') return;

    // Gradual speed progression for exciting side-scrolling pace
    runSpeed = Math.min(460, runSpeed + 4.2 * dt);
    scrollX += runSpeed * dt;

    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);
    if (themeFlashAlpha > 0) themeFlashAlpha = Math.max(0, themeFlashAlpha - dt * 1.1);

    // Periodically switch to another random Halloween sky theme (彩虹天空 / 早晨 / 黑夜)
    themeSwitchTimer -= dt;
    if (themeSwitchTimer <= 0) {
      currentTheme = pickRandomTheme(currentTheme);
      themeSwitchTimer = 17 + Math.random() * 7;
      themeFlashAlpha = 0.45;
      audio.playThemeShift();
      showBanner(`✨ 天空變換！${SKY_THEMES[currentTheme].label} ✨`, 2.4);
      syncHud();
    }

    // Princess Jump & Gravity Physics
    princess.vy += GRAVITY * dt;
    princess.y += princess.vy * dt;
    if (princess.y >= GROUND_Y) {
      princess.y = GROUND_Y;
      princess.vy = 0;
      princess.grounded = true;
      princess.jumpsUsed = 0;
    }

    if (princess.invulnTimer > 0) princess.invulnTimer = Math.max(0, princess.invulnTimer - dt);
    if (princess.hurtTimer > 0) princess.hurtTimer = Math.max(0, princess.hurtTimer - dt);

    // Spawn Monsters (蘑菇人 & 南瓜怪獸) from right
    monsterSpawnTimer -= dt;
    if (monsterSpawnTimer <= 0) {
      spawnMonster();
      const speedFactor = (runSpeed - 290) / 170;
      const minGap = Math.max(1.02, 1.55 - speedFactor * 0.45);
      monsterSpawnTimer = minGap + Math.random() * 0.85;
    }

    // Spawn Overhead Balloons (粉紅 / 紅 / 黃)
    balloonSpawnTimer -= dt;
    if (balloonSpawnTimer <= 0 && balloons.length < 7) {
      spawnBalloon();
      balloonSpawnTimer = 1.05 + Math.random() * 0.9;
    }

    // Update Monsters & Collision
    for (let i = monsters.length - 1; i >= 0; i--) {
      const m = monsters[i];
      m.x -= (runSpeed + m.speedBonus) * dt;

      // Forgiving hitbox between princess and monster
      const pLeft = princess.x - 14;
      const pRight = princess.x + 14;
      const pTop = princess.y - 84;
      const pBottom = princess.y - 4;

      const mHalfW = (m.type === 'pumpkin' ? 22 : 20) * m.scale;
      const mHeight = (m.type === 'pumpkin' ? 54 : 58) * m.scale;
      const mLeft = m.x - mHalfW;
      const mRight = m.x + mHalfW;
      const mTop = m.y - mHeight;
      const mBottom = m.y;

      if (pRight > mLeft && pLeft < mRight && pBottom > mTop && pTop < mBottom) {
        hurtPrincess();
      }

      if (m.x < -90) {
        monsters.splice(i, 1);
      }
    }

    // Update Overhead Balloons & Collection!
    const princessCenterX = princess.x;
    const princessCenterY = princess.y - 54;
    for (let i = balloons.length - 1; i >= 0; i--) {
      const b = balloons[i];
      b.x -= (runSpeed * 0.92) * dt;

      const bobY = b.y + Math.sin(time * 4.2 + b.seed) * 7;
      const dx = b.x - princessCenterX;
      const dy = bobY - princessCenterY;
      // Generous friendly pickup ellipse around princess's head & body
      if (Math.abs(dx) < 38 && Math.abs(dy) < 58) {
        const cfg = BALLOON_TYPES[b.color];
        score += cfg.score;
        if (b.color === 'pink') pinkCaught += 1;
        else if (b.color === 'red') redCaught += 1;
        else yellowCaught += 1;

        audio.playBalloonPop(b.color);
        spawnParticles(b.x, bobY, [cfg.fill, cfg.highlight, '#ffffff'], 16, 230);
        addFloatText(b.x, bobY - 12, `+${cfg.score}分!`, b.color === 'yellow' ? '#ffe066' : cfg.highlight, b.color === 'yellow' ? 24 : 20);
        balloons.splice(i, 1);
        syncHud();
        continue;
      }

      if (b.x < -70) {
        balloons.splice(i, 1);
      }
    }

    // Update Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 460 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update Floating Texts
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 52 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    // Update Touch Tap Ripples
    for (let i = tapRipples.length - 1; i >= 0; i--) {
      const r = tapRipples[i];
      r.life -= dt;
      if (r.life <= 0) tapRipples.splice(i, 1);
    }
  }

  // --- MAIN RENDER LOOP ---
  function render() {
    ctx.save();

    if (shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * 14;
      const sy = (Math.random() - 0.5) * 14;
      ctx.translate(sx, sy);
    }

    // 1. Halloween Background (Rainbow Sky / Morning / Night)
    PrincessRenderer.drawHalloweenBackground(
      ctx,
      WORLD_W,
      WORLD_H,
      GROUND_Y,
      scrollX,
      time,
      currentTheme
    );

    // 2. Overhead Balloons (粉紅 / 紅 / 黃)
    for (const b of balloons) {
      PrincessRenderer.drawBalloon(ctx, b, time);
    }

    // 3. Monsters (蘑菇人 & 南瓜怪獸)
    for (const m of monsters) {
      if (m.type === 'pumpkin') {
        PrincessRenderer.drawPumpkinMonster(ctx, m, time);
      } else {
        PrincessRenderer.drawMushroomMonster(ctx, m, time);
      }
    }

    // 4. Mushroom-Bob Princess in Pink-White Striped Long Top & Long Pants!
    PrincessRenderer.drawPrincess(ctx, princess.x, princess.y, {
      time,
      grounded: princess.grounded,
      vy: princess.vy,
      invuln: princess.invulnTimer > 0,
      hurt: princess.hurtTimer > 0,
    });

    // 5. Confetti & Sparkle Particles
    ctx.save();
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Floating Score Popups
    ctx.save();
    for (const ft of floatTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `900 ${ft.size}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(30, 10, 46, 0.82)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();

    // 6.5 Tactile Touch Tap Ripples
    if (tapRipples.length > 0) {
      ctx.save();
      for (const r of tapRipples) {
        const progress = 1 - r.life / r.maxLife;
        const radius = 14 + progress * 46;
        ctx.globalAlpha = Math.max(0, 1 - progress) * 0.78;
        ctx.strokeStyle = '#ffb5d8';
        ctx.lineWidth = 3.5 * (1 - progress * 0.6);
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius * 0.6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Banner Toast (Sky theme transitions / Start)
    if (bannerTimer > 0 && bannerText) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, bannerTimer * 1.5);
      const y = 62;
      const grad = ctx.createLinearGradient(180, y, WORLD_W - 180, y);
      grad.addColorStop(0, 'rgba(35, 16, 56, 0)');
      grad.addColorStop(0.2, 'rgba(35, 16, 56, 0.82)');
      grad.addColorStop(0.8, 'rgba(35, 16, 56, 0.82)');
      grad.addColorStop(1, 'rgba(35, 16, 56, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(180, y - 22, WORLD_W - 360, 44);

      ctx.fillStyle = '#fff3d6';
      ctx.font = '900 21px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bannerText, WORLD_W / 2, y);
      ctx.restore();
    }

    // 8. Soft Sky Theme Change Shimmer
    if (themeFlashAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 240, 250, ${themeFlashAlpha})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();
    }

    ctx.restore();
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // --- CONTROLS ---
  function triggerJumpFeedback() {
    btnJump.classList.add('pressed');
    setTimeout(() => btnJump.classList.remove('pressed'), 120);
    doJump();
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (e.repeat) return;
      if (gameState === 'title' || gameState === 'gameover') {
        startGame();
      } else {
        triggerJumpFeedback();
      }
    } else if (e.code === 'Enter') {
      if (gameState === 'title' || gameState === 'gameover') {
        startGame();
      }
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (gameState === 'playing' || gameState === 'paused') {
        togglePause();
      }
    }
  });

  function addCanvasTapRipple(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / WORLD_W, rect.height / WORLD_H);
    const drawnW = WORLD_W * scale;
    const drawnH = WORLD_H * scale;
    const offX = rect.left + (rect.width - drawnW) / 2;
    const offY = rect.top + (rect.height - drawnH) / 2;
    const cx = (clientX - offX) / scale;
    const cy = (clientY - offY) / scale;
    if (cx >= 0 && cx <= WORLD_W && cy >= 0 && cy <= WORLD_H) {
      tapRipples.push({ x: cx, y: cy, life: 0.36, maxLife: 0.36 });
    }
  }

  btnJump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.init();
    triggerJumpFeedback();
  });

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.init();
    if (gameState === 'playing') {
      addCanvasTapRipple(e.clientX, e.clientY);
      triggerJumpFeedback();
    }
  });

  // Prevent accidental long-press context menu & iOS pinch zoom during play
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.stage-wrap, .control-bar, .hud-bar')) {
      e.preventDefault();
    }
  });
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // Unlock iPad/Android Web Audio on earliest touch interaction
  window.addEventListener('pointerdown', () => audio.init(), { once: true, passive: true });
  startBtn.addEventListener('pointerdown', () => audio.init(), { passive: true });
  retryBtn.addEventListener('pointerdown', () => audio.init(), { passive: true });

  // Auto-pause game & BGM when switching tablet apps or locking screen
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && gameState === 'playing') {
      togglePause();
    }
  });

  // Rotate hint dismiss
  if (rotateCloseEl && rotateHintEl) {
    rotateCloseEl.addEventListener('click', () => {
      rotateHintEl.classList.add('dismissed');
    });
  }

  // Fullscreen toggle for tablets (hide if unsupported by browser)
  const canFullscreen = Boolean(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  if (!canFullscreen && fullscreenToggleEl) {
    fullscreenToggleEl.style.display = 'none';
  } else if (fullscreenToggleEl) {
    fullscreenToggleEl.addEventListener('click', () => {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (!fsEl) {
        const req = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
        if (req) Promise.resolve(req.call(document.documentElement)).catch(() => {});
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) Promise.resolve(exit.call(document)).catch(() => {});
      }
    });
  }

  startBtn.addEventListener('click', startGame);
  retryBtn.addEventListener('click', startGame);
  resumeBtn.addEventListener('click', togglePause);
  restartPauseBtn.addEventListener('click', startGame);
  pauseToggleEl.addEventListener('click', togglePause);

  musicToggleEl.addEventListener('click', () => {
    const on = audio.toggleBgm();
    musicToggleEl.textContent = on ? '🎵' : '🔕';
    musicToggleEl.style.opacity = on ? '1' : '0.55';
  });

  soundToggleEl.addEventListener('click', () => {
    const on = audio.toggle();
    soundToggleEl.textContent = on ? '🔊' : '🔇';
  });

  syncHud();
})();
