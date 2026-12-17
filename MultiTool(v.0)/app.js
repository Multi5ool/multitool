// === 1. НАВИГАЦИЯ ПО ВКЛАДКАМ ===
const navBtns = document.querySelectorAll('.nav-btn');
const tabSections = document.querySelectorAll('.tab-section');

navBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    navBtns.forEach(b => b.classList.remove('active'));
    tabSections.forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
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
const presetBtns = document.querySelectorAll('.preset-btn');
const nightcoreToggle = document.getElementById('nightcoreToggle');
const playlistEl = document.getElementById('playlist');
const playlistCount = document.getElementById('playlistCount');

let tracks = [];
let currentTrackIndex = -1;

audio.volume = 0.8;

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
    tracks.push({
      name: file.name.replace(/\.[^/.]+$/, ''),
      url: URL.createObjectURL(file)
    });
  });

  renderPlaylist();
  if (currentTrackIndex === -1) {
    loadTrack(0, true);
  }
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

  if (autoplay) {
    audio.play();
    playPauseBtn.textContent = '⏸';
    trackStatus.textContent = 'Воспроизведение';
  }
}

audioInput.addEventListener('change', e => addFiles(e.target.files));

dropZone.addEventListener('dragover', e => {
  e.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', e => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  addFiles(e.dataTransfer.files);
});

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

prevBtn.addEventListener('click', () => {
  if (!tracks.length) return;
  const prev = (currentTrackIndex - 1 + tracks.length) % tracks.length;
  loadTrack(prev, true);
});

nextBtn.addEventListener('click', () => {
  if (!tracks.length) return;
  const next = (currentTrackIndex + 1) % tracks.length;
  loadTrack(next, true);
});

audio.addEventListener('ended', () => nextBtn.click());

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  seekBar.value = (audio.currentTime / audio.duration) * 100;
  currentTimeEl.textContent = formatTime(audio.currentTime);
  durationEl.textContent = formatTime(audio.duration);
});

seekBar.addEventListener('input', () => {
  if (!audio.duration) return;
  audio.currentTime = (seekBar.value / 100) * audio.duration;
});

volumeBar.addEventListener('input', () => {
  audio.volume = volumeBar.value;
});

speedSlider.addEventListener('input', applySpeedAndPitch);
nightcoreToggle.addEventListener('change', applySpeedAndPitch);

presetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    speedSlider.value = btn.dataset.speed;
    applySpeedAndPitch();
  });
});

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
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  wordCount.textContent = `Слов: ${words}`;
}

notepadArea.addEventListener('input', () => {
  localStorage.setItem('multitool_notes', notepadArea.value);
  updateNoteStats();
});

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

// === 4. СЕКУНДОМЕР И ЗАДАЧИ ===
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
    swInterval = setInterval(() => {
      swElapsed = Date.now() - startTime;
      renderStopwatch();
    }, 100);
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
    li.querySelector('span').addEventListener('click', () => {
      todos[i].done = !todos[i].done;
      saveTodos();
    });
    li.querySelector('small').addEventListener('click', () => {
      todos.splice(i, 1);
      saveTodos();
    });
    todoList.appendChild(li);
  });
}

function saveTodos() {
  localStorage.setItem('multitool_todos', JSON.stringify(todos));
  renderTodos();
}

addTodoBtn.addEventListener('click', () => {
  const text = todoInput.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  todoInput.value = '';
  saveTodos();
});

todoInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTodoBtn.click();
});

renderTodos();
// === ОБНОВЛЕНИЕ v1.1: ЧАСЫ, ТАЙМЕР И КАЛЬКУЛЯТОР ===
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

// Таймер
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

// Калькулятор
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
