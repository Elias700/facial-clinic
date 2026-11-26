import { Directive, input } from '@angular/core';
import { DUR, ease } from './animation-tokens';
import { useAnimation } from './use-animation';

/**
 * Desenho de linha (contorno da pálpebra, filetes). Aplicar no <svg>; anima
 * todos os <path pathLength="1"> internos via stroke-dashoffset.
 * Equivale ao `animateLine` do clone, com ease "Write".
 *
 * - `once`: desenha ao entrar na tela.
 * - `scrub`: acompanha o scroll do `drawTrigger`.
 */
@Directive({
  selector: '[appDrawSvg]',
  host: { 'data-anim': 'draw' },
})
export class DrawSvgDirective {
  readonly appDrawSvg = input<'once' | 'scrub' | ''>('once');
  readonly drawTrigger = input<HTMLElement | null>(null);
  readonly drawStart = input('top 85%');
  readonly drawEnd = input('bottom 60%');
  readonly drawDelay = input(0);

  constructor() {
    useAnimation(({ gsap }, el) => {
      const paths = el.querySelectorAll<SVGPathElement>('path[pathLength="1"], line[pathLength="1"]');
      if (!paths.length) return;
      gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
      if (this.appDrawSvg() === 'scrub') {
        gsap.to(paths, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: this.drawTrigger() ?? el,
            start: this.drawStart(),
            end: this.drawEnd(),
            scrub: 0.5,
          },
        });
      } else {
        gsap.to(paths, {
          strokeDashoffset: 0,
          duration: DUR.l,
          delay: this.drawDelay(),
          stagger: 0.15,
          ease: ease('write'),
          scrollTrigger: { trigger: el, start: this.drawStart(), once: true },
        });
      }
    });
  }
}
