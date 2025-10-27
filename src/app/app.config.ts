import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideDatabase, getDatabase } from '@angular/fire/database';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
const firebaseConfig = {
  apiKey: "AIzaSyD71rMtqGjl7pMeEO4oHDyiXUW0cfZjhPE",
  authDomain: "borrar1-3dc6e.firebaseapp.com",
  databaseURL: "https://borrar1-3dc6e-default-rtdb.firebaseio.com",
  projectId: "borrar1-3dc6e",
  storageBucket: "borrar1-3dc6e.firebasestorage.app",
  messagingSenderId: "898988858197",
  appId: "1:898988858197:web:066c3ba74ab6af12e06ddc",
  measurementId: "G-6VRTDBZKTC"
};
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideDatabase(() => getDatabase()),
    provideAnimationsAsync(),
    providePrimeNG({
            theme: {
                preset: Aura
            }
        })
  ]
};
