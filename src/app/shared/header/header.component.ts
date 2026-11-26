import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { SectionThemeService } from '../../core/animations/bg-shift.directive';
import { ScrollAnimationService } from '../../core/animations/scroll-animation.service';
import { NAV, SITE } from '../../core/data/site-content';
import { WhatsappButtonComponent } from '../whatsapp-button/whatsapp-button.component';

@Component({
  selector: 'app-header',
  imports: [WhatsappButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-site-header': '',
    '[attr.data-theme]': 'menuOpen() ? "dark" : theme.theme()',
    '[class.is-scrolled]': 'scrolled()',
    '[class.is-menu-open]': 'menuOpen()',
    '(document:keydown.escape)': 'closeMenu()',
  },
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  protected readonly theme = inject(SectionThemeService);
  private readonly scroll = inject(ScrollAnimationService);
  private readonly document = inject(DOCUMENT);

  protected readonly nav = NAV;
  protected readonly site = SITE;
  protected readonly menuOpen = signal(false);
  protected readonly scrolled = signal(false);

  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly menuPanel = viewChild.required<ElementRef<HTMLElement>>('menuPanel');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const onScroll = () => this.scrolled.set(window.scrollY > 40);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
    });
  }

  protected go(event: MouseEvent, id: string): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    // Em outra página (ex.: /privacidade), deixa o link navegar para "/#id".
    if (!this.document.getElementById(id)) {
      this.closeMenu(false);
      return;
    }
    event.preventDefault();
    const wasOpen = this.menuOpen();
    this.closeMenu(false);
    // Espera o menu liberar o scroll antes de rolar.
    setTimeout(() => this.scroll.scrollToSection(id), wasOpen ? 60 : 0);
  }

  protected toggleMenu(): void {
    if (this.menuOpen()) this.closeMenu();
    else this.openMenu();
  }

  private openMenu(): void {
    this.menuOpen.set(true);
    this.scroll.lockScroll();
    setTimeout(() => {
      this.menuPanel().nativeElement.querySelector<HTMLElement>('a, button')?.focus();
    }, 50);
  }

  protected closeMenu(returnFocus = true): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    this.scroll.unlockScroll();
    if (returnFocus) this.menuButton().nativeElement.focus();
  }

  /** Mantém o foco dentro do menu aberto (trap de foco). */
  protected trapFocus(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !this.menuOpen()) return;
    const focusables = [
      this.menuButton().nativeElement,
      ...Array.from(
        this.menuPanel().nativeElement.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ),
    ];
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = this.document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
