import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { CURTAIN_CLOSED, CURTAIN_OPEN, eyePolygon } from '../../core/animations/eye-shape';
import type { BeforeAfterCase } from '../../core/data/cases';
import { DOCTOR } from '../../core/data/site-content';

/**
 * Antes e depois com "cortina-pálpebra" (variação do appEyeReveal).
 * - Mouse: passar o mouse revela o DEPOIS.
 * - Toque: botão "Ver depois" / "Ver antes".
 * - Teclado: foco no quadro revela; Enter/Espaço alternam; aria-live anuncia.
 * - prefers-reduced-motion: troca instantânea (CSS).
 * Só é renderizado para casos publicados (ver core/data/cases.ts).
 */
@Component({
  selector: 'app-before-after-reveal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './before-after-reveal.component.html',
  styleUrl: './before-after-reveal.component.scss',
})
export class BeforeAfterRevealComponent {
  readonly item = input.required<BeforeAfterCase>();

  protected readonly credit = `${DOCTOR.name} — ${DOCTOR.crm} — ${DOCTOR.rqe}`;
  private readonly hovered = signal(false);
  protected readonly toggled = signal(false);

  protected readonly revealed = computed(() => this.hovered() || this.toggled());
  protected readonly clip = computed(() => eyePolygon(this.revealed() ? CURTAIN_OPEN : CURTAIN_CLOSED));
  protected readonly status = computed(() =>
    this.revealed() ? 'Mostrando a foto de depois' : 'Mostrando a foto de antes',
  );
  protected readonly before = computed(() => `/casos/${this.item().slug}-antes.webp`);
  protected readonly after = computed(() => `/casos/${this.item().slug}-depois.webp`);
  protected readonly ratio = computed(() => `${this.item().width} / ${this.item().height}`);

  protected setHover(value: boolean): void {
    this.hovered.set(value);
  }

  protected toggle(): void {
    this.toggled.update((v) => !v);
    this.hovered.set(false);
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggle();
    }
  }
}
