(() => {
  const cards = [...document.querySelectorAll('.about-fact')];
  const scene = document.querySelector('.about-scene');
  const stage = scene.querySelector('.about-scene__stage');
  const items = [...scene.querySelectorAll('.about-scene__items li')];
  const dots = [...scene.querySelectorAll('.about-scene__dots span')];
  const fill = scene.querySelector('.about-scene__progress-fill');
  const count = scene.querySelector('.about-scene__count');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  let scheduled = false;

  function update() {
    scheduled = false;
    if (reducedMotion.matches) {
      scene.classList.remove('is-enhanced');
      cards.forEach(card => { card.style.transform = ''; });
      return;
    }

    scene.classList.add('is-enhanced');
    cards.forEach((card, index) => {
      const next = cards[index + 1];
      if (!next) return;
      const topDifference = parseFloat(getComputedStyle(next).top) - parseFloat(getComputedStyle(card).top);
      const distance = next.getBoundingClientRect().top - card.getBoundingClientRect().top;
      const range = card.offsetHeight + 30 - topDifference;
      const progress = clamp((card.offsetHeight + 30 - distance) / range);
      card.style.transform = `scale(${1 - progress * .05})`;
    });

    const rect = scene.getBoundingClientRect();
    const progress = clamp(-rect.top / Math.max(1, rect.height - stage.offsetHeight));
    const active = Math.min(items.length - 1, Math.floor(progress * items.length));
    fill.style.width = `${progress * 100}%`;
    count.textContent = `${active + 1} of ${items.length}`;
    items.forEach((item, index) => item.classList.toggle('is-active', index === active));
    dots.forEach((dot, index) => dot.classList.toggle('is-active', index === active));
  }

  function scheduleUpdate() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  reducedMotion.addEventListener('change', scheduleUpdate);
  scheduleUpdate();
})();

// OUR HISTORY script
(() => {
  const section = document.querySelector('#our-history');
  if (!section) return;

  const carousel = section.querySelector('.our-history__carousel');
  const cards = [...section.querySelectorAll('.our-history__card')];
  const controls = section.querySelector('.our-history__controls');
  const dotsContainer = section.querySelector('.our-history__dots');
  const previous = section.querySelector('[data-history-previous]');
  const next = section.querySelector('[data-history-next]');
  const mobile = window.matchMedia('(max-width: 700px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (!carousel || !cards.length || !controls || !dotsContainer || !previous || !next) return;

  let activeIndex = 0;
  const dots = cards.map((card, index) => {
    const dot = document.createElement('button');
    const title = card.querySelector('h3');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show ${title ? title.textContent.trim() : `story ${index + 1}`}`);
    dot.addEventListener('click', () => showCard(index));
    dotsContainer.append(dot);
    return dot;
  });

  function showCard(index) {
    activeIndex = (index + cards.length) % cards.length;
    cards.forEach((card, cardIndex) => {
      const active = cardIndex === activeIndex;
      const hidden = mobile.matches && !active;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-hidden', String(hidden));
      card.inert = hidden;
      dots[cardIndex].setAttribute('aria-current', String(active));
    });
  }

  previous.addEventListener('click', () => showCard(activeIndex - 1));
  next.addEventListener('click', () => showCard(activeIndex + 1));
  mobile.addEventListener('change', () => showCard(activeIndex));

  let touchStart = null;
  carousel.addEventListener('pointerdown', event => {
    touchStart = mobile.matches && event.pointerType === 'touch'
      ? { x: event.clientX, y: event.clientY }
      : null;
  });
  carousel.addEventListener('pointerup', event => {
    if (!touchStart) return;
    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      showCard(activeIndex + (deltaX < 0 ? 1 : -1));
    }
  });
  carousel.addEventListener('pointercancel', () => { touchStart = null; });

  cards.forEach(card => {
    card.addEventListener('pointermove', event => {
      if (mobile.matches || reducedMotion.matches || event.pointerType !== 'mouse') return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      card.style.setProperty('--history-tilt-x', `${(0.5 - y) * 5}deg`);
      card.style.setProperty('--history-tilt-y', `${(x - 0.5) * 5}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--history-tilt-x');
      card.style.removeProperty('--history-tilt-y');
    });
  });

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      cards.forEach(card => {
        card.style.removeProperty('--history-tilt-x');
        card.style.removeProperty('--history-tilt-y');
      });
    }
  });

  showCard(activeIndex);
})();
