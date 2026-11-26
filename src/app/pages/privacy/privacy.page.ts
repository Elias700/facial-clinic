import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { CLINIC, DOCTOR, PRIVACY } from '../../core/data/site-content';
import { JsonLdService } from '../../core/seo/json-ld.service';
import { SeoService } from '../../core/seo/seo.service';

/**
 * Política de privacidade — TEXTO-BASE.
 * TODO: revisão jurídica (LGPD), e-mail de contato do encarregado e data de atualização.
 */
@Component({
  selector: 'app-privacy-page',
  imports: [RouterLink, BgShiftDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './privacy.page.html',
  styleUrl: './privacy.page.scss',
})
export class PrivacyPage {
  protected readonly clinic = CLINIC;
  protected readonly doctor = DOCTOR;
  protected readonly privacy = PRIVACY;

  constructor() {
    inject(SeoService).apply({
      title: 'Política de privacidade | Facial Clinic Salvador',
      description:
        'Como a Facial Clinic Salvador trata os dados pessoais enviados pelo site e pelo WhatsApp, de acordo com a Lei Geral de Proteção de Dados (LGPD).',
      path: '/privacidade',
    });
    inject(JsonLdService).remove('ld-site');
  }
}
