// Subtle floating particle canvas in the background
    (function initParticles() {
      const canvas = document.getElementById("ambient-canvas");
      const ctx = canvas.getContext("2d");
      let width = 0;
      let height = 0;
      let particles = [];

      function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        const count = Math.min(48, Math.max(20, Math.floor(width / 32)));
        particles = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.8 + 0.5,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          a: Math.random() * 0.35 + 0.08,
          ice: Math.random() > 0.25,
        }));
      }

      function draw() {
        ctx.clearRect(0, 0, width, height);
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.ice
            ? `rgba(169, 214, 255, ${p.a})`
            : `rgba(220, 75, 75, ${p.a * 0.8})`;
          ctx.fill();
        }
        requestAnimationFrame(draw);
      }

      window.addEventListener("resize", resize);
      resize();
      draw();
    })();

    // Cassette Tape Deck + Live Trending Music API (iTunes Search API) + YT Music Link + Synth Fallback
    const trendingPools = [
      [
        { query: "Astrid Jadikan Aku Yang Kedua", title: "Jadikan Aku Yang Kedua", artist: "Astrid" },
        { query: "Idgitaf Sedia Aku Sebelum Hujan", title: "Sedia Aku Sebelum Hujan", artist: "Idgitaf" },
        { query: "Raim Laode Dunia Yang Nanti", title: "Dunia Yang Nanti", artist: "Raim Laode" },
      ],
      [
        { query: "Beautiful Things Benson Boone", title: "Beautiful Things", artist: "Benson Boone" },
        { query: "Ada titik titik di ujung doa Sal Priadi", title: "Ada titik-titik di ujung doa", artist: "Sal Priadi" },
        { query: "Lose Control Teddy Swims", title: "Lose Control", artist: "Teddy Swims" },
        { query: "Kita Usahakan Lagi Batas Senja", title: "Kita Usahakan Lagi", artist: "Batas Senja" },
        { query: "Too Sweet Hozier", title: "Too Sweet", artist: "Hozier" },
      ],
      [
        { query: "Good Luck Babe Chappell Roan", title: "Good Luck, Babe!", artist: "Chappell Roan" },
        { query: "MMG Naykilla", title: "MMG (My Mine Gueh)", artist: "Naykilla" },
        { query: "One Of The Girls The Weeknd", title: "One Of The Girls", artist: "The Weeknd" },
        { query: "Snooze SZA", title: "Snooze", artist: "SZA" },
        { query: "Jangan Paksa Rindu Ifan Seventeen", title: "Jangan Paksa Rindu", artist: "Ifan Seventeen" },
      ],
    ];

    let currentPoolIndex = 0;
    let tracks = [];
    let activeTrackIndex = 0;
    let isPlaying = false;
    let usingFallbackSynth = false;
    let soundEnabled = true;
    let volumeLevel = 0.8;
    let currentTime = 0;
    let timerId = null;
    let stepTimerId = null;
    let stepIndex = 0;
    let audioCtx = null;
    let masterGain = null;

    const bgVideo = document.getElementById("bgVideo");
    const realAudio = document.getElementById("realAudio");
    const playlistEl = document.getElementById("playlist");
    const activeTrackTitleEl = document.getElementById("activeTrackTitle");
    const cassetteTrackLabelEl = document.getElementById("cassetteTrackLabel");
    const deckStatusEl = document.getElementById("deckStatus");
    const statusDotEl = document.getElementById("statusDot");
    const trackHintEl = document.getElementById("trackHint");
    const playPauseBtn = document.getElementById("playPauseBtn");
    const seekSlider = document.getElementById("seekSlider");
    const currentTimeLabel = document.getElementById("currentTimeLabel");
    const totalTimeLabel = document.getElementById("totalTimeLabel");
    const reelLeft = document.getElementById("reelLeft");
    const reelRight = document.getElementById("reelRight");
    const eqBars = document.getElementById("eqBars");
    const soundToggle = document.getElementById("soundToggle");
    const soundText = document.getElementById("soundText");
    const volSlider = document.getElementById("volSlider");
    const volLabel = document.getElementById("volLabel");
    const shuffleTrendBtn = document.getElementById("shuffleTrendBtn");
    const apiStatus = document.getElementById("apiStatus");
    const trackCountLabel = document.getElementById("trackCountLabel");

    function formatTime(sec) {
      if (!Number.isFinite(sec) || sec < 0) return "0:00";
      const s = Math.floor(sec);
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${m}:${r < 10 ? "0" : ""}${r}`;
    }

    async function fetchTrendingFromApi(poolIdx) {
      apiStatus.textContent = "MEMUAT API...";
      const seeds = trendingPools[poolIdx % trendingPools.length];
      const results = await Promise.all(
        seeds.map(async (item, idx) => {
          const fallback = {
            id: idx,
            num: String(idx + 1).padStart(2, "0"),
            title: item.title,
            artist: item.artist,
            artwork: "",
            previewUrl: "",
            duration: 30,
          };
          try {
            const url = `https://itunes.apple.com/search?term=${encodeURIComponent(item.query)}&media=music&entity=song&limit=1`;
            const res = await fetch(url);
            if (!res.ok) return fallback;
            const data = await res.json();
            const hit = data && data.results && data.results[0];
            if (!hit || !hit.previewUrl) return fallback;
            return {
              id: idx,
              num: String(idx + 1).padStart(2, "0"),
              title: hit.trackName || item.title,
              artist: hit.artistName || item.artist,
              artwork: hit.artworkUrl100 || "",
              previewUrl: hit.previewUrl,
              duration: 30,
            };
          } catch {
            return fallback;
          }
        })
      );

      tracks = results;
      const liveCount = tracks.filter((t) => Boolean(t.previewUrl)).length;
      trackCountLabel.textContent = `${String(tracks.length).padStart(2, "0")} TRACKS`;
      apiStatus.textContent = liveCount > 0 ? `API LIVE · ${liveCount}/${tracks.length}` : "MODE SYNTH CADANGAN";
      activeTrackIndex = 0;
      renderPlaylist();
      updatePlayerUI();
      if (tracks[0] && tracks[0].previewUrl) {
        realAudio.src = tracks[0].previewUrl;
      }
    }

    function ensureAudioContext() {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return false;
        audioCtx = new AudioContextClass();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = soundEnabled ? volumeLevel * 0.45 : 0;
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return true;
    }

    function stopSynth() {
      if (stepTimerId) {
        clearInterval(stepTimerId);
        stepTimerId = null;
      }
    }

    function startSynthFallback() {
      stopSynth();
      if (!ensureAudioContext()) return;
      usingFallbackSynth = true;
      const chords = [
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63],
        [130.81, 164.81, 196.0],
        [196.0, 246.94, 293.66],
      ];
      const playBeat = () => {
        if (!isPlaying || !audioCtx || !masterGain) return;
        const t = audioCtx.currentTime + 0.02;
        const chord = chords[Math.floor(stepIndex / 4) % chords.length];
        if (stepIndex % 2 === 0) {
          const kick = audioCtx.createOscillator();
          const kg = audioCtx.createGain();
          kick.type = "sine";
          kick.frequency.setValueAtTime(140, t);
          kick.frequency.exponentialRampToValueAtTime(42, t + 0.14);
          kg.gain.setValueAtTime(0.6, t);
          kg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
          kick.connect(kg);
          kg.connect(masterGain);
          kick.start(t);
          kick.stop(t + 0.24);
        }
        if (stepIndex % 4 === 0) {
          chord.forEach((f) => {
            const osc = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(f, t);
            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(0.14, t + 0.04);
            g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
            osc.connect(g);
            g.connect(masterGain);
            osc.start(t);
            osc.stop(t + 1.25);
          });
        }
        stepIndex += 1;
      };
      playBeat();
      stepTimerId = setInterval(playBeat, 350);
    }

    function stopTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startTimerFallback() {
      stopTimer();
      timerId = setInterval(() => {
        const track = tracks[activeTrackIndex];
        if (!track) return;
        currentTime += 1;
        if (currentTime >= track.duration) {
          selectTrack((activeTrackIndex + 1) % tracks.length, true);
          return;
        }
        updatePlayerUI();
      }, 1000);
    }

    function updateVideoSoundUI() {
      soundToggle.classList.toggle("active", soundEnabled);
      soundText.textContent = soundEnabled ? "SUARA ON" : "SUARA OFF";
      bgVideo.muted = !soundEnabled;
      bgVideo.volume = 1;
    }

    function updateDeckVolumeUI() {
      realAudio.volume = volumeLevel;
      realAudio.muted = volumeLevel === 0;
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(volumeLevel * 0.45, audioCtx.currentTime, 0.03);
      }
    }

    soundToggle.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      if (soundEnabled) {
        // Turn on background video audio & pause Tape Deck so they don't clash
        if (isPlaying) {
          pauseActiveTrack();
        }
        bgVideo.muted = false;
        bgVideo.play().catch(() => {});
      } else {
        bgVideo.muted = true;
      }
      updateVideoSoundUI();
    });

    volSlider.addEventListener("input", (e) => {
      const val = Number(e.target.value);
      volumeLevel = Math.max(0, Math.min(1, val / 100));
      volLabel.textContent = `${val}%`;
      updateDeckVolumeUI();
    });

    realAudio.addEventListener("timeupdate", () => {
      if (usingFallbackSynth) return;
      currentTime = realAudio.currentTime || 0;
      const dur = Number.isFinite(realAudio.duration) && realAudio.duration > 0 ? realAudio.duration : 30;
      seekSlider.max = Math.floor(dur);
      seekSlider.value = Math.floor(currentTime);
      currentTimeLabel.textContent = formatTime(currentTime);
      totalTimeLabel.textContent = formatTime(dur);
    });

    realAudio.addEventListener("ended", () => {
      if (!usingFallbackSynth) {
        selectTrack((activeTrackIndex + 1) % tracks.length, true);
      }
    });

    function renderPlaylist() {
      playlistEl.innerHTML = "";
      tracks.forEach((track, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "track-item" + (idx === activeTrackIndex ? " active" : "");
        const leftWrap = document.createElement("span");
        leftWrap.className = "track-left";
        leftWrap.style.textAlign = "left";

        if (track.artwork && /^https:\/\/[^\s]+$/i.test(String(track.artwork).trim())) {
          const img = document.createElement("img");
          img.src = String(track.artwork).trim();
          img.alt = String(track.title || "Cover");
          img.className = "track-cover";
          leftWrap.appendChild(img);
        } else {
          const numSpan = document.createElement("span");
          numSpan.className = "track-num";
          numSpan.textContent = String(track.num || "");
          leftWrap.appendChild(numSpan);
        }

        const textWrap = document.createElement("span");
        const titleSpan = document.createElement("span");
        titleSpan.style.display = "block";
        titleSpan.style.fontWeight = "500";
        titleSpan.textContent = String(track.title || "");
        const artistSpan = document.createElement("span");
        artistSpan.className = "track-artist";
        artistSpan.textContent = String(track.artist || "Trending");
        textWrap.appendChild(titleSpan);
        textWrap.appendChild(artistSpan);
        leftWrap.appendChild(textWrap);

        const durSpan = document.createElement("span");
        durSpan.className = "track-dur";
        durSpan.textContent = track.previewUrl ? "LIVE" : "SYNTH";

        btn.appendChild(leftWrap);
        btn.appendChild(durSpan);
        btn.addEventListener("click", () => {
          selectTrack(idx, true);
        });
        playlistEl.appendChild(btn);
      });
    }

    function updatePlayerUI() {
      const track = tracks[activeTrackIndex];
      if (!track) return;
      activeTrackTitleEl.textContent = `${track.title}`;
      cassetteTrackLabelEl.textContent = `${track.title} — ${track.artist || ""}`.slice(0, 34);

      playPauseBtn.textContent = isPlaying ? "❚❚" : "▶";
      deckStatusEl.textContent = isPlaying
        ? (usingFallbackSynth ? "PLAYING SYNTH" : "NOW PLAYING")
        : "STANDBY";
      trackHintEl.textContent = isPlaying ? "PLAYING" : "PRESS PLAY";
      statusDotEl.classList.toggle("playing", isPlaying);
      reelLeft.classList.toggle("spinning", isPlaying);
      reelRight.classList.toggle("spinning", isPlaying);
      eqBars.classList.toggle("playing", isPlaying);

      if (usingFallbackSynth) {
        seekSlider.max = track.duration;
        seekSlider.value = currentTime;
        currentTimeLabel.textContent = formatTime(currentTime);
        totalTimeLabel.textContent = formatTime(track.duration);
      }
    }

    async function playActiveTrack() {
      const track = tracks[activeTrackIndex];
      if (!track) return;
      stopSynth();
      stopTimer();
      isPlaying = true;
      soundEnabled = false;
      updateVideoSoundUI();
      updateDeckVolumeUI();

      if (track.previewUrl) {
        usingFallbackSynth = false;
        if (realAudio.src !== track.previewUrl) {
          realAudio.src = track.previewUrl;
        }
        try {
          await realAudio.play();
          updatePlayerUI();
          return;
        } catch {
          // Fall back smoothly if browser blocks external audio stream
        }
      }
      startSynthFallback();
      startTimerFallback();
      updatePlayerUI();
    }

    function pauseActiveTrack() {
      isPlaying = false;
      realAudio.pause();
      stopSynth();
      stopTimer();
      updatePlayerUI();
    }

    function togglePlay() {
      if (isPlaying) {
        pauseActiveTrack();
      } else {
        playActiveTrack();
      }
    }

    function selectTrack(idx, autoPlay) {
      activeTrackIndex = idx;
      currentTime = 0;
      stepIndex = 0;
      renderPlaylist();
      if (autoPlay) {
        playActiveTrack();
      } else {
        realAudio.pause();
        stopSynth();
        stopTimer();
        isPlaying = false;
        updatePlayerUI();
      }
    }

    playPauseBtn.addEventListener("click", togglePlay);

    seekSlider.addEventListener("input", (e) => {
      const val = Number(e.target.value) || 0;
      currentTime = val;
      if (!usingFallbackSynth && realAudio.src) {
        realAudio.currentTime = val;
      }
      currentTimeLabel.textContent = formatTime(val);
    });

    shuffleTrendBtn.addEventListener("click", async () => {
      pauseActiveTrack();
      currentPoolIndex = (currentPoolIndex + 1) % trendingPools.length;
      await fetchTrendingFromApi(currentPoolIndex);
    });

    // Ensure background video picture ALWAYS appears immediately and sound defaults ON
    function tryPlayBgVideoWithSound() {
      soundEnabled = true;
      soundToggle.classList.add("active");
      soundText.textContent = "SUARA ON";
      bgVideo.muted = false;
      bgVideo.volume = 1;

      const playPromise = bgVideo.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            soundEnabled = true;
            updateVideoSoundUI();
          })
          .catch(() => {
            // Browser blocks unmuted autoplay: keep video visually playing AND button ON,
            // then unmute automatically on the user's very first interaction anywhere.
            bgVideo.muted = true;
            bgVideo.play().catch(() => {});
            soundEnabled = true;
            soundToggle.classList.add("active");
            soundText.textContent = "SUARA ON";
            const unlock = () => {
              if (soundEnabled && !isPlaying) {
                bgVideo.muted = false;
                bgVideo.play().catch(() => {});
                updateVideoSoundUI();
              }
            };
            document.addEventListener("pointerdown", unlock, { once: true });
            document.addEventListener("keydown", unlock, { once: true });
          });
      }
    }

    // Boot background video sound + fetch Tape Deck trending tracks (kept in STANDBY until clicked)
    volSlider.value = 80;
    volLabel.textContent = "80%";
    updateDeckVolumeUI();
    tryPlayBgVideoWithSound();
    fetchTrendingFromApi(currentPoolIndex);

    // Active Bottom Navigation on Scroll
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const observedSections = navLinks
      .map((link) => document.getElementById(link.dataset.section))
      .filter(Boolean);

    function setActiveNav(id) {
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.section === id);
      });
    }

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setActiveNav(link.dataset.section);
      });
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveNav(entry.target.id);
            }
          });
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
      );
      observedSections.forEach((sec) => observer.observe(sec));
    }

    // Initialize UI
    renderPlaylist();
    updatePlayerUI();

// Sync & Render Projects in Section 02 SELECTED WORK (Supabase SQL -> localStorage -> projects.json)
const projectsContainer = document.getElementById("projectsContainer");
async function refreshProjectsView() {
  if (typeof renderProjectsGrid !== "function") return;
  try {
    if (typeof fetchProjects === "function") {
      const list = await fetchProjects();
      if (Array.isArray(list) && list.length > 0) {
        renderProjectsGrid(projectsContainer, list);
        return;
      }
    }
    const res = await fetch("projects.json", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        renderProjectsGrid(projectsContainer, data);
        return;
      }
    }
  } catch {
    const localList = typeof loadProjectsFromStorage === "function" ? loadProjectsFromStorage() : [];
    renderProjectsGrid(projectsContainer, localList);
    return;
  }
  renderProjectsGrid(projectsContainer, []);
}
window.addEventListener("storage", (e) => {
  if (e.key === "zam_projects_v1") {
    refreshProjectsView();
  }
});
refreshProjectsView();
