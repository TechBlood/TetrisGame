const COLS = 10;
const ROWS = 20;
let BLOCK = 30;
const boardCanvas = document.getElementById('board-canvas');
const boardCtx = boardCanvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');
const holdCanvas = document.getElementById('hold-canvas');
const holdCtx = holdCanvas.getContext('2d');
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
const scaler = document.getElementById('scaler');
const gameContainer = document.getElementById('game-container');
const infoPanel = document.getElementById('info-panel');
const sidePanel = document.getElementById('side-panel');

const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const linesEl = document.getElementById('lines');
const finalScoreEl = document.getElementById('final-score');
const gameOverOverlay = document.getElementById('game-over-overlay');
const pauseOverlay = document.getElementById('pause-overlay');
const startOverlay = document.getElementById('start-overlay');
const startOverlayBtn = document.getElementById('start-overlay-btn');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const restartBtn2 = document.getElementById('restart-btn2');
const restartBtn = document.getElementById('restart-btn');
const highScoresOl = document.getElementById('high-scores');
const newRecordEl = document.getElementById('new-record');
const nameEntry = document.getElementById('name-entry');
const playerNameInput = document.getElementById('player-name');
const saveScoreBtn = document.getElementById('save-score-btn');
const garbageBar = document.getElementById('garbage-bar');
const garbageCountEl = document.getElementById('garbage-count');
const themeSelect = document.getElementById('theme-select');
const modeSelect = document.getElementById('mode-select');

const ytUrlInput = document.getElementById('yt-url');
const ytPlayBtn = document.getElementById('yt-play-btn');
const ytStopBtn = document.getElementById('yt-stop-btn');
const ytVolumeInput = document.getElementById('yt-volume');
const vizStyleSelect = document.getElementById('viz-style');
const micBtn = document.getElementById('mic-btn');
const ytWrapper = document.getElementById('yt-wrapper');
const ytTitleEl = document.getElementById('yt-title');
const ytCloseBtn = document.getElementById('yt-close');
const tabBtn = document.getElementById('tab-audio-btn');
const ytAudioHint = document.getElementById('yt-audio-hint');
const ytFallbackBtn = document.getElementById('yt-fallback-btn');
const vizCanvas = document.getElementById('viz-canvas');
const vizCtx = vizCanvas ? vizCanvas.getContext('2d') : null;
const fxLayer = document.getElementById('fx-layer');

const statPiecesEl = document.getElementById('stat-pieces');
const statLinesEl = document.getElementById('stat-lines');
const statTetrisesEl = document.getElementById('stat-tetrises');
const statComboEl = document.getElementById('stat-combo');
const statTspinsEl = document.getElementById('stat-tspins');
const timeMainEl = document.getElementById('time-main');
const timeBox = document.getElementById('time-box');
const statTimeEl = document.getElementById('stat-time');
const statAccEl = document.getElementById('stat-acc');

// ============ TEMAS ============
const THEMES = {
  clasico: { board: '#1a1a2e', boardBorder: '#3a7bd5', title: ['#00d2ff', '#3a7bd5', '#00d2ff'], accent: '#00d2ff', bgTop: '#0f0c29', bgBottom: '#24243e' },
  neon: { board: '#0a0a12', boardBorder: '#39ff14', title: ['#39ff14', '#00ffff', '#39ff14'], accent: '#39ff14', bgTop: '#050510', bgBottom: '#1a0033' },
  oceano: { board: '#04121a', boardBorder: '#00c8ff', title: ['#00c8ff', '#00ffc8', '#00c8ff'], accent: '#00c8ff', bgTop: '#001018', bgBottom: '#00334d' },
  fuego: { board: '#1a0505', boardBorder: '#ff4500', title: ['#ff4500', '#ffd600', '#ff4500'], accent: '#ff8c00', bgTop: '#160505', bgBottom: '#4d1a00' },
  esmeralda: { board: '#052018', boardBorder: '#00ffa3', title: ['#00ffa3', '#7dffd6', '#00ffa3'], accent: '#00ffa3', bgTop: '#04150f', bgBottom: '#0a4d3a' },
  cereza: { board: '#200509', boardBorder: '#ff2e7e', title: ['#ff2e7e', '#ffb3d1', '#ff2e7e'], accent: '#ff2e7e', bgTop: '#1c0408', bgBottom: '#5c0f2a' },
  noche: { board: '#0b0b1c', boardBorder: '#8b7bff', title: ['#8b7bff', '#ffffff', '#8b7bff'], accent: '#8b7bff', bgTop: '#070714', bgBottom: '#1d1b3d' },
  aurora: { board: '#02151d', boardBorder: '#00fff0', title: ['#00fff0', '#00ff88', '#00fff0'], accent: '#00fff0', bgTop: '#010f14', bgBottom: '#0a3d4d' }
};

let theme = THEMES.clasico;

function applyTheme(name) {
  theme = THEMES[name] || THEMES.clasico;
  const titleEl = document.querySelector('#game-title');
  if (titleEl) {
    titleEl.style.background = `linear-gradient(90deg, ${theme.title[0]}, ${theme.title[1]}, ${theme.title[2]})`;
    titleEl.style.webkitBackgroundClip = 'text';
    titleEl.style.backgroundClip = 'text';
    titleEl.style.webkitTextFillColor = 'transparent';
  }
  boardCanvas.style.borderColor = theme.boardBorder;
  boardCanvas.style.boxShadow = `0 0 30px ${theme.boardBorder}`;
  document.documentElement.style.setProperty('--accent', theme.accent);
}

// ============ AUDIO & RUIDO ============
let audioCtx = null;
let soundEnabled = true;

function getAudioContext() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function initAudio() {
  getAudioContext();
}

function scheduleNoise(when, dur, vol, high) {
  if (!soundEnabled || !audioCtx) return;
  const bufferSize = audioCtx.sampleRate * dur;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1);
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = high ? 'highpass' : 'bandpass';
  filter.frequency.value = high ? 6000 : 1800;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(vol, when);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(sfxOut() || audioCtx.destination);
  src.start(when);
  src.stop(when + dur + 0.02);
}

