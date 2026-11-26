import { Injectable, inject } from '@angular/core';
import { CONTACT_FORM } from '../data/site-content';
import { WhatsappService } from './whatsapp.service';

export interface ContactRequest {
  name: string;
  phone: string;
  bestTime: string;
  consent: boolean;
}

export type ContactResult =
  | { status: 'sent' }
  | { status: 'whatsapp'; url: string }
  | { status: 'error' };

/**
 * Envio do formulário curto (nome, telefone, melhor horário).
 * Não coleta dados de saúde, fotos nem histórico clínico (LGPD, AGENTS.md §9).
 *
 * TODO: configurar CONTACT_FORM.endpoint. Enquanto não houver endpoint, o envio
 * segue pelo WhatsApp com os dados preenchidos, sempre com o consentimento da pessoa.
 */
@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly whatsapp = inject(WhatsappService);

  async send(request: ContactRequest): Promise<ContactResult> {
    if (!request.consent) return { status: 'error' };

    const endpoint = CONTACT_FORM.endpoint;
    if (!endpoint) {
      const message =
        `Olá! Vim pelo site da Facial Clinic Salvador e gostaria de agendar uma avaliação para blefaroplastia.\n` +
        `Nome: ${request.name}\nTelefone: ${request.phone}\nMelhor horário: ${request.bestTime}`;
      return { status: 'whatsapp', url: this.whatsapp.buildLink(message) };
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: request.name,
          phone: request.phone,
          bestTime: request.bestTime,
          consent: true,
          consentAt: new Date().toISOString(),
          source: 'site',
        }),
      });
      return response.ok ? { status: 'sent' } : { status: 'error' };
    } catch {
      return { status: 'error' };
    }
  }
}
