/**
 * Geometria da máscara em forma de amêndoa/olho usada pelo appEyeReveal.
 *
 * A amêndoa é formada por duas curvas de Bézier cúbicas (pálpebra superior e
 * inferior) amostradas num `clip-path: polygon()` em porcentagem. Polígonos
 * com o mesmo número de pontos interpolam bem (CSS e GSAP) e escalam com o
 * elemento sem recalcular nada no resize.
 *
 * - `open`: abertura vertical. 0 = linha (pálpebra fechada), 0.5 = amêndoa
 *   que ocupa ~75% da altura, ≥ 1.6 = transborda o quadro.
 * - `spread`: largura relativa. 1 = da borda esquerda à direita.
 * - `lowerRatio`: 1 = simétrica; 0 = pálpebra inferior reta (variante "cortina").
 */
export interface EyeShape {
  open: number;
  spread: number;
  lowerRatio?: number;
  /** Deslocamento vertical do centro, em % da altura (0 = centro). */
  offsetY?: number;
}

const SEGMENTS = 18;

function cubic(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

const round = (n: number) => Math.round(n * 100) / 100;

export function eyePolygon({ open, spread, lowerRatio = 1, offsetY = 0 }: EyeShape): string {
  const cy = 50 + offsetY;
  const hw = 50 * spread;
  const k = open * 100;
  const kl = k * lowerRatio;
  const left = 50 - hw;
  const right = 50 + hw;
  const points: string[] = [];

  // Pálpebra superior: esquerda → direita
  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    const x = cubic(left, 50 - hw * 0.5, 50 + hw * 0.5, right, t);
    const y = cubic(cy, cy - k, cy - k, cy, t);
    points.push(`${round(x)}% ${round(y)}%`);
  }
  // Pálpebra inferior: direita → esquerda
  for (let i = 1; i < SEGMENTS; i++) {
    const t = i / SEGMENTS;
    const x = cubic(right, 50 + hw * 0.5, 50 - hw * 0.5, left, t);
    const y = cubic(cy, cy + kl, cy + kl, cy, t);
    points.push(`${round(x)}% ${round(y)}%`);
  }
  return `polygon(${points.join(', ')})`;
}

/** Estados-chave (iguais aos keyframes CSS em src/styles/_eye.scss). */
export const EYE_CLOSED: EyeShape = { open: 0.004, spread: 0.42 };
export const EYE_OPEN: EyeShape = { open: 0.42, spread: 0.62 };
export const EYE_FULL: EyeShape = { open: 1.9, spread: 2.2 };

/** Cortina do antes/depois: só a pálpebra superior se move, ancorada na base. */
export const CURTAIN_CLOSED: EyeShape = { open: 0, spread: 2.6, lowerRatio: 0, offsetY: 50 };
export const CURTAIN_OPEN: EyeShape = { open: 2.6, spread: 2.6, lowerRatio: 0, offsetY: 50 };
