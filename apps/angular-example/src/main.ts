import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app.js';

bootstrapApplication(App, { providers: [provideZonelessChangeDetection()] }).catch(
    (error: unknown) => {
        // Bootstrap failures leave a blank page; surface them in the console.
        console.error(error);
    },
);
