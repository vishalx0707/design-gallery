import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { createGritWordmark } from './grit-wordmark.js';
import { clubPosterSets } from './club-posters.js';
import { mountViewSwitch } from './view-switch.jsx';

gsap.registerPlugin(ScrollTrigger, Flip);

const works = window.GALLERY_WORKS || [];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktopEffects = !reducedMotion && matchMedia('(min-width: 900px) and (pointer: fine)').matches;
const grid = document.querySelector('#work-grid');
const clubGrid = document.querySelector('#club-grid');
const cover = document.querySelector('.cover');
const dialog = document.querySelector('#viewer');
const stage = document.querySelector('.viewer-stage');
const related = document.querySelector('#viewer-related');
const details = document.querySelector('#viewer-details');
const detailsButton = document.querySelector('#toggle-details');
const download = document.querySelector('#viewer-download');
const viewerStatus = document.querySelector('#viewer-status');
let image = document.querySelector('#viewer-image');
let viewerWorks = works;
let activeIndex = 0;
let lastTrigger = null;
let imageRequest = 0;
let closing = false;
let layoutAnimation;
let mode = 'flow';

const lenis = reducedMotion ? null : new Lenis({ duration: 0.85, syncTouch: false });
const tickLenis = time => lenis?.raf(time * 1000);

if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tickLenis);
}

for (const [index, work] of works.entries()) {
  const wide = index >= 20;
  const card = document.createElement('article');
  card.className = wide ? 'work-card wide' : 'work-card';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'poster-button';
  button.setAttribute('aria-label', 'Open poster: ' + work.title);
  const art = new Image(wide ? 1600 : 1200, wide ? 1100 : 1600);
  art.src = work.thumbnail;
  art.alt = '';
  art.loading = 'lazy';
  art.decoding = 'async';
  const title = document.createElement('h3');
  title.textContent = work.title;
  const caption = document.createElement('div');
  caption.className = 'work-caption';
  caption.append(title);
  button.append(art);
  button.addEventListener('click', () => open(index, button));
  card.append(button, caption);
  grid.append(card);
}

for (const set of clubPosterSets) {
  const card = document.createElement('article');
  card.className = 'club-poster';
  card.dataset.direction = set.referenceId;
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Open ' + set.title + ' poster set');
  const thumbnail = new Image(480, 640);
  thumbnail.src = set.thumbnail;
  thumbnail.alt = set.lead;
  thumbnail.loading = 'lazy';
  thumbnail.decoding = 'async';
  const caption = document.createElement('span');
  caption.className = 'club-caption';
  const title = document.createElement('span');
  title.textContent = set.title;
  const arrow = document.createElement('span');
  arrow.textContent = '↗';
  arrow.setAttribute('aria-hidden', 'true');
  caption.append(title, arrow);
  button.append(thumbnail, caption);
  button.addEventListener('click', () => open(0, button, set.works));
  card.append(button);
  clubGrid.append(card);
}

mountViewSwitch(document.querySelector('#view-switch'), setMode);

function setMode(next) {
  if (mode === next) return;
  layoutAnimation?.progress(1);
  const visible = Array.from(grid.children).filter(card => {
    const bounds = card.getBoundingClientRect();
    return bounds.bottom > 0 && bounds.top < innerHeight;
  });
  const state = reducedMotion || !visible.length ? null : Flip.getState(visible);
  mode = next;
  grid.classList.toggle('is-index', mode === 'index');
  lenis?.resize();
  if (state) layoutAnimation = Flip.from(state, { duration: 0.38, ease: 'power2.inOut', scale: true });
}

function goTo(target, immediate = false) {
  const offset = target.id === 'top' ? 0 : -document.querySelector('.topbar').offsetHeight - 18;
  target.focus({ preventScroll: true });
  const top = target.getBoundingClientRect().top + scrollY + offset;
  if (lenis) lenis.scrollTo(top, { immediate });
  else window.scrollTo({ top, behavior: 'instant' });
}

for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    if (location.hash !== link.hash) {
      try {
        history.pushState(null, '', link.hash);
      } catch {
        location.hash = link.hash;
        return;
      }
    }
    goTo(target);
  });
}

