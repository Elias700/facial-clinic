import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { DrawSvgDirective } from '../../core/animations/draw-svg.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { CASES_CONFIG, publishedCases } from '../../core/data/cases';
import { EXPECTATIONS } from '../../core/data/site-content';
import { BeforeAfterRevealComponent } from '../../shared/before-after-reveal/before-after-reveal.component';

/**
 * Casos (antes e depois) — SOMENTE com todas as condições do AGENTS.md §6
 * confirmadas em core/data/cases.ts. Sem casos publicados, mostra o bloco
 * educativo "Expectativas realistas".
 */
@Component({
  selector: 'app-cases',
  imports: [BgShiftDirective, DrawSvgDirective, RevealDirective, SplitTextDirective, BeforeAfterRevealComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cases.component.html',
  styleUrl: './cases.component.scss',
})
export class CasesComponent {
  protected readonly cases = publishedCases();
  protected readonly config = CASES_CONFIG;
  protected readonly expectations = EXPECTATIONS;
}
