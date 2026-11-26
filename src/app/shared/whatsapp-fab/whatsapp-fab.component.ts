import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { WhatsappService } from '../../core/contact/whatsapp.service';
import { IconComponent } from '../icon/icon.component';

/**
 * Botão flutuante de WhatsApp (AGENTS.md §7).
 * - Aparece depois do hero, com entrada suave; sem pulsação.
 * - Some quando a seção de contato ou o rodapé estão na tela (não cobre outros CTAs).
 * - Respeita env(safe-area-inset-bottom).
 * - No desktop, o rótulo "Agendar avaliação" se expande no hover/foco e o arco
 *   do círculo se desenha (hover do botão circular do clone).
 */
@Component({
  selector: 'app-whatsapp-fab',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-visible]': 'visible()' },
  template: `
    <a
      class="fab"
      [href]="whatsapp.link()"
      target="_blank"
      rel="noopener"
      [attr.aria-label]="whatsapp.ariaLabel"
      [attr.tabindex]="visible() ? null : -1"
      [attr.aria-hidden]="visible() ? null : 'true'"
      data-cta="whatsapp-fab"
    >
      <span class="fab__label">Agendar avaliação</span>
      <span class="fab__circle">
        <svg class="fab__arc" viewBox="0 0 60 60" aria-hidden="true">
          <circle cx="30" cy="30" r="28.5" pathLength="100" />
        </svg>
        <app-icon name="whatsapp" />
      </span>
    </a>
  `,
  styleUrl: './whatsapp-fab.component.scss',
})
export class WhatsappFabComponent {
  protected readonly whatsapp = inject(WhatsappService);
  private readonly document = inject(DOCUMENT);
  private readonly pastHero = signal(false);
  private readonly blockers = signal(0);

  protected readonly visible = computed(() => this.pastHero() && this.blockers() === 0);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const hero = this.document.getElementById('inicio');
      const heroObserver = new IntersectionObserver(([entry]) => this.pastHero.set(!entry.isIntersecting), {
        rootMargin: '0px 0px -40% 0px',
      });
      if (hero) heroObserver.observe(hero);
      else this.pastHero.set(true);

      const visibleBlockers = new Set<Element>();
      const blockObserver = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visibleBlockers.add(e.target);
          else visibleBlockers.delete(e.target);
        }
        this.blockers.set(visibleBlockers.size);
      });
      this.document.querySelectorAll('[data-fab-hide]').forEach((el) => blockObserver.observe(el));

      destroyRef.onDestroy(() => {
        heroObserver.disconnect();
        blockObserver.disconnect();
      });
    });
  }
}
