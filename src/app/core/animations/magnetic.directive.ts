import { Directive, input } from '@angular/core';
import { MQ } from './animation-tokens';
import { useAnimation } from './use-animation';

/**
 * Botão magnético — `initMagneticEffect` do clone, sem o retorno elástico
 * (AGENTS.md: sem bounce). Só com ponteiro fino (mouse).
 */
@Directive({ selector: '[appMagnetic]' })
export class MagneticDirective {
  readonly magneticStrength = input(14);

  constructor() {
    useAnimation(({ gsap }, el) => {
      const mm = gsap.matchMedia();
      mm.add(`${MQ.finePointer} and ${MQ.desktop}`, () => {
        const xTo = gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power4.out' });
        const yTo = gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power4.out' });
        const strength = this.magneticStrength();
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          xTo(((e.clientX - r.left) / r.width - 0.5) * strength);
          yTo(((e.clientY - r.top) / r.height - 0.5) * strength);
        };
        const leave = () => {
          gsap.to(el, { x: 0, y: 0, duration: 1.2, ease: 'power3.out', overwrite: true });
        };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        return () => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerleave', leave);
          gsap.set(el, { clearProps: 'transform' });
        };
      });
      return () => mm.revert();
    });
  }
}
