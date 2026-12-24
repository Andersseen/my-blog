import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import type { Motif } from './models';

/** Line drawings of the topics, all on the same 200 by 120 sheet. They move while their card is open. */
@Component({
  selector: 'app-topic-motif',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'topic-motif', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 200 120" [attr.data-motif]="motif()">
      @switch (motif()) {
        @case ('interface') {
          <rect x="21" y="9" width="158" height="102" rx="12" />
          <path d="M21 31h158M33 20h.1M43 20h.1M53 20h.1" />
          <rect class="solid block-a" x="32" y="42" width="84" height="26" rx="5" />
          <rect class="block-b" x="124" y="42" width="44" height="26" rx="5" />
          <rect class="block-c" x="32" y="76" width="44" height="24" rx="5" />
          <rect class="solid block-d" x="84" y="76" width="84" height="24" rx="5" />
        }
        @case ('requests') {
          <rect x="9" y="42" width="36" height="36" rx="10" />
          <rect x="149" y="9" width="42" height="28" rx="8" />
          <rect x="149" y="46" width="42" height="28" rx="8" />
          <rect x="149" y="83" width="42" height="28" rx="8" />
          <path class="faint" d="M45 60C95 60 95 23 149 23M45 60h104M45 60c50 0 50 37 104 37" />
          <path class="request" pathLength="100" d="M45 60C95 60 95 23 149 23" />
          <path class="request late" pathLength="100" d="M45 60h104" />
          <path class="request later" pathLength="100" d="M45 60c50 0 50 37 104 37" />
        }
        @case ('pipeline') {
          <path
            class="faint thick"
            d="M100 60C82 32 68 20 50 20a40 40 0 0 0 0 80c18 0 32-12 50-40s32-40 50-40a40 40 0 0 1 0 80c-18 0-32-12-50-40Z"
          />
          <path
            class="thick loop"
            pathLength="100"
            d="M100 60C82 32 68 20 50 20a40 40 0 0 0 0 80c18 0 32-12 50-40s32-40 50-40a40 40 0 0 1 0 80c-18 0-32-12-50-40Z"
          />
        }
        @case ('rack') {
          <rect x="31" y="9" width="138" height="30" rx="8" />
          <rect x="31" y="45" width="138" height="30" rx="8" />
          <rect x="31" y="81" width="138" height="30" rx="8" />
          <path class="faint" d="M88 24h66M88 60h66M88 96h66" />
          <circle class="solid light" cx="48" cy="24" r="4" />
          <circle class="solid light late" cx="64" cy="24" r="4" />
          <circle class="solid light later" cx="48" cy="60" r="4" />
          <circle class="solid light" cx="64" cy="60" r="4" />
          <circle class="solid light late" cx="48" cy="96" r="4" />
          <circle class="solid light later" cx="64" cy="96" r="4" />
        }
        @case ('prompt') {
          <path d="M28 9h144a12 12 0 0 1 12 12v64a12 12 0 0 1-12 12H62l-22 14V97H28a12 12 0 0 1-12-12V21A12 12 0 0 1 28 9Z" />
          <path class="thick" d="m34 30 10 9-10 9" />
          <path class="thick typed" pathLength="100" d="M56 39h102" />
          <path class="thick typed late" pathLength="100" d="M34 60h108" />
          <path class="thick typed later" pathLength="100" d="M34 79h64" />
        }
        @case ('headlines') {
          <rect x="21" y="9" width="158" height="102" rx="12" />
          <!-- Its own window, so no headline shows outside the frame. -->
          <svg x="21" y="11" width="158" height="98">
            <g class="reel">
              <path class="solid" d="M13 13h40v28H13zM13 65h40v28H13zM13 117h40v28H13zM13 169h40v28H13zM13 221h40v28H13z" />
              <path class="thick" d="M65 19H143M65 71H127M65 123H143M65 175H143M65 227H127" />
              <path class="faint" d="M65 34H119M65 86H137M65 138H105M65 190H119M65 242H137" />
            </g>
          </svg>
        }
      }
    </svg>
  `,
})
export class TopicMotif {
  readonly motif = input.required<Motif>();
}
