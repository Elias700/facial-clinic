import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { EyeRevealDirective } from '../../core/animations/eye-reveal.directive';
import { WordRevealDirective } from '../../core/animations/word-reveal.directive';
import { MANIFESTO } from '../../core/data/site-content';

/**
 * Manifesto. Desktop: área sticky em que a amêndoa se abre com scrub até
 * ocupar a tela (janela da seção "arch" + mergulho do hero do clone), e o texto
 * acende palavra a palavra. Mobile: imagem com reveal de entrada e texto abaixo.
 */
@Component({
  selector: 'app-manifesto',
  imports: [NgOptimizedImage, EyeRevealDirective, WordRevealDirective, BgShiftDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="manifesto" data-theme="dark" appBgShift aria-labelledby="manifesto-title" #area>
      <div class="manifesto__stage">
        <div
          class="manifesto__media media"
          appEyeReveal="scrub"
          [eyeTrigger]="area"
          eyeStart="top 75%"
          eyeEnd="top -45%"
        >
          <img ngSrc="avaliacao" fill sizes="100vw" alt="" />
        </div>
        <div class="manifesto__scrim" aria-hidden="true"></div>
        <div class="manifesto__text container">
          <h2 id="manifesto-title" class="eyebrow">{{ content.label }}</h2>
          <p
            class="manifesto__quote"
            appWordReveal
            [wordTrigger]="area"
            wordStart="top -25%"
            wordEnd="bottom 115%"
          >
            {{ content.text }}
          </p>
        </div>
      </div>
    </section>
  `,
  styleUrl: './manifesto.component.scss',
})
export class ManifestoComponent {
  protected readonly content = MANIFESTO;
}
