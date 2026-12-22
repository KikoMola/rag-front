import { HttpErrorResponse, HttpEventType } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
    LucideCopy,
    LucideDownload,
    LucideDynamicIcon,
    LucideLoader,
    LucideTrash2,
    LucideUpload,
    LucideX,
} from '@lucide/angular';
import {
    NgpDialog,
    NgpDialogDescription,
    NgpDialogOverlay,
    NgpDialogTitle,
    NgpDialogTrigger,
} from 'ng-primitives/dialog';
import { EMPTY, Subject, type Subscription, catchError, filter, interval, switchMap } from 'rxjs';
import type { TranscriptionListItem } from '../core/models/transcription.model';
import { TranscriptionService } from '../core/services/transcription.service';
import { AppButton } from '../shared/ui/button';
import { EmptyState } from '../shared/ui/empty-state';
import { PageHeader } from '../shared/ui/page-header';
import { Status } from '../shared/ui/status';
import { ToastService } from '../shared/ui/toast';

const POLL_INTERVAL_MS = 3000;
const ACCEPTED_EXTENSIONS = [
    '.mp4',
    '.mkv',
    '.mov',
    '.avi',
    '.webm',
    '.m4v',
    '.wmv',
    '.ts',
    '.mp3',
    '.wav',
    '.m4a',
    '.ogg',
    '.opus',
    '.flac',
    '.aac',
];

@Component({
    selector: 'app-transcription',
    imports: [
        LucideDynamicIcon,
        NgpDialog,
        NgpDialogDescription,
        NgpDialogOverlay,
        NgpDialogTitle,
        NgpDialogTrigger,
        AppButton,
        EmptyState,
        PageHeader,
        Status,
    ],
    templateUrl: './transcription.html',
    styleUrl: './transcription.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block min-h-full relative',
        '(dragover)': 'onDragOver($event)',
        '(dragleave)': 'onDragLeave($event)',
        '(drop)': 'onDrop($event)',
        '(window:beforeunload)': 'onBeforeUnload($event)',
    },
})
export class TranscriptionPage {
    protected readonly LucideCopy = LucideCopy;
    protected readonly LucideDownload = LucideDownload;
    protected readonly LucideLoader = LucideLoader;
    protected readonly LucideTrash2 = LucideTrash2;
    protected readonly LucideUpload = LucideUpload;
    protected readonly LucideX = LucideX;
    protected readonly accept = ACCEPTED_EXTENSIONS.join(',');

    private readonly service = inject(TranscriptionService);
    private readonly toast = inject(ToastService);
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

    readonly items = signal<TranscriptionListItem[]>([]);
    readonly loading = signal(true);
    readonly dragging = signal(false);
    /** Porcentaje de la subida en curso; null si no hay ninguna. */
    readonly uploadProgress = signal<number | null>(null);
    readonly pendingDelete = signal<TranscriptionListItem | null>(null);

    private readonly hasActiveJobs = computed(() =>
        this.items().some((i) => i.status === 'pending' || i.status === 'processing'),
    );
    private readonly refresh$ = new Subject<void>();
    private upload?: Subscription;

    constructor() {
        this.refresh$
            .pipe(
                switchMap(() =>
                    this.service.list().pipe(
                        catchError(() => {
                            if (this.loading()) this.toast.error('No se pudieron cargar las transcripciones.');
                            this.loading.set(false);
                            return EMPTY;
                        }),
                    ),
                ),
                takeUntilDestroyed(),
            )
            .subscribe((items) => {
                this.items.set(items);
                this.loading.set(false);
            });

        interval(POLL_INTERVAL_MS)
            .pipe(
                filter(() => this.hasActiveJobs()),
                takeUntilDestroyed(),
            )
            .subscribe(() => this.refresh$.next());

        this.refresh$.next();
    }

    triggerUpload(): void {
        this.fileInput()?.nativeElement.click();
    }

    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        if (file) this.uploadFile(file);
    }

    onDragOver(event: DragEvent): void {
        event.preventDefault();
        this.dragging.set(true);
    }

    onDragLeave(event: DragEvent): void {
        const next = event.relatedTarget as Node | null;
        if (next && this.host.nativeElement.contains(next)) return;
        this.dragging.set(false);
    }

    onDrop(event: DragEvent): void {
        event.preventDefault();
        this.dragging.set(false);
        const file = event.dataTransfer?.files?.[0];
        if (file) this.uploadFile(file);
    }

    /** Avisa antes de cerrar la pestaña con una subida a medias. */
    onBeforeUnload(event: BeforeUnloadEvent): void {
        if (this.uploadProgress() !== null) event.preventDefault();
    }

    uploadFile(file: File): void {
        if (this.uploadProgress() !== null) return;
        const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
        if (!ACCEPTED_EXTENSIONS.includes(extension)) {
            this.toast.error('Formato no soportado. Usa un vídeo (MP4, MKV, MOV…) o un audio (MP3, WAV…).');
            return;
        }
        this.uploadProgress.set(0);
        // No se cancela al cambiar de página: la subida termina en segundo plano
        this.upload = this.service.upload(file).subscribe({
            next: (event) => {
                if (event.type === HttpEventType.UploadProgress && event.total) {
                    this.uploadProgress.set(Math.round((event.loaded * 100) / event.total));
                } else if (event.type === HttpEventType.Response) {
                    this.uploadProgress.set(null);
                    this.toast.success('Archivo subido. La transcripción está en marcha.');
                    this.refresh$.next();
                }
            },
            error: (err: HttpErrorResponse) => {
                this.uploadProgress.set(null);
                const detail = err.error?.detail;
                this.toast.error(typeof detail === 'string' ? detail : 'No se pudo subir el archivo.');
            },
        });
    }

    cancelUpload(): void {
        this.upload?.unsubscribe();
        this.uploadProgress.set(null);
    }

    download(item: TranscriptionListItem): void {
        this.withMarkdown(item, (markdown) => {
            const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = item.filename.replace(/\.[^.]+$/, '') + '.md';
            a.click();
            URL.revokeObjectURL(url);
        });
    }

    copy(item: TranscriptionListItem): void {
        this.withMarkdown(item, (markdown) => {
            navigator.clipboard.writeText(markdown).then(
                () => this.toast.success('Texto copiado.'),
                () => this.toast.error('No se pudo copiar el texto.'),
            );
        });
    }

    confirmDelete(close: () => void): void {
        const item = this.pendingDelete();
        close();
        if (!item) return;
        this.service.delete(item.id).subscribe({
            next: () => this.items.update((items) => items.filter((i) => i.id !== item.id)),
            error: () => this.toast.error('No se pudo eliminar la transcripción.'),
        });
    }

    formatBytes(bytes: number): string {
        const mb = bytes / 1024 ** 2;
        return mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`;
    }

    /** Ancho de la tira respecto a la grabación más larga, con un mínimo para que quepa la duración. */
    protected filmWidth(item: TranscriptionListItem): number {
        const longest = Math.max(...this.items().map((i) => i.duration_seconds ?? 0));
        if (!longest || !item.duration_seconds) return 30;
        return Math.max(12, (item.duration_seconds / longest) * 100);
    }

    formatDuration(seconds: number): string {
        const total = Math.round(seconds);
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${Math.floor(total / 3600)}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
    }

    private withMarkdown(item: TranscriptionListItem, use: (markdown: string) => void): void {
        this.service.get(item.id).subscribe({
            next: (full) => full.markdown_content && use(full.markdown_content),
            error: () => this.toast.error('No se pudo obtener el texto.'),
        });
    }
}
