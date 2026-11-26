import { ChangeDetectionStrategy, Component, afterNextRender, inject, signal } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { ScrollAnimationService } from '../../core/animations/scroll-animation.service';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { FAQ } from '../../core/data/site-content';
import { IconComponent } from '../../shared/icon/icon.component';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * FAQ em acordeão acessível — `initAccordion` do clone (um aberto por vez,
 * ícone + gira 45°, refresh dos gatilhos ao final). A altura anima com
 * grid-template-rows (CSS), e todo o texto já está no HTML pré-renderizado.
 */
@Component({
  selector: 'app-faq',
  imports: [BgShiftDirective, RevealDirective, SplitTextDirective, IconComponent, WhatsappButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.scss',
})
export class FaqComponent {
  private readonly scroll = inject(ScrollAnimationService);
  protected readonly faq = FAQ;
  protected readonly open = signal<number | null>(null);
  /** Sem JS (HTML pré-renderizado) todas as respostas ficam visíveis. */
  protected readonly interactive = signal(false);

  constructor() {
    afterNextRender(() => this.interactive.set(true));
  }

  protected toggle(index: number): void {
    this.open.update((current) => (current === index ? null : index));
  }

  protected onTransitionEnd(): void {
    this.scroll.refresh();
  }
}
