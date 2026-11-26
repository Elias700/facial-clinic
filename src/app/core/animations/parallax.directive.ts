import { Directive, input } from '@angular/core';
import { MQ } from './animation-tokens';
import { useAnimation } from './use-animation';

/**
 * Parallax — `initAllParallax` do clone.
 * Aplicar no elemento interno (imagem) de um wrapper com overflow hidden;
 * o elemento deve ser maior que o wrapper (ver classe .parallax-media).
 *
 * - `img`: yPercent -amount → amount enquanto o wrapper atravessa a tela.
 * - `in`:  -amount → 0 até o wrapper encostar na base.
 * No mobile a amplitude cai pela metade; `parallaxMobile=false` desliga.
 */
@Directive({ selector: '[appParallax]' })
export class ParallaxDirective {
  readonly appParallax = input<'img' | 'in' | ''>('img');
  readonly parallaxAmount = input(8);
  readonly parallaxMobile = input(true);

  constructor() {
    useAnimation(({ gsap }, el) => {
      const trigger = el.parentElement ?? el;
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const { mobile } = ctx.conditions as { desktop: boolean; mobile: boolean };
        if (mobile && !this.parallaxMobile()) return;
        const amount = mobile ? this.parallaxAmount() / 2 : this.parallaxAmount();
        if (this.appParallax() === 'in') {
          gsap.fromTo(
            el,
            { yPercent: -amount },
            { yPercent: 0, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom bottom', scrub: true } },
          );
        } else {
          gsap.fromTo(
            el,
            { yPercent: -amount },
            { yPercent: amount, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: 0.5 } },
          );
        }
      });
      return () => mm.revert();
    });
  }
}
