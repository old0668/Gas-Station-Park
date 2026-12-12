// Main Game Engine for 奧特曼：光之谷保衛戰 (Ultraman: Valley of Light)

(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // Logical game resolution
  const WORLD_W = 1200;
  const WORLD_H = 540;
  const GROUND_Y = 448;
  const GRAVITY = 2150;
  const MAX_HP = 5;
  const ULT_REQUIRED_KILLS = 10;

  // DOM Elements
  const hpPipsEl = document.getElementById('hpPips');
  const colorTimerEl = document.getElementById('colorTimer');
  const scoreValEl = document.getElementById('scoreVal');
  const killsValEl = document.getElementById('killsVal');
  const waveValEl = document.getElementById('waveVal');
  const ultCountEl = document.getElementById('ultCount');
  const ultBarFillEl = document.getElementById('ultBarFill');
  const ultReadyBannerEl = document.getElementById('ultReadyBanner');
  const fullscreenToggleEl = document.getElementById('fullscreenToggle');
  const soundToggleEl = document.getElementById('soundToggle');
  const pauseToggleEl = document.getElementById('pauseToggle');
  const rotateHintEl = document.getElementById('rotateHint');
  const rotateCloseEl = document.getElementById('rotateClose');

  const startOverlay = document.getElementById('startOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const startBtn = document.getElementById('startBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const restartFromPauseBtn = document.getElementById('restartFromPauseBtn');
  const retryBtn = document.getElementById('retryBtn');

  const bestScoreStartEl = document.getElementById('bestScoreStart');
  const bestScoreOverEl = document.getElementById('bestScoreOver');
  const finalScoreEl = document.getElementById('finalScore');
  const finalKillsEl = document.getElementById('finalKills');
  const finalWaveEl = document.getElementById('finalWave');
  const finalUltsEl = document.getElementById('finalUlts');

  const movePad = document.getElementById('movePad');
  const btnLeft = document.getElementById('btnLeft');
  const btnRight = document.getElementById('btnRight');
  const btnJump = document.getElementById('btnJump');
  const btnKick = document.getElementById('btnKick');
  const btnBeam = document.getElementById('btnBeam');
  const beamBtnKeyEl = document.getElementById('beamBtnKey');
  const btnSlugger = document.getElementById('btnSlugger');
  const btnUlt = document.getElementById('btnUlt');
  const ultBtnKeyEl = document.getElementById('ultBtnKey');
  const cdKickEl = document.getElementById('cdKick');
  const cdBeamEl = document.getElementById('cdBeam');
  const cdSluggerEl = document.getElementById('cdSlugger');

  const sound = new SoundEngine();

  // Persistent High Score
  let bestScore = 0;
  try {
    bestScore = Number(localStorage.getItem('ultraman_valley_best') || 0);
  } catch (_) {
    bestScore = 0;
  }
  const updateBestScoreDisplay = () => {
    bestScoreStartEl.textContent = `最高紀錄：${bestScore.toLocaleString()} 分`;
    bestScoreOverEl.textContent = `最高紀錄：${bestScore.toLocaleString()} 分`;
  };
  updateBestScoreDisplay();

  // Input state (combines desktop keyboard + multi-touch pointers cleanly)
  const keyInput = {
    left: false,
    right: false,
  };
  const movePointers = new Map(); // pointerId -> 'left' | 'right'
  const input = {
    left: false,
    right: false,
  };

  function syncMoveInput() {
    let touchLeft = false;
    let touchRight = false;
    for (const dir of movePointers.values()) {
      if (dir === 'left') touchLeft = true;
      if (dir === 'right') touchRight = true;
    }
    input.left = keyInput.left || touchLeft;
    input.right = keyInput.right || touchRight;
    btnLeft.classList.toggle('pressed', input.left);
    btnRight.classList.toggle('pressed', input.right);
  }

  function resetAllInputs() {
    keyInput.left = false;
    keyInput.right = false;
    movePointers.clear();
    syncMoveInput();
  }

  // Game State
  let gameState = 'title'; // 'title' | 'playing' | 'paused' | 'gameover'
  let time = 0;
  let scrollX = 0;
  let score = 0;
  let kills = 0;
  let wave = 1;
  let ultCharge = 0;
  let ultsUsed = 0;
  let shakeTime = 0;
  let shakeIntensity = 0;
  let damageFlash = 0;
  let bannerText = '';
  let bannerTimer = 0;
  let lowHpBeepTimer = 0;

  // Player (Ultraman)
  const player = {
    x: 220,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    grounded: true,
    hp: MAX_HP,
    invulnTimer: 0,
    pose: 'run',
    actionTimer: 0,
    kickCd: 0,
    kickMaxCd: 0.42,
    beamCd: 0,
    beamMaxCd: 5.0,
    sluggerCd: 0,
    sluggerMaxCd: 1.05,
    kickHitSet: new Set(),
    beamTickTimer: 0,
  };

  // Active Entities
  let monsters = [];
  let missiles = [];
  let sluggers = [];
  let particles = [];
  let floatTexts = [];
  let companions = [];
  let ultActiveTimer = 0;
  let spawnTimer = 1.2;

  // Build initial 5 HP Pips in HUD
  function buildHpPips() {
    hpPipsEl.innerHTML = '';
    for (let i = 0; i < MAX_HP; i++) {
      const pip = document.createElement('div');
      pip.className = 'hp-pip';
      hpPipsEl.appendChild(pip);
    }
  }
  buildHpPips();

  function syncHud() {
    // HP Pips & Color Timer
    const pips = hpPipsEl.children;
    for (let i = 0; i < MAX_HP; i++) {
      const pip = pips[i];
      pip.classList.remove('lost', 'low');
      if (i >= player.hp) {
        pip.classList.add('lost');
      } else if (player.hp <= 2) {
        pip.classList.add('low');
      }
    }

    colorTimerEl.classList.toggle('warning', player.hp > 0 && player.hp <= 2);
    colorTimerEl.classList.toggle('dead', player.hp <= 0);

    scoreValEl.textContent = score.toLocaleString();
    killsValEl.textContent = kills;
    waveValEl.textContent = wave;

    // Ultimate Gauge
    const clamped = Math.min(ultCharge, ULT_REQUIRED_KILLS);
    const pct = (clamped / ULT_REQUIRED_KILLS) * 100;
    const ready = clamped >= ULT_REQUIRED_KILLS && ultActiveTimer <= 0;

    ultCountEl.textContent = ready ? 'MAX! 就緒' : `${clamped} / ${ULT_REQUIRED_KILLS}`;
    ultBarFillEl.style.width = `${pct}%`;
    ultBarFillEl.classList.toggle('ready', ready);
    ultReadyBannerEl.classList.toggle('hidden', !ready || gameState !== 'playing');

    btnUlt.disabled = !ready;
    btnUlt.classList.toggle('ready', ready);
    ultBtnKeyEl.textContent = ready ? '按 0 呼叫!' : `${clamped}/${ULT_REQUIRED_KILLS} [鍵 0]`;
  }

  function showBanner(text, duration = 2.4) {
    bannerText = text;
    bannerTimer = duration;
  }

  function addShake(duration, intensity) {
    shakeTime = Math.max(shakeTime, duration);
    shakeIntensity = Math.max(shakeIntensity, intensity);
  }

  function spawnParticles(x, y, color, count = 14, speed = 220) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.85) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 2.5 + Math.random() * 4.5,
        color,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
      });
    }
  }

  function addFloatText(x, y, text, color = '#ffffff', size = 18) {
    floatTexts.push({
      x,
      y,
      text,
      color,
      size,
      life: 0.9,
      maxLife: 0.9,
    });
  }

  // Start or Reset Game
  function startGame() {
    sound.init();
    gameState = 'playing';
    scrollX = 0;
    score = 0;
    kills = 0;
    wave = 1;
    ultCharge = 0;
    ultsUsed = 0;
    shakeTime = 0;
    damageFlash = 0;
    lowHpBeepTimer = 0;

    player.x = 220;
    player.y = GROUND_Y;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    player.hp = MAX_HP;
    player.invulnTimer = 0;
    player.pose = 'run';
    player.actionTimer = 0;
    player.kickCd = 0;
    player.beamCd = 0;
    player.sluggerCd = 0;
    player.kickHitSet.clear();

    monsters = [];
    missiles = [];
    sluggers = [];
    particles = [];
    floatTexts = [];
    companions = [];
    ultActiveTimer = 0;
    spawnTimer = 1.05;

    startOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');

    cdKickEl.style.height = '0%';
    cdBeamEl.style.height = '0%';
    cdSluggerEl.style.height = '0%';
    btnBeam.classList.remove('cooling');
    beamBtnKeyEl.textContent = '數字鍵 3 (5秒)';

    showBanner('✨ 從光之谷出發！守護宇宙和平！ ✨', 2.8);
    syncHud();
  }

  function togglePause() {
    if (gameState === 'playing') {
      gameState = 'paused';
      pauseOverlay.classList.remove('hidden');
      pauseToggleEl.textContent = '▶';
      syncHud();
    } else if (gameState === 'paused') {
      gameState = 'playing';
      pauseOverlay.classList.add('hidden');
      pauseToggleEl.textContent = '⏸';
      syncHud();
    }
  }

  function triggerGameOver() {
    gameState = 'gameover';
    sound.playGameOver();
    if (score > bestScore) {
      bestScore = score;
      try {
        localStorage.setItem('ultraman_valley_best', String(bestScore));
      } catch (_) {}
    }
    updateBestScoreDisplay();
    finalScoreEl.textContent = score.toLocaleString();
    finalKillsEl.textContent = kills;
    finalWaveEl.textContent = wave;
    finalUltsEl.textContent = ultsUsed;
    gameOverOverlay.classList.remove('hidden');
    syncHud();
  }

  // --- PLAYER ACTIONS ---

  function doJump() {
    if (gameState !== 'playing') return;
    if (player.grounded) {
      player.vy = -785;
      player.grounded = false;
      if (player.actionTimer <= 0) {
        player.pose = 'jump';
      }
      sound.playJump();
      spawnParticles(player.x, GROUND_Y, '#7ef7ff', 10, 150);
    }
  }

  // Attack 1: 腳踢 (Ultra Kick)
  function doKick() {
    if (gameState !== 'playing') return;
    if (player.kickCd > 0) return;

    player.kickCd = player.kickMaxCd;
    player.pose = 'kick';
    player.actionTimer = 0.27;
    player.kickHitSet.clear();
    // Forward dash burst on kick
    player.x = Math.min(WORLD_W * 0.65, player.x + 26);

    sound.playKick();
    spawnParticles(player.x + 36, player.y - 36, '#ff9f43', 12, 200);
  }

  // Attack 3: 十字光波 (Spacium Beam - 5 second cooldown)
  function doBeam() {
    if (gameState !== 'playing') return;
    if (player.beamCd > 0) return;

    player.beamCd = player.beamMaxCd;
    player.pose = 'beam';
    player.actionTimer = 0.56;
    player.beamTickTimer = 0;

    sound.playSpaciumBeam();
    addShake(0.24, 5);
    spawnParticles(player.x + 28, player.y - 60, '#58f3ff', 18, 240);
  }

  // Attack 3: 頭頂飛鏢 (Head Boomerang / Eye Slugger)
  function doSlugger() {
    if (gameState !== 'playing') return;
    if (player.sluggerCd > 0 || sluggers.length > 0) return;

    player.sluggerCd = player.sluggerMaxCd;
    player.pose = 'slugger';
    player.actionTimer = 0.24;

    sluggers.push({
      x: player.x + 14,
      y: player.y - 96,
      startX: player.x + 14,
      vx: 760,
      vy: -95,
      returning: false,
      age: 0,
      hitCooldowns: new Map(),
    });

    sound.playSlugger();
    spawnParticles(player.x + 12, player.y - 96, '#aef8ff', 10, 160);
  }

  // Ultimate: 召喚 9 位不同造型的奧特曼同伴協助攻擊!
  function doUltimate() {
    if (gameState !== 'playing') return;
    if (ultCharge < ULT_REQUIRED_KILLS || ultActiveTimer > 0) return;

    ultCharge = 0;
    ultsUsed += 1;
    ultActiveTimer = 4.5;
    player.invulnTimer = Math.max(player.invulnTimer, 4.9);

    sound.playUltimateActivate();
    addShake(0.55, 10);
    showBanner('🌟 光之國全軍集結！9 位奧特曼同伴支援攻擊！ 🌟', 3.6);

    // Arrange all 9 distinct Ultramen in a clear 3x3 aerial & ground hero formation
    companions = COMPANION_ROSTER.map((style, idx) => {
      const col = idx % 3; // 0, 1, 2
      const row = Math.floor(idx / 3); // 0, 1, 2
      const targetX = 95 + col * 118 + (row === 1 ? 38 : 0);
      const targetY = 148 + row * 124;
      return {
        style,
        x: -140 - idx * 45,
        y: targetY - 50,
        targetX,
        targetY,
        phase: 'enter', // 'enter' | 'fire' | 'exit'
        timer: 0,
        beamActive: false,
        beamTick: 0,
      };
    });

    // Ensure there are alien monsters entering for the 9 Ultramen to blast dramatically
    if (monsters.length < 3) {
      for (let k = monsters.length; k < 3; k++) {
        spawnMonster();
        monsters[monsters.length - 1].x = WORLD_W - 60 - k * 115;
      }
    }

    // Celebration light burst
    for (let i = 0; i < 40; i++) {
      spawnParticles(160 + Math.random() * 240, 100 + Math.random() * 320, '#ffd447', 1, 260);
    }

    syncHud();
  }

  // --- MONSTER SPAWNING & DAMAGE ---

  function spawnMonster(forceGround = false) {
    const isFlying = !forceGround && Math.random() < 0.34;
    let type;
    if (isFlying) {
      type = wave >= 2 && Math.random() < 0.45 ? 'skyray' : 'skywing';
    } else {
      const groundTypes = ['baltan', 'gomora', 'zetton', 'mech'];
      const maxIndex = Math.min(groundTypes.length, 1 + Math.ceil(wave * 0.85));
      type = groundTypes[Math.floor(Math.random() * maxIndex)];
    }
    const cfg = MONSTER_TYPES[type];

    // Slight HP/speed scaling with wave
    const bonusHp = Math.floor((wave - 1) / 3);
    const speedScale = 1 + Math.min(0.45, (wave - 1) * 0.05);
    const baseY = isFlying ? (GROUND_Y - 115 - Math.random() * 110) : GROUND_Y;

    monsters.push({
      id: Math.random().toString(36).slice(2),
      type,
      isFlying,
      x: WORLD_W + 65,
      y: baseY,
      baseY,
      bobAmp: isFlying ? 18 + Math.random() * 14 : 0,
      bobFreq: isFlying ? 2.4 + Math.random() * 1.2 : 0,
      hp: cfg.maxHp + bonusHp,
      maxHp: cfg.maxHp + bonusHp,
      speed: cfg.speed * speedScale,
      score: cfg.score,
      scale: cfg.scale,
      seed: Math.random() * 10,
      state: 'walk', // ground: 'walk' | 'tail_windup' | 'tail_whip' | 'missile_windup'; flying: always glides, no attacks
      stateTimer: 0,
      attackCd: 1.1 + Math.random() * 1.1,
      hitFlash: 0,
      tailHitPlayer: false,
    });
  }

  function damageMonster(m, dmg, knockback = 0, source = 'normal') {
    if (m.hp <= 0) return;
    m.hp -= dmg;
    m.hitFlash = 0.14;
    if (knockback > 0) {
      m.x = Math.min(WORLD_W + 20, m.x + knockback);
    }

    spawnParticles(m.x - 16, m.y - 55, '#ffe066', 7, 190);
    addFloatText(m.x - 10, m.y - 95, `-${Math.round(dmg * 10) / 10}`, '#ffeb6b', 16);

    if (m.hp <= 0) {
      killMonster(m, source);
    } else {
      sound.playEnemyHit();
    }
  }

  function killMonster(m, source = 'normal') {
    sound.playEnemyExplode();
    addShake(0.18, 6);
    spawnParticles(m.x, m.y - 52, '#ff6b3d', 24, 300);
    spawnParticles(m.x, m.y - 52, '#ffe66d', 14, 210);

    kills += 1;
    score += m.score;
    addFloatText(m.x, m.y - 110, `+${m.score}`, '#58f3ff', 20);

    // Wave increases every 7 kills
    const newWave = 1 + Math.floor(kills / 7);
    if (newWave > wave) {
      wave = newWave;
      showBanner(`🔥 第 ${wave} 波外星怪獸軍團來襲！ 🔥`, 2.2);
    }

    // Charge Ultimate meter (10 alien monsters -> ready!)
    if (source !== 'ultimate' && ultActiveTimer <= 0 && ultCharge < ULT_REQUIRED_KILLS) {
      ultCharge += 1;
      if (ultCharge >= ULT_REQUIRED_KILLS) {
        sound.playUltimateReady();
        showBanner('🌟 累積10隻怪獸！按 [數字鍵 0] 呼叫 9 位奧特曼朋友合力攻擊！ 🌟', 3.0);
      }
    }

    syncHud();
  }

  function hurtPlayer(reasonText) {
    if (player.invulnTimer > 0 || gameState !== 'playing') return;

    player.hp = Math.max(0, player.hp - 1);
    player.invulnTimer = 1.45;
    player.pose = 'hurt';
    player.actionTimer = 0.28;
    damageFlash = 0.42;

    sound.playPlayerHurt();
    addShake(0.32, 11);
    spawnParticles(player.x, player.y - 50, '#ff3b57', 20, 260);
    addFloatText(player.x, player.y - 115, `${reasonText} (-1)`, '#ff4d6d', 20);

    syncHud();

    if (player.hp <= 0) {
      triggerGameOver();
    } else if (player.hp <= 2) {
      showBanner(`⚠️ 警告！彩色計時器閃爍！僅剩 ${player.hp} 次承受機會！`, 2.0);
    }
  }

  // --- MAIN UPDATE LOOP ---

  function update(dt) {
    time += dt;

    if (gameState === 'title') {
      // Gentle scenic scroll of 光之谷 behind the title modal
      scrollX += 65 * dt;
      return;
    }

    if (gameState !== 'playing') return;

    // World forward scroll
    const baseScrollSpeed = 165 + Math.min(80, (wave - 1) * 12);
    scrollX += baseScrollSpeed * dt;

    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (damageFlash > 0) damageFlash = Math.max(0, damageFlash - dt);
    if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);

    // Low HP Color Timer classic warning beep
    if (player.hp > 0 && player.hp <= 2) {
      lowHpBeepTimer -= dt;
      if (lowHpBeepTimer <= 0) {
        sound.playColorTimerBeep();
        lowHpBeepTimer = player.hp === 1 ? 1.15 : 1.75;
      }
    }

    // --- UPDATE PLAYER ---
    const moveSpeed = 330;
    player.vx = 0;
    if (input.left) player.vx -= moveSpeed;
    if (input.right) player.vx += moveSpeed;

    player.x += player.vx * dt;
    player.x = Math.max(70, Math.min(WORLD_W * 0.68, player.x));

    // Gravity & Jump physics
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;
    if (player.y >= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      player.grounded = true;
    }

    // Cooldowns & timers
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.kickCd > 0) player.kickCd = Math.max(0, player.kickCd - dt);
    if (player.beamCd > 0) player.beamCd = Math.max(0, player.beamCd - dt);
    if (player.sluggerCd > 0) player.sluggerCd = Math.max(0, player.sluggerCd - dt);

    if (player.actionTimer > 0) {
      player.actionTimer -= dt;
      if (player.actionTimer <= 0) {
        player.pose = player.grounded ? 'run' : 'jump';
      }
    } else {
      player.pose = player.grounded ? 'run' : 'jump';
    }

    // Update Cooldown button overlays
    cdKickEl.style.height = `${(player.kickCd / player.kickMaxCd) * 100}%`;
    cdBeamEl.style.height = `${(player.beamCd / player.beamMaxCd) * 100}%`;
    cdSluggerEl.style.height = `${(player.sluggerCd / player.sluggerMaxCd) * 100}%`;
    btnBeam.classList.toggle('cooling', player.beamCd > 0);
    beamBtnKeyEl.textContent = player.beamCd > 0
      ? `冷卻 ${player.beamCd.toFixed(1)}s`
      : '數字鍵 3 (5秒)';

    // Active Kick Hitbox
    if (player.pose === 'kick' && player.actionTimer > 0.04) {
      const kickBox = {
        x1: player.x + 5,
        x2: player.x + 92,
        y1: player.y - 78,
        y2: player.y + 4,
      };
      for (const m of monsters) {
        if (m.hp <= 0 || player.kickHitSet.has(m.id)) continue;
        if (m.x + 34 > kickBox.x1 && m.x - 36 < kickBox.x2 && m.y > kickBox.y1 && m.y - 96 < kickBox.y2) {
          player.kickHitSet.add(m.id);
          damageMonster(m, 2, 115, 'kick');
          addShake(0.12, 5);
        }
      }
      // Kick can also smash missiles right in front!
      for (let i = missiles.length - 1; i >= 0; i--) {
        const ms = missiles[i];
        if (ms.x > kickBox.x1 && ms.x < kickBox.x2 + 15 && ms.y > kickBox.y1 - 10 && ms.y < kickBox.y2) {
          destroyMissile(i);
        }
      }
    }

    // Active Spacium Beam (十字光波) Hitbox
    if (player.pose === 'beam' && player.actionTimer > 0.06) {
      const beamY = player.y - 60;
      const beamX1 = player.x + 24;
      const beamX2 = WORLD_W + 20;

      player.beamTickTimer -= dt;
      if (player.beamTickTimer <= 0) {
        player.beamTickTimer = 0.11;
        for (const m of monsters) {
          if (m.hp <= 0) continue;
          if (m.x + 35 > beamX1 && m.x - 35 < beamX2 && m.y > beamY - 38 && m.y - 105 < beamY + 38) {
            damageMonster(m, 1.15, 22, 'beam');
          }
        }
      }
      // Beam immediately vaporizes missiles in its lane!
      for (let i = missiles.length - 1; i >= 0; i--) {
        const ms = missiles[i];
        if (ms.x > beamX1 && ms.x < beamX2 && Math.abs(ms.y - beamY) < 42) {
          destroyMissile(i);
        }
      }
    }

    // --- UPDATE HEAD BOOMERANG SLUGGERS (頭頂飛鏢) ---
    for (let i = sluggers.length - 1; i >= 0; i--) {
      const s = sluggers[i];
      s.age += dt;
      if (!s.returning) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 260 * dt; // subtle slicing arc
        if (s.x > Math.min(WORLD_W - 40, s.startX + 540) || s.age > 0.72) {
          s.returning = true;
        }
      } else {
        // Homing return back to Ultraman's head!
        const targetX = player.x + 4;
        const targetY = player.y - 94;
        const dx = targetX - s.x;
        const dy = targetY - s.y;
        const dist = Math.hypot(dx, dy) || 1;
        const retSpeed = 860;
        s.x += (dx / dist) * retSpeed * dt;
        s.y += (dy / dist) * retSpeed * dt;
        if (dist < 28 || s.age > 2.2) {
          sluggers.splice(i, 1);
          spawnParticles(targetX, targetY, '#99f8ff', 6, 110);
          continue;
        }
      }

      // Slugger damages monsters (with short per-monster hit cooldown so it can hit on go & return!)
      for (const m of monsters) {
        if (m.hp <= 0) continue;
        const lastHit = s.hitCooldowns.get(m.id) || -99;
        if (s.age - lastHit < 0.28) continue;
        if (Math.abs(s.x - m.x) < 48 && s.y > m.y - 108 && s.y < m.y + 8) {
          s.hitCooldowns.set(m.id, s.age);
          damageMonster(m, s.returning ? 1.5 : 2, 30, 'slugger');
        }
      }

      // Slugger slices incoming missiles!
      for (let j = missiles.length - 1; j >= 0; j--) {
        const ms = missiles[j];
        if (Math.hypot(s.x - ms.x, s.y - ms.y) < 34) {
          destroyMissile(j);
        }
      }
    }

    // --- UPDATE 9 ULTRAMAN COMPANIONS (ULTIMATE) ---
    if (ultActiveTimer > 0) {
      ultActiveTimer = Math.max(0, ultActiveTimer - dt);
      for (const c of companions) {
        c.timer += dt;
        if (ultActiveTimer > 0.75) {
          // Fly into formation
          c.x += (c.targetX - c.x) * Math.min(1, dt * 7.5);
          c.y += (c.targetY - c.y) * Math.min(1, dt * 7.5);
          if (Math.abs(c.x - c.targetX) < 18) {
            c.phase = 'fire';
            c.beamActive = true;
          }
        } else {
          // Fly away upward-right heroically
          c.phase = 'exit';
          c.beamActive = false;
          c.x += 620 * dt;
          c.y -= 280 * dt;
        }

        if (c.beamActive) {
          c.beamTick -= dt;
          if (c.beamTick <= 0) {
            c.beamTick = 0.14;
            // Companion beams obliterate monsters across the entire battlefield!
            for (const m of monsters) {
              if (m.hp <= 0 || m.x > WORLD_W + 40) continue;
              damageMonster(m, 1.4, 14, 'ultimate');
            }
            // Clear all alien missiles on screen
            for (let j = missiles.length - 1; j >= 0; j--) {
              destroyMissile(j);
            }
          }
        }
      }

      if (ultActiveTimer <= 0) {
        companions = [];
        syncHud();
      }
    }

    // --- SPAWN MONSTERS ---
    spawnTimer -= dt;
    const maxOnScreen = Math.min(6, 2 + Math.floor(wave * 0.75));
    if (spawnTimer <= 0 && monsters.length < maxOnScreen) {
      spawnMonster();
      const baseInterval = Math.max(1.05, 2.55 - wave * 0.16);
      spawnTimer = baseInterval * (0.75 + Math.random() * 0.5);
    }

    // --- UPDATE MONSTERS (WALK, 甩尾巴, 發射飛彈) ---
    for (let i = monsters.length - 1; i >= 0; i--) {
      const m = monsters[i];
      if (m.hp <= 0) {
        monsters.splice(i, 1);
        continue;
      }

      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);

      // Flying Sky Monsters glide smoothly across the sky and NEVER fire attacks!
      if (m.isFlying) {
        m.x -= m.speed * dt;
        m.y = m.baseY + Math.sin(time * m.bobFreq + m.seed) * m.bobAmp;

        // Contact collision with Ultraman (only when overlapping in the air and not kicking)
        if (player.pose !== 'kick') {
          const horizDist = Math.abs(m.x - player.x);
          const playerTop = player.y - 96;
          const playerBottom = player.y;
          const flyTop = m.y - 68 * m.scale;
          const flyBottom = m.y - 16 * m.scale;
          if (horizDist < 40 && playerBottom > flyTop && playerTop < flyBottom) {
            hurtPlayer('遭空中怪獸撞擊');
          }
        }

        if (m.x < -120) {
          monsters.splice(i, 1);
        }
        continue;
      }

      if (m.attackCd > 0) m.attackCd -= dt;

      const dx = m.x - player.x;

      if (m.state === 'walk') {
        // Advance toward Ultraman from the right
        m.x -= m.speed * dt;

        // Decide to Tail Whip (甩尾巴) or Fire Missile (發射飛彈)
        if (m.attackCd <= 0 && m.x < WORLD_W - 45 && dx > 30) {
          if (dx < 215 && Math.random() < 0.68) {
            // Trigger 甩尾巴 (Tail Whip)
            m.state = 'tail_windup';
            m.stateTimer = 0.48;
            m.tailHitPlayer = false;
          } else if (dx > 165 && dx < 950) {
            // Trigger 發射飛彈 (Fire Missiles)
            m.state = 'missile_windup';
            m.stateTimer = 0.56;
          }
        }
      } else if (m.state === 'tail_windup') {
        m.stateTimer -= dt;
        if (m.stateTimer <= 0) {
          m.state = 'tail_whip';
          m.stateTimer = 0.28;
          sound.playTailWhip();
          spawnParticles(m.x - 65, m.y - 28, '#ff9f43', 10, 180);
        }
      } else if (m.state === 'tail_whip') {
        m.stateTimer -= dt;
        // Check sweeping tail whip hit on Ultraman (low-to-mid height -> jumpable!)
        if (!m.tailHitPlayer) {
          const tailLeft = m.x - 102 * m.scale;
          const tailRight = m.x - 8;
          const tailTop = GROUND_Y - 56;
          if (player.x + 18 > tailLeft && player.x - 18 < tailRight && player.y > tailTop) {
            m.tailHitPlayer = true;
            hurtPlayer('遭怪獸甩尾擊中');
          }
        }
        if (m.stateTimer <= 0) {
          m.state = 'walk';
          m.attackCd = 1.65 + Math.random() * 1.1;
        }
      } else if (m.state === 'missile_windup') {
        m.stateTimer -= dt;
        if (m.stateTimer <= 0) {
          fireMonsterMissile(m);
          m.state = 'walk';
          m.attackCd = Math.max(1.4, 2.4 - wave * 0.08) + Math.random() * 0.9;
        }
      }

      // Direct body collision with Ultraman (when Ultraman is not kicking)
      if (player.pose !== 'kick') {
        const horizDist = Math.abs(m.x - player.x);
        const playerBottom = player.y;
        const monsterTop = m.y - 84 * m.scale;
        if (horizDist < 40 && playerBottom > monsterTop + 14) {
          hurtPlayer('遭怪獸撞擊');
        }
      }

      // Remove if passed far off left edge
      if (m.x < -120) {
        monsters.splice(i, 1);
      }
    }

    // --- UPDATE ALIEN MISSILES (飛彈) ---
    for (let i = missiles.length - 1; i >= 0; i--) {
      const ms = missiles[i];
      ms.x += ms.vx * dt;
      ms.y += ms.vy * dt;

      // Subtle exhaust smoke
      if (Math.random() < 0.45) {
        particles.push({
          x: ms.x + 14,
          y: ms.y,
          vx: 55 + Math.random() * 40,
          vy: (Math.random() - 0.5) * 35,
          size: 3 + Math.random() * 2.5,
          color: '#ff944d',
          life: 0.24,
          maxLife: 0.24,
        });
      }

      // Check collision with Ultraman
      const px = player.x;
      const py = player.y - 48;
      if (Math.abs(ms.x - px) < 28 && Math.abs(ms.y - py) < 42) {
        missiles.splice(i, 1);
        spawnParticles(px, py, '#ff4d4d', 14, 220);
        hurtPlayer('遭外星飛彈擊中');
        continue;
      }

      if (ms.x < -60 || ms.x > WORLD_W + 80 || ms.y > GROUND_Y + 20 || ms.y < -40) {
        missiles.splice(i, 1);
      }
    }

    // --- UPDATE PARTICLES & FLOATING TEXTS ---
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 48 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }
  }

  function fireMonsterMissile(m) {
    sound.playMissileLaunch();
    const startX = m.x - 32 * m.scale;
    const startY = m.y - 72 * m.scale;

    // Choose a fair dodgeable height (either low-mid ground level so jumping dodges it, or slightly angled)
    const speed = 370 + Math.min(130, (wave - 1) * 18);
    const lowShot = Math.random() < 0.65;
    const targetY = lowShot ? GROUND_Y - 38 : GROUND_Y - 82;
    const dx = Math.max(160, startX - player.x);
    const travelT = dx / speed;
    const vy = Math.max(-90, Math.min(90, (targetY - startY) / travelT));

    missiles.push({
      x: startX,
      y: startY,
      vx: -speed,
      vy,
      seed: Math.random() * 10,
    });

    // Mech Kaiju or Wave 4+ occasionally fires a second high staggered missile
    if ((m.type === 'mech' || wave >= 4) && Math.random() < 0.42) {
      missiles.push({
        x: startX + 18,
        y: startY - 24,
        vx: -(speed * 0.9),
        vy: 15,
        seed: Math.random() * 10,
      });
    }
  }

  function destroyMissile(idx) {
    const ms = missiles[idx];
    if (!ms) return;
    spawnParticles(ms.x, ms.y, '#ffbe3b', 10, 180);
    score += 25;
    addFloatText(ms.x, ms.y - 16, '攔截 +25', '#85ffbd', 14);
    missiles.splice(idx, 1);
    syncHud();
  }

  // --- MAIN RENDER LOOP ---

  function render() {
    ctx.save();

    // Screen Shake
    if (shakeTime > 0) {
      const sx = (Math.random() - 0.5) * shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * shakeIntensity * 2;
      ctx.translate(sx, sy);
    }

    // 1. 光之谷 Valley of Light Parallax World
    GameRenderer.drawValleyOfLight(
      ctx,
      WORLD_W,
      WORLD_H,
      GROUND_Y,
      scrollX,
      time,
      ultActiveTimer > 0
    );

    // 2. 9 Companion Ultramen & Their Rainbow Spectrum Beams (Behind/Around Hero)
    if (companions.length > 0) {
      // Subtle golden cosmic aura during 9-Ultraman Ultimate
      ctx.save();
      ctx.fillStyle = 'rgba(255, 220, 90, 0.08)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();

      for (const c of companions) {
        if (c.beamActive) {
          GameRenderer.drawBeam(
            ctx,
            c.x + 22,
            c.y - 54,
            WORLD_W - c.x + 60,
            16,
            c.style.beamColor,
            c.style.beamCore,
            time
          );
        }
        GameRenderer.drawUltraman(ctx, c.x, c.y, {
          scale: 0.86,
          pose: c.beamActive ? 'beam' : 'fly',
          time,
          hasSlugger: true,
          hp: 5,
          invuln: false,
          style: c.style,
          showName: true,
        });
      }
    }

    // 3. Alien Monsters
    for (const m of monsters) {
      GameRenderer.drawMonster(ctx, m, time);
    }

    // 4. Main Player Ultraman
    GameRenderer.drawUltraman(ctx, player.x, player.y, {
      scale: 1.08,
      pose: player.pose,
      time,
      hasSlugger: sluggers.length === 0,
      hp: player.hp,
      invuln: player.invulnTimer > 0 && ultActiveTimer <= 0,
      style: COMPANION_ROSTER[0],
      showName: false,
    });

    // 5. Player Active Spacium Beam (十字光波)
    if (player.pose === 'beam' && player.actionTimer > 0.05) {
      GameRenderer.drawBeam(
        ctx,
        player.x + 24,
        player.y - 60,
        WORLD_W - player.x,
        25,
        '#47eaff',
        '#ffffff',
        time
      );
    }

    // 6. Spinning Head Boomerang Sluggers (頭頂飛鏢)
    for (const s of sluggers) {
      GameRenderer.drawSlugger(ctx, s, time);
    }

    // 7. Alien Missiles (飛彈)
    for (const ms of missiles) {
      GameRenderer.drawMissile(ctx, ms, time);
    }

    // 8. Particle Effects
    ctx.save();
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 9. Floating Combat Numbers
    ctx.save();
    for (const ft of floatTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `900 ${ft.size}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.78)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();

    // 10. Center Event Banner (光之谷出發 / Wave / 9-Ultraman Ultimate Cut-in)
    if (bannerTimer > 0 && bannerText) {
      const alpha = Math.min(1, bannerTimer * 1.6);
      ctx.save();
      ctx.globalAlpha = alpha;
      const barY = 74;
      const grad = ctx.createLinearGradient(140, barY, WORLD_W - 140, barY);
      grad.addColorStop(0, 'rgba(6, 28, 52, 0)');
      grad.addColorStop(0.2, 'rgba(6, 28, 52, 0.86)');
      grad.addColorStop(0.8, 'rgba(6, 28, 52, 0.86)');
      grad.addColorStop(1, 'rgba(6, 28, 52, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(140, barY - 26, WORLD_W - 280, 52);

      ctx.strokeStyle = ultActiveTimer > 0 ? '#ffd447' : '#58f3ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(220, barY - 26);
      ctx.lineTo(WORLD_W - 220, barY - 26);
      ctx.moveTo(220, barY + 26);
      ctx.lineTo(WORLD_W - 220, barY + 26);
      ctx.stroke();

      ctx.fillStyle = ultActiveTimer > 0 ? '#ffe680' : '#d6fbff';
      ctx.font = '900 24px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bannerText, WORLD_W / 2, barY);
      ctx.restore();
    }

    // 11. Red Damage Vignette on Hit
    if (damageFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 36, 66, ${damageFlash * 0.55})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();
    }

    ctx.restore();
  }

  // --- ANIMATION FRAME ---
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // --- CONTROLS: KEYBOARD + MOUSE/TOUCH BUTTONS ---

  function flashButton(btn) {
    if (!btn) return;
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 120);
  }

  window.addEventListener('keydown', (e) => {
    const noRepeatKeys = [
      'Space',
      'Digit1', 'Numpad1',
      'Digit2', 'Numpad2',
      'Digit3', 'Numpad3',
      'Digit0', 'Numpad0',
    ];
    if (e.repeat && noRepeatKeys.includes(e.code)) {
      return;
    }

    if (e.code === 'KeyA') {
      keyInput.left = true;
      syncMoveInput();
    } else if (e.code === 'KeyD') {
      keyInput.right = true;
      syncMoveInput();
    } else if (e.code === 'Space') {
      e.preventDefault();
      flashButton(btnJump);
      doJump();
    } else if (e.code === 'Digit1' || e.code === 'Numpad1') {
      flashButton(btnKick);
      doKick();
    } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
      flashButton(btnSlugger);
      doSlugger();
    } else if (e.code === 'Digit3' || e.code === 'Numpad3') {
      flashButton(btnBeam);
      doBeam();
    } else if (e.code === 'Digit0' || e.code === 'Numpad0') {
      flashButton(btnUlt);
      doUltimate();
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

  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyA') {
      keyInput.left = false;
      syncMoveInput();
    } else if (e.code === 'KeyD') {
      keyInput.right = false;
      syncMoveInput();
    }
  });

  // Left-Thumb Slide-Capable Multi-Touch D-Pad (setPointerCapture + pointerId tracking)
  function getDirectionFromPadX(clientX) {
    const rect = movePad.getBoundingClientRect();
    return clientX < rect.left + rect.width / 2 ? 'left' : 'right';
  }

  movePad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sound.init();
    if (movePad.setPointerCapture) {
      try { movePad.setPointerCapture(e.pointerId); } catch (_) {}
    }
    movePointers.set(e.pointerId, getDirectionFromPadX(e.clientX));
    syncMoveInput();
  });

  movePad.addEventListener('pointermove', (e) => {
    if (!movePointers.has(e.pointerId)) return;
    e.preventDefault();
    const nextDir = getDirectionFromPadX(e.clientX);
    if (movePointers.get(e.pointerId) !== nextDir) {
      movePointers.set(e.pointerId, nextDir);
      syncMoveInput();
    }
  });

  function releaseMovePointer(e) {
    if (!movePointers.has(e.pointerId)) return;
    movePointers.delete(e.pointerId);
    syncMoveInput();
  }
  movePad.addEventListener('pointerup', releaseMovePointer);
  movePad.addEventListener('pointercancel', releaseMovePointer);
  movePad.addEventListener('lostpointercapture', releaseMovePointer);

  // Right-Thumb Multi-Touch Action Buttons (instant response on pointerdown)
  function bindActionButton(btn, fn) {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sound.init();
      flashButton(btn);
      fn();
    });
  }
  bindActionButton(btnJump, doJump);
  bindActionButton(btnKick, doKick);
  bindActionButton(btnBeam, doBeam);
  bindActionButton(btnSlugger, doSlugger);
  bindActionButton(btnUlt, doUltimate);

  // Prevent accidental long-press context menus & iOS pinch zoom during play
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.stage-wrap, .control-deck, .hud-bar')) {
      e.preventDefault();
    }
  });
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // Unlock iPad/Android Web Audio on earliest touch interaction
  window.addEventListener('pointerdown', () => sound.init(), { once: true, passive: true });

  // Prevent stuck movement keys & auto-pause when switching apps or locking tablet
  window.addEventListener('blur', resetAllInputs);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resetAllInputs();
      if (gameState === 'playing') {
        togglePause();
      }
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

  // Modal & HUD Buttons
  startBtn.addEventListener('click', startGame);
  retryBtn.addEventListener('click', startGame);
  resumeBtn.addEventListener('click', togglePause);
  restartFromPauseBtn.addEventListener('click', startGame);
  pauseToggleEl.addEventListener('click', togglePause);

  soundToggleEl.addEventListener('click', () => {
    const on = sound.toggle();
    soundToggleEl.textContent = on ? '🔊' : '🔇';
  });

  syncHud();
})();
