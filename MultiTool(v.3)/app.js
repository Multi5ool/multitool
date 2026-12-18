// === 1. НАВИГАЦИЯ ПО ВКЛАДКАМ ===
const navBtns = document.querySelectorAll('.nav-btn');
const tabSections = document.querySelectorAll('.tab-section');

function openTab(tabName) {
  navBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
  tabSections.forEach(s => s.classList.toggle('active', s.id === `tab-${tabName}`));
}

navBtns.forEach(btn => {
  btn.addEventListener('click', () => openTab(btn.dataset.tab));
});

// === 2. АУДИОПЛЕЕР ===
const audio = document.getElementById('audioPlayer');
const audioInput = document.getElementById('audioInput');
const dropZone = document.getElementById('dropZone');
const trackTitle = document.getElementById('trackTitle');
const trackStatus = document.getElementById('trackStatus');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const seekBar = document.getElementById('seekBar');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeBar = document.getElementById('volumeBar');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');
const presetBtns = document.querySelectorAll('.preset-btn[data-speed]');
const nightcoreToggle = document.getElementById('nightcoreToggle');
const playlistEl = document.getElementById('playlist');
const playlistCount = document.getElementById('playlistCount');

let tracks = [];
let currentTrackIndex = -1;
if (audio) audio.volume = 0.8;

function formatTime(sec) {
  if (isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function addFiles(files) {
  const audioFiles = Array.from(files).filter(f => f.type.startsWith('audio/'));
  if (!audioFiles.length) return;
  audioFiles.forEach(file => {
    tracks.push({ name: file.name.replace(/\.[^/.]+$/, ''), url: URL.createObjectURL(file) });
  });
  renderPlaylist();
  if (currentTrackIndex === -1) loadTrack(0, true);
}

function renderPlaylist() {
  playlistEl.innerHTML = '';
  playlistCount.textContent = tracks.length;
  tracks.forEach((track, idx) => {
    const li = document.createElement('li');
    li.textContent = `${idx + 1}. ${track.name}`;
    if (idx === currentTrackIndex) li.classList.add('active');
    li.addEventListener('click', () => loadTrack(idx, true));
    playlistEl.appendChild(li);
  });
}

function applySpeedAndPitch() {
  const rate = parseFloat(speedSlider.value);
  audio.playbackRate = rate;
  audio.preservesPitch = !nightcoreToggle.checked;
  speedValue.textContent = `${rate.toFixed(2)}x`;
  presetBtns.forEach(btn => {
    btn.classList.toggle('active', parseFloat(btn.dataset.speed) === rate);
  });
}

function loadTrack(index, autoplay = false) {
  if (index < 0 || index >= tracks.length) return;
  currentTrackIndex = index;
  audio.src = tracks[index].url;
  trackTitle.textContent = tracks[index].name;
  trackStatus.textContent = 'Готово к воспроизведению';
  applySpeedAndPitch();
  renderPlaylist();
  updateDashboard();
  if (autoplay) {
    audio.play();
    playPauseBtn.textContent = '⏸';
    trackStatus.textContent = 'Воспроизведение';
  }
}

audioInput.addEventListener('change', e => addFiles(e.target.files));
dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragover'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('dragover'); addFiles(e.dataTransfer.files); });

playPauseBtn.addEventListener('click', () => {
  if (!tracks.length) return;
  if (audio.paused) {
    audio.play();
    playPauseBtn.textContent = '⏸';
    trackStatus.textContent = 'Воспроизведение';
  } else {
    audio.pause();
    playPauseBtn.textContent = '▶';
    trackStatus.textContent = 'Пауза';
  }
});

prevBtn.addEventListener('click', () => { if (tracks.length) loadTrack((currentTrackIndex - 1 + tracks.length) % tracks.length, true); });
nextBtn.addEventListener('click', () => { if (tracks.length) loadTrack((currentTrackIndex + 1) % tracks.length, true); });
audio.addEventListener('ended', () => nextBtn.click());

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  seekBar.value = (audio.currentTime / audio.duration) * 100;
  currentTimeEl.textContent = formatTime(audio.currentTime);
  durationEl.textContent = formatTime(audio.duration);
});

