(function() {
  const wrappers = Array.from(document.querySelectorAll('.slide-wrapper'));
  const totalSlides = wrappers.length;
  let currentSlide = 0;
  let transitionTimer = null;
  let focusAnimating = false; // prevent double-tap during focus animation

  const counterCurrent = document.getElementById('counterCurrent');
  const counterTotal = document.getElementById('counterTotal');
  const progressBar = document.getElementById('progressBar');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const slideDots = document.getElementById('slideDots');
  const orb1 = document.getElementById('orb1');
  const orb2 = document.getElementById('orb2');
  const orb3 = document.getElementById('orb3');

  counterTotal.textContent = totalSlides;

  // Orb color palettes (dark-friendly)
  const orbPalettes = [
    // PM slides (0-12)
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // PM Title
    ['#C06B52', '#4A6A9E', '#C06B52'],  // Where We Started
    ['#4A6A9E', '#8FA52E', '#4A6A9E'],  // The Trigger
    ['#8FA52E', '#4A6A9E', '#C06B52'],  // The Decision
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // Timeline
    ['#C06B52', '#8FA52E', '#4A6A9E'],  // What We Built
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // How We Operate
    ['#8FA52E', '#C06B52', '#4A6A9E'],  // Scrum Is Dead
    ['#C06B52', '#4A6A9E', '#8FA52E'],  // The Output
    ['#4A6A9E', '#8FA52E', '#C06B52'],  // The Team
    ['#8FA52E', '#4A6A9E', '#C06B52'],  // New North Star
    ['#C06B52', '#8FA52E', '#4A6A9E'],  // PM Stack
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // PM as Builder
    // AI slides (13-21)
    ['#8FA52E', '#4A6A9E', '#C06B52'],  // AI Title
    ['#C06B52', '#8FA52E', '#4A6A9E'],  // Stats Hook
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // AI Engineering Team
    ['#8FA52E', '#C06B52', '#4A6A9E'],  // Sentry Agent
    ['#C06B52', '#4A6A9E', '#8FA52E'],  // Worktree Isolation
    ['#4A6A9E', '#8FA52E', '#C06B52'],  // Verify
    ['#8FA52E', '#4A6A9E', '#C06B52'],  // Skills Evolve
    ['#C06B52', '#8FA52E', '#4A6A9E'],  // Developer vs AI
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // Hotel Pipeline
    // Abdullah slides (21-32)
    ['#C06B52', '#8FA52E', '#4A6A9E'],  // Abdullah Title
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // The Shift
    ['#8FA52E', '#4A6A9E', '#C06B52'],  // Claude Code in Frontend
    ['#C06B52', '#8FA52E', '#4A6A9E'],  // Custom Skills
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // Epic Resolver
    ['#8FA52E', '#C06B52', '#4A6A9E'],  // 5-Agent Pipeline
    ['#C06B52', '#4A6A9E', '#8FA52E'],  // Mixpanel Integration
    ['#4A6A9E', '#8FA52E', '#C06B52'],  // Search Refactoring
    ['#8FA52E', '#4A6A9E', '#C06B52'],  // /debug-jira
    ['#C06B52', '#8FA52E', '#4A6A9E'],  // /pr-review
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // Quality & Safety
    ['#8FA52E', '#4A6A9E', '#C06B52'],  // What's Next
    // Hamza slides (33-43)
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // Hamza Title
    ['#C06B52', '#4A6A9E', '#C06B52'],  // Skills, Agents & Commands
    ['#4A6A9E', '#8FA52E', '#4A6A9E'],  // API Endpoint Deprecation
    ['#8FA52E', '#4A6A9E', '#C06B52'],  // Agent Resolving GitHub Feedback
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // Automated E2E Tests
    ['#C06B52', '#8FA52E', '#4A6A9E'],  // Mixpanel Events
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // Mixpanel Data via MCP
    ['#8FA52E', '#C06B52', '#4A6A9E'],  // Google Play Screenshots
    ['#C06B52', '#4A6A9E', '#8FA52E'],  // Crashlytics Pipeline
    ['#4A6A9E', '#8FA52E', '#C06B52'],  // Jira Multi-Agent
    ['#8FA52E', '#4A6A9E', '#C06B52'],  // Future Plans
    ['#4A6A9E', '#C06B52', '#8FA52E'],  // Thank You
  ];

  /* ═══════════════════════════════════════════
     BLUR / FOCUS REVEAL SYSTEM
     ═══════════════════════════════════════════ */

  const slideRevealState = {};
  const slidesAnimationPlayed = new Set();

  function getRevealableBullets(slideIndex) {
    const wrapper = wrappers[slideIndex];
    const firstSection = wrapper.querySelector('.slide-section');
    if (!firstSection) return [];
    return Array.from(
      firstSection.querySelectorAll('.bullets > .bullet, .flow.bullet, .future-card.bullet, .tip-box.bullet')
    );
  }

  function initBlurs(slideIndex) {
    if (slideRevealState[slideIndex]) return;

    const bullets = getRevealableBullets(slideIndex);
    slideRevealState[slideIndex] = {
      bullets,
      revealedCount: 0,
      fullyRevealed: bullets.length === 0
    };

    // Title slides — no blur
    if (wrappers[slideIndex].querySelector('.title-slide') || bullets.length === 0) {
      slideRevealState[slideIndex].fullyRevealed = true;
      return;
    }

    bullets.forEach(b => b.classList.add('blur-hidden'));
  }

  function markSlideFullyRevealed(slideIndex) {
    const state = slideRevealState[slideIndex];
    if (!state) return;
    state.fullyRevealed = true;
    state.revealedCount = state.bullets.length;
    state.bullets.forEach(b => {
      b.classList.remove('blur-hidden', 'focusing');
      b.classList.add('blur-revealed');
      b.style.removeProperty('--focus-blur');
      b.style.removeProperty('--focus-opacity');
    });
  }

  /* ── Camera autofocus sequence ── */
  let focusTimers = []; // track all pending timeouts so we can cancel them

  // Instantly finish any in-progress focus animation
  function snapCurrentFocus() {
    if (!focusAnimating) return;
    // Clear all pending timers
    focusTimers.forEach(id => clearTimeout(id));
    focusTimers = [];
    // Snap the currently-focusing bullet to revealed
    const state = slideRevealState[currentSlide];
    if (state) {
      state.bullets.forEach(b => {
        if (b.classList.contains('focusing')) {
          b.classList.remove('focusing');
          b.classList.add('blur-revealed');
          b.style.removeProperty('--focus-blur');
          b.style.removeProperty('--focus-opacity');
        }
      });
    }
    focusAnimating = false;
  }

  function revealNextBullet(slideIndex) {
    const state = slideRevealState[slideIndex];
    if (!state || state.fullyRevealed) return false;

    // If already animating, snap current and continue to next
    if (focusAnimating) {
      snapCurrentFocus();
    }

    const idx = state.revealedCount;
    if (idx >= state.bullets.length) {
      state.fullyRevealed = true;
      return false;
    }

    const bullet = state.bullets[idx];
    focusAnimating = true;
    focusTimers = [];

    bullet.classList.remove('blur-hidden');
    bullet.classList.add('focusing');

    // Autofocus keyframes: [time_ms, blur_px, opacity]
    const steps = [
      [0,     10,   0.5 ],
      [100,   12,   0.45],
      [200,   13,   0.4 ],
      [350,    7,   0.6 ],
      [500,    4,   0.75],
      [650,    2,   0.85],
      [800,    0.5, 0.95],
      [950,    0,   1    ],
    ];

    steps.forEach(([time, blur, opacity]) => {
      focusTimers.push(setTimeout(() => {
        bullet.style.setProperty('--focus-blur', blur + 'px');
        bullet.style.setProperty('--focus-opacity', opacity);
      }, time));
    });

    focusTimers.push(setTimeout(() => {
      bullet.classList.remove('focusing');
      bullet.classList.add('blur-revealed');
      bullet.style.removeProperty('--focus-blur');
      bullet.style.removeProperty('--focus-opacity');
      focusAnimating = false;
      focusTimers = [];
    }, 1050));

    state.revealedCount++;
    if (state.revealedCount >= state.bullets.length) {
      state.fullyRevealed = true;
    }

    return true;
  }

  /* ═══════════════════════════════════════════
     SLIDE NAVIGATION
     ═══════════════════════════════════════════ */

  // Detect section-end slides (1 before each new presenter's title slide)
  const sectionStartIndices = new Set();
  wrappers.forEach((w, i) => {
    if (i > 0 && w.querySelector('.title-slide') && i - 1 > 0) {
      sectionStartIndices.add(i - 1);
    }
  });
  // Trophy at the very last slide
  const trophySlideIndex = totalSlides - 1;
  sectionStartIndices.add(trophySlideIndex);

  /* ═══════════════════════════════════════════
     CAR ROAD PAGINATION SYSTEM
     ═══════════════════════════════════════════ */

  const carContainer = document.getElementById('carContainer');
  const smokeSystem = document.getElementById('smokeSystem');
  const mileMarkers = document.getElementById('mileMarkers');
  const checkpostsEl = document.getElementById('checkposts');
  const roadTrack = document.getElementById('roadTrack');
  let smokeInterval = null;
  let roadWidth = 0;

  function getMarkerX(index) {
    const padding = 16;
    if (totalSlides <= 1) return padding;
    return padding + (index / (totalSlides - 1)) * (roadWidth - padding * 2);
  }

  function buildSlideDots() {
    // Size the road based on slide count — compact but readable
    roadWidth = Math.min(Math.max(totalSlides * 12, 280), 700);
    slideDots.style.width = roadWidth + 'px';

    // Clear old markers and checkposts
    mileMarkers.innerHTML = '';
    checkpostsEl.innerHTML = '';

    // Build mile markers
    wrappers.forEach((_, i) => {
      const marker = document.createElement('div');
      marker.className = 'mile-marker' + (i === currentSlide ? ' active' : '') + (i < currentSlide ? ' visited' : '');
      marker.style.left = getMarkerX(i) + 'px';
      marker.addEventListener('click', () => {
        const direction = i > currentSlide ? 'forward' : 'backward';
        goToSlide(i, direction);
      });
      mileMarkers.appendChild(marker);
    });

    // Build checkpost flags (flags at section ends, trophy at finish)
    sectionStartIndices.forEach(i => {
      const cp = document.createElement('div');
      cp.className = 'checkpost' + (i <= currentSlide ? ' reached' : '');
      cp.dataset.slideIndex = i;
      cp.style.left = getMarkerX(i) + 'px';
      if (i === trophySlideIndex) {
        cp.innerHTML = '<div class="checkpost-trophy">🏆</div><div class="checkpost-pole"></div>';
      } else {
        cp.innerHTML = '<div class="checkpost-flag"></div><div class="checkpost-pole"></div>';
      }
      cp.addEventListener('click', () => {
        const direction = i > currentSlide ? 'forward' : 'backward';
        goToSlide(i, direction);
      });
      checkpostsEl.appendChild(cp);
    });

    // Position the car
    carContainer.style.left = getMarkerX(currentSlide) + 'px';
    carContainer.classList.add('idle');
    startIdleSmoke();
  }

  const carParked = document.getElementById('carParked');
  const parkedSmokeSystem = document.getElementById('parkedSmokeSystem');
  let parkedSmokeInterval = null;
  let isOnLastSlide = false;
  let confettiFestivalInterval = null;

  // Confetti burst from whichever car is currently visible
  const confettiColors = ['#E8967D', '#BDD44A', '#9BB0D8', '#F2B8A8', '#D4E87A', '#FFD700'];
  function burstConfetti() {
    const activeCar = carParked.classList.contains('visible') ? carParked : carContainer;
    const carRect = activeCar.getBoundingClientRect();
    for (let p = 0; p < 14; p++) {
      const dot = document.createElement('div');
      dot.className = 'confetti-particle';
      dot.style.position = 'fixed';
      dot.style.left = (carRect.left + carRect.width * (0.2 + Math.random() * 0.6)) + 'px';
      dot.style.top = (carRect.top + carRect.height * 0.3) + 'px';
      dot.style.background = confettiColors[Math.floor(Math.random() * confettiColors.length)];
      const tx = (Math.random() - 0.5) * 80;
      const ty = -(Math.random() * 50 + 15);
      const rot = (Math.random() * 720 - 360) + 'deg';
      const dur = (0.7 + Math.random() * 0.6) + 's';
      dot.style.setProperty('--tx', tx + 'px');
      dot.style.setProperty('--ty', ty + 'px');
      dot.style.setProperty('--rot', rot);
      dot.style.setProperty('--duration', dur);
      dot.style.animationDelay = (Math.random() * 0.2) + 's';
      dot.style.zIndex = '200';
      document.body.appendChild(dot);
      dot.addEventListener('animationend', () => dot.remove());
    }
  }

  function updateSlideDots() {
    const isLastSlide = currentSlide === totalSlides - 1;

    // Update mile markers
    const markers = mileMarkers.querySelectorAll('.mile-marker');
    markers.forEach((m, i) => {
      m.classList.toggle('active', i === currentSlide);
      m.classList.toggle('visited', i < currentSlide);
    });

    // Update checkpost flags — active when car is right on the section start
    const cps = checkpostsEl.querySelectorAll('.checkpost');
    const cpIndices = Array.from(sectionStartIndices);
    cps.forEach((cp, idx) => {
      cp.classList.toggle('reached', cpIndices[idx] <= currentSlide);
      cp.classList.toggle('active-checkpoint', cpIndices[idx] === currentSlide);
    });

    // Last slide: hide road car, show parked car in main area
    if (isLastSlide && !isOnLastSlide) {
      isOnLastSlide = true;
      driveCar(getMarkerX(currentSlide), function() {
        // Continuous confetti celebration for 7 seconds
        burstConfetti();
        let confettiCount = 1;
        confettiFestivalInterval = setInterval(() => {
          confettiCount++;
          burstConfetti();
          if (confettiCount >= 18) { clearInterval(confettiFestivalInterval); confettiFestivalInterval = null; }
        }, 400);
        // Then hide road car and show parked version
        setTimeout(() => {
          carContainer.style.opacity = '0';
          stopIdleSmoke();
          stopDrivingSmoke();
          setTimeout(() => {
            carParked.classList.add('visible');
            startParkedSmoke();
          }, 300);
        }, 700);
      });
    } else if (!isLastSlide && isOnLastSlide) {
      isOnLastSlide = false;
      if (confettiFestivalInterval) { clearInterval(confettiFestivalInterval); confettiFestivalInterval = null; }
      carParked.classList.remove('visible');
      stopParkedSmoke();
      carContainer.style.opacity = '1';
      driveCar(getMarkerX(currentSlide));
    } else if (!isLastSlide) {
      driveCar(getMarkerX(currentSlide));
    }
  }

  function driveCar(targetX, onArrival) {
    // Stop idle, start driving
    carContainer.classList.remove('idle');
    carContainer.classList.add('driving');
    stopIdleSmoke();
    startDrivingSmoke();

    // Flip car if going backwards
    const currentX = parseFloat(carContainer.style.left) || 0;
    if (targetX < currentX) {
      carContainer.style.transform = 'translateX(-50%) scaleX(-1)';
    } else {
      carContainer.style.transform = 'translateX(-50%) scaleX(1)';
    }

    carContainer.style.left = targetX + 'px';

    // After transition ends, go back to idle
    setTimeout(() => {
      carContainer.classList.remove('driving');
      carContainer.classList.add('idle');
      carContainer.style.transform = 'translateX(-50%) scaleX(1)';
      stopDrivingSmoke();
      if (!isOnLastSlide) startIdleSmoke();
      if (onArrival) onArrival();
    }, 650);
  }

  // Smoke — idle: gentle occasional puffs
  function startIdleSmoke() {
    stopIdleSmoke();
    smokeInterval = setInterval(() => {
      spawnSmokePuff(smokeSystem, 0.4, 1000);
    }, 1200);
  }
  function stopIdleSmoke() {
    if (smokeInterval) { clearInterval(smokeInterval); smokeInterval = null; }
  }

  // Smoke — driving: rapid puffs
  let driveSmokeInterval = null;
  function startDrivingSmoke() {
    stopDrivingSmoke();
    driveSmokeInterval = setInterval(() => {
      spawnSmokePuff(smokeSystem, 0.7, 600);
      setTimeout(() => spawnSmokePuff(smokeSystem, 0.5, 700), 80);
    }, 120);
  }
  function stopDrivingSmoke() {
    if (driveSmokeInterval) { clearInterval(driveSmokeInterval); driveSmokeInterval = null; }
  }

  // Smoke — parked car on last slide (gentle idle puffs)
  function startParkedSmoke() {
    stopParkedSmoke();
    parkedSmokeInterval = setInterval(() => {
      spawnSmokePuff(parkedSmokeSystem, 0.35, 1200);
    }, 1400);
  }
  function stopParkedSmoke() {
    if (parkedSmokeInterval) { clearInterval(parkedSmokeInterval); parkedSmokeInterval = null; }
  }

  function spawnSmokePuff(targetSystem, opacity, duration) {
    const puff = document.createElement('div');
    puff.className = 'smoke-puff';
    puff.style.opacity = opacity;
    puff.style.animationDuration = duration + 'ms';
    // Slight random offset for organic feel
    puff.style.left = (Math.random() * 4) + 'px';
    puff.style.bottom = (Math.random() * 4) + 'px';
    targetSystem.appendChild(puff);
    setTimeout(() => puff.remove(), duration);
  }

  function updateProgress() {
    progressBar.style.width = ((currentSlide + 1) / totalSlides * 100) + '%';
  }

  /* ── Speaker Badge ── */
  var speakers = [
    { name: 'Abdul Wahab',  img: 'PM.png',       from: 0,  to: 12 },
    { name: 'Saleem Latif', img: 'saleem.png',    from: 13, to: 20 },
    { name: 'Abdullah Waheed', img: 'abdullah.png', from: 21, to: 32 },
    { name: 'Hamza Waleed',   img: 'hamza.png',    from: 33, to: 44 }
  ];
  var speakerImg  = document.getElementById('speakerImg');
  var speakerName = document.getElementById('speakerName');
  var speakerBadge = document.getElementById('speakerBadge');
  var currentSpeaker = '';

  function updateSpeakerBadge(slideIndex) {
    for (var i = 0; i < speakers.length; i++) {
      var s = speakers[i];
      if (slideIndex >= s.from && slideIndex <= s.to) {
        if (currentSpeaker !== s.name) {
          currentSpeaker = s.name;
          speakerBadge.classList.add('speaker-transition');
          setTimeout(function() {
            speakerImg.src = s.img;
            speakerImg.alt = s.name;
            speakerName.textContent = s.name;
            speakerBadge.classList.remove('speaker-transition');
          }, 200);
        }
        return;
      }
    }
  }

  function updateCounter(newIndex, direction) {
    const numEl = counterCurrent.querySelector('.counter-num');
    const exitClass = direction === 'forward' ? 'exit-up' : 'exit-down';
    const enterClass = direction === 'forward' ? 'enter-from-below' : 'enter-from-above';
    numEl.classList.add(exitClass);
    setTimeout(() => {
      numEl.textContent = newIndex + 1;
      numEl.classList.remove(exitClass);
      numEl.classList.add(enterClass);
      void numEl.offsetWidth;
      numEl.classList.remove(enterClass);
    }, 180);
  }

  function updateNavButtons() {
    prevBtn.classList.toggle('disabled', currentSlide === 0);
    const state = slideRevealState[currentSlide];
    const isLast = currentSlide === totalSlides - 1;
    const allRevealed = !state || state.fullyRevealed;
    nextBtn.classList.toggle('disabled', isLast && allRevealed);
  }

  function updateGradient(index) {
    const palette = orbPalettes[index] || orbPalettes[0];
    orb1.style.color = palette[0];
    orb2.style.color = palette[1];
    orb3.style.color = palette[2];
  }

  // Mark mile markers that have vertical child sections & track scrolling
  function markChildSlides() {
    const markers = mileMarkers.querySelectorAll('.mile-marker');
    markers.forEach((m, i) => {
      const sections = wrappers[i].querySelectorAll('.slide-section');
      if (sections.length > 1) m.classList.add('has-children');
    });
  }

  let currentScrollWrapper = null;
  let currentScrollHandler = null;
  function setupScrollObserver() {
    if (currentScrollWrapper && currentScrollHandler) {
      currentScrollWrapper.removeEventListener('scroll', currentScrollHandler);
    }
    const wrapper = wrappers[currentSlide];
    const sections = wrapper.querySelectorAll('.slide-section');
    if (sections.length <= 1) { currentScrollWrapper = null; currentScrollHandler = null; return; }

    const marker = mileMarkers.querySelectorAll('.mile-marker')[currentSlide];
    const sectionCount = sections.length;
    const handler = () => {
      const vh = window.innerHeight;
      const activeChild = Math.round(wrapper.scrollTop / vh);
      const scrolled = wrapper.scrollTop > 10;
      const atBottom = activeChild >= sectionCount - 1;
      if (marker) {
        marker.classList.toggle('scrolling-children', scrolled && !atBottom);
        marker.classList.toggle('at-bottom', atBottom && scrolled);
      }
    };
    wrapper.addEventListener('scroll', handler);
    currentScrollWrapper = wrapper;
    currentScrollHandler = handler;
    // Reset state
    if (marker) { marker.classList.remove('scrolling-children'); marker.classList.remove('at-bottom'); }
  }

  let slideTimer = null; // tracks the phase-2 setTimeout so we can cancel it

  function goToSlide(index, direction) {
    if (index < 0 || index >= totalSlides || index === currentSlide) return;

    // Cancel any in-flight focus animation
    snapCurrentFocus();

    // Cancel any in-flight slide transition
    if (transitionTimer) { clearTimeout(transitionTimer); transitionTimer = null; }
    if (slideTimer) { clearTimeout(slideTimer); slideTimer = null; }

    // Clean up ALL wrappers — handles rapid pressing mid-transition
    wrappers.forEach(w => {
      w.classList.remove('active', 'animate-in');
      w.style.zIndex = '';
      w.style.transition = '';
    });

    const newWrapper = wrappers[index];

    // Prepare new slide state
    initBlurs(index);
    if (slidesAnimationPlayed.has(index)) {
      markSlideFullyRevealed(index);
    } else {
      slidesAnimationPlayed.add(index);
    }
    newWrapper.scrollTop = 0;

    // Update UI immediately
    updateCounter(index, direction);
    updateGradient(index);
    currentSlide = index;
    updateProgress();
    updateNavButtons();
    updateSlideDots();

    // Bring in the new slide with blur+fade transition
    newWrapper.classList.add('active');
    newWrapper.focus({ preventScroll: true });

    newWrapper.classList.add('animate-in');
    transitionTimer = setTimeout(() => {
      newWrapper.classList.remove('animate-in');
      transitionTimer = null;
    }, 1200);

    setupScrollObserver();
    updateBreathing();
    updateSpeakerBadge(index);
  }

  function handleNext() {
    const state = slideRevealState[currentSlide];
    if (state && !state.fullyRevealed) {
      // Snaps current animation (if any) and reveals next bullet
      revealNextBullet(currentSlide);
      updateNavButtons();
      return;
    }
    goToSlide(currentSlide + 1, 'forward');
  }

  function handlePrev() {
    goToSlide(currentSlide - 1, 'backward');
  }

  function goToSection(delta) {
    const wrapper = wrappers[currentSlide];
    const sections = wrapper.querySelectorAll('.slide-section');
    if (sections.length <= 1) return;
    const vh = window.innerHeight;
    const activeIndex = Math.round(wrapper.scrollTop / vh);
    const target = Math.max(0, Math.min(sections.length - 1, activeIndex + delta));
    if (target !== activeIndex) sections[target].scrollIntoView({ behavior: 'smooth' });
  }

  // Keyboard
  const quickJumpMap = { '0': 0, '1': 12, '2': 21, '3': 33 };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight')      { e.preventDefault(); handleNext(); }
    else if (e.key === 'ArrowLeft')  { e.preventDefault(); handlePrev(); }
    else if (e.key === 'ArrowDown')  { e.preventDefault(); goToSection(1); }
    else if (e.key === 'ArrowUp')    { e.preventDefault(); goToSection(-1); }
    else if (quickJumpMap.hasOwnProperty(e.key)) {
      e.preventDefault();
      const target = quickJumpMap[e.key];
      const direction = target > currentSlide ? 'forward' : 'backward';
      goToSlide(target, direction);
    }
  });

  prevBtn.addEventListener('click', handlePrev);
  nextBtn.addEventListener('click', handleNext);

  /* ═══════════════════════════════════════════
     THANK YOU — living blur breath
     ═══════════════════════════════════════════ */

  const thankYouEl = document.getElementById('thankYouText');
  let breathTimer = null;

  function breathe() {
    if (!thankYouEl) return;
    // Random blur intensity (2-8px) and duration (800-2500ms)
    const blur = 2 + Math.random() * 6;
    const duration = 800 + Math.random() * 1700;
    const holdSharp = 400 + Math.random() * 1200;

    // Blur in
    thankYouEl.style.transition = `filter ${duration}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${duration}ms ease`;
    thankYouEl.style.filter = `blur(${blur}px)`;
    thankYouEl.style.opacity = 0.6 + Math.random() * 0.2;

    // Then sharpen
    breathTimer = setTimeout(() => {
      const sharpDur = 600 + Math.random() * 1400;
      thankYouEl.style.transition = `filter ${sharpDur}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${sharpDur}ms ease`;
      thankYouEl.style.filter = 'blur(0px)';
      thankYouEl.style.opacity = 1;

      // Hold sharp, then breathe again
      breathTimer = setTimeout(breathe, sharpDur + holdSharp);
    }, duration);
  }

  // Start/stop breathing based on active slide
  function updateBreathing() {
    const isThankYou = currentSlide === totalSlides - 1;
    if (isThankYou && !breathTimer) {
      breathe();
    } else if (!isThankYou && breathTimer) {
      clearTimeout(breathTimer);
      breathTimer = null;
      if (thankYouEl) {
        thankYouEl.style.transition = '';
        thankYouEl.style.filter = '';
        thankYouEl.style.opacity = '';
      }
    }
  }

  /* ═══════════════════════════════════════════
     INIT
     ═══════════════════════════════════════════ */

  wrappers.forEach((_, i) => initBlurs(i));

  // Title slides always fully revealed
  markSlideFullyRevealed(0);
  slidesAnimationPlayed.add(0);
  wrappers.forEach((w, i) => {
    if (i > 0 && w.querySelector('.title-slide')) {
      markSlideFullyRevealed(i);
      slidesAnimationPlayed.add(i);
    }
  });

  updateProgress();
  updateNavButtons();
  updateGradient(0);
  buildSlideDots();
  markChildSlides();
  setupScrollObserver();

  // First slide: skip the blur-in transition, just appear
  wrappers[0].style.transition = 'none';
  wrappers[0].classList.add('active');
  wrappers[0].classList.add('animate-in');
  // Re-enable transitions after paint
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      wrappers[0].style.transition = '';
    });
  });
  setTimeout(() => wrappers[0].classList.remove('animate-in'), 1200);

  /* ═══════════════════════════════════════════
     CAMERA FEED
     ═══════════════════════════════════════════ */
  const camWidget = document.getElementById('camWidget');
  const camVideo = document.getElementById('camVideo');
  const camToggle = document.getElementById('camToggle');
  const camToggleIcon = document.getElementById('camToggleIcon');
  let camStream = null;
  let camActive = false;

  camWidget.classList.add('cam-off');

  async function startCamera() {
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' }, audio: false });
      camVideo.srcObject = camStream;
      camWidget.classList.remove('cam-off');
      camWidget.classList.add('cam-on');
      camToggleIcon.textContent = '📷';
      camActive = true;
    } catch (err) {
      console.warn('Camera access denied:', err);
    }
  }

  function stopCamera() {
    if (camStream) {
      camStream.getTracks().forEach(t => t.stop());
      camStream = null;
    }
    camVideo.srcObject = null;
    camActive = false;
    // Hide the entire widget permanently until reload
    camWidget.style.transition = 'opacity 0.5s';
    camWidget.style.opacity = '0';
    setTimeout(() => { camWidget.style.display = 'none'; }, 500);
  }

  let camHidden = false;
  function toggleCamVisibility() {
    camHidden = !camHidden;
    if (camHidden) {
      camWidget.style.transition = 'opacity 0.4s';
      camWidget.style.opacity = '0';
      camWidget.style.pointerEvents = 'none';
    } else {
      camWidget.style.transition = 'opacity 0.4s';
      camWidget.style.opacity = '1';
      camWidget.style.pointerEvents = '';
    }
  }

  // Double-tap "c" to toggle camera visibility
  let lastCPress = 0;
  document.addEventListener('keydown', function(e) {
    if (e.key === 'c' || e.key === 'C') {
      const now = Date.now();
      if (now - lastCPress < 400) {
        toggleCamVisibility();
        lastCPress = 0;
      } else {
        lastCPress = now;
      }
    }
  });

  camToggle.addEventListener('click', function(e) {
    e.stopPropagation();
    if (camActive) stopCamera();
  });

  // Request camera on load
  startCamera();

  /* ═══════════════════════════════════════════
     LASER POINTER CURSOR + TRAIL
     ═══════════════════════════════════════════ */
  const laser = document.createElement('div');
  laser.className = 'laser-pointer';
  document.body.appendChild(laser);

  // Pre-create trail dots (ring buffer)
  const TRAIL_COUNT = 8;
  const trailDots = [];
  for (let i = 0; i < TRAIL_COUNT; i++) {
    const dot = document.createElement('div');
    dot.className = 'laser-trail';
    document.body.appendChild(dot);
    trailDots.push(dot);
  }
  let trailIndex = 0;
  let lastTrailX = 0, lastTrailY = 0;

  // Hide laser until mouse enters the viewport
  laser.style.opacity = '0';

  document.addEventListener('mousemove', function(e) {
    laser.style.left = e.clientX + 'px';
    laser.style.top = e.clientY + 'px';
    laser.style.opacity = '1';

    // Only drop a trail dot if mouse moved enough distance
    const dx = e.clientX - lastTrailX;
    const dy = e.clientY - lastTrailY;
    if (dx * dx + dy * dy > 120) {
      const dot = trailDots[trailIndex % TRAIL_COUNT];
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
      dot.style.opacity = '0.45';
      dot.style.width = '6px';
      dot.style.height = '6px';
      // Fade out
      const capturedDot = dot;
      setTimeout(() => { capturedDot.style.transition = 'opacity 0.5s ease-out, width 0.5s, height 0.5s'; capturedDot.style.opacity = '0'; capturedDot.style.width = '2px'; capturedDot.style.height = '2px'; }, 30);
      setTimeout(() => { capturedDot.style.transition = 'none'; }, 560);
      trailIndex++;
      lastTrailX = e.clientX;
      lastTrailY = e.clientY;
    }
  });

  document.addEventListener('mouseleave', function() {
    laser.style.opacity = '0';
  });

})();
