// Canvas 2D Procedural Art for 香菇頭公主跳蘑菇 (Princess Mushroom Jump - Halloween Edition)

const SKY_THEMES = {
  rainbow: {
    id: 'rainbow',
    label: '🌈 萬聖節・彩虹天空',
    skyStops: ['#59c3ff', '#9be2ff', '#ffd6ec', '#fff0c9'],
    hillFar: '#6b4c8c',
    hillMid: '#4c2f6e',
    groundTop: '#8e5ad9',
    groundMid: '#4f2c7d',
    groundBot: '#291547',
  },
  morning: {
    id: 'morning',
    label: '🌅 萬聖節・早晨',
    skyStops: ['#4f9fe8', '#8ec8f6', '#ffba82', '#ffe29a'],
    hillFar: '#7d4d66',
    hillMid: '#59304a',
    groundTop: '#d97638',
    groundMid: '#7d3b27',
    groundBot: '#3d1c17',
  },
  night: {
    id: 'night',
    label: '🌙 萬聖節・黑夜',
    skyStops: ['#0b0820', '#1a1242', '#341e66', '#592c7a'],
    hillFar: '#28174d',
    hillMid: '#1a0e36',
    groundTop: '#5e358c',
    groundMid: '#2d184a',
    groundBot: '#140a24',
  },
};

const BALLOON_TYPES = {
  pink: {
    id: 'pink',
    name: '粉紅色氣球',
    score: 10,
    fill: '#ff7eb6',
    shade: '#e04f90',
    highlight: '#ffd9eb',
    textColor: '#ffffff',
  },
  red: {
    id: 'red',
    name: '紅色氣球',
    score: 30,
    fill: '#ff3b4e',
    shade: '#bd1728',
    highlight: '#ffb8bf',
    textColor: '#ffffff',
  },
  yellow: {
    id: 'yellow',
    name: '黃色氣球',
    score: 50,
    fill: '#ffd43b',
    shade: '#e09d0b',
    highlight: '#fff6c2',
    textColor: '#4f2a00',
  },
};

