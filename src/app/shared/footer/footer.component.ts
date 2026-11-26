import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScrollAnimationService } from '../../core/animations/scroll-animation.service';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { CLINIC, DOCTOR, NAV, SITE, doctorIdentification } from '../../core/data/site-content';
import { IconComponent } from '../icon/icon.component';
import { WhatsappButtonComponent } from '../whatsapp-button/whatsapp-button.component';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, WhatsappButtonComponent, IconComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-theme': 'dark', 'data-fab-hide': '' },
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  private readonly scroll = inject(ScrollAnimationService);

  protected readonly site = SITE;
  protected readonly clinic = CLINIC;
  protected readonly doctor = DOCTOR;
  protected readonly nav = NAV;
  protected readonly identification = doctorIdentification();
  protected readonly year = new Date().getFullYear();

  protected go(event: MouseEvent, id: string): void {
    if (!this.scroll.isBrowser || !document.getElementById(id)) return;
    event.preventDefault();
    this.scroll.scrollToSection(id);
  }
}
