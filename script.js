console.log("Welcome To Spotify");

// ---------- Data ----------
const songs = [
    { songname: 'Let Me Love You', artist: 'NCS Release',    filepath: 'songs/1.mp3',  coverpath: 'covers/1.jpg' },
    { songname: 'On & On',          artist: 'Cartoon',        filepath: 'songs/2.mp3',  coverpath: 'covers/2.jpg' },
    { songname: 'Invincible',       artist: 'DEAF KEV',       filepath: 'songs/3.mp3',  coverpath: 'covers/3.jpg' },
    { songname: 'Heroes Tonight',   artist: 'Janji',          filepath: 'songs/4.mp3',  coverpath: 'covers/4.jpg' },
    { songname: 'Cradles',          artist: 'Sub Urban',      filepath: 'songs/5.mp3',  coverpath: 'covers/5.jpg' },
    { songname: 'Fearless',         artist: 'Lost Sky',       filepath: 'songs/6.mp3',  coverpath: 'covers/6.jpg' },
    { songname: 'Symbolism',        artist: 'Elektronomia',   filepath: 'songs/7.mp3',  coverpath: 'covers/7.jpg' },
    { songname: 'Sky High',         artist: 'Elektronomia',   filepath: 'songs/8.mp3',  coverpath: 'covers/8.jpg' },
    { songname: 'Ark',              artist: 'Ship Wrek & Zookeepers', filepath: 'songs/9.mp3',  coverpath: 'covers/9.jpg' },
    { songname: 'Shine',            artist: 'Spektrem',       filepath: 'songs/10.mp3', coverpath: 'covers/10.jpg' }
];

// ---------- Elements ----------
const audioElement  = document.getElementById("audioPlayer");
const masterPlay    = document.getElementById("masterPlay");
const backwardBtn   = document.getElementById("backwardBtn");
const forwardBtn    = document.getElementById("forwardBtn");
const myprogressbar = document.getElementById("myprogressbar");
const gif           = document.getElementById("gif");
const songInfoText  = document.getElementById("songInfoText");
const songTime      = document.getElementById("songTime");
const songContainer = document.getElementById("songContainer");
const volumeBar     = document.getElementById("volumeBar");
const volumeIcon    = document.getElementById("volumeIcon");

let songIndex = 0;
let hasStarted = false; // becomes true once the user plays anything

// ---------- Render the song list from data ----------
function renderSongList() {
    songContainer.innerHTML = songs.map((s, i) => `
        <div class="songitem" data-index="${i}">
            <span class="song-index">${i + 1}</span>
            <img src="${s.coverpath}" alt="${s.songname}">
            <div class="song-meta">
                <span class="song-name">${s.songname}</span>
                <span class="song-artist">${s.artist}</span>
            </div>
            <span class="songlistplay">
                <i class="fa-solid fa-circle-play" title="Play"></i>
            </span>
        </div>
    `).join('');

    songContainer.querySelectorAll('.songitem').forEach((item) => {
        const index = Number(item.dataset.index);

        // Click the play icon: toggle that specific song
        item.querySelector('.songlistplay i').addEventListener('click', (e) => {
            e.stopPropagation();
            if (index === songIndex && !audioElement.paused) {
                pauseSong();
            } else if (index === songIndex && audioElement.paused && hasStarted) {
                togglePlayback();
            } else {
                playSong(index);
            }
        });

        // Click anywhere on the row: play it
        item.addEventListener('click', () => playSong(index));
    });
}

// ---------- UI helpers ----------
function updatePlayButton(playing) {
    masterPlay.classList.toggle('fa-circle-play', !playing);
    masterPlay.classList.toggle('fa-circle-pause', playing);
    gif.style.opacity = playing ? 1 : 0;
    updateRowIcons(playing);
}