function playTone(freq, duration, type = 'square', volume = 0.04, when = 0) {
  if (!soundEnabled || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const start = audioCtx.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(sfxOut() || audioCtx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

const SOUNDS = {
  move: () => playTone(200, 0.04, 'square', 0.02),
  rotate: () => playTone(320, 0.05, 'square', 0.02),
  drop: () => playTone(120, 0.08, 'square', 0.03),
  hardDrop: () => playTone(80, 0.1, 'sawtooth', 0.05),
  clear: (count) => [0, 1, 2, 3].slice(0, count).forEach(i => playTone(523 * Math.pow(1.26, i), 0.1, 'square', 0.04, i * 0.08)),
  hold: () => playTone(400, 0.05, 'triangle', 0.03),
  gameOver: () => [220, 220, 165, 165, 165, 165, 220].forEach((f, i) => playTone(f, 0.18, 'sawtooth', 0.04, i * 0.15)),
  levelUp: () => playTone(660, 0.12, 'square', 0.04),
  special: () => [523, 659, 784, 1047].forEach((f, i) => playTone(f, 0.14, 'triangle', 0.05, i * 0.07)),
  garbage: () => playTone(90, 0.12, 'sawtooth', 0.04),
  lock: () => playTone(150, 0.06, 'square', 0.03),
  explosion: () => {
    playTone(180, 0.12, 'sawtooth', 0.05);
    playTone(90, 0.15, 'square', 0.04, 0.03);
    scheduleNoise(audioCtx ? audioCtx.currentTime : 0, 0.15, 0.15, false);
  },
};

let gameMode = 'maraton';          // modo elegido en el menú
let activeMode = 'maraton';        // modo de la partida en curso (se fija al iniciar)
const SPRINT_LINES = 40;
const ULTRA_MS = 120000;
const MODES = ['maraton', 'relax', 'sprint', 'ultra'];
const MODE_LABEL = { maraton: 'Maratón', relax: 'Relax', sprint: 'Sprint', ultra: 'Ultra' };
let recordsViewMode = 'maraton';   // modo cuyos récords se muestran en el panel / Game Over
let sheetRecMode = 'maraton';      // modo que muestra la lista de Ajustes

const SHAPES = [
  { id: 0, name: 'I', color: '#00e5ff', matrix: [[1,1,1,1]] },
  { id: 1, name: 'J', color: '#3a7bd5', matrix: [[1,0,0],[1,1,1]] },
  { id: 2, name: 'L', color: '#ff9100', matrix: [[0,0,1],[1,1,1]] },
  { id: 3, name: 'O', color: '#ffd600', matrix: [[1,1],[1,1]] },
  { id: 4, name: 'S', color: '#69f0ae', matrix: [[0,1,1],[1,1,0]] },
  { id: 5, name: 'T', color: '#d500f9', matrix: [[0,1,0],[1,1,1]] },
  { id: 6, name: 'Z', color: '#ff1744', matrix: [[1,1,0],[0,1,1]] },
];

const SRS_KICKS = {
  JLSTZ: [
    [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
    [[0,0],[1,0],[1,-1],[0,2],[1,2]],
    [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
    [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
  ],
  I: [
    [[0,0],[-2,0],[1,0],[-2,-1],[1,2]],
    [[0,0],[2,0],[-1,0],[2,1],[-1,-2]],
    [[0,0],[-1,0],[2,0],[-1,2],[2,-1]],
    [[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
  ],
};

// Posición de la matriz recortada dentro de su caja SRS (3x3, 4x4 para la I) en cada orientación.
// Las tablas de wall-kick SRS asumen ese pivote; con matrices recortadas las patadas quedaban cortas junto a las paredes.
const SRS_BOX = {};
SHAPES.forEach((s) => {
  const n = s.name === 'I' ? 4 : (s.name === 'O' ? 2 : 3);
  const r0 = s.name === 'I' ? 1 : 0;
  let box = Array.from({ length: n }, () => Array(n).fill(0));
  s.matrix.forEach((row, r) => row.forEach((v, c) => { if (v) box[r + r0][c] = 1; }));
  const states = [];
  for (let k = 0; k < 4; k++) {
    let minR = n, minC = n, maxR = -1, maxC = -1;
    box.forEach((row, r) => row.forEach((v, c) => {
      if (v) { minR = Math.min(minR, r); minC = Math.min(minC, c); maxR = Math.max(maxR, r); maxC = Math.max(maxC, c); }
    }));
    states.push({ dr: minR, dc: minC, matrix: box.slice(minR, maxR + 1).map(row => row.slice(minC, maxC + 1)) });
    box = rotateMatrixCW(box);
  }
  SRS_BOX[s.name] = states;
});

// ============ SKINS DE PIEZAS (colores clásicos o paleta derivada del tema) ============
let pieceSkin = 'classic';   // 'classic' | 'theme'
try { if (localStorage.getItem('tetris_skin') === 'theme') pieceSkin = 'theme'; } catch (e) {}
const ID_BY_COLOR = {};
SHAPES.forEach((s) => { ID_BY_COLOR[s.color] = s.id; });
const skinCache = {};

function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    h = max === r ? ((g - b) / d) % 6 : (max === g ? (b - r) / d + 2 : (r - g) / d + 4);
    h *= 60;
    if (h < 0) h += 360;
  }
  const l = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return [h, s * 100, l * 100];
}
function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const x = (v) => Math.round(255 * v).toString(16).padStart(2, '0');
  return '#' + x(f(0)) + x(f(8)) + x(f(4));
}
function themePalette() {
  const key = theme.accent;
  if (!skinCache[key]) {
    const [h, s] = hexToHsl(theme.accent);
    const lightness = [62, 52, 70, 58, 46, 66, 54];   // I, J, L, O, S, T, Z: matiz ±60° alrededor del tema y brillos alternados
    skinCache[key] = lightness.map((l, i) => hslToHex((h + (i - 3) * 20 + 360) % 360, Math.max(65, s), l));
  }
  return skinCache[key];
}
function skinColor(c) {
  if (pieceSkin !== 'theme') return c;
  const id = ID_BY_COLOR[c];
  return id === undefined ? c : themePalette()[id];
}

// ============ ESTADO ============
let board = [];
let currentPiece = null;
let nextQueue = [];
let nextPiece = null;
let holdPiece = null;
let canHold = true;
let score = 0;
let level = 1;
let lines = 0;
let gameOver = false;
let started = false;
let paused = false;
let dropInterval = 1000;
let dropTimer = 0;
let lockDelay = 0;
let lastTime = 0;
let animationId = null;
let gameStartMs = 0;
let elapsedMs = 0;

let garbageLines = 0;
let combo = 0;
let b2b = false;
let lastMoveRotate = false, lastKickIdx = -1;   // para detectar T-spins
let clearInfo = null, endReason = 'topout', goalMs = null;

let stats = { pieces: 0, lines: 0, tetrises: 0, tspins: 0, combo: 0, placed: 0 };
let lineEffect = { active: false, rows: [], t: 0, done: false };
let impactParticles = [];
let particles = [];

// ============ TABLERO Y PANTALLA ============
const holdBox = document.getElementById('hold-box');
const touchControls = document.getElementById('touch-controls');
const coarse = window.matchMedia('(pointer: coarse)').matches;

// --- Sensibilidad táctil (1-10): más alta = menos desplazamiento del dedo por celda ---
let touchSens = 5;
try { touchSens = Math.min(10, Math.max(1, parseInt(localStorage.getItem('tetris_touch_sens')) || 5)); } catch (e) {}
const gestureStep = () => BLOCK * (1.5 - touchSens * 0.11);

// --- Panel de ajustes (solo móvil): se construye una vez y recibe los controles existentes ---
const sheetEls = ['theme-picker', 'skin-box', 'mode-box', 'music-box', 'youtube-box'].map(id => document.getElementById(id));
const sheetSlots = sheetEls.map(el => { const ph = document.createComment(''); el.before(ph); return ph; });
const sheet = document.createElement('div');
sheet.id = 'settings-sheet';
sheet.innerHTML = `
  <div class="sheet-handle"></div>
  <div class="sheet-head"><h3>Ajustes</h3><button id="sheet-close" aria-label="Cerrar">✕</button></div>
  <section class="sheet-sec"><h4>Apariencia</h4><div class="sheet-grid2" id="sec-look"></div></section>
  <section class="sheet-sec"><h4>Modo de juego</h4><div id="sec-mode"></div></section>
  <section class="sheet-sec"><h4>Música y sonido</h4><div id="sec-music-opt"></div></section>
  <section class="sheet-sec"><h4>Controles táctiles</h4>
    <div class="ts-head"><span>Sensibilidad</span><b id="sens-val"></b></div>
    <input type="range" id="touch-sens" min="1" max="10" step="1">
    <p class="ts-hint">Más alta = la pieza responde con menos movimiento del dedo y la caída instantánea se activa con un deslizamiento más suave.</p>
    <div class="vib-row"><label for="vib-select">Vibración</label>
      <select id="vib-select"><option value="on">Activada</option><option value="off">Desactivada</option></select></div>
    <ul class="ts-help">
      <li>Toca (o doble toque): rotar</li>
      <li>Arrastra despacio: mover o bajar</li>
      <li>Desliza rápido hacia abajo: caída instantánea</li>
      <li>Desliza hacia arriba o toca MANTENER: guardar pieza</li>
    </ul>
  </section>
  <section class="sheet-sec"><h4>🏆 Récords</h4><div class="chips" id="rec-chips"></div><ol id="sheet-scores" class="scores"></ol></section>
  <details class="sheet-sec" id="sec-music"><summary>🎵 Fondo de YouTube y visualizador</summary><div id="sec-music-body"></div></details>`;
gameContainer.appendChild(sheet);
const recChips = sheet.querySelector('#rec-chips');
MODES.forEach((m) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.dataset.mode = m;
  b.textContent = MODE_LABEL[m];
  b.addEventListener('click', () => { sheetRecMode = m; drawHighScores(); });
  recChips.appendChild(b);
});
const sheetTargets = ['#sec-look', '#sec-look', '#sec-mode', '#sec-music-opt', '#sec-music-body'].map(q => sheet.querySelector(q));

let sheetPaused = false;
let ddOpen = null;   // menú desplegable abierto
function openSheet() {
  gameContainer.classList.add('settings-open');
  sheetRecMode = started ? activeMode : gameMode;
  drawHighScores();
  if (started && !paused && !gameOver) { togglePause(); sheetPaused = true; }
}
function closeSheet() {
  closeDropdown();
  gameContainer.classList.remove('settings-open');
  if (sheetPaused && paused) togglePause();
  sheetPaused = false;
}
sheet.querySelector('#sheet-close').addEventListener('click', closeSheet);
gameContainer.addEventListener('click', (e) => {
  if (e.target === gameContainer && gameContainer.classList.contains('settings-open')) closeSheet();
});
const sensInput = sheet.querySelector('#touch-sens');
const sensVal = sheet.querySelector('#sens-val');
sensInput.value = touchSens;
sensVal.textContent = touchSens;
sensInput.addEventListener('input', () => {
  touchSens = +sensInput.value;
  sensVal.textContent = touchSens;
  try { localStorage.setItem('tetris_touch_sens', String(touchSens)); } catch (e) {}
});

function arrangeForMode(mobile) {
  sheetEls.forEach((el, i) => mobile ? sheetTargets[i].appendChild(el) : sheetSlots[i].before(el));
  if (!mobile) closeSheet();
}

function fitToScreen() {
  const winW = window.innerWidth;
  const winH = window.innerHeight;
  const isMobile = winW < 700 || (coarse && winH < 600);
  const was = gameContainer.classList.contains('mobile');
  gameContainer.classList.toggle('mobile', isMobile);
  if (isMobile !== was) arrangeForMode(isMobile);

  let newBlock;
  let availH = 0;
  if (isMobile) {
    infoPanel.style.height = '';
    sidePanel.style.height = '';
    gameContainer.style.setProperty('--vpad', '0px');
    const cs = getComputedStyle(gameContainer);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const side = holdBox.getBoundingClientRect().width;
    const availW = gameContainer.clientWidth - padX - 2 * side - 16 - 6;
    availH = gameContainer.clientHeight - padY - touchControls.offsetHeight - 8 - 6;
    newBlock = Math.max(14, Math.floor(Math.min(availW / COLS, availH / ROWS)));
  } else {
    const vw = document.documentElement.clientWidth || winW;
    const vh = document.documentElement.clientHeight || winH;
    const panelW = Math.max(150, Math.min(190, winW * 0.13));
    const availW = vw - 2 * panelW - 36 - 28;
    newBlock = Math.max(16, Math.min(Math.floor(availW / COLS), Math.floor(vh * 0.86 / ROWS)));
  }
  if (newBlock !== BLOCK || !boardCanvas.style.width) {
    BLOCK = newBlock;
    resizeProcessor();
  }
  if (isMobile) {
    // centra verticalmente el conjunto tablero + indicadores
    gameContainer.style.setProperty('--vpad', Math.max(0, Math.floor((availH - ROWS * BLOCK) / 2)) + 'px');
  } else {
    const bh = boardCanvas.offsetHeight;
    infoPanel.style.height = bh + 'px';
    sidePanel.style.height = bh + 'px';
  }
}

function resizeProcessor() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  boardCanvas.width = COLS * BLOCK * dpr;
  boardCanvas.height = ROWS * BLOCK * dpr;
  boardCanvas.style.width = COLS * BLOCK + 'px';
  boardCanvas.style.height = ROWS * BLOCK + 'px';
  boardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  nextCanvas.width = 90; nextCanvas.height = 90;
  holdCanvas.width = 90; holdCanvas.height = 90;
}

function resizeBoard() {
  resizeProcessor();
  fitToScreen();
}

function createBoard() {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

let bag = [];
function refillBag() {
  bag = SHAPES.slice().sort(() => Math.random() - 0.5);
}
function nextFromBag() {
  if (bag.length === 0) refillBag();
  return bag.shift();
}

function spawnPiece(piece = null) {
  lastMoveRotate = false;
  let type = piece;
  if (!type) {
    while (nextQueue.length < 2) nextQueue.push(nextFromBag());
    type = nextQueue.shift();
  }
  currentPiece = {
    type: type,
    matrix: type.matrix.map(row => [...row]),
    row: 0,
    col: Math.floor((COLS - type.matrix[0].length) / 2),
    r: 0,
  };
  while (nextQueue.length < 1) nextQueue.push(nextFromBag());
  nextPiece = nextQueue[0];
  canHold = true;
  lockDelay = 0;
  if (collides(currentPiece.matrix, currentPiece.row, currentPiece.col)) {
    gameOver = true;
    endGame();
  }
  stats.pieces++;
}

function collides(matrix, row, col) {
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c]) {
        const newCol = col + c;
        const newRow = row + r;
        if (newCol < 0 || newCol >= COLS || newRow >= ROWS) return true;
        if (newRow >= 0 && board[newRow][newCol]) return true;
      }
    }
  }
  return false;
}

function rotateMatrixCW(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const newMatrix = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      newMatrix[c][rows - 1 - r] = matrix[r][c];
    }
  }
  return newMatrix;
}

function rotatePiece() {
  if (gameOver || paused || !currentPiece) return;
  const typeName = currentPiece.type.name;
  const oldR = currentPiece.r;
  const newR = (oldR + 1) % 4;
  const st = SRS_BOX[typeName];
  const rotated = st[newR].matrix.map(row => row.slice());
  // Dónde queda la matriz nueva respecto al mismo pivote SRS
  const baseRow = currentPiece.row - st[oldR].dr + st[newR].dr;
  const baseCol = currentPiece.col - st[oldR].dc + st[newR].dc;
  const kicks = (typeName === 'I' ? SRS_KICKS.I : SRS_KICKS.JLSTZ)[oldR];

  for (let ki = 0; ki < kicks.length; ki++) {
    const [dx, dy] = kicks[ki];
    const newCol = baseCol + dx;
    const newRow = baseRow - dy;
    if (!collides(rotated, newRow, newCol)) {
      currentPiece.matrix = rotated;
      currentPiece.col = newCol;
      currentPiece.row = newRow;
      currentPiece.r = newR;
      lockDelay = 0;
      lastMoveRotate = true;
      lastKickIdx = ki;
      SOUNDS.rotate();
      return;
    }
  }
}

function rotatePiece180() {
  rotatePiece();
  rotatePiece();
}

function moveLeft() {
  if (gameOver || paused || !currentPiece) return;
  if (!collides(currentPiece.matrix, currentPiece.row, currentPiece.col - 1)) {
    currentPiece.col--;
    lockDelay = 0;
    lastMoveRotate = false;
    SOUNDS.move();
  }
}

function moveRight() {
  if (gameOver || paused || !currentPiece) return;
  if (!collides(currentPiece.matrix, currentPiece.row, currentPiece.col + 1)) {
    currentPiece.col++;
    lockDelay = 0;
    lastMoveRotate = false;
    SOUNDS.move();
  }
}

function moveDown() {
  if (gameOver || paused || !currentPiece) return false;
  if (!collides(currentPiece.matrix, currentPiece.row + 1, currentPiece.col)) {
    currentPiece.row++;
    lockDelay = 0;
    lastMoveRotate = false;
    return true;
  }
  return false;
}

function hardDrop() {
  if (gameOver || paused || !currentPiece) return;
  const startRow = currentPiece.row;
  let dist = 0;
  while (!collides(currentPiece.matrix, currentPiece.row + 1, currentPiece.col)) {
    currentPiece.row++;
    dist++;
  }
  if (dist > 0) lastMoveRotate = false;
  score += dist * 2;
  stats.placed++;
  SOUNDS.hardDrop();
  spawnHardDropParticles();
  spawnDropTrail(startRow);
  lockPiece();
}

function merge() {
  const { matrix, row, col, type } = currentPiece;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c]) {
        const rr = row + r;
        const cc = col + c;
        if (rr >= 0) board[rr][cc] = type.color;
      }
    }
  }
}

const LINE_POINTS = [0, 100, 300, 500, 800];
const TSPIN_POINTS = [400, 800, 1200, 1600];
const MINI_POINTS = [100, 200, 400, 400];

// Regla de las 3 esquinas: T girada en el último movimiento y ≥3 de las 4 esquinas de su caja 3x3 ocupadas
// (paredes y suelo cuentan). "Mini" si no están ocupadas las dos esquinas frontales, salvo la patada nº5 de SRS.
function detectTSpin() {
  const p = currentPiece;
  if (!p || p.type.name !== 'T' || !lastMoveRotate) return null;
  const st = SRS_BOX.T[p.r];
  const bx = p.col - st.dc, by = p.row - st.dr;
  const occ = (x, y) => x < 0 || x >= COLS || y >= ROWS || (y >= 0 && board[y][x] !== 0);
  const A = occ(bx, by), B = occ(bx + 2, by), C = occ(bx, by + 2), D = occ(bx + 2, by + 2);   // sup-izq, sup-der, inf-izq, inf-der
  if (A + B + C + D < 3) return null;
  const front = [[A, B], [B, D], [C, D], [A, C]][p.r];   // lado hacia el que apunta la T (arriba, derecha, abajo, izquierda)
  return (front[0] && front[1]) || lastKickIdx === 4 ? 'tspin' : 'mini';
}

