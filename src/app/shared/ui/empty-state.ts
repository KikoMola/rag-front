import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Pantalla o lista sin contenido: qué falta y, si se proyecta, el botón para empezar. */
@Component({
    selector: 'app-empty-state',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'flex flex-col items-start gap-5 rounded-xl border border-dashed border-outline px-6 py-10 sm:px-10 sm:py-14',
    },
    template: `
        <div class="flex flex-col gap-1.5">
            <h2 class="text-xl font-bold tracking-tight text-on-surface">{{ title() }}</h2>
            <p class="max-w-prose text-on-surface-variant text-pretty">{{ text() }}</p>
        </div>
        <ng-content />
    `,
})
export class EmptyState {
    readonly title = input.required<string>();
    readonly text = input('');
}
