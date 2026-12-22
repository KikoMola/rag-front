import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
import type { Tone } from './tone';

/** Hojas que asoman de la carpeta: pocas, pero distinguen una vacía de una llena. */
export function visibleSheets(count: number): number {
    if (count <= 0) return 0;
    if (count === 1) return 1;
    if (count <= 4) return 2;
    if (count <= 10) return 3;
    return 4;
}

/** Inclinación, desplazamiento y altura de cada hoja, de atrás hacia delante. */
const SHEETS = [
    { rotate: 2.2, left: 9, top: 0 },
    { rotate: -1.8, left: 5, top: 0.7 },
    { rotate: 1.1, left: 11, top: 1.5 },
    { rotate: -0.7, left: 6, top: 2.2 },
];

/**
 * Carpeta de una colección, con su color. Asoman más hojas cuantos más documentos
 * tiene; vacía, va a trazos. Lo que se proyecte se escribe en la tapa.
 *
 * `icon` la reduce a un dibujo pequeño para listas.
 */
@Component({
    selector: 'app-folder',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[attr.data-tone]': 'tone()',
        '[class]': "icon() ? 'icon' : 'full'",
        '[class.empty]': 'count() <= 0',
        '[attr.aria-hidden]': "icon() ? 'true' : null",
    },
    template: `
        <span class="back" aria-hidden="true"></span>
        @for (sheet of sheets(); track $index) {
            <span
                class="paper"
                aria-hidden="true"
                [style.--rotate]="sheet.rotate + 'deg'"
                [style.--left]="sheet.left + '%'"
                [style.--top]="sheet.top"
                [style.--lift]="sheets().length - $index"
            ></span>
        }
        <div class="front"><ng-content /></div>
    `,
    styleUrl: './folder.css',
})
export class Folder {
    readonly count = input.required<number>();
    readonly tone = input.required<Tone>();
    readonly icon = input(false, { transform: booleanAttribute });

    protected readonly sheets = computed(() => {
        const visible = visibleSheets(this.count());
        return visible ? SHEETS.slice(-visible) : [];
    });
}
