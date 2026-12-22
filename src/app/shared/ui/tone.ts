/** Colores de separador. Cada sección tiene el suyo y cada colección toma uno (ver styles.css). */
export type Tone = 'blue' | 'pink' | 'yellow' | 'green' | 'orange' | 'lilac' | 'sky';

/** Los que se reparten entre colecciones; el azul queda para Inicio. */
const COLLECTION_TONES: Tone[] = ['yellow', 'sky', 'pink', 'green', 'lilac', 'orange'];

/** Color de una colección. Sale del id, así que es siempre el mismo en toda la aplicación. */
export function collectionTone(id: number): Tone {
    return COLLECTION_TONES[Math.abs(id) % COLLECTION_TONES.length];
}
