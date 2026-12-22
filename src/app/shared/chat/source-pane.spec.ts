import { TestBed } from '@angular/core/testing';
import { SourcePane } from './source-pane';

const SOURCES = [
    { filename: 'Cap 12.pdf', chunk_index: 3, excerpt: 'Primer fragmento' },
    { filename: 'Apuntes.md', chunk_index: 9, excerpt: 'Segundo fragmento' },
];

describe('SourcePane', () => {
    function create(sources = SOURCES) {
        const fixture = TestBed.createComponent(SourcePane);
        fixture.componentRef.setInput('sources', sources);
        fixture.detectChanges();
        return fixture;
    }

    it('should highlight the excerpt of the active source', () => {
        const el: HTMLElement = create().nativeElement;
        expect(el.querySelector('mark')?.textContent).toBe('Primer fragmento');
        expect(el.textContent).toContain('Fragmento 3');
    });

    it('should turn to another source from its tab', () => {
        const fixture = create();
        fixture.nativeElement.querySelector('[aria-label="Fuente 2, Apuntes.md"]').click();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('mark').textContent).toBe('Segundo fragmento');
        expect(fixture.componentInstance.active()).toBe(1);
    });

    it('should fall back to the last source when the active one no longer exists', () => {
        const fixture = create();
        fixture.componentInstance.active.set(1);
        fixture.componentRef.setInput('sources', [SOURCES[0]]);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('mark').textContent).toBe('Primer fragmento');
    });

    it('should explain itself before there are sources', () => {
        expect(create([]).nativeElement.textContent).toContain('de donde sale cada respuesta');
    });
});
