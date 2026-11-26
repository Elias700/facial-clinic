import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { ScrollAnimationService } from '../../core/animations/scroll-animation.service';
import { DOCTOR, HERO, SITE } from '../../core/data/site-content';
import { IconComponent } from '../../shared/icon/icon.component';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

interface SloganWord {
  chars: { c: string; i: number }[];
  italic: boolean;
}

/**
 * Hero. A revelação em amêndoa (appEyeReveal "enter"), o desenho da pálpebra e o
 * split do slogan rodam em CSS desde o primeiro paint (styles.scss → "Hero"),
 * para não depender do bundle JS e não atrasar o LCP. O slogan já sai dividido
 * em letras do prerender.
 */
@Component({
  selector: 'app-hero',
  imports: [NgOptimizedImage, WhatsappButtonComponent, IconComponent, BgShiftDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent {
  private readonly scroll = inject(ScrollAnimationService);
  protected readonly hero = HERO;
  protected readonly site = SITE;
  protected readonly doctor = DOCTOR;
  protected readonly slogan = splitSlogan(SITE.slogan, 'olhar');

  protected go(event: MouseEvent, id: string): void {
    if (!this.scroll.isBrowser) return;
    event.preventDefault();
    this.scroll.scrollToSection(id);
  }
}

function splitSlogan(text: string, italicWord: string): SloganWord[] {
  let i = 0;
  return text.split(' ').map((word) => ({
    italic: word === italicWord,
    chars: [...word].map((c) => ({ c, i: i++ })),
  }));
}
