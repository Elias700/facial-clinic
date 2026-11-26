import { Directive, input } from '@angular/core';
import { MQ } from './animation-tokens';
import { useAnimation } from './use-animation';

/**
 * Zoom com scrub.
 * - `settle`: a imagem interna assenta de scale 1.15 → 1 enquanto a seção entra
 *   (`.loc-w` do clone).
 * - `grow`: o bloco cresce de 0.9 → 1 com fade (`.loc-info-w` do clone; lá 0.75).
 *   Só no desktop.
 */
@Directive({ selector: '[appImageZoom]' })
export class ImageZoomDirective {
  readonly appImageZoom = input<'settle' | 'grow' | ''>('settle');

  constructor() {
    useAnimation(({ gsap }, el) => {
      if ((this.appImageZoom() || 'settle') === 'settle') {
        const inner = (el.firstElementChild as HTMLElement | null) ?? el;
        gsap.from(inner, {
          scale: 1.15,
          transformOrigin: 'center bottom',
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 70%', scrub: 0.25 },
        });
        return;
      }
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        gsap.fromTo(
          el,
          { scale: 0.9, opacity: 0.4 },
          {
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 35%', scrub: 0.5 },
          },
        );
      });
      return () => mm.revert();
    });
  }
}
