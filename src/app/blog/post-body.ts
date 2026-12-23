import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ForgeRichTextComponent, type ForgeRichTextImageResolver } from '@forge-cms/angular';

import type { PostBlock, PostImage } from './models';

/** Renders the blocks of an article written in ForgeCMS. */
@Component({
  selector: 'app-post-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'article-body' },
  imports: [ForgeRichTextComponent],
  template: `
    @for (block of blocks(); track $index) {
      @if (block.kind === 'text') {
        <forge-rich-text [content]="block.content" [resolveImage]="resolveImage" />
      } @else {
        <figure class="code">
          @if (block.filename) {
            <figcaption>{{ block.filename }}</figcaption>
          }
          <pre tabindex="0"><code [innerHTML]="block.html"></code></pre>
        </figure>
      }
    }
  `,
})
export class PostBody {
  readonly blocks = input.required<readonly PostBlock[]>();
  readonly images = input<Record<string, PostImage>>({});

  protected readonly resolveImage: ForgeRichTextImageResolver = ({ id }) =>
    this.images()[id] ?? null;
}
