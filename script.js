(function () {
  const ringing = document.getElementById('ringing');
  const callCard = document.getElementById('callCard');
  const videoStage = document.getElementById('videoStage');
  const revealVideo = document.getElementById('revealVideo');
  const slideshowStage = document.getElementById('slideshowStage');
  const slideshowEl = document.getElementById('slideshow');
  const bgMusic = document.getElementById('bgMusic');
  const musicTapButton = document.getElementById('musicTapButton');
  const finalVideoStage = document.getElementById('finalVideoStage');
  const finalVideo = document.getElementById('finalVideo');
  const loveLetterStage = document.getElementById('loveLetterStage');
  const heroTitle = document.getElementById('heroTitle');
  const letterWrap = document.getElementById('letterWrap');
  const para1El = document.getElementById('para1');
  const loveLineEl = document.getElementById('loveLine');
  const para2El = document.getElementById('para2');
  const finalLineEl = document.getElementById('finalLine');
  const heartsContainer = document.getElementById('hearts');
  const phone = document.getElementById('phone');
  const track = document.getElementById('sliderTrack');
  const thumb = document.getElementById('sliderThumb');
  const fill = document.getElementById('sliderFill');
  const label = document.getElementById('sliderLabel');
  const confettiContainer = document.getElementById('confetti');

  const SUCCESS_THRESHOLD = 0.82;
  let dragging = false;
  let startX = 0;
  let startLeft = 0;
  let answered = false;

  // Reveal the call screen 2 seconds after the page loads.
  setTimeout(() => {
    ringing.classList.add('hidden');
    callCard.classList.remove('hidden');
  }, 2000);

  function maxTravel() {
    return track.clientWidth - thumb.clientWidth;
  }

  function setThumbPosition(x, animate) {
    thumb.classList.toggle('snapping', !!animate);
    fill.classList.toggle('snapping', !!animate);
    thumb.style.transform = `translateX(${x}px)`;
    const max = maxTravel();
    const progress = max > 0 ? x / max : 0;
    fill.style.width = `${x + thumb.clientWidth}px`;
    label.style.opacity = String(1 - progress * 1.3);
    thumb.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
  }

  function onPointerDown(e) {
    if (answered) return;
    dragging = true;
    phone.classList.add('dragging');
    thumb.setPointerCapture(e.pointerId);
    startX = e.clientX;
    const current = thumb.style.transform.match(/-?\d+(\.\d+)?/);
    startLeft = current ? parseFloat(current[0]) : 0;
  }

  function onPointerMove(e) {
    if (!dragging) return;
    const delta = e.clientX - startX;
    const max = maxTravel();
    const next = Math.min(Math.max(startLeft + delta, 0), max);
    setThumbPosition(next, false);
  }

  function onPointerUp() {
    if (!dragging) return;
    dragging = false;
    phone.classList.remove('dragging');
    const max = maxTravel();
    const current = thumb.style.transform.match(/-?\d+(\.\d+)?/);
    const x = current ? parseFloat(current[0]) : 0;

    if (max > 0 && x / max >= SUCCESS_THRESHOLD) {
      answer();
    } else {
      setThumbPosition(0, true);
    }
  }

  function answer() {
    answered = true;
    setThumbPosition(maxTravel(), true);
    phone.classList.add('answered');
    label.style.opacity = '0';

    // Play immediately, in the same gesture as the slide release, so the
    // browser allows audio to start without an extra tap.
    callCard.classList.add('hidden');
    videoStage.classList.remove('hidden');
    revealVideo.muted = false;
    revealVideo.currentTime = 0;
    const playPromise = revealVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay-with-sound was blocked; let the user tap the video to start it.
        revealVideo.setAttribute('controls', '');
      });
    }
  }

  revealVideo.addEventListener('ended', () => {
    videoStage.classList.add('hidden');
    slideshowStage.classList.remove('hidden');
    startSlideshow();
  });

  // ---------- photo slideshow with background music ----------
  const GALLERY_COUNT = 22;
  const SLIDE_INTERVAL_MS = 3000;
  const SLIDESHOW_DURATION_MS = 45000;
  let slideTimer = null;
  let slideshowEndTimer = null;
  let currentSlide = 0;
  let slideshowFinished = false;
  const galleryImgs = [];

  function buildGallery() {
    if (galleryImgs.length) return;
    for (let i = 1; i <= GALLERY_COUNT; i++) {
      const n = String(i).padStart(2, '0');
      const img = document.createElement('img');
      img.src = `assets/media/gallery/photo-${n}.jpg`;
      img.alt = '';
      slideshowEl.appendChild(img);
      galleryImgs.push(img);
    }
  }

  function startSlideshow() {
    buildGallery();
    currentSlide = 0;
    slideshowFinished = false;
    galleryImgs.forEach((img) => img.classList.remove('active'));
    galleryImgs[0].classList.add('active');

    clearInterval(slideTimer);
    slideTimer = setInterval(() => {
      galleryImgs[currentSlide].classList.remove('active');
      currentSlide = (currentSlide + 1) % galleryImgs.length;
      galleryImgs[currentSlide].classList.add('active');
    }, SLIDE_INTERVAL_MS);

    bgMusic.currentTime = 0;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        musicTapButton.classList.remove('hidden');
      });
    }

    clearTimeout(slideshowEndTimer);
    slideshowEndTimer = setTimeout(finishSlideshow, SLIDESHOW_DURATION_MS);
  }

  musicTapButton.addEventListener('click', () => {
    bgMusic.play();
    musicTapButton.classList.add('hidden');
  });

  function finishSlideshow() {
    if (slideshowFinished) return;
    slideshowFinished = true;
    clearInterval(slideTimer);
    clearTimeout(slideshowEndTimer);
    bgMusic.pause();
    slideshowStage.classList.add('hidden');
    finalVideoStage.classList.remove('hidden');
    finalVideo.muted = false;
    finalVideo.currentTime = 0;
    const playPromise = finalVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        finalVideo.setAttribute('controls', '');
      });
    }
  }

  // Fallback: if the song is shorter than the slideshow window, advance early.
  bgMusic.addEventListener('ended', finishSlideshow);

  finalVideo.addEventListener('ended', () => {
    finalVideo.classList.add('collapsing');
    setTimeout(() => {
      finalVideoStage.classList.add('hidden');
      finalVideo.classList.remove('collapsing');
      loveLetterStage.classList.remove('hidden');
      startLoveLetter();
    }, 900);
  });

  // ---------- closing love letter sequence ----------
  const PARA1_TEXT = 'Ami tomai onek bhalobashi. Tumi amar jiboner shobche priyo, shobche adorer manush. Ami nichoi jibone kichu bhalo korechi tai Allah tomake amake kache pathaiye che.';
  const LOVE_LINE_TEXT = 'I love you faiza';
  const PARA2_TEXT = 'Ami jibone ki korte parbo jani nah, koto boro hoite parbo janinah. But I promise amar pocket e taka thakuk bah nah thakuk I will always make your dreams come true, take care of you and always put food on the table for you.';

  function typeText(el, text, speed, onDone) {
    let i = 0;
    el.textContent = '';
    el.classList.add('typing-cursor');
    const timer = setInterval(() => {
      el.textContent += text.charAt(i);
      i++;
      if (i >= text.length) {
        clearInterval(timer);
        el.classList.remove('typing-cursor');
        if (onDone) onDone();
      }
    }, speed);
  }

  function startLoveLetter() {
    heroTitle.classList.remove('exit');
    letterWrap.classList.remove('visible');
    finalLineEl.classList.remove('visible');
    para1El.textContent = '';
    loveLineEl.textContent = '';
    para2El.textContent = '';

    startHeartFlurry();

    setTimeout(() => {
      heroTitle.classList.add('exit');
      setTimeout(() => {
        letterWrap.classList.add('visible');
        typeText(para1El, PARA1_TEXT, 52, () => {
          setTimeout(() => {
            typeText(loveLineEl, LOVE_LINE_TEXT, 85, () => {
              setTimeout(() => {
                typeText(para2El, PARA2_TEXT, 46, () => {
                  setTimeout(() => {
                    finalLineEl.classList.add('visible');
                    launchConfetti();
                  }, 900);
                });
              }, 700);
            });
          }, 600);
        });
      }, 350);
    }, 2000);
  }

  // Pink hearts drifting in slowly from alternating sides for the rest of the ending.
  function startHeartFlurry() {
    const spawn = () => {
      const heart = document.createElement('i');
      const fromLeft = Math.random() > 0.5;
      const duration = 11 + Math.random() * 5;
      heart.textContent = '💗';
      heart.className = fromLeft ? 'from-left' : 'from-right';
      heart.style.top = `${20 + Math.random() * 70}%`;
      heart.style.setProperty('--heart-travel', fromLeft ? '40vw' : '-40vw');
      heart.style.animationDuration = `${duration}s`;
      heartsContainer.appendChild(heart);
      setTimeout(() => heart.remove(), duration * 1000 + 200);
    };
    spawn();
    setInterval(spawn, 2200);
  }

  thumb.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  // Keyboard accessibility: arrow keys / Enter also answer the call.
  thumb.addEventListener('keydown', (e) => {
    if (answered) return;
    if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
      answer();
    }
  });

  const CONFETTI_COLORS = ['#ff6fa5', '#ffd166', '#ffffff', '#ff9ecb', '#c774e8', '#7ee0c0'];

  function launchConfetti() {
    const count = 80;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('i');
      const left = Math.random() * 100;
      const duration = 2.6 + Math.random() * 2.2;
      const delay = Math.random() * 0.8;
      const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      const rotate = Math.random() > 0.5 ? '0%' : '50%';

      piece.style.left = `${left}%`;
      piece.style.background = color;
      piece.style.animationDuration = `${duration}s`;
      piece.style.animationDelay = `${delay}s`;
      piece.style.borderRadius = rotate;
      confettiContainer.appendChild(piece);

      setTimeout(() => piece.remove(), (duration + delay) * 1000 + 200);
    }
  }
})();