function clearLines(spin) {
  const clearedRows = [];
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r].every(cell => cell !== 0)) clearedRows.push(r);
  }
  const n = clearedRows.length;
  if (n === 0) {
    if (spin) {   // T-spin sin líneas: da puntos, no rompe el Back-to-Back
      score += (spin === 'mini' ? MINI_POINTS[0] : TSPIN_POINTS[0]) * level;
      stats.tspins++;
      showFloatText(spin === 'mini' ? 'T-SPIN MINI' : 'T-SPIN', 'medium', '#d500f9');
      SOUNDS.special();
      vibrate([20, 30, 40]);
    }
    combo = 0;
    return clearedRows;
  }
  const k = Math.min(n, 3);
  const base = spin === 'tspin' ? TSPIN_POINTS[k] : (spin === 'mini' ? MINI_POINTS[k] : LINE_POINTS[Math.min(n, 4)]);
  const difficult = n === 4 || !!spin;               // Tetris o T-spin con líneas
  const b2bApplied = difficult && b2b;
  let total = base * level;
  if (b2bApplied) total = Math.floor(total * 1.5);   // Back-to-Back ×1.5
  if (combo > 0) total += 50 * combo * level;
  combo++;
  stats.combo = Math.max(stats.combo, combo - 1);
  if (n === 4) stats.tetrises++;
  if (spin) stats.tspins++;
  b2b = difficult;

  // Perfect Clear: el tablero queda vacío tras quitar estas filas
  const perfect = board.every((row, r) => clearedRows.indexOf(r) >= 0 || row.every(c => c === 0));
  if (perfect) total += (n === 4 && b2bApplied ? 3200 : [0, 800, 1200, 1800, 2000][Math.min(n, 4)]) * level;

  score += total;
  lines += n;
  stats.lines += n;
  clearInfo = { lines: n, spin, b2b: b2bApplied, perfect };
  if (activeMode === 'sprint' && lines >= SPRINT_LINES && goalMs === null) goalMs = performance.now() - gameStartMs;

  const newLevel = Math.floor(lines / 10) + 1;
  if (newLevel > level) SOUNDS.levelUp();
  level = newLevel;
  // Solo Maratón y Ultra aceleran; Relax y Sprint mantienen velocidad constante
  dropInterval = (activeMode === 'maraton' || activeMode === 'ultra') ? Math.max(80, 1000 - (level - 1) * 70) : 1000;

  startLineEffect(clearedRows);
  return clearedRows;
}

function finishClear() {
  for (const r of lineEffect.rows) {
    board.splice(r, 1);
    board.unshift(Array(COLS).fill(0));
  }
  SOUNDS.clear(Math.min(lineEffect.rows.length, 4));
  lineEffect.active = false;
  lineEffect.done = true;
  spawnRowExplosion(lineEffect.rows);
  showClearAnimation(lineEffect.rows);
  addGarbageForClear(lineEffect.rows.length);
  if (garbageLines > 0) {
    addGarbageRows(garbageLines);
    checkGarbageGameOver();
  }
  if (!gameOver && activeMode === 'sprint' && lines >= SPRINT_LINES) finishRun('goal');
}

function checkGarbageGameOver() {
  if (board[0].some(cell => cell !== 0) || board[1].some(cell => cell !== 0)) {
    gameOver = true;
    endGame();
  }
}

function startLineEffect(rows) {
  lineEffect = { active: true, rows: rows.slice().sort((a, b) => a - b), t: 0, done: false };
}

function lockPiece() {
  const spin = detectTSpin();   // hay que mirarlo antes de fusionar la pieza con el tablero
  merge();
  SOUNDS.lock();
  vibrate(8);
  const cleared = clearLines(spin);
  if (cleared && cleared.length === 0) {
    spawnPiece();
    updateScore();
  } else {
    currentPiece = null;
  }
}

function addGarbageForClear(clearedCount) {
  if (activeMode === 'maraton' && clearedCount >= 4) {   // solo en Maratón
    garbageLines += level - 1;
    SOUNDS.garbage();
    updateGarbageDisplay();
  }
}

function addGarbageRows(n) {
  if (n <= 0) return;
  for (let i = 0; i < n; i++) {
    board.shift();
    const newRow = Array(COLS).fill('garbage');
    newRow[Math.floor(Math.random() * COLS)] = 0;
    board.push(newRow);
  }
  garbageLines = 0;
  updateGarbageDisplay();
}

function updateGarbageDisplay() {
  if (garbageLines > 0) {
    garbageBar.classList.remove('hidden');
    garbageCountEl.textContent = garbageLines;
  } else {
    garbageBar.classList.add('hidden');
  }
}

function holdPieceFunc() {
  if (gameOver || paused || !canHold || !currentPiece) return;
  const currentType = currentPiece.type;
  let replacement = holdPiece ? holdPiece : nextFromBag();
  holdPiece = currentType;
  spawnPiece(replacement);
  canHold = false;
  SOUNDS.hold();
}

// ============ UI & PUNTUACIONES ============
function updateScore() {
  scoreEl.textContent = score;
  levelEl.textContent = level;
  linesEl.textContent = (started ? activeMode : gameMode) === 'sprint' ? lines + '/' + SPRINT_LINES : lines;
  statPiecesEl.textContent = stats.pieces;
  statLinesEl.textContent = stats.lines;
  statTetrisesEl.textContent = stats.tetrises;
  statComboEl.textContent = combo > 1 ? combo - 1 : 0;
  if (statTspinsEl) statTspinsEl.textContent = stats.tspins;
}

function updateAccuracy() {
  statAccEl.textContent = stats.pieces === 0 ? '100%' : Math.round((stats.placed / stats.pieces) * 100) + '%';
}

function fmtClock(ms, cs) {
  const total = Math.max(0, ms);
  const secs = Math.floor(total / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return cs ? mm + ':' + ss + '.' + String(Math.floor((total % 1000) / 10)).padStart(2, '0') : mm + ':' + ss;
}

function updateTimeDisplay() {
  const mode = started ? activeMode : gameMode;
  let txt, danger = false;
  if (mode === 'ultra') {               // cuenta atrás
    const rem = Math.max(0, ULTRA_MS - elapsedMs);
    txt = fmtClock(Math.ceil(rem / 1000) * 1000);
    danger = started && !gameOver && rem <= 10000;
  } else {
    txt = fmtClock(elapsedMs, mode === 'sprint');
  }
  statTimeEl.textContent = fmtClock(elapsedMs);
  if (timeMainEl) { timeMainEl.textContent = txt; timeBox.classList.toggle('danger', danger); }
}

// ============ DIBUJO ============
function drawBlock(ctx, x, y, color, size, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x, y, size, size * 0.15);
  ctx.fillRect(x, y, size * 0.15, size);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.strokeRect(x, y, size, size);
  ctx.globalAlpha = 1;
}

// Bloque de basura: obsidiana con una onda de energía (color del tema) que recorre la fila
function drawGarbageBlock(ctx, x, y, s, c, r) {
  const t = performance.now() / 1000;
  const m = s * 0.14;
  ctx.fillStyle = '#3d4170';
  ctx.fillRect(x, y, s, s);
  ctx.fillStyle = '#2b2e55';
  ctx.fillRect(x + m, y + m, s - 2 * m, s - 2 * m);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(x, y, s, s * 0.1);
  ctx.fillRect(x, y, s * 0.1, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x, y + s * 0.9, s, s * 0.1);
  ctx.fillRect(x + s * 0.9, y, s * 0.1, s);
  const wave = Math.max(0, Math.sin(t * 2.4 - c * 0.65 + r * 1.3));
  const glow = wave * wave * wave;
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.12 + 0.6 * glow;
  ctx.fillRect(x + m, y + m, s - 2 * m, s - 2 * m);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.25 + 0.5 * glow;
  ctx.strokeRect(x + m + 0.5, y + m + 0.5, s - 2 * m - 1, s - 2 * m - 1);
  ctx.globalAlpha = 1;
}

function getGhostRow() {
  if (!currentPiece) return 0;
  let row = currentPiece.row;
  while (!collides(currentPiece.matrix, row + 1, currentPiece.col)) row++;
  return row;
}

function drawBoard() {
  boardCtx.clearRect(0, 0, boardCanvas.width, boardCanvas.height);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = board[r][c];
      if (cell === 'garbage') {
        drawGarbageBlock(boardCtx, c * BLOCK, r * BLOCK, BLOCK, c, r);
      } else if (cell) {
        drawBlock(boardCtx, c * BLOCK, r * BLOCK, skinColor(cell), BLOCK);
      }
    }
  }

  if (currentPiece && !gameOver) {
    const { matrix, row, col, type } = currentPiece;
    const ghostRow = getGhostRow();

    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c]) {
          const cc = col + c;
          const gr = ghostRow + r;
          if (gr !== row + r) {
            boardCtx.fillStyle = skinColor(type.color);
            boardCtx.globalAlpha = 0.2;
            boardCtx.fillRect(cc * BLOCK, gr * BLOCK, BLOCK, BLOCK);
            boardCtx.globalAlpha = 1;
          }
        }
      }
    }

    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c] && row + r >= 0) {
          drawBlock(boardCtx, (col + c) * BLOCK, (row + r) * BLOCK, skinColor(type.color), BLOCK);
        }
      }
    }
  }

  if (lineEffect.active) {
    for (const r of lineEffect.rows) {
      boardCtx.fillStyle = `rgba(255,255,255,${0.6 * (1 - lineEffect.t)})`;
      boardCtx.fillRect(0, r * BLOCK, boardCanvas.width, BLOCK);
    }
  }
}

function drawMiniPiece(ctx, piece) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (!piece) return;
  const matrix = piece.matrix;
  const size = Math.floor(ctx.canvas.width / 3.4);
  const offsetX = (ctx.canvas.width - matrix[0].length * size) / 2;
  const offsetY = (ctx.canvas.height - matrix.length * size) / 2;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c]) {
        drawBlock(ctx, offsetX + c * size, offsetY + r * size, skinColor(piece.color), size);
      }
    }
  }
}

function draw() {
  drawBoard();
  drawDropTrails();
  drawImpactParticles();
  drawMiniPiece(nextCtx, nextPiece);
  drawMiniPiece(holdCtx, holdPiece);
}

function initParticles() {
  particles = Array.from({ length: 40 }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: Math.random() * 3 + 1,
    speed: Math.random() * 0.0015 + 0.0005,
    drift: (Math.random() - 0.5) * 0.4,
    alpha: Math.random() * 0.5 + 0.1,
  }));
}

function drawBackground() {
  const w = window.innerWidth, h = window.innerHeight;
  if (bgCanvas.width !== w) bgCanvas.width = w;
  if (bgCanvas.height !== h) bgCanvas.height = h;
  const grad = bgCtx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, theme.bgTop);
  grad.addColorStop(1, theme.bgBottom);
  bgCtx.fillStyle = grad;
  bgCtx.fillRect(0, 0, w, h);

  const t = performance.now() / 1000;
  for (const p of particles) {
    p.y += p.speed;
    p.x += p.drift * 0.01;
    if (p.y > 1) { p.y = -0.05; p.x = Math.random(); }
    bgCtx.fillStyle = theme.accent;
    bgCtx.globalAlpha = p.alpha * (0.7 + 0.3 * Math.sin(t * 2 + p.x * 10));
    bgCtx.beginPath();
    bgCtx.arc(p.x * w, p.y * h, p.size, 0, Math.PI * 2);
    bgCtx.fill();
  }
  bgCtx.globalAlpha = 1;
}

function spawnExplosion(row, col, color, count, square = true) {
  color = skinColor(color);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (Math.random() * 0.12 + 0.05) * BLOCK / 30;
    impactParticles.push({
      x: (col + 0.5) * BLOCK,
      y: (row + 0.5) * BLOCK,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: Math.random() * 0.02 + 0.012,
      size: (Math.random() * 0.5 + 0.3) * BLOCK * 0.5,
      color: color,
      square: square,
      gravity: 0.0022 * BLOCK / 30,
    });
  }
}

function spawnRowExplosion(rows) {
  for (const r of rows) {
    for (let c = 0; c < COLS; c++) {
      if (board[r] && board[r][c]) spawnExplosion(r, c, board[r][c], 2, true);
    }
  }
  SOUNDS.explosion();
}

