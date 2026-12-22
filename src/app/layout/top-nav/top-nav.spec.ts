import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterModule } from '@angular/router';
import { TopNav } from './top-nav';
import { ThemeService } from '../../core/services/theme.service';

const DASHBOARD_URL = 'http://localhost:8000/api/dashboard';

describe('TopNav', () => {
    let httpTesting: HttpTestingController;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TopNav, RouterModule.forRoot([])],
            providers: [provideHttpClient(), provideHttpClientTesting()],
        }).compileComponents();
        httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => httpTesting.verify());

    function create(models: string[] | 'error' = ['google/gemma-4-26b-a4b', 'inkling-2-mini']) {
        const fixture = TestBed.createComponent(TopNav);
        fixture.detectChanges();
        const req = httpTesting.expectOne(DASHBOARD_URL);
        if (models === 'error') {
            req.error(new ProgressEvent('error'));
        } else {
            req.flush({
                stats: { total_documents: 0, total_collections: 0, models },
                recent_documents: [],
                recent_collections: [],
            });
        }
        fixture.detectChanges();
        return fixture;
    }

    it('should have nav items in order', () => {
        const fixture = create();
        const items = fixture.componentInstance['navItems']();
        expect(items.map((i) => i.label)).toEqual(['Inicio', 'Chat', 'Colecciones', 'OCR', 'Audio', 'Transcripción']);
    });

    it('should render one divider per section', () => {
        const fixture = create();
        const el: HTMLElement = fixture.nativeElement;
        expect(el.querySelectorAll('nav a')).toHaveLength(6);
        const tones = [...el.querySelectorAll<HTMLElement>('nav a')].map((a) => a.dataset['tone']);
        expect(new Set(tones).size).toBe(6);
    });

    it('should render the brand', () => {
        const fixture = create();
        expect(fixture.nativeElement.textContent).toContain('RAG Chat');
    });

    it('should show how many models LM Studio reports', () => {
        const fixture = create();
        expect(fixture.nativeElement.textContent).toContain('LM Studio · 2 modelos');
    });

    it('should warn when the backend sees no models', () => {
        const fixture = create([]);
        expect(fixture.nativeElement.textContent).toContain('LM Studio no responde');
    });

    it('should show the backend as offline and allow retrying', () => {
        const fixture = create('error');
        const el: HTMLElement = fixture.nativeElement;
        expect(el.textContent).toContain('Backend sin conexión');

        el.querySelector<HTMLButtonElement>('[aria-label="Volver a comprobar"]')!.click();
        httpTesting.expectOne(DASHBOARD_URL).flush({
            stats: { total_documents: 0, total_collections: 0, models: ['google/gemma-4-26b-a4b'] },
            recent_documents: [],
            recent_collections: [],
        });
        fixture.detectChanges();
        expect(el.textContent).toContain('LM Studio · 1 modelo');
    });

    it('should toggle the theme with the switch', () => {
        const theme = TestBed.inject(ThemeService);
        theme.set('light');
        const fixture = create();
        const toggle = fixture.nativeElement.querySelector('#theme-switch') as HTMLButtonElement;

        toggle.click();
        fixture.detectChanges();
        expect(theme.theme()).toBe('dark');
        expect(document.documentElement.dataset['theme']).toBe('dark');

        toggle.click();
        fixture.detectChanges();
        expect(theme.theme()).toBe('light');
    });

    it('should emit navigated when a link is clicked', () => {
        const fixture = create();
        const spy = vi.fn();
        fixture.componentInstance.navigated.subscribe(spy);
        fixture.nativeElement.querySelector('nav a').click();
        expect(spy).toHaveBeenCalled();
    });
});
