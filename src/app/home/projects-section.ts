import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { LmnArrowUpRightIcon } from 'lumen-icons/arrow-up-right';

import { injectAppI18n } from '../i18n/i18n';
import { CodeDrape } from './code-drape';
import type { Localized, Project } from './models';

/**
 * Andrii's other projects: strips cut out of one cloth, the hero's. The one under the mouse or focus
 * opens and says what it is. Without a mouse, or on narrow screens, every strip is open.
 */
@Component({
  selector: 'app-projects-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LmnArrowUpRightIcon, CodeDrape],
  template: `
    <section class="projects">
      <div class="shell">
        <h2 class="text-4xl font-bold tracking-tight sm:text-5xl">{{ inLanguage(heading()) }}</h2>
        <div class="projects-cloth on-cover">
          <app-code-drape />
          <ul class="projects-strips">
            @for (project of projects(); track project.id; let index = $index) {
              <li
                class="project"
                [class.project-open]="index === open()"
                (pointerenter)="open.set(index)"
                (focusin)="open.set(index)"
              >
                <a class="project-link" target="_blank" rel="noopener" [href]="project.url">
                  <h3 class="project-name">{{ project.name }}</h3>
                  <p class="project-summary">{{ inLanguage(project.summary) }}</p>
                  <lmn-arrow-up-right class="project-arrow" [size]="24" />
                </a>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
})
export class ProjectsSection {
  readonly heading = input.required<Localized>();
  readonly projects = input.required<readonly Project[]>();
  protected readonly open = signal(0);
  private readonly i18n = injectAppI18n();

  protected inLanguage(text: Localized): string {
    return text[this.i18n.locale()] ?? text.es ?? '';
  }
}
