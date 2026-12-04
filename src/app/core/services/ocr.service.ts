import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { OcrDocument, OcrDocumentListItem } from '../models/ocr-document.model';

const API_BASE = 'http://localhost:8000/api/ocr';

/**
 * Motor de OCR: `docling` (texto fiel, tablas) o `vision` (modelo con visión,
 * mejor para fotos o letra a mano). Sin indicarlo, el backend usa su configuración.
 */
export type OcrEngine = 'docling' | 'vision';

@Injectable({ providedIn: 'root' })
export class OcrService {
    private readonly http = inject(HttpClient);

    getDocuments(): Observable<OcrDocumentListItem[]> {
        return this.http.get<OcrDocumentListItem[]>(`${API_BASE}/documents`);
    }

    getDocument(id: number): Observable<OcrDocument> {
        return this.http.get<OcrDocument>(`${API_BASE}/documents/${id}`);
    }

    uploadDocument(file: File, engine?: OcrEngine): Observable<OcrDocumentListItem> {
        const formData = new FormData();
        formData.append('file', file);
        const options = engine ? { params: { engine } } : {};
        return this.http.post<OcrDocumentListItem>(`${API_BASE}/documents`, formData, options);
    }

    deleteDocument(id: number): Observable<void> {
        return this.http.delete<void>(`${API_BASE}/documents/${id}`);
    }
}
