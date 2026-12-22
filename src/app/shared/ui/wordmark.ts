import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Nombre de la aplicación, con «RAG» pasado por el subrayador. */
@Component({
    selector: 'app-wordmark',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'inline-block text-xl font-extrabold tracking-tight text-on-surface whitespace-nowrap' },
    template: `<span class="stroke">RAG</span> Chat`,
    styles: `
        .stroke {
            position: relative;
            isolation: isolate;
            padding-inline: 0.22em;
            margin-left: -0.05em;
            color: var(--color-on-mark);
        }

        .stroke::before {
            content: '';
            position: absolute;
            inset: 0.12em 0 0.06em;
            z-index: -1;
            background: var(--color-mark);
            clip-path: polygon(0 14%, 97% 0, 100% 84%, 3% 100%);
        }
    `,
})
export class Wordmark {}
