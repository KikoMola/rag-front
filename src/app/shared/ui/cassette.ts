import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';

const HUB = 13;
const FULL = 27;

/**
 * Casete de un audio. La cinta pasa de la bobina izquierda a la derecha según
 * `progress` (0-100): lo escuchado, o lo generado si aún se está grabando.
 * La etiqueta se proyecta con `[cassetteLabel]` y los controles van debajo.
 */
@Component({
    selector: 'app-cassette',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'flex flex-col gap-3 rounded-2xl p-3.5',
        'data-tone': 'orange',
        '[class.blank]': 'blank()',
    },
    template: `
        <div class="label">
            <ng-content select="[cassetteLabel]" />
        </div>
        <svg viewBox="0 0 280 64" class="window" aria-hidden="true">
            <rect width="280" height="64" rx="14" class="glass" />
            <path [attr.d]="tapePath()" class="tape-line" />
            <circle cx="72" cy="32" [attr.r]="left()" class="tape" />
            <circle cx="208" cy="32" [attr.r]="right()" class="tape" />
            @for (x of [72, 208]; track x) {
                <g class="hub" [class.spin]="spinning()" [style.transform-origin]="x + 'px 32px'">
                    <circle [attr.cx]="x" cy="32" r="11" class="hub-face" />
                    @for (angle of [0, 60, 120]; track angle) {
                        <rect
                            [attr.x]="x - 1.75"
                            y="22"
                            width="3.5"
                            height="20"
                            class="tooth"
                            [attr.transform]="'rotate(' + angle + ' ' + x + ' 32)'"
                        />
                    }
                    <circle [attr.cx]="x" cy="32" r="5.5" class="hub-face" />
                </g>
            }
        </svg>
        <ng-content />
    `,
    styles: `
        :host {
            background: var(--tone);
            color: var(--on-tone);
        }

        :host(.blank) {
            background: transparent;
            box-shadow: inset 0 0 0 1.5px var(--color-outline);
            color: var(--color-on-surface);
        }

        .label {
            padding: 0.875rem 1rem 1rem;
            border-radius: 0.5rem;
            background: var(--color-surface-container-lowest);
            color: var(--color-on-surface);
            border-bottom: 0.375rem solid var(--tone-ink);
        }

        :host(.blank) .label {
            border-bottom-color: var(--color-outline-variant);
        }

        .window {
            display: block;
            width: 100%;
        }

        .glass {
            fill: var(--tone-ink);
        }

        .tape {
            fill: #6b4a3a;
        }

        .tape-line {
            fill: none;
            stroke: #6b4a3a;
            stroke-width: 2;
        }

        .hub-face {
            fill: #f5f6fb;
        }

        .tooth {
            fill: var(--tone-ink);
        }

        .spin {
            animation: reel 2.6s linear infinite;
        }

        @keyframes reel {
            to {
                transform: rotate(-360deg);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .spin {
                animation: none;
            }
        }
    `,
})
export class Cassette {
    readonly progress = input(0);
    readonly spinning = input(false, { transform: booleanAttribute });
    /** Todavía sin grabar o fallido: solo la carcasa. */
    readonly blank = input(false, { transform: booleanAttribute });

    private readonly ratio = computed(() => Math.min(100, Math.max(0, this.progress())) / 100);
    protected readonly left = computed(() => this.radius(1 - this.ratio()));
    protected readonly right = computed(() => this.radius(this.ratio()));
    protected readonly tapePath = computed(() => `M72 ${32 + this.left() - 1}L208 ${32 + this.right() - 1}`);

    /** El área de cinta es proporcional a lo que queda en la bobina, como en una de verdad. */
    private radius(amount: number): number {
        return Math.sqrt(HUB ** 2 + amount * (FULL ** 2 - HUB ** 2));
    }
}