// ============ ESTELA DE LUZ (caída instantánea) ============
let dropTrails = [];
function hexToRgbStr(hex) {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
}

function spawnDropTrail(startRow) {
  if (!currentPiece) return;
  const { matrix, row, col, type } = currentPiece;
  const cols = [], cells = [];
  for (let c = 0; c < matrix[0].length; c++) {
    let top = -1;
    for (let r = 0; r < matrix.length; r++) {
      if (matrix[r][c]) { if (top < 0) top = r; cells.push({ x: col + c, y: row + r }); }
    }
    if (top >= 0 && row > startRow) cols.push({ x: col + c, y0: startRow + top, y1: row + top });
  }
  dropTrails.push({ t0: performance.now(), rgb: hexToRgbStr(skinColor(type.color)), cols, cells });
}

function drawDropTrails() {
  if (!dropTrails.length) return;
  const now = performance.now();
  boardCtx.save();
  boardCtx.globalCompositeOperation = 'lighter';
  for (let i = dropTrails.length - 1; i >= 0; i--) {
    const t = dropTrails[i];
    const p = (now - t.t0) / 420;
    if (p >= 1) { dropTrails.splice(i, 1); continue; }
    const fade = Math.pow(1 - p, 1.6);
    for (const k of t.cols) {
      const yHead = k.y1 * BLOCK;
      const yTail = k.y0 * BLOCK + (k.y1 - k.y0) * BLOCK * p * 0.9;   // la cola barre hacia el punto de impacto
      if (yHead - yTail < 2) continue;
      const wGlow = BLOCK * (1 - 0.35 * p);
      const g1 = boardCtx.createLinearGradient(0, yTail, 0, yHead);
      g1.addColorStop(0, 'rgba(' + t.rgb + ',0)');
      g1.addColorStop(1, 'rgba(' + t.rgb + ',' + (0.6 * fade) + ')');
      boardCtx.fillStyle = g1;
      boardCtx.fillRect(k.x * BLOCK + (BLOCK - wGlow) / 2, yTail, wGlow, yHead - yTail);
      const wCore = BLOCK * 0.22;
      const g2 = boardCtx.createLinearGradient(0, yTail, 0, yHead);
      g2.addColorStop(0, 'rgba(255,255,255,0)');
      g2.addColorStop(1, 'rgba(255,255,255,' + (0.85 * fade) + ')');
      boardCtx.fillStyle = g2;
      boardCtx.fillRect(k.x * BLOCK + (BLOCK - wCore) / 2, yTail, wCore, yHead - yTail);
    }
    if (p < 0.35) {   // destello al aterrizar
      const a = 0.55 * Math.pow(1 - p / 0.35, 2);
      boardCtx.fillStyle = 'rgba(' + t.rgb + ',' + a + ')';
      for (const c of t.cells) boardCtx.fillRect(c.x * BLOCK, c.y * BLOCK, BLOCK, BLOCK);
    }
  }
  boardCtx.restore();
}

function spawnHardDropParticles() {
  if (!currentPiece) return;
  const bottom = getGhostRow();
  const { matrix, col, type } = currentPiece;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c]) spawnExplosion(bottom + r, col + c, type.color, 2, true);
    }
  }
  SOUNDS.explosion();
}

function updateImpactParticles(delta) {
  const dt = delta / 1000;
  for (let i = impactParticles.length - 1; i >= 0; i--) {
    const p = impactParticles[i];
    p.life -= p.decay;
    if (p.life <= 0) { impactParticles.splice(i, 1); continue; }
    p.vy += p.gravity * dt * 60;
    p.x += p.vx * dt * 60;
    p.y += p.vy * dt * 60;
  }
}

function drawImpactParticles() {
  for (const p of impactParticles) {
    boardCtx.globalAlpha = Math.max(0, p.life);
    boardCtx.fillStyle = p.color;
    if (p.square) {
      boardCtx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    } else {
      boardCtx.beginPath();
      boardCtx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
      boardCtx.fill();
    }
  }
  boardCtx.globalAlpha = 1;
}

function clearImpactParticles() {
  impactParticles = [];
  dropTrails = [];
}

function showFloatText(text, className, color) {
  const el = document.createElement('div');
  el.className = 'fx-float ' + (className || 'medium');
  el.style.color = color || '#ffffff';
  el.style.top = 'calc(38% + ' + (Math.min(fxLayer.children.length, 4) * 44) + 'px)';   // los textos simultáneos no se pisan
  el.textContent = text;
  fxLayer.appendChild(el);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 1700);
}

function showClearAnimation(clearedRows) {
  if (clearedRows.length === 0) return;
  const info = clearInfo || { lines: clearedRows.length };
  clearInfo = null;
  const names = ['', 'SINGLE', 'DOUBLE', 'TRIPLE', 'TETRIS'];
  const colors = ['', '#7dd8ff', '#4dd0e1', '#ffd54f', '#ff5252'];
  const n = Math.min(clearedRows.length, 4);
  const sizeFor = (t) => (t.length > 12 ? 'small' : (t.length > 8 ? 'medium' : 'big'));   // que quepa en pantallas estrechas
  let text, color = colors[n];
  if (info.spin) { text = (info.spin === 'mini' ? 'T-SPIN MINI ' : 'T-SPIN ') + names[n]; color = '#d500f9'; }
  else text = names[n] + '!';
  showFloatText(text, sizeFor(text), color);
  if (info.b2b) showFloatText('BACK-TO-BACK ×1.5', 'fx-combo', '#ff9100');
  if (combo > 1) showFloatText('COMBO ×' + (combo - 1), 'fx-combo', '#ffd600');
  if (info.perfect) showFloatText('¡PERFECT CLEAR!', 'medium', '#ffffff');
  if (info.perfect || info.spin) SOUNDS.special();
  if (n === 4 || info.spin || info.perfect) vibrate([30, 40, 30, 40, 60]); else vibrate(15 + 15 * n);
}

// ============ VISUALIZADOR DE AUDIO ============
let vizStyle = 'barras';
let vizSmooth = new Float32Array(32);
let vizActive = false;
let captureKind = null;
let captureStream = null;
let captureSourceNode = null;
let vizAnalyser = null;
let vizData = new Uint8Array(64);
let sfxBus = null;

function ensureVizAnalyser() {
  const ac = getAudioContext();
  if (!ac) return null;
  if (!vizAnalyser) {
    vizAnalyser = ac.createAnalyser();
    vizAnalyser.fftSize = 128;
    vizAnalyser.smoothingTimeConstant = 0.8;
    vizData = new Uint8Array(vizAnalyser.frequencyBinCount);
    const mute = ac.createGain();
    mute.gain.value = 0;
    vizAnalyser.connect(mute);
    mute.connect(ac.destination);
  }
  return vizAnalyser;
}

// Bus maestro -> altavoces + analizador (el visualizador reacciona a efectos y música).
// Efectos y música tienen cada uno su propio volumen.
let masterBus = null;
function masterOut() {
  if (!audioCtx) return null;
  if (!masterBus) {
    masterBus = audioCtx.createGain();
    masterBus.connect(audioCtx.destination);
    const an = ensureVizAnalyser();
    if (an) masterBus.connect(an);
  }
  return masterBus;
}
function sfxOut() {
  const m = masterOut();
  if (!m) return null;
  if (!sfxBus) {
    sfxBus = audioCtx.createGain();
    sfxBus.gain.value = sfxGain();
    sfxBus.connect(m);
  }
  return sfxBus;
}

// El audio de un iframe de YouTube no se puede analizar: con video activo y sin captura real se anima de forma simulada
function simEnergy(i, n) {
  if (!ytPlaying || vizActive) return 0;
  const t = performance.now() / 1000;
  const beat = Math.exp(-((t * 2.1) % 1) * 4.5);
  const low = 1 - i / n;
  const wob = 0.5 + 0.5 * Math.sin(t * 3.1 + i * 0.9) * Math.sin(t * 1.7 + i * 0.4);
  return Math.min(1, 0.18 + 0.55 * beat * (0.35 + 0.65 * low) + 0.28 * wob * (0.4 + 0.6 * low));
}

function connectCaptureToVisualizer(stream) {
  const ac = getAudioContext();
  const analyser = ensureVizAnalyser();
  if (!ac || !analyser) return null;

  if (stream.getVideoTracks().length > 0) {
    stream.getVideoTracks().forEach((tr) => tr.stop());
  }

  const source = ac.createMediaStreamSource(stream);
  const silent = ac.createGain();
  silent.gain.value = 0;
  source.connect(analyser);
  analyser.connect(silent);
  silent.connect(ac.destination);
  return source;
}

function beginCapture(stream, kind) {
  const source = connectCaptureToVisualizer(stream);
  if (!source) {
    stream.getTracks().forEach((tr) => tr.stop());
    return;
  }
  captureStream = stream;
  captureSourceNode = source;
  captureKind = kind;
  vizActive = true;
  updateCaptureUI();
  updateVisualizerVisibility();

  if (stream.getAudioTracks()[0]) {
    stream.getAudioTracks()[0].onended = () => stopCapture();
  }
}

function stopCapture() {
  if (captureSourceNode) {
    try { captureSourceNode.disconnect(); } catch (e) {}
    captureSourceNode = null;
  }
  if (captureStream) {
    captureStream.getTracks().forEach((tr) => tr.stop());
    captureStream = null;
  }
  captureKind = null;
  vizActive = false;
  updateCaptureUI();
  updateVisualizerVisibility();
}

function updateCaptureUI() {
  const isMic = vizActive && captureKind === 'mic';
  const isTab = vizActive && captureKind === 'tab';
  if (micBtn) {
    micBtn.textContent = isMic ? '🎙️ DETENER CAPTURA' : '🎤 ACTIVAR AUDIO DEL VIDEO';
  }
  if (tabBtn) {
    tabBtn.textContent = isTab ? '🔊 DETENER PESTAÑA' : '🔊 CAPTURAR AUDIO DE OTRA PESTAÑA';
  }
}

async function toggleMicCapture() {
  if (vizActive && captureKind === 'mic') {
    stopCapture();
    return;
  }
  stopCapture();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    beginCapture(stream, 'mic');
  } catch (err) {
    alert('No se pudo acceder al micrófono o entrada de audio.');
  }
}

async function toggleTabCapture() {
  if (vizActive && captureKind === 'tab') {
    stopCapture();
    return;
  }
  stopCapture();
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ audio: true, video: true });
    beginCapture(stream, 'tab');
  } catch (err) {
    alert('No se pudo capturar el audio de la pestaña.');
  }
}

