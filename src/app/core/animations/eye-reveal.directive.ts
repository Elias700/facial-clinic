import { Directive, input } from '@angular/core';
import { DUR, MQ, ease } from './animation-tokens';
import { EYE_CLOSED, EYE_FULL, EYE_OPEN, eyePolygon, type EyeShape } from './eye-shape';
import { useAnimation } from './use-animation';

export type EyeRevealMode = 'enter' | 'scrub' | 'close';

/**
 * appEyeReveal — "o olhar se abrindo". Animação de assinatura do site.
 *
 * Máscara em amêndoa (eye-shape.ts) que começa como uma linha fina (pálpebra
 * fechada), abre verticalmente e se expande até ocupar o quadro. Combina o
 * portal do preloader e a "janela que se abre" do clone (docs/clone-analysis.md §4).
 *
 * - `enter`: ao entrar na tela (1,4s: abre em InOut, expande em diveIn).
 * - `scrub`: ligado ao scroll do `eyeTrigger` (seção sticky). No mobile vira `enter`.
 * - `close`: inverso com scrub. O quadro se recolhe numa amêndoa ao sair.
 *
 * O filho direto (imagem) desacelera de um zoom leve enquanto a máscara abre.
 */
@Directive({
  selector: '[appEyeReveal]',
  host: { '[attr.data-anim]': 'appEyeReveal() === "close" ? null : "eye"' },
})
export class EyeRevealDirective {
  readonly appEyeReveal = input<EyeRevealMode | ''>('enter');
  readonly eyeTrigger = input<HTMLElement | null>(null);
  readonly eyeStart = input('top top');
  readonly eyeEnd = input('60% bottom');
  readonly eyeDelay = input(0.1);

  constructor() {
    useAnimation(({ gsap }, el) => {
      const inner = el.firstElementChild as HTMLElement | null;
      const state: EyeShape = { ...EYE_CLOSED };
      const apply = () => {
        el.style.clipPath = eyePolygon(state);
      };
      const mode = this.appEyeReveal() || 'enter';
      const mm = gsap.matchMedia();

      const enter = () => {
        apply();
        const tl = gsap.timeline({
          delay: this.eyeDelay(),
          scrollTrigger: { trigger: el, start: 'top 80%', once: true },
          onComplete: () => {
            el.style.clipPath = 'none';
          },
        });
        tl.to(state, { ...EYE_OPEN, duration: DUR.l * 0.5, ease: ease('inOut'), onUpdate: apply })
          .to(state, { ...EYE_FULL, duration: DUR.l * 0.75, ease: ease('diveIn'), onUpdate: apply });
        if (inner) tl.fromTo(inner, { scale: 1.14 }, { scale: 1, duration: DUR.l * 1.6, ease: ease('out') }, 0);
      };

      if (mode === 'enter') {
        enter();
      } else if (mode === 'scrub') {
        mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
          if ((ctx.conditions as { mobile: boolean }).mobile) {
            Object.assign(state, EYE_CLOSED);
            enter();
            return;
          }
          Object.assign(state, EYE_CLOSED);
          apply();
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: this.eyeTrigger() ?? el,
              start: this.eyeStart(),
              end: this.eyeEnd(),
              scrub: 0.6,
            },
          });
          tl.to(state, { ...EYE_OPEN, duration: 0.45, ease: ease('inOut'), onUpdate: apply }).to(state, {
            ...EYE_FULL,
            duration: 0.55,
            ease: ease('diveIn'),
            onUpdate: apply,
          });
          if (inner) tl.fromTo(inner, { scale: 1.25 }, { scale: 1, duration: 1 }, 0);
        });
      } else {
        // close: começa cheio e se recolhe numa amêndoa (desktop); no mobile não anima.
        mm.add(MQ.desktop, () => {
          Object.assign(state, EYE_FULL);
          apply();
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: this.eyeTrigger() ?? el,
              start: this.eyeStart(),
              end: this.eyeEnd(),
              scrub: 0.6,
            },
          });
          tl.to(state, { ...EYE_OPEN, duration: 1, ease: ease('inOut'), onUpdate: apply });
          if (inner) tl.to(inner, { scale: 1.08, duration: 1 }, 0);
          return () => {
            el.style.clipPath = '';
          };
        });
      }

      return () => {
        mm.revert();
        el.style.clipPath = '';
      };
    });
  }
}
