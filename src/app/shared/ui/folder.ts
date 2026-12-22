import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Hojas que asoman de la carpeta: pocas, pero distinguen una vacía de una llena. */
export function visibleSheets(count: number): number {
    if (count <= 0) return 0;
    if (count === 1) return 1;
    if (count <= 4) return 2;
    if (count <= 10) return 3;
    return 4;
}

/** Carpeta de una colección. Asoman más hojas cuantos más documentos tiene; vacía, va a trazos. */
@Component({
    selector: 'app-folder',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block shrink-0', 'aria-hidden': 'true' },
    template: `
        <svg viewBox="0 0 48 44" class="size-full" fill="none">
            @for (sheet of sheets(); track sheet) {
                <rect
                    [attr.x]="5 + sheet * 1.5"
                    [attr.y]="13 - sheet * 4"
                    [attr.width]="38 - sheet * 3"
                    height="26"
                    rx="2"
                    class="fill-surface-container-high stroke-outline"
                />
            }
            @if (count() > 0) {
                <path
                    d="M1 21a3 3 0 0 1 3-3h13l3.5 3.5H44a3 3 0 0 1 3 3V40a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3Z"
                    class="fill-primary"
                />
            } @else {
                <path
                    d="M1 13a3 3 0 0 1 3-3h13l3.5 3.5H44a3 3 0 0 1 3 3V40a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3Z"
                    class="stroke-outline"
                    stroke-width="1.5"
                    stroke-dasharray="4 3"
                />
            }
        </svg>
    `,
})
export class Folder {
    readonly count = input.required<number>();

    /** De atrás hacia delante, para que cada hoja tape a la anterior. */
    protected readonly sheets = computed(() =>
        Array.from({ length: visibleSheets(this.count()) }, (_, i) => i).reverse(),
    );
}