function drawVisualizer() {
  if (!vizCanvas || !vizCtx) return;

  if (vizCanvas.width !== window.innerWidth || vizCanvas.height !== window.innerHeight) {
    vizCanvas.width = window.innerWidth;
    vizCanvas.height = window.innerHeight;
  }

  const w = vizCanvas.width;
  const h = vizCanvas.height;
  
  vizCtx.clearRect(0, 0, w, h);
  vizCtx.shadowBlur = 0;
  vizCtx.globalAlpha = 1;
  if (vizStyle === 'off') return;

  const N = 32;
  const bw = w / N;
  
  if (vizAnalyser && vizData) {
    vizAnalyser.getByteFrequencyData(vizData);
    if (ytPlaying && !vizActive) {
      for (let k = 0; k < vizData.length; k++) vizData[k] = Math.max(vizData[k], simEnergy(k, vizData.length) * 255);
    }
    const usefulRatio = 0.65;
    const usefulBins = Math.floor(vizAnalyser.frequencyBinCount * usefulRatio);
    for (let i = 0; i < N; i++) {
      const rawIndex = (i / N) * usefulBins;
      const binIndex = Math.max(0, Math.min(Math.floor(rawIndex), usefulBins - 1));
      const val = vizData[binIndex] / 255;
      const idle = 0.1 + 0.08 * Math.abs(Math.sin(performance.now() * 0.002 + i * 0.35));
      const boostedVal = Math.max(idle, Math.pow(val, 0.8) * 0.9);
      vizSmooth[i] = vizSmooth[i] * 0.7 + boostedVal * 0.3;
    }
  } else {
    const time = performance.now() * 0.003;
    for (let i = 0; i < N; i++) {
      vizSmooth[i] = Math.abs(Math.sin(time + i * 0.2)) * 0.2;
    }
  }

  const cx = w / 2;
  const cy = h / 2;

  switch (vizStyle) {
    case 'ondas':
      vizCtx.beginPath();
      for (let i = 0; i < N; i++) {
        const x = (i / (N - 1)) * w;
        const y = cy - (vizSmooth[i] - 0.2) * (h * 0.45);
        if (i === 0) vizCtx.moveTo(x, y);
        else vizCtx.lineTo(x, y);
      }
      vizCtx.strokeStyle = theme.accent;
      vizCtx.lineWidth = 4;
      vizCtx.stroke();
      break;

    case 'circular':
      // Safe handling: ensure vizData and vizSmooth have valid values
      const safeVizData = vizData && vizData.length > 0 ? vizData : new Uint8Array(32);
      const safeVizSmooth = vizSmooth && vizSmooth.length > 0 ? vizSmooth : new Float32Array(32);
      
      vizCtx.shadowColor = '#ff007f';
      vizCtx.shadowBlur = 10;
      vizCtx.strokeStyle = '#ff00ff';
      vizCtx.lineWidth = 2;
      
      // Draw thin central magenta/neon circle
      vizCtx.beginPath();
      vizCtx.arc(cx, cy, Math.min(w, h) * 0.22, 0, Math.PI * 2);
      vizCtx.stroke();
      
      // Draw radial spectrum bars along 360° circumference
      const barCount = 32;
      const barThickness = 4;
      for (let i = 0; i < barCount; i++) {
        // Safe frequency data access
        const freqIdx = Math.min(i, safeVizData.length - 1);
        const barHeight = safeVizData[freqIdx] / 255 * (h * 0.4);
        
        const angle = (i / barCount) * Math.PI * 2;
        const startR = Math.min(w, h) * 0.22;
        const endR = startR + barHeight;
        
        const x1 = cx + Math.cos(angle) * startR;
        const y1 = cy + Math.sin(angle) * startR;
        const x2 = cx + Math.cos(angle) * endR;
        const y2 = cy + Math.sin(angle) * endR;
        
        vizCtx.beginPath();
        vizCtx.moveTo(x1, y1);
        vizCtx.lineTo(x2, y2);
        vizCtx.stroke();
      }
      break;

    case 'espectro':
      for (let i = 0; i < N; i++) {
        const angle = (i / N) * Math.PI * 2;
        const r1 = Math.min(w, h) * 0.18;
        const r2 = r1 + vizSmooth[i] * (Math.min(w, h) * 0.25);

        const x1 = cx + Math.cos(angle) * r1;
        const y1 = cy + Math.sin(angle) * r1;
        const x2 = cx + Math.cos(angle) * r2;
        const y2 = cy + Math.sin(angle) * r2;

        vizCtx.strokeStyle = `hsl(${200 + vizSmooth[i] * 120}, 100%, 50%)`;
        vizCtx.lineWidth = 4;
        vizCtx.beginPath();
        vizCtx.moveTo(x1, y1);
        vizCtx.lineTo(x2, y2);
        vizCtx.stroke();
      }
      break;

case 'niebla':
  // Get volume and bass data for pulse effect
  const volume = vizSmooth.reduce((a, b) => a + b, 0) / N;
  const bass = vizData[0] / 255;

  // Calculate stylized, centered head size (not blocking screen)
  const headRadius = Math.min(w, h) * 0.22;
  const pulse = 1 + volume * 0.3; // subtle pulse based on volume

  // Head - dark with magenta neon border
  vizCtx.save();
  vizCtx.translate(cx, cy);
  // Apply subtle pulse scaling
  vizCtx.scale(1 + (volume * 0.1) * Math.sin(performance.now() * 0.001), 
               1 + (volume * 0.1) * Math.cos(performance.now() * 0.001));

  // Dark head background
  vizCtx.fillStyle = '#0a0a1a';
  vizCtx.beginPath();
  vizCtx.arc(0, 0, headRadius * pulse, 0, Math.PI * 2);
  vizCtx.fill();

  // Magenta neon border
  vizCtx.strokeStyle = '#ff007f';
  vizCtx.lineWidth = 4;
  vizCtx.beginPath();
  vizCtx.arc(0, 0, headRadius * pulse, 0, Math.PI * 2);
  vizCtx.stroke();

  // Effect glow
  vizCtx.shadowColor = '#ff007f';
  vizCtx.shadowBlur = 15;

  // Eyes - left larger than right, aligned horizontally in upper half of face
  const eyeY = -headRadius * 0.22;
  const eyeLeftRadius = headRadius * 0.17 * pulse;
  const eyeRightRadius = headRadius * 0.11 * pulse;
  const eyeXLeft = -headRadius * 0.12;
  const eyeXRight = headRadius * 0.14;

  vizCtx.fillStyle = '#fff';
  vizCtx.beginPath();
  vizCtx.arc(eyeXLeft, eyeY, eyeLeftRadius, 0, Math.PI * 2);
  vizCtx.fill();

  vizCtx.beginPath();
  vizCtx.arc(eyeXRight, eyeY, eyeRightRadius, 0, Math.PI * 2);
  vizCtx.fill();

  // Clear shadow temporarily for mouth
  vizCtx.shadowBlur = 0;

  // Mouth - semicircle filled in lower half of face
  const mouthWidth = headRadius * 0.65 * pulse;
  const mouthHeight = headRadius * 0.18 * pulse;
  const mouthY = headRadius * 0.1 * pulse; // positioned below eyes

  // Draw mouth filled arc (semicircle in lower face)
  vizCtx.fillStyle = '#ff007f';
  vizCtx.beginPath();
  vizCtx.arc(0, mouthY, mouthWidth / 2, 0.5, 3.1);
  vizCtx.fill();

  // Mouth outline
  vizCtx.strokeStyle = '#fff';
  vizCtx.lineWidth = 2;
  vizCtx.beginPath();
  vizCtx.arc(0, mouthY, mouthWidth / 2, 0.5, 3.1);
  vizCtx.stroke();

  // Definitive teeth fix: use clipping to ensure teeth stay inside mouth
  // Save context before clipping
  vizCtx.save();
  
  // Create clipping path: shape of the mouth cavity
  vizCtx.beginPath();
  vizCtx.arc(0, mouthY, mouthWidth / 2, 0.5, 3.1);
  vizCtx.clip();
  
  // Teeth - rectangular, inside the mouth cavity, aligned to upper inner border
  vizCtx.fillStyle = '#fff';
  const toothCount = 7;
  const toothWidth = mouthWidth / toothCount;
  
  // Row of teeth inside the clipped mouth area, aligned at top inner border
  for (let i = 0; i < toothCount; i++) {
    const toothX = -mouthWidth / 2 + i * toothWidth + toothWidth / 4;
    // Teeth start at top inner border of mouth and extend downward
    const toothStartY = mouthHeight * 0.08; // at top of mouth cavity
    const toothHeight = mouthHeight * 0.38; // height of teeth
    
    vizCtx.fillRect(toothX - toothWidth / 8, toothStartY - toothHeight / 2, toothWidth / 4, toothHeight);
  }
  
  // Restore context - teeth now confined within mouth clip
  vizCtx.restore();

  // Geometric triangles/pikes distributed around entire outer circumference of head
  // Use 5-8 triangles, evenly spaced around the head's perimeter, pointing outward
  // Increased triangle size: base from 15px to 20px equivalent
  const triangleCount = 5 + Math.floor(volume * 3); // 5 to 8 triangles based on volume
  for (let i = 0; i < triangleCount; i++) {
    // Evenly distribute triangles around full circle: angle from 0 to 2π
    const angle = (i / triangleCount) * Math.PI * 2;
    const baseDist = headRadius * 0.55;
    const impact = vizData[(i * 7) % vizData.length] / 255; // varied audio response
    const jump = 1 + impact * 0.8; // subtler audio pulse
    const triangleDist = baseDist * jump;

    // Position on the outer circumference, pointing strictly outward
    const tx = Math.cos(angle) * (headRadius * pulse);
    const ty = Math.sin(angle) * (headRadius * pulse);

    // Triangle pointing strictly outward (radial direction) - increased size
    const tipX = tx * 1.1; // slightly larger
    const tipY = ty * 1.1;
    const leftX = tx - headRadius * 0.05 * jump; // wider base
    const rightX = tx + headRadius * 0.05 * jump;
    const baseY = ty;

    vizCtx.fillStyle = '#ff007f';
    vizCtx.beginPath();
    vizCtx.moveTo(tipX, tipY);
    vizCtx.lineTo(leftX, baseY);
    vizCtx.lineTo(rightX, baseY);
    vizCtx.closePath();
    vizCtx.fill();
  }
  vizCtx.restore();
  break;

    case 'barras':
    default:
      for (let i = 0; i < N; i++) {
        const bh = vizSmooth[i] * (h * 0.6);
        vizCtx.globalAlpha = 0.3 + vizSmooth[i] * 0.6;
        vizCtx.fillStyle = theme.accent;
        vizCtx.fillRect(i * bw, h - bh, bw - 4, bh);
      }
      break;
  }
}

// ============ MELODÍAS DE FONDO (composiciones antiguas, de dominio público; sintetizadas con Web Audio) ============
// Cada nota: [nota MIDI (0 = silencio), duración en pulsos de negra].  res = pasos por pulso, bar = pasos por compás.
const DEFAULT_TUNE = 'korobeiniki';   // ← melodía por defecto
const TUNES = {
  korobeiniki: {
    name: 'Korobéiniki', desc: 'Canción folclórica rusa tradicional (1861)',
    bpm: 118, res: 2, bar: 8, offset: 0, bass: [45, 45, 45, 45, 38, 45, 40, 45],
    notes: [
      [76,1],[71,.5],[72,.5],[74,1],[72,.5],[71,.5],[69,1],[69,.5],[72,.5],[76,1],[74,.5],[72,.5],[71,1.5],[72,.5],[74,1],[76,1],[72,1],[69,1],[69,1],[0,1],
      [74,1.5],[77,.5],[81,1],[79,.5],[77,.5],[76,1.5],[72,.5],[76,1],[74,.5],[72,.5],[71,1],[71,.5],[72,.5],[74,1],[76,1],[72,1],[69,1],[69,1],[0,1],
    ],
  },
  minueto: {
    name: 'Minueto en Sol', desc: 'Christian Petzold, c. 1725 (3/4)',
    bpm: 112, res: 2, bar: 6, offset: 0, bass: [43, 43, 48, 43, 48, 43, 50, 50],
    notes: [
      [74,1],[67,.5],[69,.5],[71,.5],[72,.5],  [74,1],[67,1],[67,1],
      [76,1],[72,.5],[74,.5],[76,.5],[78,.5],  [79,1],[67,1],[67,1],
      [72,1],[74,.5],[72,.5],[71,.5],[69,.5],  [71,1],[72,.5],[71,.5],[69,.5],[67,.5],
      [66,1],[67,.5],[69,.5],[71,.5],[67,.5],  [69,3],
    ],
  },
  oda: {
    name: 'Oda a la Alegría', desc: 'Ludwig van Beethoven, 1824',
    bpm: 116, res: 2, bar: 8, offset: 0, bass: [48, 48, 48, 43, 48, 48, 48, 43],
    notes: [
      [76,1],[76,1],[77,1],[79,1],  [79,1],[77,1],[76,1],[74,1],  [72,1],[72,1],[74,1],[76,1],  [76,1.5],[74,.5],[74,2],
      [76,1],[76,1],[77,1],[79,1],  [79,1],[77,1],[76,1],[74,1],  [72,1],[72,1],[74,1],[76,1],  [74,1.5],[72,.5],[72,2],
    ],
  },
  elise: {
    name: 'Para Elisa', desc: 'Ludwig van Beethoven, 1810 (3/8)',
    bpm: 76, res: 4, bar: 6, offset: 2, bass: [45, 45, 40, 45, 45, 45, 40, 45],
    notes: [
      [76,.25],[75,.25],
      [76,.25],[75,.25],[76,.25],[71,.25],[74,.25],[72,.25],  [69,.5],[0,.25],[60,.25],[64,.25],[69,.25],
      [71,.5],[0,.25],[64,.25],[68,.25],[71,.25],             [72,.5],[0,.25],[64,.25],[76,.25],[75,.25],
      [76,.25],[75,.25],[76,.25],[71,.25],[74,.25],[72,.25],  [69,.5],[0,.25],[60,.25],[64,.25],[69,.25],
      [71,.5],[0,.25],[64,.25],[72,.25],[71,.25],             [69,.75],[0,.75],
    ],
  },
};
Object.keys(TUNES).forEach((k) => {
  const t = TUNES[k];
  t.steps = [];
  t.notes.forEach(([m, beats]) => {
    const n = Math.round(beats * t.res);
    t.steps.push({ m, len: n });
    for (let i = 1; i < n; i++) t.steps.push(null);
  });
});

