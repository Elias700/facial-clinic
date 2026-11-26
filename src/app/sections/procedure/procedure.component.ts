import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { DrawSvgDirective } from '../../core/animations/draw-svg.directive';
import { ImageMaskDirective } from '../../core/animations/image-mask.directive';
import { ParallaxDirective } from '../../core/animations/parallax.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { PROCEDURE } from '../../core/data/site-content';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';
import { ProcedureTabsComponent } from './procedure-tabs.component';

@Component({
  selector: 'app-procedure',
  imports: [
    NgOptimizedImage,
    BgShiftDirective,
    DrawSvgDirective,
    ImageMaskDirective,
    ParallaxDirective,
    RevealDirective,
    SplitTextDirective,
    ProcedureTabsComponent,
    WhatsappButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './procedure.component.html',
  styleUrl: './procedure.component.scss',
})
export class ProcedureComponent {
  protected readonly content = PROCEDURE;
}
