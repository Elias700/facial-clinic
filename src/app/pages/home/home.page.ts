import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SITE } from '../../core/data/site-content';
import { buildJsonLd } from '../../core/seo/json-ld';
import { JsonLdService } from '../../core/seo/json-ld.service';
import { SeoService } from '../../core/seo/seo.service';
import { CandidatesComponent } from '../../sections/candidates/candidates.component';
import { CasesComponent } from '../../sections/cases/cases.component';
import { ClinicComponent } from '../../sections/clinic/clinic.component';
import { ContactComponent } from '../../sections/contact/contact.component';
import { DoctorComponent } from '../../sections/doctor/doctor.component';
import { FaqComponent } from '../../sections/faq/faq.component';
import { HeroComponent } from '../../sections/hero/hero.component';
import { JourneyComponent } from '../../sections/journey/journey.component';
import { ManifestoComponent } from '../../sections/manifesto/manifesto.component';
import { ProcedureComponent } from '../../sections/procedure/procedure.component';
import { RecoveryComponent } from '../../sections/recovery/recovery.component';

/**
 * Landing page. Ordem das seções conforme o PROMPT, com a Jornada logo após
 * A Médica (a seção escura da médica separa as duas áreas sticky: Manifesto e Jornada).
 */
@Component({
  selector: 'app-home-page',
  imports: [
    HeroComponent,
    ManifestoComponent,
    ProcedureComponent,
    CandidatesComponent,
    DoctorComponent,
    JourneyComponent,
    RecoveryComponent,
    CasesComponent,
    ClinicComponent,
    FaqComponent,
    ContactComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Todo o HTML vem do prerender; só o JS de cada seção é adiado (hydrate on viewport).
  // A Recuperação hidrata no idle porque define a própria altura (scroll horizontal)
  // e isso precisa acontecer antes de a pessoa chegar lá.
  template: `
    <app-hero />
    @defer (hydrate on viewport) { <app-manifesto /> }
    @defer (hydrate on viewport) { <app-procedure /> }
    @defer (hydrate on viewport) { <app-candidates /> }
    @defer (hydrate on viewport) { <app-doctor /> }
    @defer (hydrate on viewport) { <app-journey /> }
    @defer (hydrate on idle) { <app-recovery /> }
    @defer (hydrate on viewport) { <app-cases /> }
    @defer (hydrate on viewport) { <app-clinic /> }
    @defer (hydrate on viewport) { <app-faq /> }
    @defer (hydrate on viewport) { <app-contact /> }
  `,
})
export class HomePage {
  constructor() {
    const seo = inject(SeoService);
    seo.apply({ title: SITE.title, description: SITE.description, path: '/' });
    inject(JsonLdService).set('ld-site', buildJsonLd((p) => seo.absolute(p)));
  }
}
