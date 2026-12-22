import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import type { Source } from '../../core/models/conversation.model';

/** Renglones que rodean al fragmento: sitúan la cita en mitad de una página. */
const LINES_BEFORE = ['100%', '94%', '61%'];
const LINES_AFTER = ['97%', '100%', '89%', '100%', '46%'];

/**
 * La página de donde sale la respuesta: una hoja por fragmento citado, con su
 * pestaña numerada, y el texto que usó el modelo subrayado.
 */
@Component({
    selector: 'app-source-pane',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'flex flex-col min-h-0', role: 'region', 'aria-label': 'Fragmento citado' },
    template: `
        @if (current(); as source) {
            <div class="flex shrink-0 items-end pl-4" role="group" aria-label="Fuentes de la respuesta">
                @for (item of sources(); track item.filename + item.chunk_index; let i = $index) {
                    <button
                        type="button"
                        class="number tab-shape"
                        (click)="active.set(i)"
                        [attr.aria-pressed]="i === index()"
                        [attr.aria-label]="'Fuente ' + (i + 1) + ', ' + item.filename"
                    >
                        {{ i + 1 }}
                    </button>
                }
            </div>
            <div class="pages relative min-h-0 flex-1">
                @if (sources().length > 1) {
                    <span class="under sheet" aria-hidden="true"></span>
                }
                @for (key of [index()]; track key) {
                    <article class="top sheet relative h-full overflow-y-auto px-8 py-8" tabindex="0">
                        <h2 class="text-lg font-bold leading-snug wrap-anywhere">{{ source.filename }}</h2>
                        <p class="mb-7 text-sm text-on-surface-variant">Fragmento {{ source.chunk_index }}</p>
                        @for (width of LINES_BEFORE; track $index) {
                            <span class="line" [style.width]="width" aria-hidden="true"></span>
                        }
                        <p class="excerpt my-5 text-[1.1875rem] whitespace-pre-line">
                            <mark>{{ source.excerpt }}</mark>
                        </p>
                        @for (width of LINES_AFTER; track $index) {
                            <span class="line" [style.width]="width" aria-hidden="true"></span>
                        }
                    </article>
                }
            </div>
        } @else {
            <div class="flex flex-1 flex-col justify-end rounded-md border-2 border-dashed border-outline p-8">
                <p class="font-display text-[1.75rem] font-extrabold leading-[1.05] tracking-[-0.02em] text-balance">
                    Aquí se abre la página de donde sale cada respuesta
                </p>
                <p class="mt-3 text-on-surface-variant text-pretty">
                    Con el fragmento subrayado, para que lo compruebes sin salir del chat.
                </p>
            </div>
        }
    `,
    styles: `
        .number {
            --tab-color: color-mix(in oklab, var(--color-page) 75%, var(--tone-ink));
            width: 3.5rem;
            height: 2.25rem;
            margin-left: -0.375rem;
            padding-top: 0.375rem;
            color: var(--color-on-page);
            font-family: var(--font-display);
            font-size: 1.125rem;
            font-weight: 800;
            cursor: pointer;
            outline: none;
        }

        .number[aria-pressed='true'] {
            --tab-color: var(--color-page);
            z-index: 1;
            height: 2.75rem;
        }

        .number:focus-visible {
            text-decoration: underline;
            text-decoration-thickness: 3px;
        }

        .top {
            border-top: 0.375rem solid var(--color-page);
            outline: none;
            animation: turn 260ms cubic-bezier(0.2, 0.9, 0.3, 1);
        }

        .top:focus-visible {
            outline: 2px solid var(--color-surface-tint);
            outline-offset: 2px;
        }

        .under {
            position: absolute;
            inset: 0.5rem 0 0;
            transform: rotate(1.6deg);
            transform-origin: bottom left;
        }

        .line {
            display: block;
            height: 0.4375rem;
            margin-block: 0.8125rem;
            border-radius: 1px;
            background: var(--color-surface-container-high);
        }

        @keyframes turn {
            from {
                opacity: 0;
                transform: rotate(1.6deg) translateY(0.5rem);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .top {
                animation: none;
            }
        }
    `,
})
export class SourcePane {
    protected readonly LINES_BEFORE = LINES_BEFORE;
    protected readonly LINES_AFTER = LINES_AFTER;

    readonly sources = input<Source[]>([]);
    readonly active = model(0);

    protected readonly index = computed(() => Math.min(this.active(), Math.max(0, this.sources().length - 1)));
    protected readonly current = computed<Source | null>(() => this.sources()[this.index()] ?? null);
}
