import { Directive, input } from '@angular/core';
import { DUR, REVEAL_DELAY, ease } from './animation-tokens';
import { useAnimation } from './use-animation';

/**
 * Máscara de imagem — `animateSlide` do clone: o recorte diagonal entra pela
 * direita enquanto a imagem interna desacelera de um zoom leve.
 * (Clone: scale 1.5 / xPercent 25. Aqui mais suave: 1.2 / 8.)
 */
@Directive({
  selector: '[appImageMask]',
  host: { 'data-anim': 'mask' },
})
export class ImageMaskDirective {
  readonly maskDelay = input(REVEAL_DELAY);

  constructor() {
    useAnimation(({ gsap }, el) => {
      const inner = el.firstElementChild as HTMLElement | null;
      const tl = gsap.timeline({
        delay: this.maskDelay(),
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        defaults: { duration: DUR.l * 1.2, ease: ease('inOut') },
      });
      tl.fromTo(
        el,
        { clipPath: 'polygon(100% 0%, 100% 0%, 101% 100%, 125% 100%)' },
        { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' },
      );
      if (inner) tl.fromTo(inner, { scale: 1.2, xPercent: 8 }, { scale: 1, xPercent: 0 }, 0);
      // 'none' inline sobrepõe o estado inicial do CSS (.js-anim [data-anim='mask']).
      tl.set(el, { clipPath: 'none' });
    });
  }
}
