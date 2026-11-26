import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, NgZone, PLATFORM_ID, inject, signal } from '@angular/core';
import type Lenis from 'lenis';
import type { AnimationRuntime } from './animation-runtime';
import { MQ } from './animation-tokens';

/**
 * Inicializa e centraliza o motor de animação (GSAP + ScrollTrigger + SplitText
 * + Lenis), no mesmo arranjo do clone: Lenis no ticker do GSAP, lagSmoothing(0)
 * e ScrollTrigger.update a cada scroll.
 *
 * - Nunca roda no servidor.
 * - Com prefers-reduced-motion, não carrega nada (sem smooth scroll, sem animações).
 * - Tudo roda fora da zona do Angular.
 */
@Injectable({ providedIn: 'root' })
export class ScrollAnimationService {
  private readonly zone = inject(NgZone);
  private readonly document = inject(DOCUMENT);
  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly reducedMotion = signal(false);
  private runtimePromise: Promise<AnimationRuntime | null> | null = null;
  private lenis: Lenis | null = null;
  private lockCount = 0;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (this.isBrowser) {
      const mq = window.matchMedia(MQ.reduce);
      this.reducedMotion.set(mq.matches);
    }
  }

  /**
   * Carrega (uma vez) o runtime. `null` no servidor, com movimento reduzido ou
   * se o script de segurança do index.html já revelou o conteúdo (sem .js-anim).
   *
   * O import espera o evento `load` + um momento ocioso: o hero anima em CSS,
   * então o GSAP não precisa disputar a thread principal com o LCP.
   */
  load(): Promise<AnimationRuntime | null> {
    if (!this.isBrowser || this.reducedMotion()) return Promise.resolve(null);
    this.runtimePromise ??= this.whenIdleAfterLoad()
      .then(() => {
        if (!this.document.documentElement.classList.contains('js-anim')) return null;
        return import('./animation-runtime').then((m) => {
          this.zone.runOutsideAngular(() => this.boot(m.runtime));
          return m.runtime;
        });
      })
      .catch((err) => {
        console.error('Falha ao carregar animações', err);
        this.document.documentElement.classList.remove('js-anim');
        return null;
      });
    return this.runtimePromise;
  }

  private whenIdleAfterLoad(): Promise<void> {
    return new Promise((resolve) => {
      const idle = () => {
        if ('requestIdleCallback' in window) window.requestIdleCallback(() => resolve(), { timeout: 1200 });
        else setTimeout(resolve, 200);
      };
      if (this.document.readyState === 'complete') idle();
      else window.addEventListener('load', idle, { once: true });
    });
  }

  private boot({ gsap, ScrollTrigger, Lenis }: AnimationRuntime): void {
    const html = this.document.documentElement;
    html.classList.add('anim-booted');

    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 2,
    });
    this.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => this.lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // Recalcula gatilhos depois de fontes e imagens.
    this.document.fonts?.ready.then(() => this.refresh());
    if (this.document.readyState === 'complete') this.refresh();
    else window.addEventListener('load', () => this.refresh(), { once: true });

    const resizeObserver = new ResizeObserver(() => this.refresh());
    resizeObserver.observe(this.document.body);
  }

  /** Refresh com debounce (como o clone: 40ms). */
  refresh(): void {
    if (!this.runtimePromise) return;
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => {
      this.runtimePromise?.then((rt) => rt?.ScrollTrigger.refresh());
    }, 40);
  }

  /**
   * Rola até a seção compensando o header fixo e move o foco para ela.
   */
  scrollToSection(id: string): void {
    if (!this.isBrowser) return;
    const target = this.document.getElementById(id);
    if (!target) return;

    const focus = () => {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };

    // A compensação do header fixo vem do `scroll-padding-top` do <html>
    // (_reset.scss), respeitado tanto pelo Lenis quanto pelo scrollIntoView.
    if (this.lenis && !this.reducedMotion()) {
      this.lenis.scrollTo(target, { duration: 1.4, onComplete: focus });
    } else {
      target.scrollIntoView({ behavior: this.reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      focus();
    }
    history.replaceState(null, '', `#${id}`);
  }

  /** Trava o scroll (menu mobile). Contador permite chamadas aninhadas. */
  lockScroll(): void {
    if (!this.isBrowser) return;
    this.lockCount++;
    if (this.lockCount > 1) return;
    const html = this.document.documentElement;
    const scrollbar = window.innerWidth - html.clientWidth;
    html.style.setProperty('--scrollbar-width', `${scrollbar}px`);
    this.document.body.style.paddingRight = 'var(--scrollbar-width)';
    html.style.overflow = 'hidden';
    this.lenis?.stop();
  }

  unlockScroll(): void {
    if (!this.isBrowser || this.lockCount === 0) return;
    this.lockCount--;
    if (this.lockCount > 0) return;
    const html = this.document.documentElement;
    html.style.removeProperty('--scrollbar-width');
    this.document.body.style.paddingRight = '';
    html.style.overflow = '';
    this.lenis?.start();
  }
}
