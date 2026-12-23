import { DOCUMENT } from '@angular/common';
import { afterNextRender, inject, Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

/** Same key as the Astro site; the inline script in `index.html` reads it before first paint. */
const STORAGE_KEY = 'theme-cache';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly current = signal<Theme>('light');
  readonly theme = this.current.asReadonly();

  constructor() {
    afterNextRender(() =>
      this.current.set(this.root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'),
    );
  }

  toggle(): void {
    const next: Theme = this.current() === 'dark' ? 'light' : 'dark';
    this.current.set(next);
    this.root.setAttribute('data-theme', next);
    this.root.classList.toggle('dark', next === 'dark');
    this.root.style.colorScheme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage is blocked: the choice lasts until the page is closed.
    }
  }
}
