import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MagneticDirective } from '../../core/animations/magnetic.directive';
import { WhatsappService } from '../../core/contact/whatsapp.service';
import { IconComponent } from '../icon/icon.component';

/**
 * CTA de WhatsApp. O link vem SEMPRE do WhatsappService.
 * `location` vira `data-cta="whatsapp-<location>"` para medir cliques depois.
 */
@Component({
  selector: 'app-whatsapp-button',
  imports: [IconComponent, MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      class="btn"
      [class.btn--ghost]="variant() === 'ghost'"
      [class.btn--large]="size() === 'large'"
      [class.btn--compact]="size() === 'compact'"
      [href]="whatsapp.link()"
      target="_blank"
      rel="noopener"
      [attr.aria-label]="ariaLabel()"
      [attr.data-cta]="cta()"
      appMagnetic
    >
      <app-icon name="whatsapp" />
      <span>{{ label() }}</span>
    </a>
  `,
  styles: `
    :host {
      display: inline-flex;
      max-width: 100%;
    }
    .btn--compact {
      padding: 0.7em 1.2em;
      letter-spacing: 0.1em;
    }
  `,
})
export class WhatsappButtonComponent {
  protected readonly whatsapp = inject(WhatsappService);

  readonly location = input.required<string>();
  readonly label = input('Agendar pelo WhatsApp');
  readonly variant = input<'solid' | 'ghost'>('solid');
  readonly size = input<'default' | 'large' | 'compact'>('default');

  protected readonly cta = computed(() => `whatsapp-${this.location()}`);

  /**
   * Mantém o aria-label do AGENTS.md §7 e, quando o texto visível é outro,
   * começa pelo texto visível (WCAG 2.5.3 — rótulo no nome acessível).
   */
  protected readonly ariaLabel = computed(() => {
    const base = this.whatsapp.ariaLabel;
    const label = this.label().trim();
    return base.toLowerCase().includes(label.toLowerCase()) ? base : `${label} — ${base}`;
  });
}
