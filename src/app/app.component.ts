import { ChangeDetectionStrategy, Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ScrollAnimationService } from './core/animations/scroll-animation.service';
import { FooterComponent } from './shared/footer/footer.component';
import { HeaderComponent } from './shared/header/header.component';
import { WhatsappFabComponent } from './shared/whatsapp-fab/whatsapp-fab.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent, WhatsappFabComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <app-header />
    <main id="conteudo" tabindex="-1">
      <router-outlet />
    </main>
    @defer (hydrate on viewport) {
      <app-footer />
    }
    @defer (hydrate on idle) {
      <app-whatsapp-fab />
    }
  `,
  styles: `
    :host {
      display: block;
    }
    main {
      display: block;
    }
  `,
})
export class AppComponent {
  constructor() {
    const animations = inject(ScrollAnimationService);
    // Inicia o smooth scroll e o runtime de animação só no browser.
    afterNextRender(() => {
      void animations.load();
    });
  }
}