window.addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target) goTo(target, true);
});

const progress = gsap.quickSetter('.scroll-progress', 'scaleX');
const navLinks = Array.from(document.querySelectorAll('.section-nav a'));
const navSections = navLinks.map(link => document.getElementById(link.hash.slice(1)));
let scrollFrame = 0;
let currentSection = -2;

function updateScrollUI() {
  scrollFrame = 0;
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  progress(maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0);
  const marker = document.querySelector('.topbar').offsetHeight + 30;
  let index = -1;
  navSections.forEach((section, position) => {
    if (section.getBoundingClientRect().top <= marker) index = position;
  });
  if (index === currentSection) return;
  currentSection = index;
  navLinks.forEach((link, position) => {
    if (position === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function scheduleScrollUI() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollUI);
}

window.addEventListener('scroll', scheduleScrollUI, { passive: true });
window.addEventListener('resize', scheduleScrollUI, { passive: true });
document.fonts.ready.then(scheduleScrollUI);
scheduleScrollUI();

for (const button of document.querySelectorAll('.cover-poster')) {
  button.addEventListener('click', () => open(Number(button.dataset.work), button));
}

let scene;
if (!reducedMotion && !location.hash) {
  gsap.from('.cover-title', { y: 16, opacity: 0, duration: 0.5, ease: 'power2.out', clearProps: 'transform,opacity' });
}

if (desktopEffects && location.protocol !== 'file:') {
  const effectsSrc = document.querySelector('[data-effects-src]').dataset.effectsSrc;
  let effects;
  const loadEffects = () => effects ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = effectsSrc;
    script.onload = () => resolve(window.GalleryEffects);
    script.onerror = reject;
    document.head.append(script);
  });

  const startCover = async () => {
    let createCover;
    try {
      ({ createCover } = await loadEffects());
    } catch {
      return;
    }
    scene = createCover({
      host: document.querySelector('#cover-canvas'),
      cover,
      works,
      gsap,
      onOpen: index => open(index, null),
    });
    if (scene) ScrollTrigger.create({
      trigger: cover,
      start: 'top top',
      end: 'bottom top',
      onUpdate: self => scene.setScroll(self.progress),
    });
  };

  const coverObserver = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if ('requestIdleCallback' in window) requestIdleCallback(startCover, { timeout: 900 });
    else setTimeout(startCover, 0);
  });
  coverObserver.observe(cover);

  const footerObserver = new IntersectionObserver(async ([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    createGritWordmark({ gsap, reduce: false });
    try {
      const { createShaderButton } = await loadEffects();
      createShaderButton(document.querySelector('.open-grit'), false);
    } catch {
      // The button keeps its CSS gradient if WebGL is unavailable.
    }
  }, { rootMargin: '120px' });
  footerObserver.observe(document.querySelector('.footer'));
}

function setDetails(show) {
  details.hidden = !show;
  detailsButton.setAttribute('aria-expanded', String(show));
  detailsButton.textContent = show ? 'Details −' : 'Details +';
}

function loadPoster(work, animate) {
  const request = ++imageRequest;
  const next = new Image();
  next.id = 'viewer-image';
  next.alt = work.title + ' — ' + work.category + ' poster';
  next.decoding = 'async';
  next.draggable = false;
  next.src = work.image;
  viewerStatus.hidden = true;
  stage.setAttribute('aria-busy', 'true');
  const showLoading = setTimeout(() => {
    if (request !== imageRequest) return;
    viewerStatus.textContent = 'Loading poster…';
    viewerStatus.hidden = false;
  }, 220);

  next.decode().then(() => {
    if (request !== imageRequest || !dialog.open) return;
    image.replaceWith(next);
    image = next;
    viewerStatus.hidden = true;
    if (animate && !reducedMotion) gsap.from(image, { opacity: 0.62, duration: 0.23, ease: 'power1.out' });
  }).catch(() => {
    if (request !== imageRequest || !dialog.open) return;
    image.hidden = true;
    viewerStatus.textContent = 'This poster couldn’t load.';
    viewerStatus.hidden = false;
  }).finally(() => {
    clearTimeout(showLoading);
    if (request === imageRequest) stage.removeAttribute('aria-busy');
  });
}

