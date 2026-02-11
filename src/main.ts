import './style.css';
import { Particle } from './Particle';
import { TextRenderer } from './TextRenderer';

// ── State ──────────────────────────────────────────────────
type Mode = 'magnetic' | 'wave' | 'explode' | 'gravity' | 'vortex';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const textInput = document.getElementById('text-input') as HTMLInputElement;
const modeLabel = document.getElementById('mode-label') as HTMLDivElement;
const controlButtons = document.querySelectorAll<HTMLButtonElement>('#controls button');

let particles: Particle[] = [];
let currentMode: Mode = 'magnetic';
let currentText = textInput.value || 'FRIDAY';
let mouseX = -9999;
let mouseY = -9999;
let mouseDown = false;
let exploding = false;
let explodeTimer = 0;
let time = 0;
let dpr = 1;

const renderer = new TextRenderer();

// ── Canvas Setup ───────────────────────────────────────────
function resizeCanvas(): void {
  dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.scale(dpr, dpr);
  rebuildText();
}

function rebuildText(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (particles.length === 0) {
    particles = renderer.createParticles(currentText, w, h);
  } else {
    particles = renderer.morphTo(particles, currentText, w, h);
  }
}

// ── Input Handling ─────────────────────────────────────────
function onMouseMove(e: MouseEvent): void {
  mouseX = e.clientX;
  mouseY = e.clientY;
}

function onMouseDown(e: MouseEvent): void {
  mouseDown = true;
  mouseX = e.clientX;
  mouseY = e.clientY;

  if (currentMode === 'explode') {
    triggerExplode(mouseX, mouseY);
  }
}

function onMouseUp(): void {
  mouseDown = false;
}

function onTouchMove(e: TouchEvent): void {
  e.preventDefault();
  const t = e.touches[0];
  mouseX = t.clientX;
  mouseY = t.clientY;
}

function onTouchStart(e: TouchEvent): void {
  const t = e.touches[0];
  mouseX = t.clientX;
  mouseY = t.clientY;
  mouseDown = true;

  if (currentMode === 'explode') {
    triggerExplode(mouseX, mouseY);
  }
}

function onTouchEnd(): void {
  mouseDown = false;
  mouseX = -9999;
  mouseY = -9999;
}

function triggerExplode(cx: number, cy: number): void {
  exploding = true;
  explodeTimer = 90; // frames before reforming
  for (const p of particles) {
    p.triggerExplode(cx, cy);
  }
}

// ── Mode Switching ─────────────────────────────────────────
function setMode(mode: Mode): void {
  currentMode = mode;
  modeLabel.textContent = mode.toUpperCase();

  controlButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  // Reset velocities on mode switch
  for (const p of particles) {
    p.vx *= 0.3;
    p.vy *= 0.3;
  }
  exploding = false;
}

// ── Keyboard ───────────────────────────────────────────────
function onKeyDown(e: KeyboardEvent): void {
  // Don't intercept if typing in input
  if (document.activeElement === textInput) return;

  const modeMap: Record<string, Mode> = {
    '1': 'magnetic',
    '2': 'wave',
    '3': 'explode',
    '4': 'gravity',
    '5': 'vortex',
  };

  if (modeMap[e.key]) {
    setMode(modeMap[e.key]);
    return;
  }

  // 'c' to cycle palette
  if (e.key === 'c' || e.key === 'C') {
    const pal = renderer.cyclePalette();
    modeLabel.textContent = `${currentMode.toUpperCase()} · ${pal.name.toUpperCase()}`;
    rebuildText();
    return;
  }
}

// ── Text Input ─────────────────────────────────────────────
textInput.addEventListener('input', () => {
  const val = textInput.value.trim().toUpperCase();
  if (val && val !== currentText) {
    currentText = val;
    particles = renderer.morphTo(particles, currentText, window.innerWidth, window.innerHeight);
  }
});

// ── Background Particles (ambient) ────────────────────────
interface BgParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

let bgParticles: BgParticle[] = [];

function initBgParticles(): void {
  const count = Math.floor((window.innerWidth * window.innerHeight) / 15000);
  bgParticles = [];
  for (let i = 0; i < count; i++) {
    bgParticles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      size: Math.random() * 1.5 + 0.3,
      alpha: Math.random() * 0.15 + 0.02,
    });
  }
}

function updateBgParticles(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (const p of bgParticles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x = w;
    if (p.x > w) p.x = 0;
    if (p.y < 0) p.y = h;
    if (p.y > h) p.y = 0;
  }
}

function drawBgParticles(): void {
  for (const p of bgParticles) {
    ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ── Render Loop ────────────────────────────────────────────
function render(): void {
  time += 0.016; // ~60fps

  // Clear with slight trail effect
  ctx.fillStyle = 'rgba(10, 10, 15, 0.15)';
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  // Background particles
  updateBgParticles();
  drawBgParticles();

  // Handle explode timer
  if (exploding) {
    explodeTimer--;
    if (explodeTimer <= 0) {
      exploding = false;
    }
  }

  // Update and draw text particles
  const w = window.innerWidth;
  const h = window.innerHeight;

  for (const p of particles) {
    switch (currentMode) {
      case 'magnetic':
        p.updateMagnetic(mouseX, mouseY, mouseDown);
        break;
      case 'wave':
        p.updateWave(time, mouseX, mouseY);
        break;
      case 'explode':
        p.updateExplode(mouseX, mouseY, exploding);
        break;
      case 'gravity':
        p.updateGravity(mouseX, mouseY, mouseDown, h);
        break;
      case 'vortex':
        p.updateVortex(mouseX, mouseY, time);
        break;
    }
    p.draw(ctx);
  }

  // Draw a subtle glow near the mouse
  if (mouseX > 0 && mouseY > 0) {
    const gradient = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 80);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.02)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(mouseX, mouseY, 80, 0, Math.PI * 2);
    ctx.fill();
  }

  requestAnimationFrame(render);
}

// ── Control Buttons ────────────────────────────────────────
controlButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode as Mode;
    if (mode) setMode(mode);
  });
});

// ── Init ───────────────────────────────────────────────────
function init(): void {
  // Events
  window.addEventListener('resize', () => {
    resizeCanvas();
    initBgParticles();
  });
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('mouseleave', onMouseUp);
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchend', onTouchEnd);
  window.addEventListener('keydown', onKeyDown);

  // Setup
  resizeCanvas();
  initBgParticles();

  // Start
  render();
}

init();
