import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Pantalla o lista sin contenido: qué falta y, si se proyectan, el botón para empezar y
 * el objeto que irá aquí (`[emptyArt]`), todavía en blanco.
 */
@Component({
    selector: 'app-empty-state',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'grid items-center gap-10 py-8 sm:py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-16',
    },
    template: `
        <div class="flex flex-col items-start gap-4">
            <h2
                class="font-display text-4xl sm:text-5xl font-extrabold leading-none tracking-[-0.03em] text-on-surface"
            >
                {{ title() }}
            </h2>
            <p class="max-w-prose text-lg text-on-surface-variant text-pretty">{{ text() }}</p>
            <div class="mt-3 empty:hidden"><ng-content /></div>
        </div>
        <div aria-hidden="true" class="max-w-88 empty:hidden max-md:order-first">
            <ng-content select="[emptyArt]" />
        </div>
    `,
})
export class EmptyState {
    readonly title = input.required<string>();
    readonly text = input('');
}
