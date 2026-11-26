import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

/**
 * Injeta (ou substitui) um <script type="application/ld+json"> no <head>.
 * Roda no prerender; no browser reaproveita o mesmo elemento (sem duplicar).
 */
@Injectable({ providedIn: 'root' })
export class JsonLdService {
  private readonly document = inject(DOCUMENT);

  set(id: string, data: unknown): void {
    const head = this.document.head;
    let script = head.querySelector<HTMLScriptElement>(`script#${id}`);
    if (!script) {
      script = this.document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      head.appendChild(script);
    }
    // Escapa "<" para impedir fechamento prematuro da tag.
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  }

  remove(id: string): void {
    this.document.head.querySelector(`script#${id}`)?.remove();
  }
}
