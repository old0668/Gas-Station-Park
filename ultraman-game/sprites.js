// Canvas 2D Procedural Art Renderer for 光之谷 (Valley of Light), Ultraman, 9 Companions, and Alien Monsters

const COMPANION_ROSTER = [
  {
    id: 'ultraman',
    name: '初代奧特曼',
    primary: '#e62e3d',
    secondary: '#e8f1f8',
    accent: '#ffd84d',
    beamColor: '#58f3ff',
    beamCore: '#ffffff',
    headType: 'classic',
    eyeColor: '#fff48f',
    timerColor: '#38e8ff',
  },
  {
    id: 'seven',
    name: '賽文',
    primary: '#d41c2c',
    secondary: '#d6e2ec',
    accent: '#ffcf40',
    beamColor: '#3dff9a',
    beamCore: '#eafff5',
    headType: 'slugger',
    eyeColor: '#fff599',
    timerColor: '#45ff98',
  },
  {
    id: 'taro',
    name: '泰羅',
    primary: '#e82929',
    secondary: '#eef4fa',
    accent: '#ffb326',
    beamColor: '#ff7b24',
    beamCore: '#fff3d1',
    headType: 'horns',
    eyeColor: '#ffe97a',
    timerColor: '#4de8ff',
  },
  {
    id: 'tiga',
    name: '迪迦',
    primary: '#6f3be8',
    secondary: '#e6edf7',
    accent: '#e8334a',
    beamColor: '#d180ff',
    beamCore: '#ffffff',
    headType: 'crystal',
    eyeColor: '#fff3a8',
    timerColor: '#5ce6ff',
  },
  {
    id: 'zero',
    name: '賽羅',
    primary: '#1e66f5',
    secondary: '#e3ecf7',
    accent: '#ef2b44',
    beamColor: '#38b6ff',
    beamCore: '#e6fbff',
    headType: 'twinSlugger',
    eyeColor: '#fff176',
    timerColor: '#3ce0ff',
  },
  {
    id: 'ace',
    name: '艾斯',
    primary: '#e0243c',
    secondary: '#edf4fc',
    accent: '#ffd03b',
    beamColor: '#ffe047',
    beamCore: '#fffdf0',
    headType: 'tallFin',
    eyeColor: '#fff7a6',
    timerColor: '#42e8ff',
  },
  {
    id: 'leo',
    name: '雷歐',
    primary: '#c9182b',
    secondary: '#ff5247',
    accent: '#ffd23f',
    beamColor: '#ff4838',
    beamCore: '#fff0c4',
    headType: 'lion',
    eyeColor: '#ffeb6b',
    timerColor: '#ffae33',
  },
  {
    id: 'father',
    name: '奧特之父',
    primary: '#d92638',
    secondary: '#eef4fa',
    accent: '#ffe066',
    beamColor: '#ffd447',
    beamCore: '#ffffff',
    headType: 'fatherHorns',
    eyeColor: '#fff4a3',
    timerColor: '#40f2ff',
  },
  {
    id: 'gaia',
    name: '蓋亞',
    primary: '#d61c32',
    secondary: '#eaf2fa',
    accent: '#ffbf29',
    beamColor: '#ff4da6',
    beamCore: '#fff2fa',
    headType: 'gaiaV',
    eyeColor: '#fff59e',
    timerColor: '#48eaff',
  },
];

const MONSTER_TYPES = {
  baltan: {
    name: '巴爾坦外星人',
    body: '#2a5f85',
    armor: '#4aa3c8',
    belly: '#89d8eb',
    eye: '#ffe640',
    tailColor: '#1d4766',
    accent: '#ff5c4d',
    maxHp: 3,
    speed: 130,
    score: 120,
    scale: 1.0,
  },
  gomora: {
    name: '古代怪獸哥莫拉',
    body: '#7d4427',
    armor: '#b56338',
    belly: '#d99a64',
    eye: '#ffdf4d',
    tailColor: '#69341a',
    accent: '#ff6a33',
    maxHp: 4,
    speed: 112,
    score: 160,
    scale: 1.12,
  },
  zetton: {
    name: '宇宙恐龍傑頓',
    body: '#1e2230',
    armor: '#dfe7f2',
    belly: '#ffca3a',
    eye: '#ffd447',
    tailColor: '#2c334a',
    accent: '#ff922b',
    maxHp: 4,
    speed: 142,
    score: 180,
    scale: 1.05,
  },
  mech: {
    name: '機甲異星怪獸',
    body: '#48286b',
    armor: '#8c52cc',
    belly: '#40e8ff',
    eye: '#ff3355',
    tailColor: '#361b54',
    accent: '#ff427b',
    maxHp: 5,
    speed: 118,
    score: 210,
    scale: 1.1,
    flying: false,
  },
  skywing: {
    name: '飛空異星翼獸',
    body: '#1d6b68',
    armor: '#32b8a8',
    belly: '#8effeb',
    eye: '#ffe64d',
    tailColor: '#164d4b',
    accent: '#ff8a3d',
    maxHp: 2,
    speed: 165,
    score: 140,
    scale: 0.96,
    flying: true,
  },
  skyray: {
    name: '宇宙飛蝠怪獸',
    body: '#5e1d52',
    armor: '#a8368f',
    belly: '#ff8fe3',
    eye: '#fff04d',
    tailColor: '#3d1036',
    accent: '#ff477e',
    maxHp: 3,
    speed: 185,
    score: 170,
    scale: 1.0,
    flying: true,
  },
};

