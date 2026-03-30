const canvas = document.getElementById("cursorEffectCanvas");
const ctx = canvas.getContext("2d");

const stars = [];
const maxStars = 70;
let lastStarTime = 0;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function createStar(x, y) {
  const angle = Math.random() * Math.PI * 2;
  const speed = Math.random() * 0.8 + 0.2;

  stars.push({
    x,
    y,
    size: Math.random() * 2.5 + 1.5,
    alpha: 1,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: Math.random() * 20 + 40,
    maxLife: 60
  });

  if (stars.length > maxStars) {
    stars.shift();
  }
}

function drawStar(x, y, size, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#7cc4ff";
  ctx.shadowBlur = 12;
  ctx.shadowColor = "#7cc4ff";

  ctx.beginPath();

  for (let i = 0; i < 5; i++) {
    const outerAngle = (Math.PI / 180) * (i * 72 - 90);
    const innerAngle = (Math.PI / 180) * (i * 72 + 36 - 90);

    const outerX = Math.cos(outerAngle) * size;
    const outerY = Math.sin(outerAngle) * size;
    const innerX = Math.cos(innerAngle) * (size * 0.45);
    const innerY = Math.sin(innerAngle) * (size * 0.45);

    if (i === 0) {
      ctx.moveTo(outerX, outerY);
    } else {
      ctx.lineTo(outerX, outerY);
    }

    ctx.lineTo(innerX, innerY);
  }

  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLines() {
  for (let i = 0; i < stars.length; i++) {
    for (let j = i + 1; j < stars.length; j++) {
      const dx = stars[i].x - stars[j].x;
      const dy = stars[i].y - stars[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 100) {
        const opacity = ((100 - distance) / 100) * 0.35 * Math.min(stars[i].alpha, stars[j].alpha);

        ctx.save();
        ctx.strokeStyle = `rgba(124, 196, 255, ${opacity})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(stars[i].x, stars[i].y);
        ctx.lineTo(stars[j].x, stars[j].y);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

function updateStars() {
  for (let i = stars.length - 1; i >= 0; i--) {
    const star = stars[i];
    star.x += star.vx;
    star.y += star.vy;
    star.life -= 1;
    star.alpha = star.life / star.maxLife;

    if (star.life <= 0) {
      stars.splice(i, 1);
    }
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  updateStars();
  drawLines();

  for (const star of stars) {
    drawStar(star.x, star.y, star.size, Math.max(star.alpha, 0));
  }

  requestAnimationFrame(animate);
}

document.addEventListener("mousemove", (event) => {
  const now = performance.now();

  if (now - lastStarTime > 16) {
    createStar(event.clientX, event.clientY);
    lastStarTime = now;
  }
});

const nav = document.getElementById("siteNav");
const navIndicator = document.getElementById("navIndicator");
const navLinks = nav ? Array.from(nav.querySelectorAll("a")) : [];

function setActiveNavLink(link) {
  if (!nav || !navIndicator || !link) return;

  navLinks.forEach((navLink) => navLink.classList.remove("active-link"));
  link.classList.add("active-link");

  navIndicator.style.width = `${link.offsetWidth - 20}px`;
  navIndicator.style.left = `${link.offsetLeft + 10}px`;
  navIndicator.style.opacity = "1";
}

function updateScrollingNav() {
  if (!navLinks.length) return;

  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  if (currentPage.includes("projects")) {
    const projectsLink = navLinks.find((link) => link.getAttribute("href") === "projects.html");
    if (projectsLink) setActiveNavLink(projectsLink);
    return;
  }

  const sections = [
    { id: "about", href: "#about" },
    { id: "education", href: "#education" },
    { id: "certifications", href: "#certifications" },
    { id: "skills", href: "#skills" },
    { id: "contact", href: "#contact" }
  ];

  const scrollPosition = window.scrollY + 140;
  let activeSection = sections[0];

  for (const section of sections) {
    const element = document.getElementById(section.id);
    if (element && scrollPosition >= element.offsetTop) {
      activeSection = section;
    }
  }

  const activeLink = navLinks.find((link) => link.getAttribute("href") === activeSection.href);
  if (activeLink) setActiveNavLink(activeLink);
}

function setInitialNavState() {
  if (!navLinks.length) return;

  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  if (currentPage.includes("projects")) {
    const projectsLink = navLinks.find((link) => link.getAttribute("href") === "projects.html");
    if (projectsLink) {
      setActiveNavLink(projectsLink);
    }
  } else {
    updateScrollingNav();
  }
}

window.addEventListener("scroll", updateScrollingNav);

window.addEventListener("resize", () => {
  resizeCanvas();
  setInitialNavState();
});

navLinks.forEach((link) => {
  link.addEventListener("mouseenter", () => {
    setActiveNavLink(link);
  });

  link.addEventListener("mouseleave", () => {
    setInitialNavState();
  });
});

/* Dark mode */
const THEME_KEY = "portfolioTheme";
const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
  if (!themeToggle) return;

  if (theme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️";
    themeToggle.setAttribute("aria-label", "Switch to light mode");
  } else {
    document.body.classList.remove("dark-mode");
    themeToggle.textContent = "🌙";
    themeToggle.setAttribute("aria-label", "Switch to dark mode");
  }
}

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(savedTheme);
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark-mode");
    const nextTheme = isDark ? "light" : "dark";
    localStorage.setItem(THEME_KEY, nextTheme);
    applyTheme(nextTheme);
  });
}

/* YouTube music setup */
const YOUTUBE_URL = "https://www.youtube.com/watch?v=qzyl0f3mRG0";
const MUSIC_ENABLED_KEY = "portfolioMusicEnabled";
const MUSIC_TIME_KEY = "portfolioMusicTime";
const MUSIC_VIDEO_KEY = "portfolioMusicVideoId";
const MUSIC_VOLUME_KEY = "portfolioMusicVolume";

const musicToggle = document.getElementById("musicToggle");
const volumeSlider = document.getElementById("volumeSlider");

let player = null;
let playerReady = false;
let saveTimeInterval = null;

function extractYouTubeVideoId(url) {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname.includes("youtu.be")) {
      return parsedUrl.pathname.replace("/", "").trim();
    }

    if (parsedUrl.searchParams.get("v")) {
      return parsedUrl.searchParams.get("v");
    }

    if (parsedUrl.pathname.includes("/embed/")) {
      return parsedUrl.pathname.split("/embed/")[1].split("/")[0];
    }

    if (parsedUrl.pathname.includes("/shorts/")) {
      return parsedUrl.pathname.split("/shorts/")[1].split("/")[0];
    }

    return "";
  } catch (error) {
    return "";
  }
}

const videoId = extractYouTubeVideoId(YOUTUBE_URL);

if (!videoId) {
  console.warn("Invalid YouTube URL. Add a valid YouTube link in YOUTUBE_URL.");
} else {
  localStorage.setItem(MUSIC_VIDEO_KEY, videoId);
}

function updateMusicButton(isPlaying) {
  if (!musicToggle) return;
  musicToggle.textContent = isPlaying ? "Music On" : "Music Off";
}

function getSavedMusicEnabled() {
  return localStorage.getItem(MUSIC_ENABLED_KEY) === "true";
}

function getSavedMusicTime() {
  const saved = Number(localStorage.getItem(MUSIC_TIME_KEY));
  return Number.isFinite(saved) ? saved : 0;
}

function getSavedMusicVolume() {
  const saved = Number(localStorage.getItem(MUSIC_VOLUME_KEY));
  if (Number.isFinite(saved) && saved >= 0 && saved <= 100) {
    return saved;
  }
  return 35;
}

function setSavedMusicVolume(volume) {
  localStorage.setItem(MUSIC_VOLUME_KEY, String(volume));
}

function saveMusicTime() {
  if (player && playerReady && typeof player.getCurrentTime === "function") {
    const currentTime = player.getCurrentTime();
    if (Number.isFinite(currentTime)) {
      localStorage.setItem(MUSIC_TIME_KEY, String(currentTime));
    }
  }
}

function startSavingMusicTime() {
  if (saveTimeInterval) clearInterval(saveTimeInterval);
  saveTimeInterval = setInterval(saveMusicTime, 1000);
}

function stopSavingMusicTime() {
  if (saveTimeInterval) {
    clearInterval(saveTimeInterval);
    saveTimeInterval = null;
  }
}

function loadYouTubeApi() {
  if (!videoId) return;

  if (window.YT && window.YT.Player) {
    onYouTubeIframeAPIReady();
    return;
  }

  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
}

window.onYouTubeIframeAPIReady = function () {
  if (!videoId) return;

  player = new YT.Player("youtubePlayer", {
    height: "200",
    width: "200",
    videoId,
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      origin: window.location.origin
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange
    }
  });
};

function onPlayerReady() {
  playerReady = true;

  const savedTime = getSavedMusicTime();
  const shouldPlay = getSavedMusicEnabled();
  const savedVolume = getSavedMusicVolume();

  if (volumeSlider) {
    volumeSlider.value = savedVolume;
  }

  player.setVolume(savedVolume);

  if (savedTime > 0) {
    player.seekTo(savedTime, true);
  }

  if (shouldPlay && savedVolume > 0) {
    player.unMute();
    player.playVideo();
    updateMusicButton(true);
    startSavingMusicTime();
  } else {
    player.mute();
    updateMusicButton(false);
  }
}

function onPlayerStateChange(event) {
  if (!window.YT || !window.YT.PlayerState) return;

  if (event.data === YT.PlayerState.PLAYING) {
    startSavingMusicTime();
  }

  if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
    saveMusicTime();
  }

  if (event.data === YT.PlayerState.ENDED) {
    player.seekTo(0, true);
    if (getSavedMusicEnabled() && getSavedMusicVolume() > 0) {
      player.playVideo();
    }
  }
}

if (musicToggle) {
  musicToggle.addEventListener("click", () => {
    if (!player || !playerReady) return;

    const isEnabled = getSavedMusicEnabled();
    const currentVolume = getSavedMusicVolume();

    if (isEnabled) {
      player.pauseVideo();
      player.mute();
      localStorage.setItem(MUSIC_ENABLED_KEY, "false");
      saveMusicTime();
      updateMusicButton(false);
      stopSavingMusicTime();
    } else {
      localStorage.setItem(MUSIC_ENABLED_KEY, "true");

      if (currentVolume > 0) {
        player.setVolume(currentVolume);
        player.unMute();
        player.playVideo();
        startSavingMusicTime();
        updateMusicButton(true);
      } else {
        updateMusicButton(false);
      }
    }
  });
}

if (volumeSlider) {
  volumeSlider.addEventListener("input", (event) => {
    const volume = Number(event.target.value);
    setSavedMusicVolume(volume);

    if (player && playerReady) {
      player.setVolume(volume);

      if (volume === 0) {
        player.mute();
        updateMusicButton(false);
      } else if (getSavedMusicEnabled()) {
        player.unMute();
        updateMusicButton(true);
      }
    }
  });
}

window.addEventListener("beforeunload", () => {
  saveMusicTime();
});

loadTheme();
resizeCanvas();
setInitialNavState();
animate();
loadYouTubeApi();