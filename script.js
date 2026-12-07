// Remplace ou complète les noms des photos selon les fichiers présents dans ton dossier.
const images = ['1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg', '6.jpg', '7.jpg', '8.jpg', '9.jpg', '10.jpg'];

const captions = [
  'Ce sourire, tout simplement.😉',
  'Un instant à garder précieusement',
  'Front sur nous 😂😍',
  'Une allure qui ne passe pas inaperçue',
  'Encore un souvenir à chérir',
  'Toujours une bonne raison de rire',
  'Une vraie petite œuvre d’art🥰',
  'Et encore tant de souvenirs à créer…',
  'Un autre chapitre de beaux moments',
  'La beauté des instants simples'  
];

const poem = [
  "Il existe des amitiés qui n'ont pas besoin de grands discours.",
  "Au commencement, il y avait les prejugés, je m'en rappelle encore.😂 ",
  "Elles savent écouter sans juger, encourager sans compter et rester là quand il le faut.",
  "Elles rendent les journées ordinaires un peu plus lumineuses.",
  "Et même lorsque les chemins s'éloignent, les beaux souvenirs gardent leur place.",
  "Aujourd'hui, je célèbre une personne qui mérite que la vie lui sourie.😉",
  "Colombe, que cette nouvelle année soit douce, audacieuse et pleine de merveilles.",
  "Joyeux anniversaire. Que le meilleur trouve toujours son chemin jusqu'à toi.😎💖 ♡"
];

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const startBtn = $('#start-experience');
const welcomeScreen = $('#welcome-screen');
const mainContent = $('#main-content');
const audio = $('#birthday-song');
const playerBar = $('#music-toggle');
const musicStatus = $('#music-status');
const slider = $('#slider');
const dotsWrap = $('#dots');
const letterSeal = $('#letter-seal');
const letterCard = $('#letter-card');

let currentIndex = 0;
let autoTimer = null;
let poemStarted = false;
let experienceStarted = false;
let touchStartX = 0;

// Build the photo gallery.
images.forEach((src, index) => {
  const slide = document.createElement('article');
  slide.className = `slide${index === 0 ? ' active' : ''}`;
  slide.setAttribute('aria-label', `Souvenir ${index + 1} sur ${images.length}`);
  slide.innerHTML = `
    <div class="photo-frame">
      <span class="photo-index">0${index + 1} / 0${images.length}</span>
      <img src="${src}" alt="Souvenir de Colombe — ${index + 1}" loading="${index === 0 ? 'eager' : 'lazy'}">
      <p class="photo-caption">${captions[index % captions.length]}</p>
    </div>`;
  slider.appendChild(slide);

  const dot = document.createElement('button');
  dot.className = `dot${index === 0 ? ' active' : ''}`;
  dot.type = 'button';
  dot.setAttribute('aria-label', `Afficher la photo ${index + 1}`);
  dot.addEventListener('click', () => goToSlide(index));
  dotsWrap.appendChild(dot);
});

function applySlide() {
  $$('.slide', slider).forEach((slide, index) => {
    slide.classList.toggle('active', index === currentIndex);
    slide.setAttribute('aria-hidden', index !== currentIndex);
  });
  $$('.dot', dotsWrap).forEach((dot, index) => {
    dot.classList.toggle('active', index === currentIndex);
    dot.setAttribute('aria-current', index === currentIndex ? 'true' : 'false');
  });
}

function goToSlide(index) {
  currentIndex = (index + images.length) % images.length;
  applySlide();
  restartAutoSlide();
}
function changeSlide(direction) { goToSlide(currentIndex + direction); }

$('.nav-btn.prev').addEventListener('click', () => changeSlide(-1));
$('.nav-btn.next').addEventListener('click', () => changeSlide(1));

function restartAutoSlide() {
  clearInterval(autoTimer);
  if (!experienceStarted || reduceMotion || images.length < 2) return;
  autoTimer = setInterval(() => {
    currentIndex = (currentIndex + 1) % images.length;
    applySlide();
  }, 5600);
}

slider.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].screenX; }, { passive: true });
slider.addEventListener('touchend', event => {
  const delta = event.changedTouches[0].screenX - touchStartX;
  if (Math.abs(delta) > 45) changeSlide(delta < 0 ? 1 : -1);
}, { passive: true });

// Softly reveal the page and start the soundtrack after the visitor's gesture.
startBtn.addEventListener('click', async () => {
  if (experienceStarted) return;
  experienceStarted = true;
  mainContent.classList.remove('hidden');
  mainContent.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => mainContent.classList.add('is-ready'));
  welcomeScreen.classList.add('leaving');
  window.setTimeout(() => welcomeScreen.remove(), reduceMotion ? 0 : 1250);
  restartAutoSlide();
  if (!poemStarted) {
    poemStarted = true;
    window.setTimeout(typeWriter, reduceMotion ? 0 : 650);
  }
  try {
    audio.volume = 0;
    await audio.play();
    playerBar.classList.add('playing');
    musicStatus.textContent = 'Lecture en cours';
    fadeVolume(0.72);
  } catch {
    musicStatus.textContent = 'Toucher pour écouter';
  }
});

