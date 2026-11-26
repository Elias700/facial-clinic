import { Directive, input } from '@angular/core';
import { DUR, REVEAL_DELAY, STAGGER, ease } from './animation-tokens';
import { useAnimation } from './use-animation';

/**
 * Split text com máscara — `animateTextP` do clone (lines + mask, yPercent 110 → 0).
 * Também usado nos títulos, no lugar do `animateTextH` (sem rotateY: "evitar giros").
 *
 * `autoSplit` refaz a divisão quando fontes carregam ou a largura muda, e
 * recria a animação (sem perder o estado final).
 */
@Directive({
  selector: '[appSplitText]',
  host: { 'data-anim': 'split' },
})
export class SplitTextDirective {
  readonly appSplitText = input<'lines' | 'words' | ''>('lines');
  readonly splitDelay = input(REVEAL_DELAY);
  readonly splitStart = input('top 88%');

  constructor() {
    useAnimation(({ gsap, SplitText }, el) => {
      const type = this.appSplitText() || 'lines';
      let played = false;

      const split = SplitText.create(el, {
        type: type === 'words' ? 'lines,words' : 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        wordsClass: 'split-word',
        autoSplit: true,
        // Sem aria-label no <p> (proibido); o texto dividido continua legível por leitores de tela.
        aria: 'none',
        tag: 'span',
        onSplit: (self) => {
          gsap.set(el, { visibility: 'visible' });
          const targets = type === 'words' ? self.words : self.lines;
          if (played) return;
          return gsap.from(targets, {
            yPercent: 110,
            duration: DUR.l,
            delay: this.splitDelay(),
            stagger: type === 'words' ? STAGGER / 3 : STAGGER,
            ease: ease('out'),
            scrollTrigger: {
              trigger: el,
              start: this.splitStart(),
              once: true,
              onEnter: () => (played = true),
            },
          });
        },
      });

      return () => split.revert();
    });
  }
}