function updateRowIcons(playing) {
    songContainer.querySelectorAll('.songitem').forEach((item) => {
        const index = Number(item.dataset.index);
        const icon = item.querySelector('.songlistplay i');
        const isCurrent = index === songIndex;
        item.classList.toggle('active', isCurrent && hasStarted);
        icon.classList.toggle('fa-circle-pause', isCurrent && playing);
        icon.classList.toggle('fa-circle-play', !(isCurrent && playing));
    });
}

function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function updateProgressBar() {
    if (!audioElement.duration) {
        myprogressbar.value = 0;
        songTime.textContent = `0:00 / 0:00`;
        return;
    }
    const progress = (audioElement.currentTime / audioElement.duration) * 100;
    myprogressbar.value = Number.isFinite(progress) ? progress : 0;
    songTime.textContent = `${formatTime(audioElement.currentTime)} / ${formatTime(audioElement.duration)}`;
}

// ---------- Playback ----------
function playSong(index = songIndex) {
    songIndex = index;
    const selected = songs[songIndex];
    if (!selected) return;

    hasStarted = true;
    audioElement.src = selected.filepath;
    songInfoText.textContent = `${selected.songname} — ${selected.artist}`;
    audioElement.load();
    audioElement.play()
        .then(() => updatePlayButton(true))
        .catch((error) => {
            console.error('Playback failed:', error);
            updatePlayButton(false);
        });
}

function pauseSong() {
    audioElement.pause();
    updatePlayButton(false);
}

function togglePlayback() {
    if (!hasStarted) { playSong(songIndex); return; }
    if (audioElement.paused) {
        audioElement.play()
            .then(() => updatePlayButton(true))
            .catch(() => updatePlayButton(false));
    } else {
        pauseSong();
    }
}

function changeSong(direction) {
    const nextIndex = (songIndex + direction + songs.length) % songs.length;
    playSong(nextIndex);
}

// ---------- Volume ----------
function updateVolumeIcon() {
    const v = audioElement.volume;
    volumeIcon.classList.remove('fa-volume-high', 'fa-volume-low', 'fa-volume-off', 'fa-volume-xmark');
    if (audioElement.muted || v === 0)      volumeIcon.classList.add('fa-volume-xmark');
    else if (v < 0.5)                        volumeIcon.classList.add('fa-volume-low');
    else                                     volumeIcon.classList.add('fa-volume-high');
}

// ---------- Event wiring ----------
masterPlay.addEventListener('click', (e) => { e.stopPropagation(); togglePlayback(); });
backwardBtn.addEventListener('click', (e) => { e.stopPropagation(); changeSong(-1); });
forwardBtn.addEventListener('click', (e) => { e.stopPropagation(); changeSong(1); });

// Keyboard support for the player controls
[masterPlay, backwardBtn, forwardBtn, volumeIcon].forEach((el) => {
    el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
    });
});

function seek() {
    if (!audioElement.duration) return;
    audioElement.currentTime = (myprogressbar.value / 100) * audioElement.duration;
}
myprogressbar.addEventListener('input', seek);
myprogressbar.addEventListener('change', seek);

volumeBar.addEventListener('input', () => {
    audioElement.muted = false;
    audioElement.volume = volumeBar.value / 100;
    updateVolumeIcon();
});

volumeIcon.addEventListener('click', () => {
    audioElement.muted = !audioElement.muted;
    volumeBar.value = audioElement.muted ? 0 : audioElement.volume * 100;
    updateVolumeIcon();
});

audioElement.addEventListener('timeupdate', updateProgressBar);
audioElement.addEventListener('loadedmetadata', updateProgressBar);
audioElement.addEventListener('play',  () => updatePlayButton(true));
audioElement.addEventListener('pause', () => updatePlayButton(false));
audioElement.addEventListener('ended', () => changeSong(1));

// Global keyboard shortcut: spacebar toggles play/pause
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        togglePlayback();
    }
});

// ---------- Init ----------
renderSongList();
updateVolumeIcon();
