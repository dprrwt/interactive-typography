export interface ParticleConfig {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  color: string;
  size: number;
}

export class Particle {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  originX: number;
  originY: number;
  vx = 0;
  vy = 0;
  color: string;
  size: number;
  baseSize: number;
  friction = 0.85;
  springStrength = 0.08;
  life = 1;
  angle = Math.random() * Math.PI * 2;
  angularVel = (Math.random() - 0.5) * 0.02;

  constructor(config: ParticleConfig) {
    this.x = config.x;
    this.y = config.y;
    this.targetX = config.targetX;
    this.targetY = config.targetY;
    this.originX = config.targetX;
    this.originY = config.targetY;
    this.color = config.color;
    this.size = config.size;
    this.baseSize = config.size;
  }

  distanceTo(px: number, py: number): number {
    const dx = this.x - px;
    const dy = this.y - py;
    return Math.sqrt(dx * dx + dy * dy);
  }

  updateMagnetic(mouseX: number, mouseY: number, mouseDown: boolean): void {
    const dx = this.x - mouseX;
    const dy = this.y - mouseY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const radius = mouseDown ? 250 : 150;
    const force = mouseDown ? 12 : 6;

    if (dist < radius) {
      const strength = (1 - dist / radius) * force;
      const angle = Math.atan2(dy, dx);
      this.vx += Math.cos(angle) * strength;
      this.vy += Math.sin(angle) * strength;
      this.size = this.baseSize + (1 - dist / radius) * 2;
    } else {
      this.size += (this.baseSize - this.size) * 0.1;
    }

    // Spring back to target
    this.vx += (this.targetX - this.x) * this.springStrength;
    this.vy += (this.targetY - this.y) * this.springStrength;
    this.vx *= this.friction;
    this.vy *= this.friction;
    this.x += this.vx;
    this.y += this.vy;
  }

  updateWave(time: number, mouseX: number, mouseY: number): void {
    const dx = this.targetX - mouseX;
    const dy = this.targetY - mouseY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    const waveAmp = Math.max(0, 1 - dist / 400) * 25;
    const waveFreq = 0.015;
    const phase = dist * 0.02 - time * 3;
    
    const offsetX = Math.sin(phase) * waveAmp * 0.3;
    const offsetY = Math.cos(phase) * waveAmp;

    this.x += (this.targetX + offsetX - this.x) * 0.12;
    this.y += (this.targetY + offsetY - this.y) * 0.12;
    
    // Subtle size pulse
    this.size = this.baseSize + Math.sin(phase * 0.5) * (waveAmp / 25) * 1.5;
  }

  updateExplode(mouseX: number, mouseY: number, exploding: boolean): void {
    if (exploding) {
      // Already has velocity from the explosion — let friction slow it
      this.vx *= 0.97;
      this.vy *= 0.97;
      this.vy += 0.15; // gravity
      this.x += this.vx;
      this.y += this.vy;
      this.size = this.baseSize * (0.5 + Math.random() * 0.5);
    } else {
      // Reform to target
      this.vx += (this.targetX - this.x) * 0.06;
      this.vy += (this.targetY - this.y) * 0.06;
      this.vx *= 0.8;
      this.vy *= 0.8;
      this.x += this.vx;
      this.y += this.vy;
      this.size += (this.baseSize - this.size) * 0.1;
    }
  }

  triggerExplode(centerX: number, centerY: number): void {
    const dx = this.x - centerX;
    const dy = this.y - centerY;
    const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    const force = 15 + Math.random() * 20;
    this.vx = (dx / dist) * force + (Math.random() - 0.5) * 10;
    this.vy = (dy / dist) * force + (Math.random() - 0.5) * 10 - 5;
  }

  updateGravity(mouseX: number, mouseY: number, mouseDown: boolean, canvasHeight: number): void {
    if (mouseDown) {
      // Attract to mouse
      const dx = mouseX - this.x;
      const dy = mouseY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 1) {
        this.vx += (dx / dist) * 0.8;
        this.vy += (dy / dist) * 0.8;
      }
    } else {
      // Spring back to target
      this.vx += (this.targetX - this.x) * 0.03;
      this.vy += (this.targetY - this.y) * 0.03;
    }

    // Always apply gravity
    this.vy += 0.3;

    // Bounce off bottom
    const floor = canvasHeight - 20;
    if (this.y > floor) {
      this.y = floor;
      this.vy *= -0.6;
      this.vx *= 0.95;
    }

    this.vx *= 0.98;
    this.vy *= 0.98;
    this.x += this.vx;
    this.y += this.vy;
  }

  updateVortex(mouseX: number, mouseY: number, time: number): void {
    const dx = mouseX - this.x;
    const dy = mouseY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const radius = 300;

    if (dist < radius && dist > 1) {
      const strength = (1 - dist / radius) * 3;
      // Tangential force (perpendicular to radial)
      const angle = Math.atan2(dy, dx);
      const tangentX = -Math.sin(angle);
      const tangentY = Math.cos(angle);
      
      this.vx += tangentX * strength;
      this.vy += tangentY * strength;
      
      // Mild radial pull
      this.vx += (dx / dist) * strength * 0.15;
      this.vy += (dy / dist) * strength * 0.15;
      
      this.size = this.baseSize + strength * 0.8;
    } else {
      this.size += (this.baseSize - this.size) * 0.1;
    }

    // Spring back
    this.vx += (this.targetX - this.x) * 0.04;
    this.vy += (this.targetY - this.y) * 0.04;
    this.vx *= 0.92;
    this.vy *= 0.92;
    this.x += this.vx;
    this.y += this.vy;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, Math.max(0.5, this.size), 0, Math.PI * 2);
    ctx.fill();
  }
}
