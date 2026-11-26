import { Directive } from '@angular/core';
import { MQ, ease } from './animation-tokens';
import { useAnimation } from './use-animation';

/**
 * Scroll horizontal — `.loc-scroll-area` do clone (ease horScroll, scrub 0,25).
 * Estrutura esperada:
 *   host (wrapper; altura definida aqui)
 *     └ [data-hs-sticky] (position: sticky; 100svh)
 *         └ [data-hs-track] (flex; conteúdo largo)
 * Só no desktop (≥ 768px). No mobile o CSS mostra uma lista vertical.
 */
@Directive({ selector: '[appHorizontalScroll]' })
export class HorizontalScrollDirective {
  constructor() {
    useAnimation(({ gsap }, el) => {
      const track = el.querySelector<HTMLElement>('[data-hs-track]');
      if (!track) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const setHeight = () => {
          el.style.height = `${distance() + window.innerHeight}px`;
        };
        setHeight();
        gsap.to(track, {
          x: () => -distance(),
          ease: ease('horScroll'),
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
            invalidateOnRefresh: true,
            onRefreshInit: setHeight,
          },
        });
        return () => {
          el.style.height = '';
        };
      });
      return () => mm.revert();
    });
  }
}