function render(index, animate = false) {
  if (closing) return;
  activeIndex = (index + viewerWorks.length) % viewerWorks.length;
  const work = viewerWorks[activeIndex];
  document.querySelector('#viewer-count').textContent = String(activeIndex + 1).padStart(2, '0') + ' / ' + String(viewerWorks.length).padStart(2, '0');
  document.querySelector('#viewer-title').textContent = work.title;
  document.querySelector('#viewer-category').textContent = work.category;
  download.href = work.image;
  download.download = work.slug + '.webp';

  const copy = document.querySelector('#viewer-copy');
  copy.textContent = work.copy ?? '';
  copy.hidden = !work.copy;
  document.querySelector('#viewer-attribution').hidden = !work.sourceLinks.length;
  details.classList.toggle('single-column', copy.hidden || !work.sourceLinks.length);
  detailsButton.hidden = !work.copy && !work.sourceLinks.length;
  if (detailsButton.hidden) setDetails(false);

  const sources = document.querySelector('#viewer-sources');
  sources.replaceChildren();
  work.sourceLinks.forEach((source, i) => {
    const link = document.createElement('a');
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = (source.label || 'Image reference ' + (i + 1)) + ' ↗';
    sources.append(link);
  });

  Array.from(related.children).forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === activeIndex));
  });
  loadPoster(work, animate);
}

function open(index, trigger, collection = works) {
  if (dialog.open) return;
  lastTrigger = trigger;
  viewerWorks = collection;
  related.replaceChildren();
  related.hidden = viewerWorks === works;
  if (!related.hidden) {
    viewerWorks.forEach((work, position) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'viewer-variant';
      const thumbnail = new Image(42, 56);
      thumbnail.src = work.thumbnail;
      thumbnail.alt = '';
      thumbnail.decoding = 'async';
      button.append(thumbnail, work.category === 'Workshop + Ideathon' ? 'Combined' : work.category);
      button.setAttribute('aria-label', work.category);
      button.addEventListener('click', () => {
        if (position !== activeIndex || image.hidden) render(position, true);
      });
      related.append(button);
    });
  }
  closing = false;
  image.hidden = true;
  setDetails(false);
  lenis?.stop();
  document.documentElement.classList.add('viewer-open');
  dialog.showModal();
  render(index);
  if (!reducedMotion) gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.2, overwrite: true });
}

function close() {
  if (closing || !dialog.open) return;
  closing = true;
  const finish = () => {
    imageRequest++;
    stage.removeAttribute('aria-busy');
    dialog.close();
    document.documentElement.classList.remove('viewer-open');
    lenis?.start();
    lastTrigger?.focus({ preventScroll: true });
  };
  if (reducedMotion) finish();
  else gsap.to(dialog, { opacity: 0, duration: 0.16, overwrite: true, onComplete: finish });
}

document.querySelector('#close-viewer').addEventListener('click', close);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  close();
});
document.querySelector('#prev').addEventListener('click', () => render(activeIndex - 1, true));
document.querySelector('#next').addEventListener('click', () => render(activeIndex + 1, true));
detailsButton.addEventListener('click', () => setDetails(details.hidden));

dialog.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
  if (step) {
    event.preventDefault();
    render(activeIndex + step, true);
    if (related.contains(document.activeElement)) related.children[activeIndex]?.focus();
  }
});

let swipeStart;
stage.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || !event.isPrimary) return;
  swipeStart = { x: event.clientX, y: event.clientY };
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointercancel', () => { swipeStart = null; });
stage.addEventListener('pointerup', event => {
  if (!swipeStart || !event.isPrimary) return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.35) render(activeIndex + (dx < 0 ? 1 : -1), true);
});

window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  scene?.destroy();
  lenis?.destroy();
  gsap.ticker.remove(tickLenis);
  ScrollTrigger.getAll().forEach(trigger => trigger.kill());
});
