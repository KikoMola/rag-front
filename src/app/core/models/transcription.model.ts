export type TranscriptionStatus = 'pending' | 'processing' | 'done' | 'error';

export interface TranscriptionListItem {
    id: number;
    filename: string;
    size_bytes: number;
    duration_seconds: number | null;
    language: string | null;
    status: TranscriptionStatus;
    progress: number;
    error_message: string | null;
    created_at: string;
}

export interface Transcription extends TranscriptionListItem {
    markdown_content: string | null;
}
