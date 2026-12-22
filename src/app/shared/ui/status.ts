import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LucideCheck, LucideCircleAlert, LucideClock, LucideDynamicIcon, LucideLoader } from '@lucide/angular';

export type StatusKind = 'ok' | 'busy' | 'waiting' | 'error';

const ICONS = { ok: LucideCheck, busy: LucideLoader, waiting: LucideClock, error: LucideCircleAlert };

const COLORS: Record<StatusKind, string> = {
    ok: 'text-success',
    busy: 'text-primary',
    waiting: 'text-on-surface-variant',
    error: 'text-error',
};

/** Estado de un trabajo (indexar, OCR…): icono y texto del mismo color, sin caja. */
@Component({
    selector: 'app-status',
    imports: [LucideDynamicIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { '[class]': 'classes()' },
    template: `
        <svg
            [lucideIcon]="icon()"
            class="size-3.5 shrink-0"
            [class.animate-spin]="kind() === 'busy'"
            aria-hidden="true"
        ></svg>
        <span><ng-content /></span>
    `,
})
export class Status {
    readonly kind = input.required<StatusKind>();

    protected readonly icon = computed(() => ICONS[this.kind()]);
    protected readonly classes = computed(
        () => `inline-flex items-center gap-1.5 text-[0.8125rem] font-medium ${COLORS[this.kind()]}`,
    );
}
