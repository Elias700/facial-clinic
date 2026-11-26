import { Directive, input } from '@angular/core';
import { MQ } from './animation-tokens';
import { useAnimation } from './use-animation';

/**
 * Texto-manifesto revelado palavra a palavra com scrub.
 * As palavras começam em opacidade baixa e acendem conforme o scroll avança.
 * No desktop o gatilho pode ser outro elemento (ex.: a área sticky do manifesto);
 * no mobile o próprio parágrafo é o gatilho.
 */
@Directive({ selector: '[appWordReveal]' })
export class WordRevealDirective {
  readonly wordTrigger = input<HTMLElement | null>(null);
  readonly wordStart = input('top 80%');
  readonly wordEnd = input('bottom 45%');
  /** Opacidade inicial: 0,4 mantém contraste ≥ 3:1 (texto grande) mesmo antes de acender. */
  readonly wordFrom = input(0.4);

  constructor() {
    useAnimation(({ gsap, SplitText }, el) => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const desktop = (ctx.conditions as { desktop: boolean }).desktop;
        const scrollTrigger = desktop
          ? { trigger: this.wordTrigger() ?? el, start: this.wordStart(), end: this.wordEnd(), scrub: 0.5 }
          : { trigger: el, start: 'top 85%', end: 'bottom 55%', scrub: 0.5 };
        const split = SplitText.create(el, {
          type: 'words',
          wordsClass: 'split-word',
          autoSplit: true,
          // Sem aria-label no <p> (proibido); o texto dividido continua legível por leitores de tela.
          aria: 'none',
          tag: 'span',
          onSplit: (self) =>
            gsap.fromTo(self.words, { opacity: this.wordFrom() }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger }),
        });
        return () => split.revert();
      });
      return () => mm.revert();
    });
  }
}
