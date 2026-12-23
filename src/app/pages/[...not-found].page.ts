import { ChangeDetectionStrategy, Component } from '@angular/core';

import { NotFound } from '../shell/not-found';

@Component({
  selector: 'app-not-found-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotFound],
  template: `<app-not-found />`,
})
export default class NotFoundPage {}
