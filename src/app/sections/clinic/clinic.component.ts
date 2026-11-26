import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { DrawSvgDirective } from '../../core/animations/draw-svg.directive';
import { ImageMaskDirective } from '../../core/animations/image-mask.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { CLINIC, CLINIC_PHOTOS, CLINIC_SECTION } from '../../core/data/site-content';
import { IconComponent } from '../../shared/icon/icon.component';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * A clínica. Fotos do ambiente com máscara (`animateSlide` do clone) quando
 * existirem; mapa com carregamento lazy (@defer on viewport) só com endereço real.
 */
@Component({
  selector: 'app-clinic',
  imports: [
    NgOptimizedImage,
    BgShiftDirective,
    DrawSvgDirective,
    ImageMaskDirective,
    RevealDirective,
    SplitTextDirective,
    IconComponent,
    WhatsappButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './clinic.component.html',
  styleUrl: './clinic.component.scss',
})
export class ClinicComponent {
  protected readonly clinic = CLINIC;
  protected readonly content = CLINIC_SECTION;
  protected readonly photos = CLINIC_PHOTOS;
  // URL vem só de site-content.ts (configuração do projeto), nunca do usuário.
  protected readonly mapUrl = CLINIC.mapEmbedUrl
    ? inject(DomSanitizer).bypassSecurityTrustResourceUrl(CLINIC.mapEmbedUrl)
    : null;
}
