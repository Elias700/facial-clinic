import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { ImageZoomDirective } from '../../core/animations/image-zoom.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { CANDIDATES } from '../../core/data/site-content';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * Para quem é indicada. Painel que cresce com scrub (`.loc-info-w` do clone)
 * e cards com reveal em stagger; no hover o filete do card se estende.
 */
@Component({
  selector: 'app-candidates',
  imports: [BgShiftDirective, ImageZoomDirective, RevealDirective, SplitTextDirective, WhatsappButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="para-quem" class="section candidates" data-theme="sand" appBgShift aria-labelledby="candidates-title">
      <!-- TODO: revisão médica -->
      <div class="container">
        <header class="section-head">
          <p class="eyebrow" appReveal>{{ content.label }}</p>
          <h2 id="candidates-title" class="t-h2" appSplitText>{{ content.title }}</h2>
          <p class="t-lead t-soft" appReveal [revealDelay]="0.2">{{ content.intro }}</p>
        </header>

        <div appImageZoom="grow">
          <ol class="signs" role="list" appReveal revealChildren=".sign">
            @for (s of content.signs; track s.title; let i = $index) {
              <li class="sign" data-anim="reveal">
                <span class="sign__num" aria-hidden="true">{{ (i + 1).toString().padStart(2, '0') }}</span>
                <h3 class="sign__title">{{ s.title }}</h3>
                <p class="sign__text">{{ s.text }}</p>
              </li>
            }
          </ol>
        </div>

        <div class="candidates__foot" appReveal>
          <p class="candidates__note">{{ content.note }}</p>
          <app-whatsapp-button location="para-quem" label="Agendar minha avaliação" />
        </div>
      </div>
    </section>
  `,
  styleUrl: './candidates.component.scss',
})
export class CandidatesComponent {
  protected readonly content = CANDIDATES;
}