let tuneKey = DEFAULT_TUNE;
try { const k = localStorage.getItem('tetris_tune'); if (k && TUNES[k]) tuneKey = k; } catch (e) {}

let musicChoice = 'melody';            // 'melody' | 'youtube' | 'off'
let prevMusicChoice = 'melody';
try { if (localStorage.getItem('tetris_music') === 'off') musicChoice = 'off'; } catch (e) {}
let musicEnabled = musicChoice === 'melody';
let musicVol = 85, sfxVol = 100;
try { const v = parseInt(localStorage.getItem('tetris_music_vol')); if (v >= 0 && v <= 100) musicVol = v; } catch (e) {}
try { const v = parseInt(localStorage.getItem('tetris_sfx_vol')); if (v >= 0 && v <= 100) sfxVol = v; } catch (e) {}
const musicGain = () => (musicVol / 100) * 1.25;
const sfxGain = () => sfxVol / 100;
let melPos = 0, melNext = 0, melBpm = TUNES[tuneKey].bpm, musicBus = null;

const musicSelect = document.getElementById('music-select');
const musicVolInput = document.getElementById('music-vol');
const sfxVolInput = document.getElementById('sfx-vol');
const tuneSelect = document.getElementById('tune-select');
musicSelect.value = musicChoice;
musicVolInput.value = musicVol;
sfxVolInput.value = sfxVol;
Object.keys(TUNES).forEach((k) => {
  const o = document.createElement('option');
  o.value = k;
  o.textContent = TUNES[k].name;
  o.dataset.desc = TUNES[k].desc;
  tuneSelect.appendChild(o);
});
tuneSelect.value = tuneKey;
tuneSelect.addEventListener('change', () => {
  if (!TUNES[tuneSelect.value]) return;
  tuneKey = tuneSelect.value;
  try { localStorage.setItem('tetris_tune', tuneKey); } catch (e) {}
  melReset();
});
musicVolInput.addEventListener('input', () => {
  musicVol = +musicVolInput.value;
  if (musicBus) musicBus.gain.value = musicGain();
  try { localStorage.setItem('tetris_music_vol', String(musicVol)); } catch (e) {}
});
sfxVolInput.addEventListener('input', () => {
  sfxVol = +sfxVolInput.value;
  if (sfxBus) sfxBus.gain.value = sfxGain();
  try { localStorage.setItem('tetris_sfx_vol', String(sfxVol)); } catch (e) {}
});

// Vibración (configurable)
let vibOn = true;
try { vibOn = localStorage.getItem('tetris_vib') !== 'off'; } catch (e) {}
function vibrate(p) { if (vibOn && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
const vibSelect = document.getElementById('vib-select');
vibSelect.value = vibOn ? 'on' : 'off';
vibSelect.addEventListener('change', () => {
  vibOn = vibSelect.value === 'on';
  try { localStorage.setItem('tetris_vib', vibOn ? 'on' : 'off'); } catch (e) {}
  vibrate(40);
});

// Detiene de verdad el video (antes solo se ocultaba y el audio seguía sonando)
function haltYouTube() {
  try { if (ytPlayer && ytPlayer.stopVideo) ytPlayer.stopVideo(); } catch (e) {}
  ytPlaying = false;
  ytNow('');
  showYTWrapper(false);
}
function applyMusicChoice(choice) {
  if (choice === 'youtube' && musicChoice !== 'youtube') prevMusicChoice = musicChoice;
  musicChoice = choice;
  musicEnabled = choice === 'melody';
  musicSelect.value = choice;
  if (choice !== 'youtube') {
    haltYouTube();
    try { localStorage.setItem('tetris_music', choice); } catch (e) {}
  }
}
function stopYouTubeMusic() {
  if (musicChoice === 'youtube') applyMusicChoice(prevMusicChoice);   // vuelve a lo que había antes (melodía o silencio)
  else haltYouTube();
}
musicSelect.addEventListener('change', () => applyMusicChoice(musicSelect.value));

function getMusicBus() {
  if (!audioCtx) return null;
  if (!musicBus) {
    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    musicBus = audioCtx.createGain();
    musicBus.gain.value = musicGain();
    musicBus.connect(lp);
    lp.connect(masterOut() || audioCtx.destination);   // pasa por el analizador: el visualizador también reacciona a la melodía
  }
  return musicBus;
}

function melNote(midi, when, dur, type, vol) {
  const bus = getMusicBus();
  if (!bus) return;
  const d = Math.max(dur, 0.05);
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + d);
  osc.connect(gain);
  gain.connect(bus);
  osc.start(when);
  osc.stop(when + d + 0.02);
}

const musicActive = () => musicEnabled && soundEnabled && started && !paused && !gameOver && !ytPlaying;

function stackHeight() {
  for (let r = 0; r < ROWS; r++) if (board[r].some(c => c !== 0)) return ROWS - r;
  return 0;
}

// Dificultad -> tempo. Relax: siempre constante. Maratón/Ultra: suben con el nivel; todos menos Relax, con la altura de la pila.
function melTargetBpm() {
  const base = TUNES[tuneKey].bpm;
  if (activeMode === 'relax') return base;
  const lvl = (activeMode === 'maraton' || activeMode === 'ultra') ? Math.min(level - 1, 12) * 0.035 : 0;
  const stack = Math.min(1, Math.max(0, (stackHeight() - 4) / 12));   // 0 con ≤4 filas, 1 con ≥16
  return base * Math.min(1.9, 1 + lvl + stack * 0.55);
}

function melReset() { melPos = 0; melBpm = TUNES[tuneKey].bpm; melNext = 0; }

function melSchedule() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  if (!musicActive() || audioCtx.state !== 'running') { melNext = now + 0.08; return; }
  if (melNext < now) melNext = now + 0.05;
  const t = TUNES[tuneKey];
  const len = t.steps.length;
  while (melNext < now + 0.2) {
    melBpm += (melTargetBpm() - melBpm) * 0.12;   // transición suave de tempo
    const stepDur = 60 / melBpm / t.res;
    const step = t.steps[melPos];
    if (step && step.m) melNote(step.m, melNext, step.len * stepDur * 0.92, 'square', 0.10);
    const rel = (melPos - t.offset + len) % len;
    if (rel % 2 === 0) {   // bajo: raíz / quinta alternadas, una por corchea
      const root = t.bass[Math.floor(rel / t.bar) % t.bass.length];
      const inBar = Math.floor((rel % t.bar) / 2);
      melNote(inBar % 2 === 0 ? root : root + 7, melNext, stepDur * 2 * 0.9, 'triangle', 0.14);
    }
    melNext += stepDur;
    melPos = (melPos + 1) % len;
  }
}
setInterval(melSchedule, 30);

// ============ REPRODUCTOR YOUTUBE ============
let ytPlayer = null;
let ytShown = false;
let ytPlaying = false;
let vizRaf = null;

function vizLoop() {
  drawVisualizer();
  vizRaf = requestAnimationFrame(vizLoop);
}

function updateVisualizerVisibility() {
  ytWrapper.classList.toggle('hidden', !ytShown);
}

function showYTWrapper(show) {
  ytShown = show;
  updateVisualizerVisibility();
}

const ytNowEl = document.getElementById('yt-now');
const ytPrevBtn = document.getElementById('yt-prev');
const ytNextBtn = document.getElementById('yt-next');
const ytShuffleBtn = document.getElementById('yt-shuffle');
let ytShuffle = false, ytErrors = 0, ytPendingSrc = null;

function ytNow(msg) { if (ytNowEl) ytNowEl.textContent = msg || ''; }

// Acepta: URL de video, URL de lista (list=...), IDs sueltos o varios separados por coma / espacio / salto de línea
function parseYouTubeInput(text) {
  const out = { playlist: null, ids: [] };
  (text || '').split(/[\s,;]+/).filter(Boolean).forEach((tok) => {
    let id = null, list = null;
    if (/^[\w-]{11}$/.test(tok)) id = tok;
    else if (/^(PL|UU|OL|FL|LL)[\w-]{10,}$/.test(tok)) list = tok;
    else {
      try {
        const u = new URL(tok.indexOf('://') >= 0 ? tok : 'https://' + tok);
        const host = u.hostname.replace(/^www\.|^m\./, '');
        list = u.searchParams.get('list');
        if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
        else if (/youtube(-nocookie)?\.com$/.test(host)) {
          id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/) || [])[1] || null;
        }
      } catch (e) {}
    }
    if (list && /^[\w-]{10,}$/.test(list) && !out.playlist) out.playlist = list;
    if (id && /^[\w-]{11}$/.test(id) && out.ids.indexOf(id) < 0) out.ids.push(id);
  });
  if (out.playlist && out.playlist.indexOf('RD') === 0) out.playlist = null;   // los "Mix" automáticos no se pueden incrustar
  return out;
}

function updateYTNow(p) {
  try {
    const d = p.getVideoData ? p.getVideoData() : null;
    const list = p.getPlaylist ? p.getPlaylist() : null;
    const idx = p.getPlaylistIndex ? p.getPlaylistIndex() : -1;
    if (!d || !d.title) return;
    let txt = '🎵 ' + d.title;
    if (list && list.length > 1 && idx >= 0) txt += '  (' + (idx + 1) + '/' + list.length + ')';
    ytNow(txt);
    if (ytTitleEl) ytTitleEl.textContent = d.title;
  } catch (e) {}
}

function onYTState(e) {
  ytPlaying = (e.data === 1 || e.data === 3);
  if (e.data === 1) { ytErrors = 0; updateYTNow(e.target); }
}

// Video no disponible / no incrustable: pasa al siguiente para no quedarse atascado
function onYTError(e) {
  const p = e.target;
  let n = 1;
  try { const l = p.getPlaylist && p.getPlaylist(); if (l) n = l.length; } catch (er) {}
  ytErrors++;
  if (n <= 1) { ytNow('Este video no se puede reproducir aquí. Prueba otro.'); return; }
  if (ytErrors >= n) { ytNow('Ningún video de la lista se puede reproducir aquí.'); return; }
  ytNow('Video no disponible, pasando al siguiente…');
  try { p.nextVideo(); } catch (er) {}
}

function startYTSource(p, src) {
  ytPendingSrc = null;
  try {
    if (p.unMute) p.unMute();
    if (p.setVolume && ytVolumeInput) p.setVolume(parseInt(ytVolumeInput.value) || 80);
    if (src.playlist) p.loadPlaylist({ listType: 'playlist', list: src.playlist, index: 0, startSeconds: 0 });
    else p.loadPlaylist(src.ids, 0, 0);
    p.setLoop(true);                      // al terminar la lista vuelve a empezar
    if (p.setShuffle) p.setShuffle(ytShuffle);
  } catch (e) { ytNow('No se pudo iniciar la reproducción.'); }
}

function loadYouTube(src) {
  if (typeof YT === 'undefined' || !YT.Player) { ytNow('No se pudo cargar YouTube (¿sin conexión?).'); return; }
  applyMusicChoice('youtube');
  ytErrors = 0;
  ytNow('Cargando…');
  ytPendingSrc = src;
  if (ytPlayer) {
    if (ytPlayer.loadPlaylist) startYTSource(ytPlayer, src);   // si aún no está listo, onReady usa ytPendingSrc
  } else {
    ytPlayer = new YT.Player('yt-video', {
      playerVars: { autoplay: 1, playsinline: 1, controls: 1, origin: window.location.origin || '*' },
      host: 'https://www.youtube-nocookie.com',
      events: {
        'onReady': (e) => startYTSource(e.target, ytPendingSrc || src),
        'onStateChange': onYTState,
        'onError': onYTError
      }
    });
  }
  showYTWrapper(true);
}

// ============ CONTROLES DE ESTADO ============
function togglePause() {
  if (gameOver || !started) return;
  paused = !paused;
  pauseOverlay.classList.toggle('hidden', !paused);
  pauseBtn.textContent = paused ? '▶ REANUDAR' : '⏸ PAUSA';
  updatePlayBtn();
  if (paused) {
    pausedAt = performance.now();
  } else {
    gameStartMs += performance.now() - pausedAt;
    lastTime = performance.now();
  }
}

function updateElapsed() {
  if (!paused && !gameOver) {
    elapsedMs = performance.now() - gameStartMs;
    if (activeMode === 'ultra' && elapsedMs >= ULTRA_MS) {
      elapsedMs = ULTRA_MS;
      updateTimeDisplay();
      finishRun('timeup');
      return;
    }
    updateTimeDisplay();
  }
}

