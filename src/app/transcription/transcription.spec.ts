import { HttpEventType, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { TranscriptionListItem } from '../core/models/transcription.model';
import { TranscriptionPage } from './transcription';

const API = 'http://localhost:8000/api/transcriptions';

const base: TranscriptionListItem = {
    id: 1,
    filename: 'clase.mp4',
    size_bytes: 3 * 1024 ** 3,
    duration_seconds: 3725,
    language: 'es',
    status: 'done',
    progress: 100,
    error_message: null,
    created_at: '2026-01-10T10:00:00Z',
};

describe('TranscriptionPage', () => {
    let http: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [TranscriptionPage],
            providers: [provideHttpClient(), provideHttpClientTesting()],
        });
        http = TestBed.inject(HttpTestingController);
    });

    afterEach(() => http.verify());

    function create(items: TranscriptionListItem[]) {
        const fixture = TestBed.createComponent(TranscriptionPage);
        fixture.detectChanges();
        http.expectOne(API).flush(items);
        fixture.detectChanges();
        return fixture;
    }

    it('should offer the download only for finished items', () => {
        const el: HTMLElement = create([base, { ...base, id: 2, status: 'processing', progress: 42 }]).nativeElement;
        expect(el.textContent).toContain('3.00 GB');
        expect(el.textContent).toContain('1:02:05');
        expect(el.textContent).toContain('42 %');
        expect(el.textContent?.match(/Descargar \.md/g)).toHaveLength(1);
    });

    it('should send the raw file, report progress and refresh', () => {
        const fixture = create([]);
        const file = new File(['x'], 'mi vídeo.mp4');
        fixture.componentInstance.uploadFile(file);

        const req = http.expectOne((r) => r.method === 'POST' && r.url === API);
        expect(req.request.body).toBe(file);
        expect(req.request.params.get('filename')).toBe('mi vídeo.mp4');
        req.event({ type: HttpEventType.UploadProgress, loaded: 1, total: 4 });
        expect(fixture.componentInstance.uploadProgress()).toBe(25);

        req.flush({ ...base, status: 'pending' });
        expect(fixture.componentInstance.uploadProgress()).toBeNull();
        http.expectOne(API).flush([base]);
        expect(fixture.componentInstance.items()).toEqual([base]);
    });

    it('should reject unsupported formats without uploading', () => {
        create([]).componentInstance.uploadFile(new File(['x'], 'notas.pdf'));
        http.expectNone((r) => r.method === 'POST');
    });
});
