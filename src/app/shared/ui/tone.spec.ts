import { collectionTone } from './tone';

describe('collectionTone', () => {
    it('should always give the same tone to a collection', () => {
        expect(collectionTone(7)).toBe(collectionTone(7));
    });

    it('should give different tones to consecutive collections', () => {
        const tones = [1, 2, 3, 4, 5, 6].map(collectionTone);
        expect(new Set(tones).size).toBe(6);
    });
});
