import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { EyeRevealDirective } from '../../core/animations/eye-reveal.directive';
import { ParallaxDirective } from '../../core/animations/parallax.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { CLINIC, DOCTOR, DOCTOR_SECTION, doctorIdentification } from '../../core/data/site-content';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * A médica. O retrato é revelado por uma pálpebra que se abre com o scroll
 * (seção "arch" do clone → appEyeReveal scrub) e tem parallax interno.
 */
@Component({
  selector: 'app-doctor',
  imports: [
    NgOptimizedImage,
    BgShiftDirective,
    EyeRevealDirective,
    ParallaxDirective,
    RevealDirective,
    SplitTextDirective,
    WhatsappButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './doctor.component.html',
  styleUrl: './doctor.component.scss',
})
export class DoctorComponent {
  protected readonly doctor = DOCTOR;
  protected readonly clinic = CLINIC;
  protected readonly content = DOCTOR_SECTION;
  protected readonly identification = doctorIdentification();
}
