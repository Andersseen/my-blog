import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { VoltNativeButton } from '@voltui/components/quartz';
import { LmnArrowUpIcon } from 'lumen-icons/arrow-up';

import { injectAppI18n } from '../i18n/i18n';

/** Finger jitter and rubber-banding are not a change of direction. */
const JITTER = 4;

/** Shown past the first screen while the reader goes down; going up hides it. */
@Component({
  selector: 'app-back-to-top',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'back-to-top',
    '[class.back-to-top-shown]': 'shown()',
    '(window:scroll)': 'follow()',
  },
  imports: [VoltNativeButton, LmnArrowUpIcon],
  template: `
    <a
      voltButton
      size="icon"
      class="size-12 rounded-full"
      href="{{ i18n.path('/') }}#main-content"
      [attr.aria-label]="i18n.t('error.backToHome')"
      (click)="rise($event)"
    >
      <lmn-arrow-up [size]="20" />
    </a>
  `,
})
export class BackToTop {
  protected readonly i18n = injectAppI18n();
  protected readonly shown = signal(false);
  private last = 0;

  /** By hand: the router's own jump to an anchor stops short, at the edge of the content. */
  protected rise(event: Event): void {
    event.preventDefault();
    document.getElementById('main-content')?.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }

  protected follow(): void {
    const moved = scrollY - this.last;
    if (Math.abs(moved) < JITTER) return;
    this.last = scrollY;
    this.shown.set(moved > 0 && scrollY > innerHeight);
  }
}