// Fin de partida por objetivo (Sprint) o por tiempo (Ultra)
function finishRun(reason) {
  endReason = reason;
  if (reason === 'goal' && goalMs !== null) elapsedMs = goalMs;
  updateTimeDisplay();
  gameOver = true;
  endGame();
}

function endGame() {
  cancelAnimationFrame(animationId);
  if (endReason === 'topout') { SOUNDS.gameOver(); vibrate(200); }
  else { SOUNDS.special(); vibrate([30, 40, 30, 40, 60]); }
  const title = gameOverOverlay.querySelector('h2');
  if (title) title.textContent = endReason === 'goal' ? '¡META!' : (endReason === 'timeup' ? '¡TIEMPO!' : 'GAME OVER');
  let txt = 'Puntuación: ' + score;
  if (activeMode === 'sprint') txt = endReason === 'goal' ? 'Tiempo: ' + fmtClock(elapsedMs, true) : 'Líneas: ' + lines + '/' + SPRINT_LINES;
  finalScoreEl.textContent = txt;
  checkRecord();
  setControlButtons(false);
  updatePlayBtn();
  gameOverOverlay.classList.remove('hidden');
  draw();
}

let pendingRecord = false;
let lastSavedId = null;

// Récords por modo: Maratón / Relax / Ultra por puntuación (mayor), Sprint por tiempo (menor)
function loadAllScores() {
  let all = null;
  try { all = JSON.parse(localStorage.getItem('tetris_scores_v3')); } catch (e) {}
  if (!all || typeof all !== 'object') {
    all = {};
    try {   // migra los récords de la versión anterior
      (JSON.parse(localStorage.getItem('tetris_highscores_v2')) || []).forEach((s) => {
        const m = s.mode === 'relax' ? 'relax' : 'maraton';
        (all[m] = all[m] || []).push(s);
      });
    } catch (e) {}
  }
  MODES.forEach((m) => { if (!Array.isArray(all[m])) all[m] = []; });
  return all;
}
function saveAllScores(all) { try { localStorage.setItem('tetris_scores_v3', JSON.stringify(all)); } catch (e) {} }
const betterThan = (mode, a, b) => (mode === 'sprint' ? a.time < b.time : a.score > b.score);

function checkRecord() {
  pendingRecord = false;
  const valid = activeMode === 'sprint' ? endReason === 'goal' : score > 0;   // en Sprint solo cuenta completar las 40 líneas
  if (valid) {
    const list = loadAllScores()[activeMode];
    const cand = { score, time: Math.round(elapsedMs) };
    pendingRecord = list.length < 5 || betterThan(activeMode, cand, list[list.length - 1]);
  }
  newRecordEl.textContent = '¡NUEVO RÉCORD!';
  newRecordEl.classList.toggle('hidden', !pendingRecord);
  nameEntry.classList.toggle('hidden', !pendingRecord);
  if (pendingRecord) { try { playerNameInput.value = localStorage.getItem('tetris_player_name') || ''; } catch (e) {} }
  recordsViewMode = activeMode;
  drawHighScores();
}

function saveScoreWithName() {
  if (!pendingRecord) return;
  pendingRecord = false;
  let remembered = '';
  try { remembered = localStorage.getItem('tetris_player_name') || ''; } catch (e) {}
  const name = (playerNameInput.value || '').trim().slice(0, 12) || remembered || 'Jugador';
  try { localStorage.setItem('tetris_player_name', name); } catch (e) {}
  const entry = { id: Date.now(), name, score, time: Math.round(elapsedMs), mode: activeMode, level, lines, date: new Date().toISOString().slice(0, 10) };
  const all = loadAllScores();
  const list = all[activeMode];
  list.push(entry);
  list.sort((a, b) => (activeMode === 'sprint' ? a.time - b.time : b.score - a.score));
  all[activeMode] = list.slice(0, 5);
  saveAllScores(all);
  lastSavedId = entry.id;
  nameEntry.classList.add('hidden');
  newRecordEl.textContent = '✔ ¡Récord guardado!';
  newRecordEl.classList.remove('hidden');
  drawHighScores();
}

// Se muestra en el panel lateral (PC), en la pantalla de Game Over y en Ajustes (móvil)
function drawHighScores() {
  const all = loadAllScores();
  const fill = (id, mode) => {
    const ol = document.getElementById(id);
    if (!ol) return;
    ol.innerHTML = '';
    const list = all[mode] || [];
    if (!list.length) { ol.innerHTML = '<li class="empty">Sin récords todavía</li>'; return; }
    list.forEach((s, i) => {
      const li = document.createElement('li');
      if (s.id && s.id === lastSavedId) li.className = 'mine';
      const nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = (i + 1) + '. ' + s.name;
      const sc = document.createElement('span');
      sc.className = 'sc';
      sc.textContent = mode === 'sprint' ? fmtClock(s.time, true) : s.score;
      li.append(nm, sc);
      li.title = MODE_LABEL[mode] + ' · nivel ' + (s.level || 1) + ' · ' + (s.lines || 0) + ' líneas';
      ol.appendChild(li);
    });
  };
  fill('high-scores', recordsViewMode);
  fill('over-scores', recordsViewMode);
  fill('sheet-scores', sheetRecMode);
  const lab = document.querySelector('#high-scores-box .label');
  if (lab) lab.textContent = (recordsViewMode === 'sprint' ? 'MEJORES TIEMPOS' : 'MEJORES PUNTUACIONES') + ' · ' + MODE_LABEL[recordsViewMode].toUpperCase();
  document.querySelectorAll('#rec-chips .chip').forEach((c) => c.classList.toggle('on', c.dataset.mode === sheetRecMode));
}

function setControlButtons(playing) {
  startBtn.disabled = playing;
  pauseBtn.disabled = !playing;
}

function resetState() {
  createBoard();
  score = 0; level = 1; lines = 0;
  dropInterval = 1000;
  gameOver = false; paused = false; started = false; canHold = true;
  holdPiece = null; garbageLines = 0; combo = 0; b2b = false;
  lastMoveRotate = false; clearInfo = null; endReason = 'topout'; goalMs = null;
  stats = { pieces: 0, lines: 0, tetrises: 0, tspins: 0, combo: 0, placed: 0 };
  elapsedMs = 0; nextQueue = []; bag = []; currentPiece = null;
  lineEffect = { active: false, rows: [], t: 0, done: false };
  clearImpactParticles();
  fxLayer.innerHTML = '';
  gameOverOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  startOverlay.classList.add('hidden');
  newRecordEl.classList.add('hidden');
  nameEntry.classList.add('hidden');
  pauseBtn.textContent = '⏸ PAUSA';
  updatePlayBtn();
  updateGarbageDisplay();
  updateScore(); updateTimeDisplay(); updateAccuracy();
  drawHighScores();
  draw();
}

function startGame() {
  if (pendingRecord) saveScoreWithName();   // si se reinicia sin pulsar Guardar, el récord no se pierde
  activeMode = gameMode;                    // el modo se fija al iniciar la partida
  recordsViewMode = activeMode;
  resetState();
  melReset();
  started = true;
  spawnPiece();
  updateScore();
  updateAccuracy();
  draw();
  setControlButtons(true);
  updatePlayBtn();
  gameStartMs = performance.now();
  lastTime = performance.now();
  if (animationId) cancelAnimationFrame(animationId);
  animationId = requestAnimationFrame(gameLoop);
}

function gameLoop(time) {
  if (gameOver) return;
  const delta = time - lastTime;
  lastTime = time;

  if (!paused) {
    updateElapsed();
    if (gameOver) return;

    if (lineEffect.active) {
      lineEffect.t += delta / 250;
      if (lineEffect.t >= 1) {
        finishClear();
        if (!gameOver) { spawnPiece(); updateScore(); }
      }
    } else {
      dropTimer += delta;
      if (currentPiece && !collides(currentPiece.matrix, currentPiece.row + 1, currentPiece.col)) {
        if (dropTimer >= dropInterval) {
          dropTimer = 0;
          moveDown();
        }
      } else if (currentPiece) {
        dropTimer = 0;
        lockDelay += delta;
        if (lockDelay >= 500) {
          stats.placed++;
          lockPiece();
        }
      }
    }
  }

  updateImpactParticles(delta);
  draw();
  if (!gameOver) animationId = requestAnimationFrame(gameLoop);
}

// ============ ENTRADA CONTROLES ============
let pausedAt = 0;
const repeaters = {};
const REPEATABLE = new Set(['left', 'right', 'down']);
const KEYMAP = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down', ArrowUp: 'rotate', ' ': 'harddrop',
  c: 'hold', C: 'hold', x: 'rotate180', X: 'rotate180', p: 'pause', P: 'pause', m: 'sound', M: 'sound',
};

function toggleSound() {
  soundEnabled = !soundEnabled;
  document.querySelectorAll('[data-act="sound"]').forEach(b => { b.textContent = soundEnabled ? '🔊' : '🔇'; });
}

const playBtnEls = document.querySelectorAll('[data-act="playpause"]');
function updatePlayBtn() {
  const label = (!started || gameOver) ? '▶ INICIAR' : (paused ? '▶ REANUDAR' : '⏸ PAUSA');
  playBtnEls.forEach(b => { b.textContent = label; });
}

function doAction(act) {
  if (act === 'playpause') { (!started || gameOver) ? startGame() : togglePause(); return; }
  if (act === 'pause') { togglePause(); return; }
  if (act === 'sound') { toggleSound(); return; }
  if (act === 'settings') { gameContainer.classList.contains('settings-open') ? closeSheet() : openSheet(); return; }
  if (!started || gameOver || paused || lineEffect.active) return;
  switch (act) {
    case 'left': moveLeft(); break;
    case 'right': moveRight(); break;
    case 'down': if (moveDown()) { score += 1; updateScore(); } break;
    case 'rotate': rotatePiece(); break;
    case 'rotate180': rotatePiece180(); break;
    case 'harddrop': hardDrop(); updateScore(); break;
    case 'hold': holdPieceFunc(); break;
  }
  updateAccuracy();
  draw();
}

function stopRepeat(act) {
  const r = repeaters[act];
  if (r) { clearTimeout(r.t); clearInterval(r.i); delete repeaters[act]; }
}
function stopAllRepeats() { Object.keys(repeaters).forEach(stopRepeat); }
function startRepeat(act) {
  stopRepeat(act);
  doAction(act);
  const r = repeaters[act] = {};
  r.t = setTimeout(() => { r.i = setInterval(() => doAction(act), act === 'down' ? 45 : 55); }, act === 'down' ? 0 : 150);
}

document.addEventListener('keydown', (e) => {
  initAudio();
  const act = KEYMAP[e.key];
  if (!act || e.target.matches('input, textarea')) return;
  e.preventDefault();
  if (e.repeat) return;
  REPEATABLE.has(act) ? startRepeat(act) : doAction(act);
});
document.addEventListener('keyup', (e) => { const act = KEYMAP[e.key]; if (act) stopRepeat(act); });
window.addEventListener('blur', stopAllRepeats);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  stopAllRepeats();
  if (started && !paused && !gameOver) togglePause();
});
document.addEventListener('change', (e) => { if (e.target.tagName === 'SELECT') e.target.blur(); });
document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.blur(); });

document.querySelectorAll('.t-btn').forEach((btn) => {
  const act = btn.dataset.act;
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    initAudio();
    if (btn.setPointerCapture) btn.setPointerCapture(e.pointerId);
    REPEATABLE.has(act) ? startRepeat(act) : doAction(act);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => btn.addEventListener(ev, () => stopRepeat(act)));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
});

// Gestos táctiles en toda la pantalla (solo móvil)
let gesture = null;
const flickSpeed = () => 1.6 - touchSens * 0.1;   // px/ms: sensibilidad 5 → 1.1, 10 → 0.6

function recordCol(g) {
  g.cols.push({ t: performance.now(), col: currentPiece ? currentPiece.col : 0, piece: currentPiece });
}

// Caída instantánea por deslizamiento rápido hacia abajo. Devuelve true si se ejecutó.
// La pieza cae recta: vuelve a la columna que tenía cuando empezó el deslizamiento (descarta la deriva lateral del dedo).
function tryFlickDown(g, x, y, now) {
  const s0 = g.samples[0];
  const rdt = Math.max(now - s0.t, 16);
  const rdy = y - s0.y, rdx = x - s0.x;
  if (!(rdy > BLOCK * 1.0 && rdy / rdt > flickSpeed() && Math.abs(rdx) < rdy * 1.2)) return false;
  let c0 = g.cols[0];
  for (const ce of g.cols) { if (ce.t <= s0.t) c0 = ce; else break; }
  if (currentPiece && currentPiece === c0.piece && currentPiece.col !== c0.col
      && !collides(currentPiece.matrix, currentPiece.row, c0.col)) {
    currentPiece.col = c0.col;
  }
  doAction('harddrop');
  vibrate(15);
  return true;
}

