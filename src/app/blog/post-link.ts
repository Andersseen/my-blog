import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { injectAppI18n } from '../i18n/i18n';
import type { PostSummary } from './models';

/** A link that covers its content: in-app for our articles, a new tab for Medium's. */
@Component({
  selector: 'app-post-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  imports: [NgTemplateOutlet, RouterLink],
  template: `
    @if (post().external) {
      <a [href]="post().href" target="_blank" rel="noopener" class="post-link">
        <ng-container [ngTemplateOutlet]="content" />
      </a>
    } @else {
      <a [routerLink]="i18n.path(post().href)" class="post-link">
        <ng-container [ngTemplateOutlet]="content" />
      </a>
    }
    <ng-template #content><ng-content /></ng-template>
  `,
})
export class PostLink {
  readonly post = input.required<PostSummary>();
  protected readonly i18n = injectAppI18n();
}
