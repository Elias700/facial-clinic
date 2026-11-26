import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { EyeRevealDirective } from '../../core/animations/eye-reveal.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { ContactService } from '../../core/contact/contact.service';
import { CLINIC, CONTACT_FORM, CONTACT_SECTION, SITE } from '../../core/data/site-content';
import { IconComponent } from '../../shared/icon/icon.component';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

type FormState = 'idle' | 'sending' | 'sent' | 'whatsapp' | 'error';

/**
 * Contato / agendamento. A imagem de abertura "fecha" numa amêndoa com o scroll
 * (rodapé do clone: clip-path que se recolhe). CTA grande de WhatsApp e um
 * formulário curto opcional (nome, telefone, melhor horário, consentimento LGPD).
 */
@Component({
  selector: 'app-contact',
  imports: [
    NgOptimizedImage,
    ReactiveFormsModule,
    RouterLink,
    BgShiftDirective,
    EyeRevealDirective,
    RevealDirective,
    SplitTextDirective,
    IconComponent,
    WhatsappButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
})
export class ContactComponent {
  private readonly contact = inject(ContactService);
  protected readonly content = CONTACT_SECTION;
  protected readonly site = SITE;
  protected readonly clinic = CLINIC;
  protected readonly bestTimes = CONTACT_FORM.bestTimes;

  protected readonly state = signal<FormState>('idle');
  protected readonly whatsappUrl = signal<string | null>(null);
  protected readonly submitted = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    phone: ['', [Validators.required, Validators.pattern(/^[\d\s()+-]{10,20}$/)]],
    bestTime: ['', Validators.required],
    consent: [false, Validators.requiredTrue],
  });

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  protected async submit(): Promise<void> {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      const firstInvalid = document.querySelector<HTMLElement>('.contact-form [aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }
    this.state.set('sending');
    const value = this.form.getRawValue();
    const result = await this.contact.send(value);
    if (result.status === 'sent') {
      this.state.set('sent');
      this.form.reset();
      this.submitted.set(false);
    } else if (result.status === 'whatsapp') {
      this.whatsappUrl.set(result.url);
      this.state.set('whatsapp');
      window.open(result.url, '_blank', 'noopener');
    } else {
      this.state.set('error');
    }
  }
}