seekBar.addEventListener('input', () => { if (audio.duration) audio.currentTime = (seekBar.value / 100) * audio.duration; });
volumeBar.addEventListener('input', () => { audio.volume = volumeBar.value; });
speedSlider.addEventListener('input', applySpeedAndPitch);
nightcoreToggle.addEventListener('change', applySpeedAndPitch);
presetBtns.forEach(btn => btn.addEventListener('click', () => { speedSlider.value = btn.dataset.speed; applySpeedAndPitch(); }));

// === 3. БЛОКНОТ ===
const notepadArea = document.getElementById('notepadArea');
const charCount = document.getElementById('charCount');
const wordCount = document.getElementById('wordCount');
const downloadNoteBtn = document.getElementById('downloadNoteBtn');
const clearNoteBtn = document.getElementById('clearNoteBtn');

notepadArea.value = localStorage.getItem('multitool_notes') || '';

function updateNoteStats() {
  const text = notepadArea.value;
  charCount.textContent = `Символов: ${text.length}`;
  wordCount.textContent = `Слов: ${text.trim() ? text.trim().split(/\s+/).length : 0}`;
}

notepadArea.addEventListener('input', () => { localStorage.setItem('multitool_notes', notepadArea.value); updateNoteStats(); });
downloadNoteBtn.addEventListener('click', () => {
  const blob = new Blob([notepadArea.value], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'MultiTool_Note.txt';
  a.click();
});
clearNoteBtn.addEventListener('click', () => {
  if (confirm('Очистить весь текст в блокноте?')) {
    notepadArea.value = '';
    localStorage.removeItem('multitool_notes');
    updateNoteStats();
  }
});
updateNoteStats();

// === 4. ЧАСЫ И МИРОВОЕ ВРЕМЯ ===
function updateClocks() {
  const now = new Date();
  const timeFmt = tz => new Intl.DateTimeFormat('ru-RU', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now);
  const dateFmt = tz => new Intl.DateTimeFormat('ru-RU', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);

  document.getElementById('uaTime').textContent = timeFmt('Europe/Kiev');
  document.getElementById('uaDate').textContent = dateFmt('Europe/Kiev');
  document.getElementById('time-eu').textContent = timeFmt('Europe/Warsaw');
  document.getElementById('time-uk').textContent = timeFmt('Europe/London');
  document.getElementById('time-us').textContent = timeFmt('America/New_York');
  document.getElementById('time-jp').textContent = timeFmt('Asia/Tokyo');
}
setInterval(updateClocks, 1000);
updateClocks();

// === 5. ТАЙМЕР И СЕКУНДОМЕР ===
let tmSeconds = 300;
let tmInterval = null;
const tmDisplay = document.getElementById('timerDisplay');
const tmStartBtn = document.getElementById('tmStartBtn');
const tmResetBtn = document.getElementById('tmResetBtn');

function renderTimer() {
  const m = Math.floor(tmSeconds / 60).toString().padStart(2, '0');
  const s = (tmSeconds % 60).toString().padStart(2, '0');
  tmDisplay.textContent = `${m}:${s}`;
}

document.querySelectorAll('.timer-preset').forEach(btn => {
  btn.addEventListener('click', () => {
    clearInterval(tmInterval);
    tmInterval = null;
    tmStartBtn.textContent = 'Старт';
    tmSeconds = parseInt(btn.dataset.min, 10) * 60;
    renderTimer();
  });
});

tmStartBtn.addEventListener('click', () => {
  if (tmInterval) {
    clearInterval(tmInterval);
    tmInterval = null;
    tmStartBtn.textContent = 'Старт';
  } else if (tmSeconds > 0) {
    tmInterval = setInterval(() => {
      tmSeconds--;
      renderTimer();
      if (tmSeconds <= 0) {
        clearInterval(tmInterval);
        tmInterval = null;
        tmStartBtn.textContent = 'Старт';
        alert('⏳ Время таймера вышло!');
      }
    }, 1000);
    tmStartBtn.textContent = 'Пауза';
  }
});

tmResetBtn.addEventListener('click', () => {
  clearInterval(tmInterval);
  tmInterval = null;
  tmStartBtn.textContent = 'Старт';
  tmSeconds = 300;
  renderTimer();
});

let swInterval = null;
let swElapsed = 0;
const swDisplay = document.getElementById('stopwatchDisplay');
const swStartBtn = document.getElementById('swStartBtn');
const swResetBtn = document.getElementById('swResetBtn');

function renderStopwatch() {
  const totalTenths = Math.floor(swElapsed / 100);
  const tenths = totalTenths % 10;
  const totalSec = Math.floor(totalTenths / 10);
  const secs = (totalSec % 60).toString().padStart(2, '0');
  const mins = Math.floor(totalSec / 60).toString().padStart(2, '0');
  swDisplay.textContent = `${mins}:${secs}.${tenths}`;
}

swStartBtn.addEventListener('click', () => {
  if (swInterval) {
    clearInterval(swInterval);
    swInterval = null;
    swStartBtn.textContent = 'Старт';
  } else {
    const startTime = Date.now() - swElapsed;
    swInterval = setInterval(() => { swElapsed = Date.now() - startTime; renderStopwatch(); }, 100);
    swStartBtn.textContent = 'Пауза';
  }
});

swResetBtn.addEventListener('click', () => {
  clearInterval(swInterval);
  swInterval = null;
  swElapsed = 0;
  swStartBtn.textContent = 'Старт';
  renderStopwatch();
});

// === 6. ЗАДАЧИ ===
const todoInput = document.getElementById('todoInput');
const addTodoBtn = document.getElementById('addTodoBtn');
const todoList = document.getElementById('todoList');
let todos = JSON.parse(localStorage.getItem('multitool_todos') || '[]');

function renderTodos() {
  todoList.innerHTML = '';
  todos.forEach((todo, i) => {
    const li = document.createElement('li');
    if (todo.done) li.classList.add('done');
    li.innerHTML = `<span>${todo.text}</span><small>✕</small>`;
    li.querySelector('span').addEventListener('click', () => { todos[i].done = !todos[i].done; saveTodos(); });
    li.querySelector('small').addEventListener('click', () => { todos.splice(i, 1); saveTodos(); });
    todoList.appendChild(li);
  });
  updateDashboard();
}

function saveTodos() { localStorage.setItem('multitool_todos', JSON.stringify(todos)); renderTodos(); }
addTodoBtn.addEventListener('click', () => {
  const text = todoInput.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  todoInput.value = '';
  saveTodos();
});
todoInput.addEventListener('keydown', e => { if (e.key === 'Enter') addTodoBtn.click(); });
renderTodos();

// === 7. КАЛЬКУЛЯТОР ===
const calcDisplay = document.getElementById('calcDisplay');
const calcHistory = document.getElementById('calcHistory');
let calcExp = '';

function calculateResult() {
  if (!calcExp) return;
  try {
    const sanitized = calcExp.replace(/[^0-9+\-*/.%()]/g, '');
    const res = Function(`"use strict"; return (${sanitized})`)();
    calcHistory.textContent = `${calcExp} =`;
    calcExp = Number.isInteger(res) ? res.toString() : parseFloat(res.toFixed(6)).toString();
    calcDisplay.value = calcExp;
  } catch {
    calcDisplay.value = 'Ошибка';
    calcExp = '';
  }
}

document.querySelectorAll('.calc-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.val;
    const action = btn.dataset.action;
    if (action === 'clear') { calcExp = ''; calcHistory.textContent = ''; calcDisplay.value = '0'; }
    else if (action === 'back') { calcExp = calcExp.slice(0, -1); calcDisplay.value = calcExp || '0'; }
    else if (action === 'equals') { calculateResult(); }
    else if (val) { calcExp += val; calcDisplay.value = calcExp; }
  });
});

