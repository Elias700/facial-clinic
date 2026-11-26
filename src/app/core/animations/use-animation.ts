import { DestroyRef, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';
import type { AnimationRuntime } from './animation-runtime';
import { ScrollAnimationService } from './scroll-animation.service';

type Cleanup = () => void;

/**
 * Base de todas as diretivas de animação. Chame no construtor (contexto de injeção).
 *
 * - Só executa no browser, depois do primeiro render (afterNextRender).
 * - Roda fora da zona do Angular.
 * - Tudo que for criado dentro do `setup` (tweens, ScrollTriggers, SplitText,
 *   matchMedia) fica num gsap.context() e é revertido no destroy.
 * - Com prefers-reduced-motion o setup não roda e o elemento fica no estado
 *   final (os estados iniciais escondidos só existem com .js-anim).
 */
export function useAnimation(
  setup: (rt: AnimationRuntime, el: HTMLElement) => Cleanup | void,
): void {
  const service = inject(ScrollAnimationService);
  const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const zone = inject(NgZone);
  const destroyRef = inject(DestroyRef);

  let destroyed = false;
  let context: { revert(): void } | null = null;
  let cleanup: Cleanup | void;

  afterNextRender(() => {
    service.load().then((rt) => {
      if (!rt || destroyed) return;
      zone.runOutsideAngular(() => {
        context = rt.gsap.context(() => {
          cleanup = setup(rt, el);
        }, el);
      });
    });
  });

  destroyRef.onDestroy(() => {
    destroyed = true;
    cleanup?.();
    context?.revert();
  });
}
