/**
 * Carregado sob demanda (import dinâmico) pelo ScrollAnimationService.
 * Mantém GSAP e Lenis fora do bundle inicial: o conteúdo pré-renderizado
 * aparece antes, e o movimento chega logo depois.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { EASES, ease, type EaseName } from './animation-tokens';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

for (const [name, curve] of Object.entries(EASES)) {
  CustomEase.create(ease(name as EaseName), curve);
}

gsap.defaults({ ease: ease('out'), duration: 1.2 });
ScrollTrigger.config({ ignoreMobileResize: true });

export const runtime = { gsap, ScrollTrigger, SplitText, Lenis };
export type AnimationRuntime = typeof runtime;
