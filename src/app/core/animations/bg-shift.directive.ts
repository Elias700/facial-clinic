import { DestroyRef, Directive, ElementRef, Injectable, afterNextRender, inject, signal } from '@angular/core';

export type SectionTheme = 'light' | 'dark';

/**
 * Tema da seção que está sob o header — `initThemeChange` do clone.
 * Usa IntersectionObserver numa "linha" à altura do meio do header, então
 * funciona também com prefers-reduced-motion (não depende do GSAP).
 */
@Injectable({ providedIn: 'root' })
export class SectionThemeService {
  readonly theme = signal<SectionTheme>('dark');
  private observer: IntersectionObserver | null = null;
  private readonly sections = new Set<Element>();

  register(el: Element): void {
    this.sections.add(el);
    this.ensureObserver().observe(el);
  }

  unregister(el: Element): void {
    this.sections.delete(el);
    this.observer?.unobserve(el);
  }

  private ensureObserver(): IntersectionObserver {
    if (this.observer) return this.observer;
    let timer: ReturnType<typeof setTimeout> | undefined;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        // A margem depende da altura da janela: recria o observer.
        this.observer?.disconnect();
        this.observer = null;
        const obs = this.ensureObserver();
        this.sections.forEach((s) => obs.observe(s));
      }, 150);
    }, { once: true });
    const line = 36; // ~ metade da altura do header
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const theme = (entry.target as HTMLElement).dataset['theme'] === 'dark' ? 'dark' : 'light';
          this.theme.set(theme);
        }
      },
      { rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px` },
    );
    return this.observer;
  }
}

/** Marca a seção para a troca de tema do header. Use junto com `data-theme`. */
@Directive({ selector: '[appBgShift]' })
export class BgShiftDirective {
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const service = inject(SectionThemeService);
    afterNextRender(() => service.register(el));
    inject(DestroyRef).onDestroy(() => service.unregister(el));
  }
}
