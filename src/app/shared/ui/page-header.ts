import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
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

export interface Crumb {
    label: string;
    link?: string | (string | number)[];
}

/**
 * Cabecera común de las pantallas: migas de pan, título, resumen y acciones.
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
    host: { '[class]': 'hostClass()' },
    template: `
        <div class="flex flex-col min-w-0" [class]="bar() ? 'gap-0.5' : 'gap-1.5'">
            @if (crumbs().length) {
                <nav ngpBreadcrumbs aria-label="Migas de pan" [class.mb-1]="!bar()">
                    <ol ngpBreadcrumbList class="flex flex-wrap items-center gap-1.5 text-sm text-on-surface-variant">
                        @for (crumb of crumbs(); track $index; let last = $last) {
                            <li ngpBreadcrumbItem class="flex items-center gap-1.5 min-w-0">
                                @if (crumb.link) {
                                    <a
                                        ngpBreadcrumbLink
                                        [routerLink]="crumb.link"
                                        class="hover:text-primary transition-colors rounded outline-none focus-visible:outline-2 focus-visible:outline-surface-tint"
                                        >{{ crumb.label }}</a
                                    >
                                } @else {
                                    <span ngpBreadcrumbPage class="text-on-surface font-medium truncate max-w-xs">{{
                                        crumb.label
                                    }}</span>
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
                class="font-bold tracking-tight text-on-surface text-balance wrap-anywhere"
                [class]="bar() ? 'text-lg leading-snug line-clamp-2' : 'text-3xl sm:text-4xl leading-tight'"
            >
                {{ title() }}
            </h1>
            <div
                class="text-on-surface-variant flex flex-wrap items-center gap-x-2 gap-y-1 max-w-prose text-pretty"
                [class]="bar() ? 'text-sm max-sm:hidden' : ''"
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
    `,
})
export class PageHeader {
    protected readonly LucideChevronRight = LucideChevronRight;

    readonly title = input.required<string>();
    readonly subtitle = input<string>('');
    readonly crumbs = input<Crumb[]>([]);
    readonly bar = input(false, { transform: booleanAttribute });

    protected readonly hostClass = computed(() =>
        this.bar()
            ? 'flex shrink-0 items-center justify-between gap-x-4 px-5 lg:px-8 py-3 min-h-16 border-b border-outline-variant'
            : 'flex flex-wrap sm:flex-nowrap items-end justify-between gap-x-8 gap-y-4',
    );
}
