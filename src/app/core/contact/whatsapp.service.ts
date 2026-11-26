import { Injectable, computed, isDevMode, signal } from '@angular/core';
import { WHATSAPP } from '../data/site-content';

/**
 * Fonte ÚNICA do link do WhatsApp. Nenhum componente monta o link sozinho.
 * Para trocar o número, edite apenas WHATSAPP.number em core/data/site-content.ts.
 */
@Injectable({ providedIn: 'root' })
export class WhatsappService {
  private readonly number = signal(sanitize(WHATSAPP.number));
  private readonly message = signal(WHATSAPP.message);
  private warned = false;

  readonly isConfigured = computed(() => this.number().length > 0);

  /** Link padrão (mensagem pré-preenchida do AGENTS.md §7). */
  readonly link = computed(() => this.buildLink(this.message()));

  readonly ariaLabel = 'Agendar avaliação pelo WhatsApp (abre em nova aba)';

  /** Gera um link com mensagem personalizada (ex.: formulário de contato). */
  buildLink(message: string): string {
    const text = encodeURIComponent(message);
    const number = this.number();
    if (!number) {
      if (isDevMode() && !this.warned) {
        this.warned = true;
        console.warn('WHATSAPP.number não configurado');
      }
      return `https://wa.me/?text=${text}`;
    }
    return `https://wa.me/${number}?text=${text}`;
  }
}

function sanitize(value: string): string {
  return value.replace(/\D/g, '');
}
