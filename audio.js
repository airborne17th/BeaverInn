const audio = document.getElementById("bg-audio");
const playButton = document.getElementById("play-btn");
const pauseButton = document.getElementById("pause-btn");
const DEFAULT_VOLUME = 0.3;
const FADE_STEP = 0.05;

function getRandomStartTime(audioEl) {
  if (!audioEl.duration || isNaN(audioEl.duration) || audioEl.duration <= 1) {
    return 0;
  }
  return Math.random() * Math.max(0, audioEl.duration - 1);
}

function updateButtonState() {
  if (!audio) {
    return;
  }

  const isPlaying = !audio.paused && !audio.ended;
  playButton?.classList.toggle("active", isPlaying);
  pauseButton?.classList.toggle("active", !isPlaying);
}

function setRandomStartTime() {
  if (!audio) {
    return;
  }

  if (audio.duration && !isNaN(audio.duration) && audio.duration > 1) {
    audio.currentTime = getRandomStartTime(audio);
    return;
  }

  audio.addEventListener(
    "loadedmetadata",
    () => {
      audio.currentTime = getRandomStartTime(audio);
    },
    { once: true }
  );
}

function initializeAudio() {
  if (!audio) {
    return;
  }

  audio.loop = true;
  audio.volume = DEFAULT_VOLUME;
  audio.preload = "auto";
  setRandomStartTime();

  audio.addEventListener("play", updateButtonState);
  audio.addEventListener("pause", updateButtonState);
  audio.addEventListener("ended", updateButtonState);

  audio.play().catch((error) => {
    console.warn("Audio autoplay blocked by browser. User interaction may be required.", error);
    updateButtonState();
  });
}

function playAudio() {
  if (!audio) {
    return;
  }

  if (audio.paused) {
    audio.play().catch((error) => {
      console.warn("Unable to play audio.", error);
    });
  }
}

function pauseAudio() {
  if (!audio) {
    return;
  }

  audio.pause();
}

function fadeIn(duration = 2000) {
  if (!audio) {
    return;
  }

  audio.volume = 0;
  audio.play().catch((error) => {
    console.warn("Unable to fade in audio.", error);
  });

  const stepCount = duration / 50;
  const volumeStep = Math.min(FADE_STEP, 1 / Math.max(stepCount, 1));

  const fadeInterval = setInterval(() => {
    if (audio.volume < DEFAULT_VOLUME) {
      audio.volume = Math.min(audio.volume + volumeStep, DEFAULT_VOLUME);
    } else {
      clearInterval(fadeInterval);
    }
  }, 50);
}

initializeAudio();