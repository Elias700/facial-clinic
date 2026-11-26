import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { HorizontalScrollDirective } from '../../core/animations/horizontal-scroll.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { RECOVERY } from '../../core/data/site-content';
import { IconComponent, type IconName } from '../../shared/icon/icon.component';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * Recuperação: linha do tempo em scroll horizontal no desktop (`.loc-scroll-area`
 * do clone). O layout horizontal só liga depois que o runtime de animação sobe
 * (.anim-booted); sem JS, no mobile ou com movimento reduzido, é uma lista vertical.
 */
@Component({
  selector: 'app-recovery',
  imports: [
    BgShiftDirective,
    HorizontalScrollDirective,
    RevealDirective,
    SplitTextDirective,
    IconComponent,
    WhatsappButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './recovery.component.html',
  styleUrl: './recovery.component.scss',
})
export class RecoveryComponent {
  protected readonly content = RECOVERY;

  protected icon(name: string): IconName {
    return name as IconName;
  }
}
