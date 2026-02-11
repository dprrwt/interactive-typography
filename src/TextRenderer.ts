import { Particle, ParticleConfig } from './Particle';

export interface ColorPalette {
  name: string;
  colors: string[];
}

const PALETTES: ColorPalette[] = [
  {
    name: 'aurora',
    colors: ['#00ff87', '#60efff', '#0061ff', '#ff00e5', '#ff6b6b'],
  },
  {
    name: 'ember',
    colors: ['#ff4500', '#ff6b35', '#ffa500', '#ffd700', '#fff44f'],
  },
  {
    name: 'ocean',
    colors: ['#0077b6', '#00b4d8', '#48cae4', '#90e0ef', '#caf0f8'],
  },
  {
    name: 'violet',
    colors: ['#7b2ff7', '#9d4edd', '#c77dff', '#e0aaff', '#f2e2ff'],
  },
  {
    name: 'mono',
    colors: ['#ffffff', '#e0e0e0', '#b0b0b0', '#808080', '#505050'],
  },
];

export class TextRenderer {
  private offscreenCanvas: HTMLCanvasElement;
  private offscreenCtx: CanvasRenderingContext2D;
  private currentPalette = 0;
  private particleGap = 3; // Density: smaller = more particles

  constructor() {
    this.offscreenCanvas = document.createElement('canvas');
    this.offscreenCtx = this.offscreenCanvas.getContext('2d', {
      willReadFrequently: true,
    })!;
  }

  get palette(): ColorPalette {
    return PALETTES[this.currentPalette];
  }

  cyclePalette(): ColorPalette {
    this.currentPalette = (this.currentPalette + 1) % PALETTES.length;
    return this.palette;
  }

  textToParticles(
    text: string,
    canvasWidth: number,
    canvasHeight: number
  ): ParticleConfig[] {
    const oc = this.offscreenCanvas;
    const octx = this.offscreenCtx;
    
    // Size the offscreen canvas
    oc.width = canvasWidth;
    oc.height = canvasHeight;
    octx.clearRect(0, 0, oc.width, oc.height);

    // Calculate font size based on canvas width and text length
    const maxWidth = canvasWidth * 0.8;
    let fontSize = Math.min(canvasWidth * 0.15, 200);
    
    octx.font = `900 ${fontSize}px "Arial Black", "Impact", sans-serif`;
    let measured = octx.measureText(text);
    
    // Scale down if text is too wide
    while (measured.width > maxWidth && fontSize > 40) {
      fontSize -= 4;
      octx.font = `900 ${fontSize}px "Arial Black", "Impact", sans-serif`;
      measured = octx.measureText(text);
    }

    // Adjust particle density based on screen size
    this.particleGap = canvasWidth < 600 ? 4 : canvasWidth < 1200 ? 3 : 2;

    // Draw text centered
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillStyle = '#ffffff';
    octx.fillText(text, canvasWidth / 2, canvasHeight / 2);

    // Sample pixels
    const imageData = octx.getImageData(0, 0, oc.width, oc.height);
    const particles: ParticleConfig[] = [];
    const colors = this.palette.colors;
    const gap = this.particleGap;

    for (let y = 0; y < oc.height; y += gap) {
      for (let x = 0; x < oc.width; x += gap) {
        const i = (y * oc.width + x) * 4;
        const alpha = imageData.data[i + 3];
        if (alpha > 128) {
          // Pick color based on position within text for gradient effect
          const normalizedX = x / oc.width;
          const normalizedY = y / oc.height;
          const colorIndex = Math.floor(
            (normalizedX * 0.7 + normalizedY * 0.3) * colors.length
          );
          const color = colors[Math.min(colorIndex, colors.length - 1)];
          
          const size = 1 + Math.random() * 1.2;

          particles.push({
            x: Math.random() * canvasWidth, // Start scattered
            y: Math.random() * canvasHeight,
            targetX: x,
            targetY: y,
            color,
            size,
          });
        }
      }
    }

    return particles;
  }

  createParticles(
    text: string,
    canvasWidth: number,
    canvasHeight: number
  ): Particle[] {
    const configs = this.textToParticles(text, canvasWidth, canvasHeight);
    return configs.map((c) => new Particle(c));
  }

  /**
   * Morph existing particles to new text layout, reusing as many as possible.
   */
  morphTo(
    existing: Particle[],
    text: string,
    canvasWidth: number,
    canvasHeight: number
  ): Particle[] {
    const configs = this.textToParticles(text, canvasWidth, canvasHeight);
    const result: Particle[] = [];

    // Reuse existing particles where possible
    for (let i = 0; i < configs.length; i++) {
      if (i < existing.length) {
        // Retarget existing particle
        existing[i].targetX = configs[i].targetX;
        existing[i].targetY = configs[i].targetY;
        existing[i].originX = configs[i].targetX;
        existing[i].originY = configs[i].targetY;
        existing[i].color = configs[i].color;
        existing[i].baseSize = configs[i].size;
        result.push(existing[i]);
      } else {
        // Create new particle
        result.push(new Particle(configs[i]));
      }
    }

    // If we have more existing than needed, fade/scatter extras
    // (just drop them — they'll disappear)

    return result;
  }
}