const PrincessRenderer = {
  drawHalloweenBackground(ctx, width, height, groundY, scrollX, time, themeId) {
    const theme = SKY_THEMES[themeId] || SKY_THEMES.rainbow;

    // 1. Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, theme.skyStops[0]);
    sky.addColorStop(0.38, theme.skyStops[1]);
    sky.addColorStop(0.74, theme.skyStops[2]);
    sky.addColorStop(1, theme.skyStops[3]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, groundY);

    // 2. Theme-Specific Sky Wonders (彩虹天空 / 早晨 / 黑夜)
    if (themeId === 'rainbow') {
      this._drawRainbowSky(ctx, width, groundY, scrollX, time);
    } else if (themeId === 'morning') {
      this._drawMorningSky(ctx, width, groundY, scrollX, time);
    } else {
      this._drawNightSky(ctx, width, groundY, scrollX, time);
    }

    // 3. Far Parallax Layer: Halloween Haunted Castles & Rolling Hills
    const farStep = 340;
    const farScroll = scrollX * 0.14;
    const farBase = Math.floor(farScroll / farStep);
    const farOff = -(farScroll % farStep);
    const farCount = Math.ceil(width / farStep) + 2;

    ctx.fillStyle = theme.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let i = -1; i <= farCount; i++) {
      const x = farOff + i * farStep;
      const idx = farBase + i;
      const h = 68 + Math.abs(Math.sin(idx * 1.7)) * 48;
      ctx.quadraticCurveTo(x + farStep * 0.5, groundY - h * 1.35, x + farStep, groundY);
    }
    ctx.lineTo(width, groundY);
    ctx.closePath();
    ctx.fill();

    // Gothic Halloween Castle silhouettes on alternate hills
    for (let i = -1; i <= farCount; i++) {
      const idx = farBase + i;
      if (Math.abs(idx) % 2 === 0) {
        const cx = farOff + i * farStep + farStep * 0.5;
        this._drawHalloweenCastle(ctx, cx, groundY - 58, theme.hillFar, themeId === 'night');
      }
    }

    // 4. Mid Parallax Layer: Spooky Trees, Wrought-Iron Fences & Glowing Pumpkins
    const midStep = 230;
    const midScroll = scrollX * 0.36;
    const midBase = Math.floor(midScroll / midStep);
    const midOff = -(midScroll % midStep);
    const midCount = Math.ceil(width / midStep) + 2;

    // Low misty midground hills
    ctx.fillStyle = theme.hillMid;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let i = -1; i <= midCount; i++) {
      const x = midOff + i * midStep;
      const idx = midBase + i;
      const mh = 34 + Math.abs(Math.cos(idx * 2.1)) * 28;
      ctx.quadraticCurveTo(x + midStep * 0.5, groundY - mh * 1.4, x + midStep, groundY);
    }
    ctx.lineTo(width, groundY);
    ctx.closePath();
    ctx.fill();

    // Wrought-iron Halloween fence along the valley
    const fenceStep = 44;
    const fenceScroll = scrollX * 0.52;
    const fenceOff = -(fenceScroll % fenceStep);
    ctx.strokeStyle = themeId === 'night' ? '#120826' : '#351c4f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY - 22);
    ctx.lineTo(width, groundY - 22);
    ctx.moveTo(0, groundY - 8);
    ctx.lineTo(width, groundY - 8);
    ctx.stroke();

    for (let x = fenceOff - fenceStep; x < width + fenceStep; x += fenceStep) {
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x, groundY - 34);
      ctx.stroke();
      // Pointed spear finial
      ctx.fillStyle = themeId === 'night' ? '#120826' : '#351c4f';
      ctx.beginPath();
      ctx.moveTo(x - 4, groundY - 32);
      ctx.lineTo(x, groundY - 41);
      ctx.lineTo(x + 4, groundY - 32);
      ctx.closePath();
      ctx.fill();
    }

    // Spooky gnarled trees & glowing jack-o'-lantern lanterns
    for (let i = -1; i <= midCount; i++) {
      const x = midOff + i * midStep;
      const idx = midBase + i;
      if (Math.abs(idx) % 2 === 1) {
        this._drawSpookyTree(ctx, x + 55, groundY, themeId === 'night' ? '#140929' : '#3a1d54');
      }
      // Cute glowing pumpkin lantern beside fence
      this._drawDecorPumpkin(ctx, x + 150, groundY - 2, time + idx);
    }

    // Fluttering Halloween Bats (subtle in daytime, lively at night!)
    const batCount = themeId === 'night' ? 7 : 3;
    for (let i = 0; i < batCount; i++) {
      const bx = ((width - ((scrollX * 0.48 + i * 240 + time * 32) % (width + 180))) + width + 180) % (width + 180) - 60;
      const by = 68 + ((i * 53) % 130) + Math.sin(time * 4.5 + i) * 12;
      this._drawBat(ctx, bx, by, time * 11 + i, themeId === 'night' ? '#1b0b38' : '#4a266b');
    }

    // 5. Halloween Road / Ground (Parallax 1.0)
    const floor = ctx.createLinearGradient(0, groundY, 0, height);
    floor.addColorStop(0, theme.groundTop);
    floor.addColorStop(0.22, theme.groundMid);
    floor.addColorStop(1, theme.groundBot);
    ctx.fillStyle = floor;
    ctx.fillRect(0, groundY, width, height - groundY);

    // Festive Halloween orange-gold grass trim along top edge
    ctx.fillStyle = '#ff9838';
    ctx.fillRect(0, groundY - 3, width, 6);

    // Scrolling cobblestones & tiny grass tufts
    const tileStep = 72;
    const tileOff = -(scrollX % tileStep);
    for (let x = tileOff - tileStep; x < width + tileStep; x += tileStep) {
      ctx.fillStyle = 'rgba(255, 220, 240, 0.14)';
      this._roundRect(ctx, x + 10, groundY + 14, 42, 14, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 166, 77, 0.16)';
      this._roundRect(ctx, x + 28, groundY + 38, 34, 12, 5);
      ctx.fill();
    }
  },

  _drawRainbowSky(ctx, width, groundY, scrollX, time) {
    // Giant sweeping 7-color rainbow arch across the Halloween sky!
    const cx = width * 0.56;
    const cy = groundY + 55;
    const colors = [
      'rgba(255, 89, 100, 0.58)',
      'rgba(255, 159, 67, 0.58)',
      'rgba(255, 224, 71, 0.58)',
      'rgba(92, 225, 130, 0.58)',
      'rgba(77, 195, 255, 0.58)',
      'rgba(115, 118, 255, 0.58)',
      'rgba(196, 112, 255, 0.58)',
    ];
    ctx.save();
    colors.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 17;
      ctx.beginPath();
      ctx.arc(cx, cy, 410 - i * 16, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    });
    ctx.restore();

    // Fluffy sunlit clouds
    this._drawClouds(ctx, width, scrollX, 'rgba(255, 255, 255, 0.85)');

    // Floating pastel sparkles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 16; i++) {
      const sx = ((i * 173 - scrollX * 0.12) % width + width) % width;
      const sy = 36 + ((i * 59) % 190);
      const a = 0.35 + 0.65 * Math.abs(Math.sin(time * 3 + i));
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  _drawMorningSky(ctx, width, groundY, scrollX, time) {
    // Warm rising morning sun
    const sunX = width * 0.78;
    const sunY = 128 + Math.sin(time * 0.6) * 5;
    const glow = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 185);
    glow.addColorStop(0, 'rgba(255, 252, 214, 0.98)');
    glow.addColorStop(0.32, 'rgba(255, 212, 102, 0.72)');
    glow.addColorStop(0.7, 'rgba(255, 159, 89, 0.22)');
    glow.addColorStop(1, 'rgba(255, 159, 89, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 185, 0, Math.PI * 2);
    ctx.fill();

    // Crisp sun disc
    ctx.fillStyle = '#fff5b8';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();

    // Warm sunlit clouds
    this._drawClouds(ctx, width, scrollX, 'rgba(255, 240, 220, 0.82)');
  },

  _drawNightSky(ctx, width, groundY, scrollX, time) {
    // Twinkling Halloween stars
    ctx.fillStyle = '#fff7d6';
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 193 - scrollX * 0.05) % width + width) % width;
      const sy = 18 + ((i * 67) % 210);
      ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(time * 2.5 + i));
      const r = i % 4 === 0 ? 2.6 : 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Giant glowing Halloween Full Moon!
    const moonX = width * 0.78;
    const moonY = 104;
    const glow = ctx.createRadialGradient(moonX, moonY, 22, moonX, moonY, 155);
    glow.addColorStop(0, 'rgba(255, 246, 194, 0.96)');
    glow.addColorStop(0.45, 'rgba(255, 220, 128, 0.38)');
    glow.addColorStop(1, 'rgba(255, 220, 128, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 155, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff3bf';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 46, 0, Math.PI * 2);
    ctx.fill();

    // Subtle moon craters
    ctx.fillStyle = 'rgba(219, 190, 118, 0.38)';
    ctx.beginPath();
    ctx.arc(moonX - 14, moonY - 10, 9, 0, Math.PI * 2);
    ctx.arc(moonX + 16, moonY + 12, 12, 0, Math.PI * 2);
    ctx.arc(moonX + 8, moonY - 18, 6, 0, Math.PI * 2);
    ctx.fill();

    this._drawClouds(ctx, width, scrollX, 'rgba(72, 42, 122, 0.45)');
  },

  _drawClouds(ctx, width, scrollX, color) {
    // Two smooth world-indexed parallax layers with varied heights & sizes (zero flickering)
    const layers = [
      { step: 250, speed: 0.055, minY: 46, maxY: 118, minScale: 0.68, maxScale: 0.95, alpha: 0.78 },
      { step: 300, speed: 0.095, minY: 126, maxY: 220, minScale: 0.88, maxScale: 1.24, alpha: 1.0 },
    ];

    const hash = (n) => {
      const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return v - Math.floor(v);
    };

    ctx.save();
    ctx.fillStyle = color;
    for (let li = 0; li < layers.length; li++) {
      const layer = layers[li];
      const scrolled = scrollX * layer.speed;
      const baseIdx = Math.floor(scrolled / layer.step);
      const off = -(scrolled % layer.step);
      const count = Math.ceil(width / layer.step) + 2;

      ctx.globalAlpha = layer.alpha;
      for (let i = -1; i <= count; i++) {
        const idx = baseIdx + i;
        const h1 = hash(idx + li * 97);
        const h2 = hash(idx * 1.7 + li * 53 + 11);
        const h3 = hash(idx * 2.3 + li * 29 + 5);

        const x = off + i * layer.step + (h3 - 0.5) * 70;
        const y = layer.minY + h1 * (layer.maxY - layer.minY);
        const s = layer.minScale + h2 * (layer.maxScale - layer.minScale);

        ctx.beginPath();
        ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
        ctx.arc(x + 22 * s, y - 9 * s, 27 * s, 0, Math.PI * 2);
        ctx.arc(x + 48 * s, y - 4 * s, 23 * s, 0, Math.PI * 2);
        ctx.arc(x + 66 * s, y + 3 * s, 17 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  },

  _drawHalloweenCastle(ctx, x, y, color, glowWindows) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    // Main keep & twin spires
    ctx.fillRect(-38, -58, 76, 68);
    ctx.fillRect(-54, -84, 24, 94);
    ctx.fillRect(30, -84, 24, 94);
    ctx.fillRect(-14, -108, 28, 118);

    // Pointed witch-hat roofs
    const drawRoof = (rx, ry, rw, rh) => {
      ctx.beginPath();
      ctx.moveTo(rx - rw / 2, ry);
      ctx.lineTo(rx, ry - rh);
      ctx.lineTo(rx + rw / 2, ry);
      ctx.closePath();
      ctx.fill();
    };
    drawRoof(-42, -84, 34, 34);
    drawRoof(42, -84, 34, 34);
    drawRoof(0, -108, 38, 42);

    // Glowing amber castle windows
    ctx.fillStyle = glowWindows ? '#ffd447' : 'rgba(255, 224, 120, 0.72)';
    [[-42, -62], [42, -62], [0, -82], [-14, -36], [14, -36]].forEach(([wx, wy]) => {
      ctx.beginPath();
      ctx.arc(wx, wy, 4.5, Math.PI, 0);
      ctx.lineTo(wx + 4.5, wy + 7);
      ctx.lineTo(wx - 4.5, wy + 7);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  },

  _drawSpookyTree(ctx, x, groundY, color) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-8, -48, 2, -92);
    ctx.stroke();

    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-2, -64);
    ctx.quadraticCurveTo(-28, -82, -40, -104);
    ctx.moveTo(1, -74);
    ctx.quadraticCurveTo(28, -94, 42, -106);
    ctx.moveTo(0, -88);
    ctx.quadraticCurveTo(-12, -112, -2, -128);
    ctx.stroke();
    ctx.restore();
  },

  _drawDecorPumpkin(ctx, x, groundY, phase) {
    ctx.save();
    ctx.translate(x, groundY - 12);
    ctx.fillStyle = '#f2781d';
    ctx.beginPath();
    ctx.ellipse(-6, 0, 9, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(6, 0, 9, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 0, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stem
    ctx.strokeStyle = '#387d34';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.quadraticCurveTo(3, -17, 6, -16);
    ctx.stroke();
    // Flickering lantern eyes
    ctx.fillStyle = Math.sin(phase * 5) > -0.6 ? '#ffe866' : '#ffaa22';
    ctx.fillRect(-6, -4, 3.5, 3.5);
    ctx.fillRect(2.5, -4, 3.5, 3.5);
    ctx.fillRect(-5, 3, 10, 2.5);
    ctx.restore();
  },

  _drawBat(ctx, x, y, flapPhase, color) {
    const wing = Math.sin(flapPhase) * 9;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.quadraticCurveTo(-12, -10 + wing, -20, -2 + wing);
    ctx.quadraticCurveTo(-12, 5, -3, 2);
    ctx.moveTo(3, 0);
    ctx.quadraticCurveTo(12, -10 + wing, 20, -2 + wing);
    ctx.quadraticCurveTo(12, 5, 3, 2);
    ctx.fill();
    ctx.restore();
  },

  // --- DRAW PRINCESS (香菇頭 + 粉白條紋長上衣 + 粉白條紋長褲) ---
  drawPrincess(ctx, x, y, opts = {}) {
    const {
      time = 0,
      grounded = true,
      vy = 0,
      invuln = false,
      hurt = false,
    } = opts;

    ctx.save();
    if (invuln && Math.floor(time * 20) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }

    ctx.translate(x, y);

    // Soft ground shadow when grounded
    if (grounded) {
      ctx.fillStyle = 'rgba(20, 8, 36, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const runCycle = Math.sin(time * 15);
    const bob = grounded ? Math.abs(runCycle) * -3.5 : 0;
    const tilt = grounded ? 0.06 : Math.max(-0.14, Math.min(0.16, vy * 0.00025));

    ctx.translate(0, bob);
    ctx.rotate(tilt);

    const drawStripedRect = (rx, ry, rw, rh, stripeH = 5.5) => {
      ctx.save();
      this._roundRect(ctx, rx, ry, rw, rh, Math.min(5, rw / 2));
      ctx.clip();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.fillStyle = '#ff7eb6';
      for (let sy = ry; sy < ry + rh; sy += stripeH * 2) {
        ctx.fillRect(rx - 2, sy, rw + 4, stripeH);
      }
      ctx.restore();
      ctx.strokeStyle = '#d94d8c';
      ctx.lineWidth = 1.4;
      this._roundRect(ctx, rx, ry, rw, rh, Math.min(5, rw / 2));
      ctx.stroke();
    };

    // --- BACK ARM (粉白條紋長袖) ---
    ctx.save();
    ctx.translate(-8, -58);
    ctx.rotate(grounded ? -runCycle * 0.65 : -2.25);
    drawStripedRect(-4.5, 0, 9, 24, 4.5);
    // Cute hand
    ctx.fillStyle = '#ffe0cc';
    ctx.beginPath();
    ctx.arc(0, 25, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- BACK LEG (粉白條紋長褲) ---
    ctx.save();
    ctx.translate(-5, -34);
    ctx.rotate(grounded ? -runCycle * 0.58 : 0.45);
    drawStripedRect(-5.5, 0, 11, 31, 5);
    // Cute shoe
    ctx.fillStyle = '#c92a76';
    ctx.beginPath();
    ctx.ellipse(2, 32, 7.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- FRONT LEG (粉白條紋長褲) ---
    ctx.save();
    ctx.translate(6, -34);
    ctx.rotate(grounded ? runCycle * 0.58 : -0.45);
    drawStripedRect(-5.5, 0, 11, 31, 5);
    // Cute shoe
    ctx.fillStyle = '#c92a76';
    ctx.beginPath();
    ctx.ellipse(2, 32, 7.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- LONG STRIPED TOP (粉白條紋長上衣) ---
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-13, -63);
    ctx.lineTo(13, -63);
    ctx.lineTo(17, -26);
    ctx.lineTo(-17, -26);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-19, -65, 38, 42);
    ctx.fillStyle = '#ff7eb6';
    for (let sy = -64; sy < -24; sy += 10) {
      ctx.fillRect(-19, sy, 38, 5);
    }
    ctx.restore();
    ctx.strokeStyle = '#d94d8c';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Cute white Peter-Pan collar on top
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-5, -62, 6, 3.5, 0.25, 0, Math.PI * 2);
    ctx.ellipse(5, -62, 6, 3.5, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- FRONT ARM (粉白條紋長袖) ---
    ctx.save();
    ctx.translate(9, -58);
    ctx.rotate(grounded ? runCycle * 0.65 : -2.45);
    drawStripedRect(-4.5, 0, 9, 24, 4.5);
    ctx.fillStyle = '#ffe0cc';
    ctx.beginPath();
    ctx.arc(0, 25, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- HEAD & 香菇頭髮型 (Mushroom-Bob Hair!) ---
    ctx.save();
    ctx.translate(0, -82);

    // Back bob hair volume (creates rounded mushroom silhouette around neck)
    ctx.fillStyle = '#4a281d';
    ctx.beginPath();
    ctx.ellipse(-2, 1, 22, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute round face
    ctx.fillStyle = '#ffe2cf';
    ctx.beginPath();
    ctx.ellipse(2, 4, 14.5, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iconic 香菇頭 (Mushroom-Bob Dome + Straight Neat Bangs + Rounded Cheeks!)
    ctx.fillStyle = '#5c3224';
    ctx.beginPath();
    // Top rounded mushroom dome
    ctx.arc(0, -1, 21.5, Math.PI * 0.96, Math.PI * 2.04);
    // Right cheek curve inward
    ctx.quadraticCurveTo(21, 10, 14, 12);
    // Cut across bangs above eyes
    ctx.lineTo(13, -3);
    ctx.lineTo(-10, -3);
    // Left cheek full rounded mushroom bob curl
    ctx.quadraticCurveTo(-13, 12, -16, 13);
    ctx.quadraticCurveTo(-24, 9, -21.5, -1);
    ctx.closePath();
    ctx.fill();

    // Glossy mushroom-hair shine highlight
    ctx.strokeStyle = 'rgba(255, 228, 206, 0.42)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -3, 14.5, Math.PI * 1.15, Math.PI * 1.65);
    ctx.stroke();

    // Cute bangs notch detail
    ctx.strokeStyle = '#3d1e14';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2, -12);
    ctx.lineTo(-2, -3);
    ctx.moveTo(6, -11);
    ctx.lineTo(6, -3);
    ctx.stroke();

    // Sparkly eyes (facing right)
    if (hurt) {
      ctx.strokeStyle = '#3b1e16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 1); ctx.lineTo(5, 5);
      ctx.moveTo(5, 1); ctx.lineTo(0, 5);
      ctx.moveTo(9, 1); ctx.lineTo(14, 5);
      ctx.moveTo(14, 1); ctx.lineTo(9, 5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#2d1822';
      ctx.beginPath();
      ctx.ellipse(2, 3.5, 2.5, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(11, 3.5, 2.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Eye sparkles
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(2.8, 2.3, 1.0, 0, Math.PI * 2);
      ctx.arc(11.8, 2.3, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 118, 166, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-1.5, 8, 3.2, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(13.5, 8, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cheerful smile (or joyful 'O' while jumping)
    ctx.strokeStyle = '#b84266';
    ctx.lineWidth = 1.6;
    if (!grounded && !hurt) {
      ctx.fillStyle = '#ff6f9c';
      ctx.beginPath();
      ctx.arc(7, 10.5, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(7, 9.5, 3, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    // --- MINI PRINCESS GOLDEN CROWN ON TOP OF MUSHROOM HAIR ---
    ctx.save();
    ctx.translate(1, -21);
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = '#c48100';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.lineTo(-11, -9);
    ctx.lineTo(-4, -3);
    ctx.lineTo(0, -12);
    ctx.lineTo(4, -3);
    ctx.lineTo(11, -9);
    ctx.lineTo(10, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crown pink gem
    ctx.fillStyle = '#ff5ca8';
    ctx.beginPath();
    ctx.arc(0, -3, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore(); // end head
    ctx.restore(); // end princess
  },

  // --- DRAW MUSHROOM MONSTER (蘑菇人) ---
  drawMushroomMonster(ctx, m, time) {
    ctx.save();
    ctx.translate(m.x, m.y);
    const s = m.scale || 1;
    ctx.scale(s, s);

    // Ground shadow
    ctx.fillStyle = 'rgba(20, 8, 36, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const waddle = Math.sin(time * 12 + m.seed);
    const squish = 1 + Math.sin(time * 12 + m.seed) * 0.05;

    // Stubby walking feet
    ctx.fillStyle = '#8c4a2e';
    ctx.beginPath();
    ctx.ellipse(-9, -4 + Math.max(0, waddle * 4), 7, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(9, -4 + Math.max(0, -waddle * 4), 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.scale(squish, 2 - squish);

    // Plump mushroom stem body
    ctx.fillStyle = '#fff1d6';
    ctx.strokeStyle = '#c9a67a';
    ctx.lineWidth = 2;
    this._roundRect(ctx, -16, -38, 32, 33, 12);
    ctx.fill();
    ctx.stroke();

    // Mischievous mushroom eyes (facing left)
    ctx.fillStyle = '#241418';
    ctx.beginPath();
    ctx.ellipse(-8, -22, 3.2, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(3, -22, 3.2, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-9, -23.5, 1.2, 0, Math.PI * 2);
    ctx.arc(2, -23.5, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Grumpy eyebrows & little mouth
    ctx.strokeStyle = '#4a2222';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-12, -28); ctx.lineTo(-5, -26);
    ctx.moveTo(7, -28); ctx.lineTo(0, -26);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-2.5, -14, 3.5, Math.PI + 0.3, -0.3);
    ctx.stroke();

    // Big spotted mushroom cap (red or Halloween purple!)
    const capCol = m.variant === 'purple' ? '#9b42d6' : '#e63946';
    const spotCol = m.variant === 'purple' ? '#ffe066' : '#fff8e8';
    ctx.fillStyle = capCol;
    ctx.strokeStyle = '#5e1424';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-29, -32);
    ctx.quadraticCurveTo(-30, -68, 0, -68);
    ctx.quadraticCurveTo(30, -68, 29, -32);
    ctx.quadraticCurveTo(0, -24, -29, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Polka-dot spots on mushroom cap
    ctx.fillStyle = spotCol;
    ctx.beginPath();
    ctx.ellipse(-14, -46, 5.5, 4.5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(4, -56, 6, 4.8, 0.1, 0, Math.PI * 2);
    ctx.ellipse(17, -43, 5, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  },

  // --- DRAW PUMPKIN MONSTER (南瓜怪獸) ---
  drawPumpkinMonster(ctx, m, time) {
    ctx.save();
    ctx.translate(m.x, m.y);
    const s = m.scale || 1;
    ctx.scale(s, s);

    // Ground shadow
    ctx.fillStyle = 'rgba(20, 8, 36, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const hop = Math.abs(Math.sin(time * 9 + m.seed)) * -10;
    const tilt = Math.sin(time * 9 + m.seed) * 0.08;
    ctx.translate(0, hop);
    ctx.rotate(tilt);

    // Subtle Halloween spooky glow behind pumpkin
    const glow = ctx.createRadialGradient(0, -32, 8, 0, -32, 42);
    glow.addColorStop(0, 'rgba(255, 162, 48, 0.45)');
    glow.addColorStop(1, 'rgba(255, 162, 48, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -32, 42, 0, Math.PI * 2);
    ctx.fill();

    // Vine arms waving
    ctx.strokeStyle = '#2d7a36';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, -30);
    ctx.quadraticCurveTo(-36, -38 + Math.sin(time * 12) * 5, -38, -24);
    ctx.moveTo(24, -30);
    ctx.quadraticCurveTo(36, -38 - Math.sin(time * 12) * 5, 38, -24);
    ctx.stroke();

    // Stubby dark vine feet
    ctx.fillStyle = '#3d2116';
    ctx.beginPath();
    ctx.ellipse(-11, -5, 7, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -5, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ribbed orange Halloween Pumpkin body
    ctx.fillStyle = '#e06316';
    ctx.strokeStyle = '#752b05';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-13, -32, 16, 24, 0, 0, Math.PI * 2);
    ctx.ellipse(13, -32, 16, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff7d1a';
    ctx.beginPath();
    ctx.ellipse(0, -32, 17, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Curled green stem + leaf on top
    ctx.strokeStyle = '#2e8034';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.quadraticCurveTo(4, -70, 12, -66);
    ctx.stroke();
    ctx.fillStyle = '#47ab4a';
    ctx.beginPath();
    ctx.ellipse(-6, -60, 7, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Glowing carved triangular Jack-o'-Lantern eyes & jagged grin!
    ctx.fillStyle = '#fff066';
    ctx.shadowColor = '#ffbe26';
    ctx.shadowBlur = 10;

    // Left eye
    ctx.beginPath();
    ctx.moveTo(-14, -35);
    ctx.lineTo(-9, -45);
    ctx.lineTo(-4, -35);
    ctx.closePath();
    ctx.fill();

    // Right eye
    ctx.beginPath();
    ctx.moveTo(2, -35);
    ctx.lineTo(7, -45);
    ctx.lineTo(12, -35);
    ctx.closePath();
    ctx.fill();

    // Jagged grinning mouth
    ctx.beginPath();
    ctx.moveTo(-15, -24);
    ctx.lineTo(-10, -18);
    ctx.lineTo(-5, -23);
    ctx.lineTo(0, -17);
    ctx.lineTo(5, -23);
    ctx.lineTo(10, -18);
    ctx.lineTo(14, -24);
    ctx.lineTo(8, -14);
    ctx.lineTo(-9, -14);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.restore();
  },

  // --- DRAW OVERHEAD COLORED BALLOONS (粉紅 +10 / 紅 +30 / 黃 +50) ---
  drawBalloon(ctx, b, time) {
    const cfg = BALLOON_TYPES[b.color] || BALLOON_TYPES.pink;
    const bob = Math.sin(time * 4.2 + b.seed) * 7;
    const sway = Math.sin(time * 3 + b.seed) * 0.08;

    ctx.save();
    ctx.translate(b.x, b.y + bob);
    ctx.rotate(sway);

    // Wavy hanging string
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.quadraticCurveTo(6 * Math.sin(time * 6 + b.seed), 38, -4 * Math.sin(time * 6 + b.seed), 54);
    ctx.stroke();

    // Subtle glowing aura for yellow high-value balloon
    if (b.color === 'yellow') {
      const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 34);
      aura.addColorStop(0, 'rgba(255, 232, 102, 0.55)');
      aura.addColorStop(1, 'rgba(255, 232, 102, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Balloon knot at bottom
    ctx.fillStyle = cfg.shade;
    ctx.beginPath();
    ctx.moveTo(-4, 23);
    ctx.lineTo(4, 23);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();

    // Glossy balloon body
    const grad = ctx.createRadialGradient(-7, -8, 3, 0, 0, 25);
    grad.addColorStop(0, cfg.highlight);
    grad.addColorStop(0.35, cfg.fill);
    grad.addColorStop(1, cfg.shade);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 23, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Shiny oval reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-7, -9, 3.8, 6.8, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Score value printed crisply on the balloon
    ctx.fillStyle = cfg.textColor;
    ctx.font = '900 13px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`+${cfg.score}`, 1, 3);

    ctx.restore();
  },

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  },
};

window.SKY_THEMES = SKY_THEMES;
window.BALLOON_TYPES = BALLOON_TYPES;
window.PrincessRenderer = PrincessRenderer;