document.addEventListener('keydown', e => {
  if (!document.getElementById('tab-calc').classList.contains('active')) return;
  if (/^[0-9+\-*/.%()]$/.test(e.key)) { calcExp += e.key; calcDisplay.value = calcExp; }
  else if (e.key === 'Enter') { e.preventDefault(); calculateResult(); }
  else if (e.key === 'Backspace') { calcExp = calcExp.slice(0, -1); calcDisplay.value = calcExp || '0'; }
  else if (e.key === 'Escape') { calcExp = ''; calcHistory.textContent = ''; calcDisplay.value = '0'; }
});

// === 8. СМЕНА ТЕМЫ ===
const themes = {
  purple: { accent: '#6c5ce7', hover: '#7d6ff0' },
  emerald: { accent: '#00b894', hover: '#00cec9' },
  crimson: { accent: '#ff4757', hover: '#ff6b81' },
  amber: { accent: '#f39c12', hover: '#f1c40f' }
};

function applyTheme(name) {
  const t = themes[name] || themes.purple;
  document.documentElement.style.setProperty('--accent', t.accent);
  document.documentElement.style.setProperty('--accent-hover', t.hover);
  localStorage.setItem('multitool_theme', name);
  document.querySelectorAll('.theme-dot').forEach(d => d.classList.toggle('active', d.dataset.theme === name));
}

