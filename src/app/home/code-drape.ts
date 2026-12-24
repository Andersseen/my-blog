import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';

import { ThemeService } from '../theme/theme.service';
import { createDrape, type Drape } from './drape-renderer';

/**
 * A cloth of code characters with folds of light running through it. Decorative: hidden from assistive technology,
 * a still picture with reduced motion, and nothing at all where WebGL 2 is missing.
 */
@Component({
  selector: 'app-code-drape',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'code-drape', 'aria-hidden': 'true' },
  template: `<canvas #canvas></canvas>`,
})
export class CodeDrape {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService).theme;
  private drape: Drape | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      const drape = createDrape(canvas);
      if (!drape) return;
      this.drape = drape;

      const stillness = matchMedia('(prefers-reduced-motion: reduce)');
      let visible = false;
      const update = () => drape.run(visible && !document.hidden && !stillness.matches);

      const resize = new ResizeObserver(() => drape.resize());
      const sight = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
      });
      const point = (event: PointerEvent) => {
        if (event.pointerType === 'mouse') drape.point(event.clientX, event.clientY);
      };

      resize.observe(canvas);
      sight.observe(canvas);
      stillness.addEventListener('change', update);
      document.addEventListener('visibilitychange', update);
      addEventListener('pointermove', point, { passive: true });

      destroyRef.onDestroy(() => {
        resize.disconnect();
        sight.disconnect();
        stillness.removeEventListener('change', update);
        document.removeEventListener('visibilitychange', update);
        removeEventListener('pointermove', point);
        drape.destroy();
      });
    });

    effect(() => {
      this.theme();
      this.drape?.recolor();
    });
  }
}
