import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideChevronRight, LucideDynamicIcon } from '@lucide/angular';
import {
    NgpBreadcrumbItem,
    NgpBreadcrumbLink,
    NgpBreadcrumbList,
    NgpBreadcrumbPage,
    NgpBreadcrumbSeparator,
    NgpBreadcrumbs,
} from 'ng-primitives/breadcrumbs';
import type { Tone } from './tone';

export interface Crumb {
    label: string;
    link?: string | (string | number)[];
}

/**
 * Cabecera común de las pantallas, sobre el color de su separador: migas de pan, título, resumen y acciones.
 *
 * `bar` la reduce a una barra fija para las pantallas donde manda el contenido (chat, lector).
 * El resumen admite contenido propio con `[pageSubtitle]` y las acciones van en `[pageActions]`.
 */
@Component({
    selector: 'app-page-header',
    imports: [
        RouterLink,
        LucideDynamicIcon,
        NgpBreadcrumbs,
        NgpBreadcrumbList,
        NgpBreadcrumbItem,
        NgpBreadcrumbLink,
        NgpBreadcrumbPage,
        NgpBreadcrumbSeparator,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'band block shrink-0', '[attr.data-page-tone]': 'tone()' },
    template: `
        <div [class]="bar() ? BAR : FULL">
            <div class="flex flex-col min-w-0" [class]="bar() ? 'flex-1 basis-36 gap-0.5' : 'gap-3'">
                @if (crumbs().length) {
                    <nav ngpBreadcrumbs aria-label="Migas de pan">
                        <ol ngpBreadcrumbList class="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                            @for (crumb of crumbs(); track $index; let last = $last) {
                                <li ngpBreadcrumbItem class="flex items-center gap-1.5 min-w-0">
                                    @if (crumb.link) {
                                        <a
                                            ngpBreadcrumbLink
                                            [routerLink]="crumb.link"
                                            class="underline decoration-current/40 underline-offset-3 hover:decoration-current rounded outline-none focus-visible:outline-2"
                                            >{{ crumb.label }}</a
                                        >
                                    } @else {
                                        <span ngpBreadcrumbPage class="truncate max-w-xs">{{ crumb.label }}</span>
                                    }
                                </li>
                                @if (!last) {
                                    <li ngpBreadcrumbSeparator aria-hidden="true" class="flex">
                                        <svg [lucideIcon]="LucideChevronRight" class="size-3.5"></svg>
                                    </li>
                                }
                            }
                        </ol>
                    </nav>
                }
                <h1
                    class="font-display font-extrabold text-balance wrap-anywhere"
                    [class]="
                        bar()
                            ? 'text-2xl leading-tight tracking-[-0.02em] line-clamp-2'
                            : 'text-[clamp(2.75rem,7vw,6rem)] leading-[0.92] tracking-[-0.035em]'
                    "
                >
                    {{ title() }}
                </h1>
                <div
                    class="flex flex-wrap items-center gap-x-2 gap-y-1 max-w-prose text-pretty"
                    [class]="bar() ? 'text-sm max-sm:hidden' : 'text-lg'"
                >
                    <ng-content select="[pageSubtitle]">{{ subtitle() }}</ng-content>
                </div>
            </div>
            <div
                class="flex items-center gap-2"
                [class]="bar() ? 'shrink-0 max-w-full flex-wrap' : 'flex-wrap sm:shrink-0'"
            >
                <ng-content select="[pageActions]" />
            </div>
        </div>
    `,
})
export class PageHeader {
    protected readonly LucideChevronRight = LucideChevronRight;

    readonly title = input.required<string>();
    readonly subtitle = input<string>('');
    readonly crumbs = input<Crumb[]>([]);
    readonly bar = input(false, { transform: booleanAttribute });
    /** Color de la página: tiñe también la pestaña del menú y el fondo. */
    readonly tone = input.required<Tone>();

    protected readonly BAR =
        'flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-3 px-5 lg:px-8 py-3 min-h-20';
    protected readonly FULL =
        'mx-auto flex max-w-7xl flex-wrap lg:flex-nowrap items-end justify-between gap-x-10 gap-y-6 px-5 sm:px-10 pt-10 pb-8 lg:pt-14 lg:pb-10';
}
