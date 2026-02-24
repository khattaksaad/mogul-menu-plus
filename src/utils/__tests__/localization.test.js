import { getLocalizedText, getLocalizedCategory } from '../localization';

describe('localization utils', () => {
    describe('getLocalizedText', () => {
        it('should return empty string if no description matches', () => {
            expect(getLocalizedText('', 'en')).toBe('');
            expect(getLocalizedText(null, 'de')).toBe('');
        });

        it('should return original string stripped of Category if no flags are present', () => {
            const desc = 'Category: TestCategory\n\nThis is a generic description.';
            expect(getLocalizedText(desc, 'en')).toBe('This is a generic description.');
        });

        it('should extract correct language based on flag priority', () => {
            const desc = '🇩🇪: Hallo Welt\n🇬🇧: Hello World';
            expect(getLocalizedText(desc, 'de')).toBe('Hallo Welt');
            expect(getLocalizedText(desc, 'en')).toBe('Hello World');
        });

        it('should fallback to other language if target flag is missing', () => {
            const desc = '🇩🇪: Hallo Welt';
            expect(getLocalizedText(desc, 'en')).toBe('Hallo Welt');
        });
    });

    describe('getLocalizedCategory', () => {
        it('should translate core system categories', () => {
            expect(getLocalizedCategory('All', 'de')).toBe('Alle');
            expect(getLocalizedCategory('All', 'en')).toBe('All');
            expect(getLocalizedCategory('Uncategorized', 'de')).toBe('Ohne Kategorie');
            expect(getLocalizedCategory('Uncategorized', 'en')).toBe('Uncategorized');
        });

        it('should parse and return custom split categories', () => {
            expect(getLocalizedCategory('Vorspeisen / Starters', 'de')).toBe('Vorspeisen');
            expect(getLocalizedCategory('Vorspeisen / Starters', 'en')).toBe('Starters');
        });

        it('should return raw category if no delimiter is present', () => {
            expect(getLocalizedCategory('Custom Category', 'de')).toBe('Custom Category');
        });
    });
});
