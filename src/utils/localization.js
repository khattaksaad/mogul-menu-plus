export function getLocalizedText(description, lang) {
    if (!description) return '';
    if (!description.includes('🇩🇪') && !description.includes('🇬🇧')) {
        return description.replace(/^Category:.*$/m, '').trim();
    }

    const targetFlag = lang === 'de' ? '🇩🇪' : '🇬🇧';
    const fallbackFlag = lang === 'de' ? '🇬🇧' : '🇩🇪';

    let extract = (flag) => {
        let index = description.indexOf(flag);
        if (index === -1) return null;
        let start = index + flag.length;
        // strip optional collon and space
        if (description[start] === ':') start++;
        if (description[start] === ' ') start++;

        let nextFlagIndex1 = description.indexOf('🇩🇪', start);
        let nextFlagIndex2 = description.indexOf('🇬🇧', start);

        let endCandidates = [nextFlagIndex1, nextFlagIndex2].filter(i => i !== -1);
        let end = endCandidates.length > 0 ? Math.min(...endCandidates) : description.length;

        const result = description.substring(start, end).trim();
        return result;
    };

    let result = extract(targetFlag);
    if (!result) result = extract(fallbackFlag);
    return result || description.replace(/^Category:.*$/m, '').trim();
}

export function getLocalizedCategory(categoryStr, lang) {
    if (!categoryStr || categoryStr === 'All' || categoryStr === 'Uncategorized') {
        if (categoryStr === 'All') return lang === 'de' ? 'Alle' : 'All';
        if (categoryStr === 'Uncategorized') return lang === 'de' ? 'Ohne Kategorie' : 'Uncategorized';
        return categoryStr;
    }
    const parts = categoryStr.split(' / ');
    if (parts.length >= 2) {
        return lang === 'de' ? parts[0].trim() : parts[1].trim();
    }
    return categoryStr;
}