function fadeVolume(target) {
  if (reduceMotion) { audio.volume = target; return; }
  const step = 0.04;
  const timer = setInterval(() => {
    const next = Math.min(target, audio.volume + step);
    audio.volume = next;
    if (next >= target) clearInterval(timer);
  }, 100);
}

playerBar.addEventListener('click', async () => {
  if (audio.paused) {
    try {
      await audio.play();
      playerBar.classList.add('playing');
      musicStatus.textContent = 'Lecture en cours';
    } catch {
      musicStatus.textContent = 'Lecture indisponible';
    }
  } else {
    audio.pause();
    playerBar.classList.remove('playing');
    musicStatus.textContent = 'Musique en pause';
  }
});
audio.addEventListener('ended', () => {
  playerBar.classList.remove('playing');
  musicStatus.textContent = 'Toucher pour écouter';
});

// Typewriter poem, with a gentle pause between each thought.
function typeWriter() {
  const poemEl = $('#poem-text');
  let phraseIndex = 0;
  const typeDelay = reduceMotion ? 0 : 34;

  function typePhrase() {
    const phrase = poem[phraseIndex];
    let charIndex = 0;
    poemEl.innerHTML = '<span class="cursor">|</span>';

    function typeChar() {
      if (charIndex <= phrase.length) {
        poemEl.innerHTML = `${escapeHTML(phrase.slice(0, charIndex))}<span class="cursor">|</span>`;
        charIndex++;
        window.setTimeout(typeChar, typeDelay);
      } else {
        window.setTimeout(erasePhrase, reduceMotion ? 1800 : 2400);
      }
    }
    function erasePhrase() {
      if (charIndex > 0) {
        charIndex--;
        poemEl.innerHTML = `${escapeHTML(phrase.slice(0, charIndex))}<span class="cursor">|</span>`;
        window.setTimeout(erasePhrase, reduceMotion ? 0 : 13);
      } else {
        phraseIndex = (phraseIndex + 1) % poem.length;
        window.setTimeout(typePhrase, 250);
      }
    }
    typeChar();
  }
  typePhrase();
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

// Open and close the letter.
letterSeal.addEventListener('click', () => {
  const isOpening = !letterCard.classList.contains('open');
  letterCard.classList.toggle('open', isOpening);
  letterSeal.classList.toggle('opened', isOpening);
  letterSeal.setAttribute('aria-expanded', String(isOpening));
  letterCard.setAttribute('aria-hidden', String(!isOpening));
  $('.seal-text', letterSeal).textContent = isOpening ? 'Refermer la lettre' : 'Découvrir la lettre';
  $('.seal-arrow', letterSeal).textContent = isOpening ? '↑' : '↓';
  if (isOpening) {
    makeConfetti();
    window.setTimeout(() => letterCard.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth', block: 'center'
    }), 180);
  }
});

// Reveal sections only when they enter the viewport.
const revealTargets = $$('.reveal-on-scroll');
if ('IntersectionObserver' in window && !reduceMotion) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.13 });
  revealTargets.forEach(element => observer.observe(element));
} else {
  revealTargets.forEach(element => element.classList.add('is-visible'));
}

// Small floating lights in the background.
(function createParticles() {
  const canvas = $('#particles');
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, particles = [];
  if (reduceMotion || !ctx) return;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = Array.from({ length: Math.min(48, Math.floor(width / 22)) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      radius: 0.5 + Math.random() * 1.4, speed: 0.12 + Math.random() * 0.25,
      phase: Math.random() * Math.PI * 2
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.y -= p.speed;
      p.phase += 0.012;
      if (p.y < -5) { p.y = height + 5; p.x = Math.random() * width; }
      ctx.beginPath();
      ctx.fillStyle = `rgba(239, 194, 170, ${0.15 + Math.abs(Math.sin(p.phase)) * 0.38})`;
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  requestAnimationFrame(draw);
})();

function makeConfetti() {
  if (reduceMotion) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '100'
  });
  canvas.width = window.innerWidth * 2;
  canvas.height = window.innerHeight * 2;
  ctx.scale(2, 2);
  document.body.appendChild(canvas);
  const colors = ['#e7b89f', '#d58e9b', '#e6c78d', '#f8e8dd'];
  const origin = letterSeal.getBoundingClientRect();
  const pieces = Array.from({ length: 54 }, () => ({
    x: origin.left + origin.width / 2, y: origin.top + origin.height / 2,
    vx: (Math.random() - 0.5) * 8, vy: -3 - Math.random() * 6,
    gravity: 0.13 + Math.random() * 0.08, size: 3 + Math.random() * 4,
    rotation: Math.random() * 6, spin: (Math.random() - 0.5) * 0.2,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.rotation += p.spin;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
      ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.5);
      ctx.restore();
    });
    if (++frame < 95) requestAnimationFrame(animate);
    else canvas.remove();
  }
  requestAnimationFrame(animate);
}
