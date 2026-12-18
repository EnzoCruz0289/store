import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling  } from '@angular/router';
import { routes } from './app.routes';
import { LOCALE_ID } from '@angular/core';                    // nuevo
import { registerLocaleData } from '@angular/common';         // nuevo
import localeEsCo from '@angular/common/locales/es-CO';       // nuevo

registerLocaleData(localeEsCo);                               // nuevo

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideRouter(
  routes,
  withComponentInputBinding(),
  withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
),
     { provide: LOCALE_ID, useValue: 'es-CO' },                // nuevo
     
  ]
  
};