document.querySelectorAll('.theme-dot').forEach(dot => {
  dot.addEventListener('click', () => applyTheme(dot.dataset.theme));
});
applyTheme(localStorage.getItem('multitool_theme') || 'purple');
// === 10. ЛОКАЛЬНЫЙ АНАЛИЗАТОР ФАЙЛОВ (SHA-256) ===
const secInput = document.getElementById('secFileInput');
const secDrop = document.getElementById('secDropZone');
const dangerExts = ['.exe','.bat','.cmd','.scr','.vbs','.js','.jar','.ps1','.msi','.apk'];

async function analyzeFile(file) {
  if (!file) return;
  const box = document.getElementById('secResultBox');
  const riskEl = document.getElementById('secRiskBadge');
  const hashEl = document.getElementById('secHashValue');

  box.style.display = 'block';
  document.getElementById('secFileName').textContent = `📄 ${file.name} (${(file.size / 1024).toFixed(1)} КБ)`;
  hashEl.textContent = 'Вычисляем SHA-256...';

  const lower = file.name.toLowerCase();
  const isExec = dangerExts.some(ext => lower.endsWith(ext));
  const doubleExt = /\.[a-z0-9]{2,4}\.(exe|bat|cmd|scr|vbs|js)$/i.test(lower);

  if (doubleExt) {
    riskEl.textContent = '🚨 ВЫСОКИЙ РИСК: Обнаружено двойное расширение (маскировка исполняемого файла)!';
    riskEl.style.color = '#ff4757';
  } else if (isExec) {
    riskEl.textContent = '⚠️ ВНИМАНИЕ: Исполняемый файл. Запускай только если доверяешь источнику.';
    riskEl.style.color = '#f39c12';
  } else {
    riskEl.textContent = '✅ Базовая проверка пройдена: стандартный безопасный тип файла.';
    riskEl.style.color = '#2ed573';
  }

  const buffer = await file.arrayBuffer();
  const hashBuf = await crypto.subtle.digest('SHA-256', buffer);
  const hashHex = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('');
  hashEl.textContent = hashHex;
}

secInput.addEventListener('change', e => analyzeFile(e.target.files[0]));
secDrop.addEventListener('dragover', e => { e.preventDefault(); secDrop.classList.add('dragover'); });
secDrop.addEventListener('dragleave', () => secDrop.classList.remove('dragover'));
secDrop.addEventListener('drop', e => { e.preventDefault(); secDrop.classList.remove('dragover'); analyzeFile(e.dataTransfer.files[0]); });

document.getElementById('copyHashBtn').addEventListener('click', () => {
  navigator.clipboard.writeText(document.getElementById('secHashValue').textContent);
  alert('SHA-256 хэш скопирован!');
});

// === 11. ГЛАВНАЯ СТРАНИЦА (DASHBOARD) ===
function updateDashboard() {
  const now = new Date();
  const dashTime = document.getElementById('dashTime');
  const dashDate = document.getElementById('dashDate');
  if (dashTime) {
    dashTime.textContent = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Kiev', hour: '2-digit', minute: '2-digit' }).format(now);
    dashDate.textContent = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Kiev', day: 'numeric', month: 'long' }).format(now);
  }
  const dashTodos = document.getElementById('dashTodos');
  if (dashTodos) {
    const activeCount = todos.filter(t => !t.done).length;
    dashTodos.textContent = `Активных задач: ${activeCount}`;
  }
  const dashTrack = document.getElementById('dashTrack');
  if (dashTrack && currentTrackIndex >= 0 && tracks[currentTrackIndex]) {
    dashTrack.textContent = `Сейчас: ${tracks[currentTrackIndex].name}`;
  }
}
setInterval(updateDashboard, 1000);
updateDashboard();
// === ВИДЕОПЛЕЕР ===
const videoPlayer = document.getElementById('videoPlayer');
const videoInput = document.getElementById('videoInput');
const videoTitle = document.getElementById('videoTitle');
const videoDropZone = document.getElementById('videoDropZone');
const videoSpeedBtns = document.querySelectorAll('.video-speed-btn');

