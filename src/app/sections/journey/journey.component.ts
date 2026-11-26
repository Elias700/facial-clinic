import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { PinSectionDirective } from '../../core/animations/pin-section.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { JOURNEY, PROCEDURE_DETAILS } from '../../core/data/site-content';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * Jornada do paciente (01–05). Desktop com movimento: área alta + palco sticky
 * (layout via CSS, sem depender de JS); appPinSection informa a etapa ativa e
 * escreve --progress, que desenha a linha vertical (scaleY). Mobile: lista com
 * reveals.
 */
@Component({
  selector: 'app-journey',
  imports: [BgShiftDirective, PinSectionDirective, RevealDirective, SplitTextDirective, WhatsappButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './journey.component.html',
  styleUrl: './journey.component.scss',
})
export class JourneyComponent {
  protected readonly content = JOURNEY;
  protected readonly active = signal(-1);
  protected readonly activeNumber = computed(() => String(Math.max(0, this.active()) + 1).padStart(2, '0'));

  /** Detalhes reais (anestesia, duração, local) só aparecem quando preenchidos. */
  protected readonly details = [
    { label: 'Anestesia', value: PROCEDURE_DETAILS.anesthesia },
    { label: 'Duração', value: PROCEDURE_DETAILS.duration },
    { label: 'Local', value: PROCEDURE_DETAILS.location },
  ].filter((d): d is { label: string; value: string } => !!d.value);

  protected pad(n: number): string {
    return String(n + 1).padStart(2, '0');
  }
}
