import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideClientHydration, withEventReplay, withIncrementalHydration } from '@angular/platform-browser';

import { routes } from './app.routes';
import { IMAGE_PROVIDERS } from './core/images/image-loader';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })),
    // Hidratação incremental: seções abaixo da dobra hidratam ao entrar na tela (menos JS no início).
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
    ...IMAGE_PROVIDERS,
  ],
};
