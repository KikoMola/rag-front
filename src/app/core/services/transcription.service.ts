import { HttpClient, type HttpEvent } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { Transcription, TranscriptionListItem } from '../models/transcription.model';

const API_BASE = 'http://localhost:8000/api/transcriptions';

@Injectable({ providedIn: 'root' })
export class TranscriptionService {
    private readonly http = inject(HttpClient);

    list(): Observable<TranscriptionListItem[]> {
        return this.http.get<TranscriptionListItem[]>(API_BASE);
    }

    get(id: number): Observable<Transcription> {
        return this.http.get<Transcription>(`${API_BASE}/${id}`);
    }

    /** Envía el archivo tal cual (sin multipart) e informa del progreso de la subida. */
    upload(file: File): Observable<HttpEvent<TranscriptionListItem>> {
        return this.http.post<TranscriptionListItem>(API_BASE, file, {
            params: { filename: file.name },
            headers: { 'Content-Type': 'application/octet-stream' },
            reportProgress: true,
            observe: 'events',
        });
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${API_BASE}/${id}`);
    }
}
