/**
 * Constantes de movimento extraídas do clone (docs/clone-analysis.md §1),
 * ajustadas às regras do AGENTS.md §4.
 */
export const DUR = { s: 0.4, m: 0.8, l: 1.2 } as const;
export const STAGGER = 0.1;
export const REVEAL_DELAY = 0.1;

/** Easings do clone (CustomEase). Registrados pelo ScrollAnimationService. */
export const EASES = {
  out: '0.25,1,0.5,1',
  inOut: '0.75,0,0.25,1',
  in: '0.5,0,0.75,0',
  ease: '0.25,0.1,0.25,1',
  write: '0.333,0,0.667,1',
  diveIn: '0.6,0,0,1',
  horScroll: '0.25,0,0.75,1',
} as const;

export type EaseName = keyof typeof EASES;

/** Nomes registrados no GSAP (prefixo evita colisão com eases nativos). */
export const ease = (name: EaseName) => `fc-${name}`;

/** Abaixo de 768px as animações pesadas viram reveals simples (AGENTS.md §4.9). */
export const MQ = {
  desktop: '(min-width: 768px)',
  mobile: '(max-width: 767.98px)',
  finePointer: '(hover: hover) and (pointer: fine)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const;
