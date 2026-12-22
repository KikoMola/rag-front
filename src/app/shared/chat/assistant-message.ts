import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideBrain, LucideChevronDown, LucideDynamicIcon, LucideLoader } from '@lucide/angular';
import { NgpPopover, NgpPopoverTrigger } from 'ng-primitives/popover';
import { MarkdownPipe } from '../../core/pipes/markdown.pipe';
import type { Source } from '../../core/models/conversation.model';

/**
 * Respuesta del asistente: razonamiento plegable, texto en Markdown y fuentes
 * numeradas que abren, subrayado, el fragmento usado.
 * Las acciones del mensaje (copiar, bifurcar…) se proyectan con `[messageActions]`.
 */
@Component({
    selector: 'app-assistant-message',
    imports: [LucideDynamicIcon, MarkdownPipe, NgpPopover, NgpPopoverTrigger],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'flex flex-col items-start gap-4 w-full' },
    template: `
        @if (thinking()) {
            <div class="w-full">
                <button
                    type="button"
                    (click)="toggleThinking.emit()"
                    [attr.aria-expanded]="thinkingVisible()"
                    class="flex items-center gap-2 px-2 -ml-2 h-8 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-surface-tint"
                >
                    <svg [lucideIcon]="LucideBrain" class="size-4"></svg>
                    <span class="text-sm font-semibold">
                        @if (thinkingInProgress()) {
                            Analizando...
                        } @else {
                            Razonamiento
                        }
                    </span>
                    @if (thinkingSeconds() != null && !thinkingInProgress()) {
                        <span class="text-sm">{{ thinkingSeconds() }} s</span>
                    }
                    @if (thinkingInProgress()) {
                        <svg [lucideIcon]="LucideLoader" class="size-3.5 animate-spin"></svg>
                    } @else {
                        <svg
                            [lucideIcon]="LucideChevronDown"
                            class="size-3.5 transition-transform duration-200"
                            [class.rotate-180]="thinkingOpen()"
                        ></svg>
                    }
                </button>
                @if (thinkingVisible()) {
                    <div class="mt-2 border-l border-outline-variant pl-4 py-1">
                        <div class="prose prose-thinking" [innerHTML]="thinking() | markdown"></div>
                        @if (thinkingInProgress()) {
                            <span
                                class="inline-block w-1.5 h-4 bg-on-surface-variant animate-pulse ml-1 align-middle"
                            ></span>
                        }
                    </div>
                }
            </div>
        }

        @if (content() || !thinking()) {
            <div class="w-full text-on-surface">
                <div class="prose" [innerHTML]="content() | markdown"></div>
                @if (streaming()) {
                    <span class="inline-block w-1.5 h-5 bg-primary animate-pulse ml-0.5 align-middle"></span>
                }
            </div>
        }

        @if (sources().length) {
            <div class="w-full" aria-label="Fuentes consultadas" role="group">
                <p class="font-display text-xl font-extrabold text-on-surface mb-1.5">Fuentes</p>
                @for (source of sources(); track source.filename + source.chunk_index; let i = $index) {
                    <button
                        type="button"
                        [ngpPopoverTrigger]="sourcePopover"
                        [ngpPopoverTriggerDisabled]="sourcesInPane()"
                        (click)="sourceSelected.emit(i)"
                        [attr.aria-pressed]="sourcesInPane() ? activeSource() === i : null"
                        ngpPopoverTriggerPlacement="top-start"
                        class="group flex w-full items-center gap-2.5 px-2 -mx-2 min-h-10 rounded-md text-left text-[0.9375rem] hover:bg-page/25 data-[open]:bg-page/25 aria-pressed:bg-page/25 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-surface-tint"
                    >
                        <span class="source-number">{{ i + 1 }}</span>
                        <span class="shrink-0 max-w-[60%] truncate font-medium text-on-surface">{{
                            baseName(source.filename)
                        }}</span>
                        <span class="shrink-0 text-on-surface-variant">frag. {{ source.chunk_index }}</span>
                        <span class="flex-1 min-w-0 truncate text-on-surface-variant font-document max-sm:hidden">{{
                            source.excerpt
                        }}</span>
                    </button>
                    <ng-template #sourcePopover>
                        <div
                            ngpPopover
                            class="w-120 max-w-[calc(100vw-2rem)] rounded-lg bg-surface-container-lowest border border-outline-variant shadow-float"
                        >
                            <p class="flex items-baseline gap-2 px-5 pt-4 text-sm">
                                <span class="font-semibold text-on-surface truncate">{{ source.filename }}</span>
                                <span class="shrink-0 text-on-surface-variant">fragmento {{ source.chunk_index }}</span>
                            </p>
                            <p class="excerpt px-5 pt-2 pb-5 max-h-72 overflow-y-auto whitespace-pre-line">
                                <mark>{{ source.excerpt }}</mark>
                            </p>
                        </div>
                    </ng-template>
                }
            </div>
        }

        <div class="flex items-center gap-1">
            <span class="text-[0.8125rem] text-on-surface-variant mr-1">C.O.R.E. · {{ time() }}</span>
            <ng-content select="[messageActions]" />
        </div>
    `,
})
export class AssistantMessage {
    protected readonly LucideBrain = LucideBrain;
    protected readonly LucideChevronDown = LucideChevronDown;
    protected readonly LucideLoader = LucideLoader;

    readonly content = input('');
    readonly thinking = input<string | undefined>('');
    readonly thinkingSeconds = input<number | undefined>(undefined);
    readonly thinkingOpen = input(false);
    readonly streaming = input(false);
    readonly sources = input<Source[]>([]);
    readonly time = input('');
    /** Las fuentes se ven en un panel aparte (SourcePane) en vez de en una ventana emergente. */
    readonly sourcesInPane = input(false);
    readonly activeSource = input<number | null>(null);

    readonly toggleThinking = output<void>();
    readonly sourceSelected = output<number>();

    /** El modelo sigue pensando y aún no ha escrito la respuesta. */
    protected thinkingInProgress(): boolean {
        return this.streaming() && !this.content();
    }

    protected thinkingVisible(): boolean {
        return this.thinkingOpen() || this.thinkingInProgress();
    }

    protected baseName(filename: string): string {
        return filename.replace(/\.[^.]+$/, '');
    }
}
