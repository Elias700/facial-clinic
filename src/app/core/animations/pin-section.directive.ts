import { Directive, input, output } from '@angular/core';
import { MQ } from './animation-tokens';
import { useAnimation } from './use-animation';

/**
 * Seção "presa" (sticky) com progresso — padrão das áreas `*-scroll-area` do clone.
 * O host é o wrapper alto; o filho com `position: sticky` fica preso via CSS
 * (mais leve que pin por JS e sem saltos de layout).
 *
 * A cada frame escreve `--progress` (0–1) no host (sem change detection) e emite
 * `stepChange` só quando a etapa ativa muda. Só no desktop; no mobile o layout
 * vira lista (CSS) e nada é emitido.
 */
@Directive({ selector: '[appPinSection]' })
export class PinSectionDirective {
  readonly pinSteps = input(1);
  readonly stepChange = output<number>();

  constructor() {
    useAnimation(({ gsap, ScrollTrigger }, el) => {
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        let current = -1;
        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            el.style.setProperty('--progress', self.progress.toFixed(4));
            const steps = this.pinSteps();
            const index = Math.min(steps - 1, Math.floor(self.progress * steps));
            if (index !== current) {
              current = index;
              this.stepChange.emit(index);
            }
          },
        });
        return () => {
          st.kill();
          el.style.removeProperty('--progress');
        };
      });
      return () => mm.revert();
    });
  }
}