gameContainer.addEventListener('pointerdown', (e) => {
  if (!gameContainer.classList.contains('mobile') || e.pointerType === 'mouse') return;
  if (e.target.closest('button, input, select, label, summary, #settings-sheet')) return;
  if (gameContainer.classList.contains('settings-open')) return;
  initAudio();
  if (e.target.closest('#hold-box')) { doAction('hold'); return; }
  const now = performance.now();
  gesture = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: now, moved: false,
              samples: [{ x: e.clientX, y: e.clientY, t: now }], cols: [] };
  recordCol(gesture);
  gameContainer.setPointerCapture(e.pointerId);
});
gameContainer.addEventListener('pointermove', (e) => {
  if (!gesture) return;
  const now = performance.now();
  gesture.samples.push({ x: e.clientX, y: e.clientY, t: now });
  while (gesture.samples.length > 2 && now - gesture.samples[0].t > 150) gesture.samples.shift();

  // 1) ¿Deslizamiento rápido hacia abajo? Cae al instante, sin esperar a soltar el dedo
  if (tryFlickDown(gesture, e.clientX, e.clientY, now)) { gesture = null; return; }

  // 2) Si el dedo va bajando con decisión, se ignora la deriva lateral (la pieza no sigue al dedo)
  const s0 = gesture.samples[0];
  const rdt = Math.max(now - s0.t, 16);
  const rdy = e.clientY - s0.y, rdx = e.clientX - s0.x;
  const divingDown = rdy > BLOCK * 0.5 && rdy / rdt > flickSpeed() * 0.5 && Math.abs(rdx) < rdy * 1.2;

  const step = gestureStep();
  if (divingDown) {
    gesture.lx = e.clientX;
  } else {
    while (e.clientX - gesture.lx >= step) { doAction('right'); gesture.lx += step; gesture.moved = true; recordCol(gesture); }
    while (e.clientX - gesture.lx <= -step) { doAction('left'); gesture.lx -= step; gesture.moved = true; recordCol(gesture); }
  }
  if (e.clientY < gesture.ly) gesture.ly = e.clientY;
  while (e.clientY - gesture.ly >= step) { doAction('down'); gesture.ly += step; gesture.moved = true; }
});
gameContainer.addEventListener('pointerup', (e) => {
  if (!gesture) return;
  const g = gesture;
  gesture = null;
  const now = performance.now();
  const dx = e.clientX - g.x, dy = e.clientY - g.y;
  if (!g.moved && Math.hypot(dx, dy) < 12 && now - g.t < 300) {
    doAction('rotate');   // cada toque rota (también el doble toque)
    return;
  }
  if (tryFlickDown(g, e.clientX, e.clientY, now)) return;
  if (dy < -BLOCK * 2.5 && now - g.t < 350 && Math.abs(dx) < BLOCK * 2) doAction('hold');
});
gameContainer.addEventListener('pointercancel', () => { gesture = null; });

// Event Listeners UI
restartBtn.addEventListener('click', startGame);
restartBtn2.addEventListener('click', startGame);
document.getElementById('resume-btn').addEventListener('click', togglePause);
document.getElementById('restart-btn3').addEventListener('click', startGame);
startBtn.addEventListener('click', startGame);
startOverlayBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
saveScoreBtn.addEventListener('click', saveScoreWithName);
playerNameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveScoreWithName(); playerNameInput.blur(); } });

themeSelect.addEventListener('change', (e) => applyTheme(e.target.value));
modeSelect.addEventListener('change', (e) => {
  gameMode = e.target.value;
  if (!started || gameOver) { recordsViewMode = gameMode; elapsedMs = 0; updateScore(); updateTimeDisplay(); drawHighScores(); }
  updateModeDesc();
});
function updateModeDesc() {
  const el = document.getElementById('mode-desc');
  const o = modeSelect.options[modeSelect.selectedIndex];
  if (!el || !o) return;
  const pending = started && !gameOver && activeMode !== gameMode;
  el.textContent = (o.dataset.desc || '') + (pending ? ' (se aplicará en la próxima partida)' : '');
}

ytPlayBtn.addEventListener('click', () => {
  const src = parseYouTubeInput(ytUrlInput.value);
  if (!src.playlist && !src.ids.length) { ytNow('Pega una URL, un ID o una lista de YouTube.'); return; }
  try { localStorage.setItem('tetris_yt_list', ytUrlInput.value); } catch (e) {}
  loadYouTube(src);
});
ytPrevBtn.addEventListener('click', () => { try { if (ytPlayer && ytPlayer.previousVideo) ytPlayer.previousVideo(); } catch (e) {} });
ytNextBtn.addEventListener('click', () => { try { if (ytPlayer && ytPlayer.nextVideo) ytPlayer.nextVideo(); } catch (e) {} });
ytShuffleBtn.addEventListener('click', () => {
  ytShuffle = !ytShuffle;
  ytShuffleBtn.classList.toggle('on', ytShuffle);
  try { if (ytPlayer && ytPlayer.setShuffle) ytPlayer.setShuffle(ytShuffle); } catch (e) {}
});
try { const saved = localStorage.getItem('tetris_yt_list'); if (saved) ytUrlInput.value = saved; } catch (e) {}
ytStopBtn.addEventListener('click', stopYouTubeMusic);
ytCloseBtn.addEventListener('click', stopYouTubeMusic);

if (ytVolumeInput) {
  ytVolumeInput.addEventListener('input', (e) => {
    if (ytPlayer && ytPlayer.setVolume) {
      ytPlayer.setVolume(e.target.value);
    }
  });
}

if (vizStyleSelect) {
  vizStyleSelect.addEventListener('change', (e) => {
    vizStyle = e.target.value;
  });
}

if (micBtn) micBtn.addEventListener('click', toggleMicCapture);
if (tabBtn) tabBtn.addEventListener('click', toggleTabCapture);

window.onYouTubeIframeAPIReady = function() {};

document.addEventListener('click', initAudio, { once: false });
const typingNow = () => !!(document.activeElement && document.activeElement.matches && document.activeElement.matches('input[type="text"], textarea'));
window.addEventListener('resize', () => { if (typingNow()) return; resizeBoard(); draw(); });
window.addEventListener('orientationchange', () => setTimeout(() => { resizeBoard(); draw(); }, 200));
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (typingNow()) return; fitToScreen(); draw(); });

// Inicialización
applyTheme(themeSelect.value);
initParticles();
resizeBoard();
resetState();
startOverlay.classList.remove('hidden');

// Fondo y visualizador siempre vivos (también en menú y pausa)
(function bgLoop() { drawBackground(); requestAnimationFrame(bgLoop); })();
vizRaf = requestAnimationFrame(vizLoop);
if (tabBtn && !(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia)) tabBtn.classList.add('hidden');

// Dentro de la app Android (Capacitor): pantalla completa, sin micrófono/captura y botón Atrás útil
(function setupNative() {
  const cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;
  const plugins = cap.Plugins || {};
  try {
    if (plugins.StatusBar) { plugins.StatusBar.setOverlaysWebView({ overlay: true }); plugins.StatusBar.hide(); }
  } catch (e) {}
  [micBtn, tabBtn].forEach(b => b && b.classList.add('hidden'));
  if (plugins.App && plugins.App.addListener) {
    plugins.App.addListener('backButton', () => {
      if (gameContainer.classList.contains('settings-open')) closeSheet();
      else if (started && !paused && !gameOver) togglePause();
      else if (plugins.App.exitApp) plugins.App.exitApp();
    });
  }
})();

// ============ MENÚS DESPLEGABLES PROPIOS (en vez del selector nativo del sistema) ============
const ddLayer = document.createElement('div');
ddLayer.id = 'dd-layer';
document.body.appendChild(ddLayer);

function closeDropdown() {
  if (!ddOpen) return;
  ddOpen.btn.setAttribute('aria-expanded', 'false');
  ddOpen.list.remove();
  ddOpen = null;
}

function ddHighlight(i) {
  if (!ddOpen) return;
  ddOpen.idx = i;
  ddOpen.items.forEach((li, k) => li.classList.toggle('hl', k === i));
  const el = ddOpen.items[i];
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
}

function ddChoose(i) {
  if (!ddOpen) return;
  const select = ddOpen.select;
  closeDropdown();
  if (select.selectedIndex !== i) {
    select.selectedIndex = i;
    select.dispatchEvent(new Event('change', { bubbles: true }));   // activa los listeners existentes y refresca la etiqueta
  }
}

function openDropdown(select, btn) {
  closeDropdown();
  const list = document.createElement('ul');
  list.className = 'dd-list';
  list.setAttribute('role', 'listbox');
  const items = [];
  Array.from(select.options).forEach((o, i) => {
    const li = document.createElement('li');
    li.className = 'dd-item';
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', String(i === select.selectedIndex));
    const t = document.createElement('div');
    t.className = 't';
    t.textContent = o.textContent;
    if (o.dataset.desc) {
      const d = document.createElement('span');
      d.className = 'd';
      d.textContent = o.dataset.desc;
      t.appendChild(d);
    }
    li.appendChild(t);
    li.addEventListener('click', () => ddChoose(i));
    list.appendChild(li);
    items.push(li);
  });
  ddLayer.appendChild(list);
  const r = btn.getBoundingClientRect();
  const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  const w = Math.min(Math.max(r.width, 200), window.innerWidth - 16);
  list.style.width = w + 'px';
  list.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px';
  const natural = list.scrollHeight + 2;
  const below = vh - r.bottom - 14, above = r.top - 14;
  if (natural <= below || below >= above) {
    list.style.maxHeight = Math.max(120, Math.min(natural, below)) + 'px';
    list.style.top = (r.bottom + 6) + 'px';
  } else {
    const mh = Math.min(natural, above);
    list.style.maxHeight = mh + 'px';
    list.style.top = Math.max(8, r.top - mh - 6) + 'px';
  }
  btn.setAttribute('aria-expanded', 'true');
  ddOpen = { btn, list, select, items, idx: select.selectedIndex };
  ddHighlight(select.selectedIndex);
}

function enhanceSelect(select) {
  const wrap = document.createElement('div');
  wrap.className = 'dd';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'dd-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  wrap.appendChild(btn);
  select.after(wrap);
  select.classList.add('dd-native');
  const refresh = () => {
    const o = select.options[select.selectedIndex];
    btn.textContent = o ? o.textContent : '';
  };
  // El código existente asigna select.value por programa: se engancha para mantener la etiqueta al día
  const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  Object.defineProperty(select, 'value', {
    configurable: true,
    get() { return desc.get.call(this); },
    set(v) { desc.set.call(this, v); refresh(); }
  });
  select.addEventListener('change', refresh);
  refresh();
  btn.addEventListener('click', () => { (ddOpen && ddOpen.btn === btn) ? closeDropdown() : openDropdown(select, btn); });
}

document.addEventListener('keydown', (e) => {
  if (!ddOpen) return;
  const n = ddOpen.items.length;
  if (e.key === 'Escape') closeDropdown();
  else if (e.key === 'ArrowDown') ddHighlight((ddOpen.idx + 1) % n);
  else if (e.key === 'ArrowUp') ddHighlight((ddOpen.idx - 1 + n) % n);
  else if (e.key === 'Enter' || e.key === ' ') ddChoose(ddOpen.idx);
  else return;
  e.preventDefault();
  e.stopImmediatePropagation();   // que las flechas no muevan la pieza mientras el menú está abierto
}, true);
document.addEventListener('pointerdown', (e) => {
  if (ddOpen && !e.target.closest('.dd-list') && !e.target.closest('.dd-btn')) closeDropdown();
}, true);
window.addEventListener('scroll', (e) => { if (ddOpen && !ddOpen.list.contains(e.target)) closeDropdown(); }, true);
window.addEventListener('resize', closeDropdown);

// Skin de piezas y descripción del modo
const skinSelect = document.getElementById('skin-select');
skinSelect.value = pieceSkin;
skinSelect.addEventListener('change', () => {
  pieceSkin = skinSelect.value === 'theme' ? 'theme' : 'classic';
  try { localStorage.setItem('tetris_skin', pieceSkin); } catch (e) {}
  draw();
});
updateModeDesc();
['theme-select', 'skin-select', 'mode-select', 'music-select', 'tune-select', 'vib-select', 'viz-style'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) enhanceSelect(el);
});
