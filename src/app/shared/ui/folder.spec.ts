import { TestBed } from '@angular/core/testing';
import { Folder, visibleSheets } from './folder';

describe('Folder', () => {
    it('should show more sheets the more documents there are, up to four', () => {
        expect([0, 1, 3, 6, 12, 500].map(visibleSheets)).toEqual([0, 1, 2, 3, 4, 4]);
    });

    it('should draw one sheet of paper per visible sheet and none when empty', () => {
        const fixture = TestBed.createComponent(Folder);
        fixture.componentRef.setInput('tone', 'sky');
        fixture.componentRef.setInput('count', 6);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('.paper')).toHaveLength(3);

        fixture.componentRef.setInput('count', 0);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('.paper')).toHaveLength(0);
    });
});
