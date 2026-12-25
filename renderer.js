const { ipcRenderer } = require('electron');
const path = require('path');

const audioPlayer = document.getElementById('audioPlayer');
const videoPlayer = document.getElementById('videoPlayer');
const audioArt = document.getElementById('audioArt');
const playPauseBtn = document.getElementById('playPauseBtn');
const progressBar = document.getElementById('progressBar');
const volumeBar = document.getElementById('volumeBar');
const playlistEl = document.getElementById('playlist');
const currentTitle = document.getElementById('currentTitle');
const currentTimeEl = document.getElementById('currentTime');
const durationTimeEl = document.getElementById('durationTime');

let tracks = [];
let currentIndex = -1;
let activePlayer = audioPlayer;

// أزرار النافذة
document.getElementById('minBtn').onclick = () => ipcRenderer.send('win-minimize');
document.getElementById('maxBtn').onclick = () => ipcRenderer.send('win-maximize');
document.getElementById('closeBtn').onclick = () => ipcRenderer.send('win-close');

// استقبال إشعار التحديث
ipcRenderer.on('update-message', (_, msg) => {
  document.getElementById('updateStatus').innerText = msg;
});

// حفظ واسترجاع الثيم المختار
const savedTheme = localStorage.getItem('mido-theme');
if (savedTheme) document.body.className = savedTheme;

document.querySelectorAll('.theme-card').forEach(btn => {
  btn.onclick = () => {
    const theme = btn.dataset.theme;
    document.body.className = theme;
    localStorage.setItem('mido-theme', theme);
  };
});

// التنقل بين القوائم
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.onclick = async () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.tab;

    if (tab === 'library') {
      const files = await ipcRenderer.invoke('open-media-dialog');
      if (files && files.length > 0) {
        files.forEach(file => {
          tracks.push({ name: path.basename(file), path: file, isVideo: /\.(mp4|mkv|webm|avi)$/i.test(file) });
        });
        renderPlaylist();
        if (currentIndex === -1) playTrack(0);
      }
      document.getElementById('playlistPanel').classList.remove('hidden');
      document.getElementById('themesPanel').classList.add('hidden');
    } else if (tab === 'themes') {
      document.getElementById('playlistPanel').classList.add('hidden');
      document.getElementById('themesPanel').classList.remove('hidden');
    } else {
      document.getElementById('playlistPanel').classList.remove('hidden');
      document.getElementById('themesPanel').classList.add('hidden');
    }
  };
});

function renderPlaylist() {
  playlistEl.innerHTML = '';
  tracks.forEach((t, i) => {
    const li = document.createElement('li');
    li.textContent = (t.isVideo ? '🎬 ' : '🎵 ') + t.name;
    if (i === currentIndex) li.classList.add('active');
    li.onclick = () => playTrack(i);
    playlistEl.appendChild(li);
  });
}

function playTrack(index) {
  if (!tracks[index]) return;
  audioPlayer.pause();
  videoPlayer.pause();

  currentIndex = index;
  const track = tracks[index];
  currentTitle.innerText = track.name;

  if (track.isVideo) {
    activePlayer = videoPlayer;
    videoPlayer.src = track.path;
    videoPlayer.classList.remove('hidden');
    audioArt.classList.add('hidden');
  } else {
    activePlayer = audioPlayer;
    audioPlayer.src = track.path;
    videoPlayer.classList.add('hidden');
    audioArt.classList.remove('hidden');
  }

  activePlayer.volume = volumeBar.value;
  activePlayer.play();
  playPauseBtn.innerText = '⏸';
  renderPlaylist();
}

playPauseBtn.onclick = () => {
  if (!tracks.length) return;
  if (activePlayer.paused) {
    activePlayer.play();
    playPauseBtn.innerText = '⏸';
  } else {
    activePlayer.pause();
    playPauseBtn.innerText = '▶';
  }
};

document.getElementById('nextBtn').onclick = () => {
  if (!tracks.length) return;
  playTrack((currentIndex + 1) % tracks.length);
};

document.getElementById('prevBtn').onclick = () => {
  if (!tracks.length) return;
  playTrack((currentIndex - 1 + tracks.length) % tracks.length);
};

volumeBar.oninput = () => {
  audioPlayer.volume = volumeBar.value;
  videoPlayer.volume = volumeBar.value;
};

function formatTime(sec) {
  if (isNaN(sec)) return '00:00';
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

[audioPlayer, videoPlayer].forEach(p => {
  p.ontimeupdate = () => {
    if (p !== activePlayer || !p.duration) return;
    progressBar.value = (p.currentTime / p.duration) * 100;
    currentTimeEl.innerText = formatTime(p.currentTime);
    durationTimeEl.innerText = formatTime(p.duration);
  };
  p.onended = () => document.getElementById('nextBtn').click();
});

progressBar.oninput = () => {
  if (activePlayer.duration) {
    activePlayer.currentTime = (progressBar.value / 100) * activePlayer.duration;
  }
};