function loadVideoFile(file) {
  if (!file || !file.type.startsWith('video/')) return;
  const url = URL.createObjectURL(file);
  videoPlayer.src = url;
  videoTitle.textContent = file.name;
  videoPlayer.play();
}

// Выбор видео через кнопку
if (videoInput) {
  videoInput.addEventListener('change', (e) => {
    loadVideoFile(e.target.files[0]);
  });
}

// Перетаскивание видео мышкой (Drag & Drop)
if (videoDropZone) {
  videoDropZone.addEventListener('dragover', (e) => e.preventDefault());
  videoDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    loadVideoFile(e.dataTransfer.files[0]);
  });
}

// Переключение скорости (0.5x - 2x)
videoSpeedBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    videoSpeedBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if (videoPlayer) {
      videoPlayer.playbackRate = parseFloat(btn.dataset.speed);
    }
  });
});
// === ИГРЫ: ЗМЕЙКА ===
const snakeCanvas = document.getElementById('snakeCanvas');
const startSnakeBtn = document.getElementById('startSnakeBtn');
const snakeScoreEl = document.getElementById('snakeScore');

if (snakeCanvas) {
  const ctx = snakeCanvas.getContext('2d');
  const box = 20;
  let snake = [];
  let food = {};
  let dir = 'RIGHT';
  let nextDir = 'RIGHT';
  let score = 0;
  let gameLoop = null;

  function initSnake() {
    snake = [{ x: 9 * box, y: 10 * box }];
    dir = 'RIGHT';
    nextDir = 'RIGHT';
    score = 0;
    if (snakeScoreEl) snakeScoreEl.textContent = score;
    spawnFood();
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(drawSnake, 120);
  }

  function spawnFood() {
    food = {
      x: Math.floor(Math.random() * (snakeCanvas.width / box)) * box,
      y: Math.floor(Math.random() * (snakeCanvas.height / box)) * box
    };
  }

  document.addEventListener('keydown', (e) => {
    const gamesTab = document.getElementById('tab-games');
    if (!gamesTab || !gamesTab.classList.contains('active')) return;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
    }
    if ((e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') && dir !== 'RIGHT') nextDir = 'LEFT';
    if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && dir !== 'DOWN') nextDir = 'UP';
    if ((e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') && dir !== 'LEFT') nextDir = 'RIGHT';
    if ((e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') && dir !== 'UP') nextDir = 'DOWN';
  });

  function drawSnake() {
    dir = nextDir;
    ctx.fillStyle = '#14141f';
    ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

    // Еда
    ctx.fillStyle = '#ff4757';
    ctx.beginPath();
    ctx.arc(food.x + box / 2, food.y + box / 2, box / 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Змейка
    for (let i = 0; i < snake.length; i++) {
      ctx.fillStyle = i === 0 ? '#00b894' : '#55efc4';
      ctx.fillRect(snake[i].x + 1, snake[i].y + 1, box - 2, box - 2);
    }

    let headX = snake[0].x;
    let headY = snake[0].y;

    if (dir === 'LEFT') headX -= box;
    if (dir === 'UP') headY -= box;
    if (dir === 'RIGHT') headX += box;
    if (dir === 'DOWN') headY += box;

    // Проверка столкновений со стенами или собой
    const hitWall = headX < 0 || headY < 0 || headX >= snakeCanvas.width || headY >= snakeCanvas.height;
    const hitSelf = snake.some(part => part.x === headX && part.y === headY);

    if (hitWall || hitSelf) {
      clearInterval(gameLoop);
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Игра окончена!', snakeCanvas.width / 2, snakeCanvas.height / 2);
      return;
    }

    if (headX === food.x && headY === food.y) {
      score += 10;
      if (snakeScoreEl) snakeScoreEl.textContent = score;
      spawnFood();
    } else {
      snake.pop();
    }

    snake.unshift({ x: headX, y: headY });
  }

  if (startSnakeBtn) {
    startSnakeBtn.addEventListener('click', initSnake);
  }
}
