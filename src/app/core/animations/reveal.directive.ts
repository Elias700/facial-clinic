import { Directive, input } from '@angular/core';
import { DUR, MQ, REVEAL_DELAY, STAGGER, ease } from './animation-tokens';
import { useAnimation } from './use-animation';

export type RevealType = 'up' | 'fade' | 'line' | 'line-x';

/**
 * Reveal ao entrar na tela — `animateCtn` e `animateLine` do clone.
 * - `up`: opacidade + subida (clone: y 3.33rem; mobile menor).
 * - `line` / `line-x`: filete revelado por clip-path (vertical / horizontal).
 *
 * Com `revealChildren`, anima os filhos que casam com o seletor, em stagger,
 * usando o host como gatilho (equivale ao wrapper [data-scroll-reveal="w"]).
 */
@Directive({
  selector: '[appReveal]',
  host: { '[attr.data-anim]': 'revealChildren() ? null : "reveal"' },
})
export class RevealDirective {
  readonly appReveal = input<RevealType | ''>('up');
  readonly revealDelay = input(REVEAL_DELAY);
  readonly revealChildren = input<string | null>(null);
  readonly revealStart = input('top 88%');

  constructor() {
    useAnimation(({ gsap }, el) => {
      const selector = this.revealChildren();
      const targets = selector ? gsap.utils.toArray<HTMLElement>(selector, el) : [el];
      if (!targets.length) return;
      const type = this.appReveal() || 'up';
      const isMobile = window.matchMedia(MQ.mobile).matches;

      const from: gsap.TweenVars =
        type === 'line'
          ? { clipPath: 'inset(0% 0% 100% 0%)', opacity: 1 }
          : type === 'line-x'
            ? { clipPath: 'inset(0% 100% 0% 0%)', opacity: 1 }
            : type === 'fade'
              ? { opacity: 0 }
              : { opacity: 0, y: isMobile ? '1.5rem' : '3rem' };
      const to: gsap.TweenVars =
        type === 'line' || type === 'line-x'
          ? { clipPath: 'inset(0% 0% 0% 0%)' }
          : { opacity: 1, y: 0 };

      gsap.set(targets, { ...from, visibility: 'visible' });
      gsap.to(targets, {
        ...to,
        duration: DUR.l,
        delay: this.revealDelay(),
        stagger: STAGGER,
        ease: ease('out'),
        clearProps: type === 'up' || type === 'fade' ? 'transform' : undefined,
        scrollTrigger: { trigger: el, start: this.revealStart(), once: true },
      });
    });
  }
}