const GameRenderer = {
  // Draw 光之谷 (Valley of Light) Parallax Background
  drawValleyOfLight(ctx, width, height, groundY, scrollX, time, ultActive) {
    // Sky gradient (shifts slightly warmer/golden during Ultimate)
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    if (ultActive) {
      sky.addColorStop(0, '#071c3d');
      sky.addColorStop(0.45, '#12466e');
      sky.addColorStop(0.82, '#248f8d');
      sky.addColorStop(1, '#5effc9');
    } else {
      sky.addColorStop(0, '#031224');
      sky.addColorStop(0.42, '#092d4a');
      sky.addColorStop(0.78, '#105c6b');
      sky.addColorStop(1, '#29b399');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, groundY);

    // Plasma Spark Sun (iconic luminous sun of the Land of Light)
    const sunX = width * 0.22 + Math.sin(time * 0.2) * 14;
    const sunY = 104 + Math.cos(time * 0.25) * 6;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 210);
    sunGlow.addColorStop(0, 'rgba(255, 255, 240, 0.96)');
    sunGlow.addColorStop(0.22, 'rgba(130, 255, 224, 0.72)');
    sunGlow.addColorStop(0.55, 'rgba(64, 219, 255, 0.22)');
    sunGlow.addColorStop(1, 'rgba(64, 219, 255, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 210, 0, Math.PI * 2);
    ctx.fill();

    // Diagonal light beams radiating from Plasma Spark
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const angle = 0.25 + i * 0.22 + Math.sin(time * 0.6 + i) * 0.03;
      const beamGrad = ctx.createLinearGradient(sunX, sunY, sunX + Math.cos(angle) * 520, sunY + Math.sin(angle) * 520);
      beamGrad.addColorStop(0, 'rgba(135, 255, 232, 0.14)');
      beamGrad.addColorStop(1, 'rgba(135, 255, 232, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX + Math.cos(angle - 0.05) * 620, sunY + Math.sin(angle - 0.05) * 620);
      ctx.lineTo(sunX + Math.cos(angle + 0.05) * 620, sunY + Math.sin(angle + 0.05) * 620);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Twinkling starfield in upper sky
    ctx.fillStyle = 'rgba(215, 252, 255, 0.75)';
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 197.3 - scrollX * 0.04) % width + width) % width;
      const sy = 16 + ((i * 73.1) % 155);
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * 2 + i));
      ctx.globalAlpha = twinkle;
      ctx.fillRect(sx, sy, (i % 3 === 0 ? 2.6 : 1.6), (i % 3 === 0 ? 2.6 : 1.6));
    }
    ctx.globalAlpha = 1;

    // Far Layer: Crystalline Spires of 光之谷 (Parallax 0.14, seamless world-indexed)
    const farSpacing = 220;
    const farScroll = scrollX * 0.14;
    const farBaseIdx = Math.floor(farScroll / farSpacing);
    const farOffset = -(farScroll % farSpacing);
    const farCount = Math.ceil(width / farSpacing) + 2;
    for (let i = -1; i <= farCount; i++) {
      const x = farOffset + i * farSpacing;
      const idx = farBaseIdx + i;
      const h = 135 + Math.abs(Math.sin(idx * 1.9 + 0.7)) * 115;
      const spireGrad = ctx.createLinearGradient(x, groundY - h, x, groundY);
      spireGrad.addColorStop(0, 'rgba(128, 255, 224, 0.55)');
      spireGrad.addColorStop(0.5, 'rgba(24, 134, 150, 0.48)');
      spireGrad.addColorStop(1, 'rgba(8, 48, 66, 0.85)');
      ctx.fillStyle = spireGrad;
      ctx.beginPath();
      ctx.moveTo(x - 56, groundY);
      ctx.lineTo(x - 22, groundY - h * 0.72);
      ctx.lineTo(x, groundY - h);
      ctx.lineTo(x + 26, groundY - h * 0.68);
      ctx.lineTo(x + 62, groundY);
      ctx.closePath();
      ctx.fill();

      // Crystal highlight facet
      ctx.fillStyle = 'rgba(195, 255, 245, 0.22)';
      ctx.beginPath();
      ctx.moveTo(x, groundY - h);
      ctx.lineTo(x - 22, groundY - h * 0.72);
      ctx.lineTo(x - 4, groundY);
      ctx.lineTo(x + 8, groundY);
      ctx.closePath();
      ctx.fill();
    }

    // Starting Landmark: 光之谷 Crystal Archway (visible at departure, slowly scrolls behind)
    const gateX = 110 - scrollX * 0.35;
    if (gateX > -220) {
      this._drawValleyGate(ctx, gateX, groundY, time);
    }

    // Mid Layer: Glowing Emerald-Cyan Valley Cliffs & Monoliths (Parallax 0.38, seamless world-indexed)
    const midSpacing = 175;
    const midScroll = scrollX * 0.38;
    const midBaseIdx = Math.floor(midScroll / midSpacing);
    const midOffset = -(midScroll % midSpacing);
    const midCount = Math.ceil(width / midSpacing) + 2;
    for (let i = -1; i <= midCount; i++) {
      const x = midOffset + i * midSpacing;
      const idx = midBaseIdx + i;
      const mh = 62 + Math.abs(Math.cos(idx * 2.3)) * 58;
      const mg = ctx.createLinearGradient(x, groundY - mh, x, groundY);
      mg.addColorStop(0, 'rgba(72, 245, 205, 0.42)');
      mg.addColorStop(1, 'rgba(7, 38, 56, 0.94)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(x - 70, groundY);
      ctx.lineTo(x - 28, groundY - mh);
      ctx.lineTo(x + 12, groundY - mh * 0.86);
      ctx.lineTo(x + 68, groundY);
      ctx.closePath();
      ctx.fill();

      // Floating mini crystal
      const floatY = groundY - mh - 28 + Math.sin(time * 2.5 + idx) * 7;
      ctx.fillStyle = 'rgba(130, 255, 232, 0.65)';
      ctx.beginPath();
      ctx.moveTo(x, floatY - 11);
      ctx.lineTo(x + 6, floatY);
      ctx.lineTo(x, floatY + 11);
      ctx.lineTo(x - 6, floatY);
      ctx.closePath();
      ctx.fill();
    }

    // Valley Floor / Ground Plane
    const floorGrad = ctx.createLinearGradient(0, groundY, 0, height);
    floorGrad.addColorStop(0, '#2bf5c5');
    floorGrad.addColorStop(0.06, '#0d5e6e');
    floorGrad.addColorStop(0.35, '#072a40');
    floorGrad.addColorStop(1, '#02101d');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, groundY, width, height - groundY);

    // Top luminous rim of valley floor
    ctx.fillStyle = '#9effea';
    ctx.fillRect(0, groundY - 2, width, 4);

    // Scrolling perspective light tiles on ground (Parallax 1.0)
    const tileStep = 84;
    const tileOffset = -(scrollX % tileStep);
    ctx.strokeStyle = 'rgba(102, 255, 224, 0.28)';
    ctx.lineWidth = 2;
    for (let x = tileOffset - tileStep; x < width + tileStep; x += tileStep) {
      ctx.beginPath();
      ctx.moveTo(x, groundY + 2);
      ctx.lineTo(x - 42, height);
      ctx.stroke();
    }

    // Horizontal energy runway lines
    ctx.strokeStyle = 'rgba(88, 243, 255, 0.22)';
    ctx.lineWidth = 1.5;
    [groundY + 22, groundY + 52].forEach((ly) => {
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(width, ly);
      ctx.stroke();
    });

    // Floating 光之谷 light motes
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const mx = ((i * 137 - scrollX * 0.65 + time * 18) % width + width) % width;
      const my = groundY - 20 - ((i * 49 + time * 26) % 240);
      const r = 1.8 + (i % 3) * 1.1;
      ctx.fillStyle = 'rgba(130, 255, 232, 0.45)';
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  _drawValleyGate(ctx, x, groundY, time) {
    ctx.save();
    ctx.translate(x, groundY);

    // Glowing twin crystal pillars
    const glow = 0.7 + 0.3 * Math.sin(time * 3);
    const pillarGrad = ctx.createLinearGradient(0, -210, 0, 0);
    pillarGrad.addColorStop(0, `rgba(175, 255, 240, ${0.85 * glow})`);
    pillarGrad.addColorStop(0.5, 'rgba(42, 200, 195, 0.72)');
    pillarGrad.addColorStop(1, 'rgba(12, 74, 96, 0.9)');

    // Left & right crystal gate columns
    [-58, 58].forEach((px) => {
      ctx.fillStyle = pillarGrad;
      ctx.beginPath();
      ctx.moveTo(px - 18, 0);
      ctx.lineTo(px - 12, -170);
      ctx.lineTo(px, -215);
      ctx.lineTo(px + 12, -170);
      ctx.lineTo(px + 18, 0);
      ctx.closePath();
      ctx.fill();
    });

    // Arch beam between pillars
    ctx.strokeStyle = 'rgba(158, 255, 238, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -148, 58, Math.PI, 0);
    ctx.stroke();

    // Glowing Sign Plaque: 光之谷
    ctx.fillStyle = 'rgba(6, 36, 54, 0.85)';
    ctx.strokeStyle = '#6bffdf';
    ctx.lineWidth = 2;
    this._roundRect(ctx, -46, -182, 92, 30, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c2fff3';
    ctx.font = 'bold 17px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('光 之 谷', 0, -166);

    ctx.restore();
  },

  // Draw Main Ultraman or any of the 9 Distinct Companion Ultramen
  drawUltraman(ctx, x, y, opts = {}) {
    const {
      scale = 1,
      pose = 'run', // 'run' | 'jump' | 'kick' | 'beam' | 'slugger' | 'hurt' | 'fly'
      time = 0,
      hasSlugger = true,
      hp = 5,
      invuln = false,
      style = COMPANION_ROSTER[0],
      showName = false,
      facing = 1,
    } = opts;

    // Blink during invulnerability frames
    if (invuln && Math.floor(time * 22) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.35;
    } else {
      ctx.save();
    }

    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);

    // Shadow on ground when not flying
    if (pose !== 'fly' && pose !== 'jump') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dynamic body tilt & bob
    let bobY = 0;
    let tilt = 0;
    const runCycle = Math.sin(time * 13);
    if (pose === 'run') {
      bobY = Math.abs(runCycle) * -4;
      tilt = 0.09;
    } else if (pose === 'jump') {
      tilt = 0.14;
    } else if (pose === 'kick') {
      tilt = -0.18;
      bobY = -8;
    } else if (pose === 'beam') {
      tilt = 0.04;
    } else if (pose === 'hurt') {
      tilt = -0.26;
    } else if (pose === 'fly') {
      bobY = Math.sin(time * 6) * 4;
      tilt = 0.12;
    }

    ctx.translate(0, bobY);
    ctx.rotate(tilt);

    const pCol = style.primary;
    const sCol = style.secondary;
    const aCol = style.accent;

    // --- BACK LEG ---
    ctx.save();
    ctx.translate(-5, -36);
    if (pose === 'kick') {
      ctx.rotate(0.55);
    } else if (pose === 'jump' || pose === 'fly') {
      ctx.rotate(0.42);
    } else if (pose === 'run') {
      ctx.rotate(-runCycle * 0.55);
    }
    this._drawLimb(ctx, 0, 0, 12, 34, sCol, pCol);
    ctx.restore();

    // --- FRONT LEG (or Ultra Kick leg!) ---
    ctx.save();
    ctx.translate(6, -36);
    if (pose === 'kick') {
      ctx.rotate(-1.38);
      // Fiery kick aura around extended leg
      const kickAura = ctx.createLinearGradient(0, 0, 0, 56);
      kickAura.addColorStop(0, 'rgba(255, 110, 40, 0.25)');
      kickAura.addColorStop(1, 'rgba(255, 224, 90, 0.95)');
      ctx.fillStyle = kickAura;
      ctx.beginPath();
      ctx.ellipse(0, 34, 15, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      this._drawLimb(ctx, 0, 0, 14, 42, sCol, pCol);
    } else if (pose === 'jump' || pose === 'fly') {
      ctx.rotate(-0.35);
      this._drawLimb(ctx, 0, 0, 12, 32, sCol, pCol);
    } else if (pose === 'run') {
      ctx.rotate(runCycle * 0.55);
      this._drawLimb(ctx, 0, 0, 12, 34, sCol, pCol);
    } else {
      ctx.rotate(-0.12);
      this._drawLimb(ctx, 0, 0, 12, 34, sCol, pCol);
    }
    ctx.restore();

    // --- TORSO ---
    // Silver base torso
    ctx.fillStyle = sCol;
    ctx.beginPath();
    ctx.moveTo(-16, -72);
    ctx.lineTo(17, -72);
    ctx.lineTo(13, -34);
    ctx.lineTo(-13, -34);
    ctx.closePath();
    ctx.fill();

    // Iconic red / primary chest & waist markings
    ctx.fillStyle = pCol;
    ctx.beginPath();
    ctx.moveTo(-16, -72);
    ctx.lineTo(17, -72);
    ctx.lineTo(14, -55);
    ctx.lineTo(0, -47);
    ctx.lineTo(-14, -55);
    ctx.closePath();
    ctx.fill();

    // Waist belt / hip red band
    ctx.fillStyle = pCol;
    ctx.fillRect(-13, -42, 26, 9);

    // Special chest armor for Gaia / Seven / Taro / Leo
    if (style.headType === 'gaiaV') {
      ctx.strokeStyle = aCol;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-14, -71);
      ctx.lineTo(0, -52);
      ctx.lineTo(14, -71);
      ctx.stroke();
    } else if (style.headType === 'slugger' || style.headType === 'twinSlugger') {
      // Shoulder protector stripes
      ctx.fillStyle = sCol;
      ctx.fillRect(-16, -72, 32, 7);
      ctx.fillStyle = aCol;
      ctx.fillRect(-13, -70, 5, 3);
      ctx.fillRect(8, -70, 5, 3);
    } else if (style.headType === 'crystal') {
      // Tiga red chest accent
      ctx.fillStyle = aCol;
      ctx.beginPath();
      ctx.moveTo(-11, -70);
      ctx.lineTo(11, -70);
      ctx.lineTo(0, -54);
      ctx.closePath();
      ctx.fill();
    }

    // --- COLOR TIMER (Chest Core) ---
    const isLowHp = hp <= 2 && style.id === 'ultraman' && !showName;
    const timerBlinkOn = Math.floor(time * 9) % 2 === 0;
    const timerCol = isLowHp ? (timerBlinkOn ? '#ff2b47' : '#550914') : style.timerColor;

    ctx.fillStyle = '#536878';
    ctx.beginPath();
    ctx.arc(3, -57, 6.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = timerCol;
    ctx.shadowColor = timerCol;
    ctx.shadowBlur = isLowHp ? 14 : 9;
    ctx.beginPath();
    ctx.arc(3, -57, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // --- ARMS ---
    if (pose === 'beam') {
      // Iconic "+" Crossed-Arms Spacium Beam Pose!
      // Left horizontal forearm
      ctx.fillStyle = sCol;
      ctx.fillRect(-4, -63, 28, 8);
      ctx.fillStyle = pCol;
      ctx.fillRect(-4, -63, 12, 8);
      // Right vertical forearm crossing over
      ctx.fillStyle = sCol;
      ctx.fillRect(14, -84, 9, 32);
      ctx.fillStyle = pCol;
      ctx.fillRect(14, -62, 9, 10);

      // Glowing energy core at the "+" intersection
      const flare = ctx.createRadialGradient(19, -60, 2, 19, -60, 20);
      flare.addColorStop(0, '#ffffff');
      flare.addColorStop(0.45, style.beamColor);
      flare.addColorStop(1, 'rgba(88, 243, 255, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(19, -60, 20, 0, Math.PI * 2);
      ctx.fill();
    } else if (pose === 'slugger') {
      // Overhead throwing arm
      ctx.save();
      ctx.translate(4, -68);
      ctx.rotate(-2.15);
      this._drawLimb(ctx, 0, 0, 9, 28, pCol, sCol);
      ctx.restore();
      // Support arm back
      ctx.save();
      ctx.translate(-8, -66);
      ctx.rotate(0.6);
      this._drawLimb(ctx, 0, 0, 9, 24, pCol, sCol);
      ctx.restore();
    } else if (pose === 'jump' || pose === 'fly') {
      // Classic Ultraman rising fist skyward!
      ctx.save();
      ctx.translate(8, -68);
      ctx.rotate(-2.55);
      this._drawLimb(ctx, 0, 0, 9, 30, pCol, sCol);
      ctx.restore();
      ctx.save();
      ctx.translate(-10, -66);
      ctx.rotate(0.45);
      this._drawLimb(ctx, 0, 0, 9, 25, pCol, sCol);
      ctx.restore();
    } else {
      // Running / Kick arm swing
      const armAngle = pose === 'kick' ? 0.9 : runCycle * 0.65;
      ctx.save();
      ctx.translate(-9, -66);
      ctx.rotate(-armAngle);
      this._drawLimb(ctx, 0, 0, 9, 26, pCol, sCol);
      ctx.restore();

      ctx.save();
      ctx.translate(10, -66);
      ctx.rotate(armAngle - 0.35);
      this._drawLimb(ctx, 0, 0, 9, 26, pCol, sCol);
      ctx.restore();
    }

    // --- HEAD & UNIQUE SILHOUETTES FOR ALL 9 ULTRAMEN ---
    ctx.save();
    ctx.translate(1, -86);

    // Helmet base
    ctx.fillStyle = sCol;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Red cheek/crown accent for some Ultramen
    if (style.headType === 'slugger' || style.headType === 'lion') {
      ctx.fillStyle = pCol;
      ctx.beginPath();
      ctx.arc(0, -3, 14, Math.PI, 0);
      ctx.fill();
    }

    // Head Ornaments / Crests / Horns
    if (style.headType === 'classic') {
      // Main Ultraman fin (vanishes when Head Boomerang Slugger is airborne!)
      if (hasSlugger) {
        ctx.fillStyle = '#f2f9ff';
        ctx.beginPath();
        ctx.moveTo(-4, -13);
        ctx.quadraticCurveTo(3, -27, 8, -14);
        ctx.lineTo(-4, -11);
        ctx.closePath();
        ctx.fill();
        // Subtle cyan sheen on head slugger
        ctx.strokeStyle = '#7bf5ff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    } else if (style.headType === 'slugger') {
      // Ultra Seven Eye Slugger crest
      ctx.fillStyle = '#e8f4ff';
      ctx.beginPath();
      ctx.moveTo(-11, -13);
      ctx.quadraticCurveTo(2, -30, 13, -15);
      ctx.lineTo(5, -11);
      ctx.closePath();
      ctx.fill();
    } else if (style.headType === 'horns') {
      // Taro twin curved horns
      ctx.fillStyle = sCol;
      ctx.beginPath();
      ctx.moveTo(-7, -12);
      ctx.quadraticCurveTo(-15, -28, -4, -30);
      ctx.quadraticCurveTo(-5, -20, -2, -13);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(5, -12);
      ctx.quadraticCurveTo(16, -28, 7, -30);
      ctx.quadraticCurveTo(6, -20, 2, -13);
      ctx.fill();
    } else if (style.headType === 'crystal') {
      // Tiga crest + glowing forehead crystal
      ctx.fillStyle = sCol;
      ctx.beginPath();
      ctx.moveTo(-3, -14);
      ctx.lineTo(2, -24);
      ctx.lineTo(6, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5cf6ff';
      ctx.beginPath();
      ctx.moveTo(5, -10);
      ctx.lineTo(8, -6);
      ctx.lineTo(5, -2);
      ctx.lineTo(2, -6);
      ctx.closePath();
      ctx.fill();
    } else if (style.headType === 'twinSlugger') {
      // Zero twin head sluggers
      ctx.fillStyle = '#dbeeff';
      [-6, 4].forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(ox, -13);
        ctx.lineTo(ox - 5, -29);
        ctx.lineTo(ox + 6, -14);
        ctx.closePath();
        ctx.fill();
      });
    } else if (style.headType === 'tallFin') {
      // Ace tall fin crest
      ctx.fillStyle = sCol;
      ctx.beginPath();
      ctx.moveTo(-5, -13);
      ctx.lineTo(2, -31);
      ctx.lineTo(8, -13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#092a47';
      ctx.beginPath();
      ctx.arc(2, -20, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (style.headType === 'lion') {
      // Leo lion-like crests
      ctx.fillStyle = aCol;
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.lineTo(-18, -19);
      ctx.lineTo(-6, -13);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(4, -26);
      ctx.lineTo(8, -14);
      ctx.fill();
    } else if (style.headType === 'fatherHorns') {
      // Father of Ultra massive wide sweeping horns + iconic chin beard
      ctx.fillStyle = '#fff5cf';
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.quadraticCurveTo(-24, -24, -18, -33);
      ctx.quadraticCurveTo(-11, -22, -2, -14);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(5, -12);
      ctx.quadraticCurveTo(25, -24, 19, -33);
      ctx.quadraticCurveTo(12, -22, 2, -14);
      ctx.fill();
      // White beard silhouette
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-4, 10);
      ctx.lineTo(10, 10);
      ctx.lineTo(6, 18);
      ctx.lineTo(-2, 16);
      ctx.closePath();
      ctx.fill();
    } else if (style.headType === 'gaiaV') {
      // Gaia swept fin + gold forehead gem
      ctx.fillStyle = sCol;
      ctx.beginPath();
      ctx.moveTo(-5, -14);
      ctx.lineTo(4, -25);
      ctx.lineTo(9, -13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffe14d';
      ctx.fillRect(4, -10, 4, 5);
    }

    // Glowing Oval Ultraman Eyes (facing right)
    ctx.fillStyle = style.eyeColor;
    ctx.shadowColor = style.eyeColor;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(6, -2, 5.2, 3.2, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-2, -2, 3.6, 2.7, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Mouth line
    ctx.strokeStyle = 'rgba(30, 45, 65, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(2, 7);
    ctx.lineTo(9, 7);
    ctx.stroke();

    ctx.restore(); // end head

    // Name tag for 9 companions during Ultimate
    if (showName) {
      ctx.save();
      ctx.rotate(-tilt);
      ctx.fillStyle = 'rgba(4, 16, 32, 0.78)';
      this._roundRect(ctx, -38, -128, 76, 18, 6);
      ctx.fill();
      ctx.strokeStyle = style.beamColor;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(style.name, 0, -119);
      ctx.restore();
    }

    ctx.restore();
  },

  _drawLimb(ctx, x, y, w, h, topCol, bottomCol) {
    ctx.fillStyle = topCol;
    this._roundRect(ctx, x - w / 2, y, w, h * 0.56, 4);
    ctx.fill();
    ctx.fillStyle = bottomCol;
    this._roundRect(ctx, x - w / 2, y + h * 0.48, w, h * 0.52, 4);
    ctx.fill();
  },

  // Draw Alien Monster (Ground with Tail Whip & Missile Telegraph, or Sky Flying Monster)
  drawMonster(ctx, m, time) {
    const cfg = MONSTER_TYPES[m.type] || MONSTER_TYPES.baltan;
    if (cfg.flying) {
      this._drawFlyingMonster(ctx, m, cfg, time);
      return;
    }
    ctx.save();
    ctx.translate(m.x, m.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 34 * cfg.scale, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const s = cfg.scale;
    ctx.scale(s, s);

    const walk = Math.sin(time * 9 + m.seed);
    const hitFlash = m.hitFlash > 0;

    // --- ARTICULATED WHIPPING TAIL ---
    ctx.save();
    // Tail state: idle wag, windup (glowing coiled), whip (sweeping forward to the left!)
    let tailPhase = Math.sin(time * 6 + m.seed) * 0.25;
    let tailGlow = false;
    if (m.state === 'tail_windup') {
      tailPhase = -0.85 + Math.sin(time * 40) * 0.12;
      tailGlow = true;
    } else if (m.state === 'tail_whip') {
      tailPhase = 1.55; // whips dramatically forward past front of monster!
      tailGlow = true;
    }

    ctx.strokeStyle = hitFlash ? '#ffffff' : (tailGlow ? '#ff7b24' : cfg.tailColor);
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    if (tailGlow) {
      ctx.shadowColor = '#ff5722';
      ctx.shadowBlur = 16;
    }

    ctx.beginPath();
    if (m.state === 'tail_whip') {
      // Sweeping forward tail strike toward Ultraman (left)
      ctx.moveTo(14, -26);
      ctx.quadraticCurveTo(-18, -8, -82, -26);
      ctx.stroke();

      // Glowing whip crescent shockwave at tail tip
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-68, -28, 30, Math.PI * 0.65, Math.PI * 1.45);
      ctx.stroke();
    } else {
      // Tail curving behind the monster (right side)
      const tipX = 56 + Math.cos(tailPhase) * 14;
      const tipY = -36 + Math.sin(tailPhase) * 26;
      ctx.moveTo(14, -24);
      ctx.quadraticCurveTo(40, -14, tipX, tipY);
      ctx.stroke();

      // Spiked tail tip
      ctx.fillStyle = tailGlow ? '#ffeb3b' : cfg.accent;
      ctx.beginPath();
      ctx.arc(tipX, tipY, tailGlow ? 8 : 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.restore();

    // --- MONSTER LEGS ---
    ctx.fillStyle = hitFlash ? '#ffffff' : cfg.body;
    // Back leg
    ctx.save();
    ctx.translate(10, -28);
    ctx.rotate(-walk * 0.35);
    this._roundRect(ctx, -8, 0, 16, 28, 6);
    ctx.fill();
    ctx.restore();
    // Front leg
    ctx.save();
    ctx.translate(-12, -28);
    ctx.rotate(walk * 0.35);
    this._roundRect(ctx, -8, 0, 16, 28, 6);
    ctx.fill();
    ctx.restore();

    // --- MONSTER BODY ---
    const bob = Math.abs(walk) * -3;
    ctx.translate(0, bob);

    ctx.fillStyle = hitFlash ? '#ffffff' : cfg.body;
    ctx.beginPath();
    ctx.ellipse(0, -48, 28, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Armored belly / chest plates
    ctx.fillStyle = hitFlash ? '#ffe0e0' : cfg.belly;
    ctx.beginPath();
    ctx.ellipse(-8, -46, 14, 21, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Dorsal spikes on back
    ctx.fillStyle = hitFlash ? '#ffffff' : cfg.accent;
    for (let i = 0; i < 3; i++) {
      const sy = -66 + i * 15;
      ctx.beginPath();
      ctx.moveTo(22, sy - 6);
      ctx.lineTo(36, sy);
      ctx.lineTo(22, sy + 6);
      ctx.closePath();
      ctx.fill();
    }

    // --- MONSTER HEAD & TYPE-SPECIFIC FEATURES ---
    ctx.fillStyle = hitFlash ? '#ffffff' : cfg.armor;
    ctx.beginPath();
    ctx.ellipse(-6, -80, 21, 18, -0.1, 0, Math.PI * 2);
    ctx.fill();

    if (m.type === 'baltan') {
      // Giant Baltan Pincer Claws!
      ctx.fillStyle = hitFlash ? '#ffffff' : cfg.armor;
      ctx.beginPath();
      ctx.ellipse(-34, -52, 16, 9, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#092438';
      ctx.beginPath();
      ctx.moveTo(-48, -54);
      ctx.lineTo(-34, -50);
      ctx.lineTo(-47, -46);
      ctx.fill();
      // Antennae
      ctx.strokeStyle = cfg.belly;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, -96);
      ctx.lineTo(-16, -112);
      ctx.moveTo(0, -96);
      ctx.lineTo(6, -111);
      ctx.stroke();
    } else if (m.type === 'gomora') {
      // Twin curved crescent horns + nose horn
      ctx.fillStyle = '#f5e4c3';
      ctx.beginPath();
      ctx.moveTo(-12, -94);
      ctx.quadraticCurveTo(-28, -114, -10, -116);
      ctx.quadraticCurveTo(-12, -104, -5, -94);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-25, -82);
      ctx.lineTo(-36, -90);
      ctx.lineTo(-22, -74);
      ctx.fill();
    } else if (m.type === 'zetton') {
      // Zetton horned crown + glowing yellow face stripe
      ctx.fillStyle = '#181d29';
      ctx.beginPath();
      ctx.moveTo(-10, -94);
      ctx.lineTo(-24, -114);
      ctx.lineTo(-2, -94);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2, -94);
      ctx.lineTo(14, -113);
      ctx.lineTo(10, -92);
      ctx.fill();
      ctx.fillStyle = '#ffe047';
      ctx.fillRect(-20, -88, 7, 16);
    } else if (m.type === 'mech') {
      // Shoulder Missile Pod!
      ctx.fillStyle = '#33224a';
      ctx.strokeStyle = '#ff427b';
      ctx.lineWidth = 2;
      this._roundRect(ctx, -6, -104, 24, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff427b';
      ctx.beginPath();
      ctx.arc(1, -96, 3.5, 0, Math.PI * 2);
      ctx.arc(11, -96, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing Alien Eyes (facing left toward Ultraman)
    ctx.fillStyle = cfg.eye;
    ctx.shadowColor = cfg.eye;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(-16, -82, 6, 4.2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Missile charge glow telegraph at mouth/pod!
    if (m.state === 'missile_windup') {
      const charge = 10 + Math.sin(time * 38) * 4;
      const g = ctx.createRadialGradient(-26, -72, 2, -26, -72, charge + 8);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, '#ff4757');
      g.addColorStop(1, 'rgba(255, 71, 87, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(-26, -72, charge + 8, 0, Math.PI * 2);
      ctx.fill();

      // Telegraph label
      ctx.fillStyle = '#ffdf4d';
      ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🚀 飛彈!', -10, -118);
    } else if (m.state === 'tail_windup') {
      ctx.fillStyle = '#ff8a3d';
      ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ 甩尾!', 0, -118);
    }

    // Monster HP bar above head
    const barW = 54;
    const barH = 6;
    const hpRatio = Math.max(0, m.hp / m.maxHp);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(-barW / 2, -108, barW, barH);
    ctx.fillStyle = hpRatio > 0.45 ? '#ff6b4a' : '#ff2e4c';
    ctx.fillRect(-barW / 2 + 1, -107, (barW - 2) * hpRatio, barH - 2);

    ctx.restore();
  },

  // Draw Flying Sky Alien Monster (天空飛行怪獸，不會發射攻擊)
  _drawFlyingMonster(ctx, m, cfg, time) {
    ctx.save();
    ctx.translate(m.x, m.y);
    const s = cfg.scale;
    ctx.scale(s, s);

    const flap = Math.sin(time * 13 + m.seed);
    const hitFlash = m.hitFlash > 0;

    // Back wing
    ctx.save();
    ctx.translate(8, -46);
    ctx.rotate(-0.35 + flap * 0.62);
    ctx.fillStyle = hitFlash ? '#ffffff' : cfg.tailColor;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(26, -42, 54, -22);
    ctx.quadraticCurveTo(32, -4, 16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Sleek aerial body
    ctx.fillStyle = hitFlash ? '#ffffff' : cfg.body;
    ctx.beginPath();
    ctx.ellipse(0, -40, 32, 16, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Glowing underbelly
    ctx.fillStyle = hitFlash ? '#ffe0e0' : cfg.belly;
    ctx.beginPath();
    ctx.ellipse(-4, -34, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trailing aerodynamic tail streamer (decorative, no attack)
    ctx.strokeStyle = hitFlash ? '#ffffff' : cfg.armor;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(28, -38);
    ctx.quadraticCurveTo(46, -44 + flap * 8, 62, -34 - flap * 6);
    ctx.stroke();

    // Head & horn beak facing left
    ctx.fillStyle = hitFlash ? '#ffffff' : cfg.armor;
    ctx.beginPath();
    ctx.ellipse(-26, -44, 16, 12, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Crest horn
    ctx.fillStyle = hitFlash ? '#ffffff' : cfg.accent;
    ctx.beginPath();
    ctx.moveTo(-24, -55);
    ctx.lineTo(-10, -68);
    ctx.lineTo(-14, -50);
    ctx.closePath();
    ctx.fill();

    // Glowing eye
    ctx.fillStyle = cfg.eye;
    ctx.shadowColor = cfg.eye;
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.ellipse(-32, -46, 5.2, 3.4, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Front flapping wing (larger, sweeping dynamically)
    ctx.save();
    ctx.translate(2, -42);
    ctx.rotate(0.2 - flap * 0.72);
    ctx.fillStyle = hitFlash ? '#ffffff' : cfg.armor;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(22, -48, 56, -28);
    ctx.lineTo(40, -6);
    ctx.lineTo(24, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = cfg.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // HP bar above flying monster
    const barW = 46;
    const barH = 5;
    const hpRatio = Math.max(0, m.hp / m.maxHp);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(-barW / 2, -78, barW, barH);
    ctx.fillStyle = hpRatio > 0.45 ? '#58f3ff' : '#ff4d6d';
    ctx.fillRect(-barW / 2 + 1, -77, (barW - 2) * hpRatio, barH - 2);

    ctx.restore();
  },

  // Draw Collectible Energy Stone (能量石，收集集滿發射十字光波)
  drawEnergyStone(ctx, stone, time) {
    ctx.save();
    const bob = Math.sin(time * 5 + stone.seed) * 6;
    ctx.translate(stone.x, stone.y + bob);

    // Outer pulsing cyan aura
    const pulse = 22 + Math.sin(time * 7 + stone.seed) * 4;
    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, pulse);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    glow.addColorStop(0.45, 'rgba(88, 243, 255, 0.68)');
    glow.addColorStop(1, 'rgba(88, 243, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rotating subtle energy ring
    ctx.save();
    ctx.rotate(time * 2.4 + stone.seed);
    ctx.strokeStyle = 'rgba(180, 255, 250, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 7, 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Faceted crystal gem body
    ctx.fillStyle = '#38e8ff';
    ctx.shadowColor = '#58f3ff';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(12, -3);
    ctx.lineTo(7, 14);
    ctx.lineTo(-7, 14);
    ctx.lineTo(-12, -3);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Bright inner crystal facet
    ctx.fillStyle = '#e8ffff';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(6, -3);
    ctx.lineTo(0, 7);
    ctx.lineTo(-6, -3);
    ctx.closePath();
    ctx.fill();

    // Crisp outline
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(12, -3);
    ctx.lineTo(7, 14);
    ctx.lineTo(-7, 14);
    ctx.lineTo(-12, -3);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  },

  // Draw Spinning Head Boomerang (頭頂飛鏢 / Eye Slugger)
  drawSlugger(ctx, proj, time) {
    ctx.save();
    ctx.translate(proj.x, proj.y);
    ctx.rotate(time * 26);

    // Glowing trail ring
    ctx.strokeStyle = 'rgba(130, 245, 255, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 1.45);
    ctx.stroke();

    // Crescent silver-cyan blade
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#66f0ff';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(-18, -6);
    ctx.quadraticCurveTo(0, -24, 20, -2);
    ctx.quadraticCurveTo(2, -9, -18, -6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#8ef5ff';
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.quadraticCurveTo(0, 22, 16, 2);
    ctx.quadraticCurveTo(0, 9, -14, 6);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.restore();
  },

  // Draw Spacium Beam / Companion Beams
  drawBeam(ctx, x1, y, length, thickness, color, coreColor, time) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Outer plasma aura
    const outerGrad = ctx.createLinearGradient(0, y - thickness, 0, y + thickness);
    outerGrad.addColorStop(0, 'rgba(0,0,0,0)');
    outerGrad.addColorStop(0.25, color);
    outerGrad.addColorStop(0.5, coreColor);
    outerGrad.addColorStop(0.75, color);
    outerGrad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.fillStyle = outerGrad;
    ctx.fillRect(x1, y - thickness, length, thickness * 2);

    // Bright center core
    ctx.fillStyle = coreColor;
    ctx.fillRect(x1, y - thickness * 0.28, length, thickness * 0.56);

    // Pulsing energy rings traveling down the beam
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = 2.5;
    const ringSpacing = 68;
    const offset = (time * 520) % ringSpacing;
    for (let rx = x1 + offset; rx < x1 + length; rx += ringSpacing) {
      ctx.beginPath();
      ctx.ellipse(rx, y, 6, thickness * 0.78, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Muzzle flash star
    const flare = ctx.createRadialGradient(x1, y, 2, x1, y, thickness * 1.4);
    flare.addColorStop(0, '#ffffff');
    flare.addColorStop(0.5, color);
    flare.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(x1, y, thickness * 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  // Draw Alien Missile (飛彈)
  drawMissile(ctx, missile, time) {
    ctx.save();
    ctx.translate(missile.x, missile.y);
    const angle = Math.atan2(missile.vy, missile.vx);
    ctx.rotate(angle);

    // Exhaust flame behind missile (pointing opposite to travel direction)
    const flameLen = 16 + Math.sin(time * 55 + missile.seed) * 6;
    const flame = ctx.createLinearGradient(-14, 0, -14 - flameLen, 0);
    flame.addColorStop(0, '#fff7a8');
    flame.addColorStop(0.5, '#ff7729');
    flame.addColorStop(1, 'rgba(255, 45, 45, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(-14 - flameLen, 0);
    ctx.lineTo(-12, 5);
    ctx.closePath();
    ctx.fill();

    // Missile body
    ctx.fillStyle = '#dde7f0';
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.quadraticCurveTo(8, -7, -12, -6);
    ctx.lineTo(-12, 6);
    ctx.quadraticCurveTo(8, 7, 15, 0);
    ctx.closePath();
    ctx.fill();

    // Glowing warhead tip
    ctx.fillStyle = '#ff3352';
    ctx.shadowColor = '#ff3352';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(5, -5.5);
    ctx.lineTo(5, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Stabilizer fins
    ctx.fillStyle = '#c41e3a';
    ctx.beginPath();
    ctx.moveTo(-7, -6);
    ctx.lineTo(-14, -11);
    ctx.lineTo(-12, -5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-7, 6);
    ctx.lineTo(-14, 11);
    ctx.lineTo(-12, 5);
    ctx.fill();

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

window.COMPANION_ROSTER = COMPANION_ROSTER;
window.MONSTER_TYPES = MONSTER_TYPES;
window.GameRenderer = GameRenderer;
