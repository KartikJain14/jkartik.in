const PORTFOLIO_ORIGIN = 'https://jkartik.in';
const SEARCH_PATH = '/.well-known/search';
export const SEARCH_QUERY_MAX_LENGTH = 200;

export function agentSearchMetadata(origin = PORTFOLIO_ORIGIN) {
  return {
    endpoint: `${new URL(SEARCH_PATH, origin).href}?q={query}`,
    instructions: 'Search Kartik Jain’s public portfolio, projects, and writing by keyword. Results are returned in Markdown.',
    method: 'GET',
    documentation: new URL('/.well-known/search-docs.md', origin).href,
  };
}

const popularPages = ['/', '/hire/', '/projects/', '/blog/', '/research/', '/resume/'];
const stopWords = new Set('a an and about are as at be by can did do for from how i in is it me of on or s that the this to was what when where which who with you'.split(' '));

function words(value) {
  return value.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase().match(/[\p{Letter}\p{Number}]+/gu) ?? [];
}

export function searchPortfolio(pages, query = '') {
  const keywords = [...new Set(words(query).filter((word) => !stopWords.has(word)))];
  const mentionsOwner = keywords.length > 2 && /\bkartik jain\b/i.test(query);
  const terms = mentionsOwner ? keywords.filter((word) => word !== 'kartik' && word !== 'jain') : keywords;
  const results = new Map(pages.map(({ path, title, description }) => [path, {
    title,
    url: new URL(path, PORTFOLIO_ORIGIN).href,
    description,
  }]));

  if (!query.trim()) return popularPages.map((path) => results.get(path)).filter(Boolean);
  if (terms.length === 0) return [];

  const phrase = terms.join(' ');
  return pages.map((page) => {
    const title = words(page.title);
    const path = words(decodeURIComponent(page.path));
    const description = words(page.description);
    const content = new Set(words(page.text));
    let score = 0;
    let matches = 0;
    for (const term of terms) {
      const weight = Number(title.includes(term)) * 12
        + Number(path.includes(term)) * 8
        + Number(description.includes(term)) * 5
        + Number(content.has(term));
      score += weight;
      matches += Number(weight > 0);
    }
    if (terms.length > 1 && title.join(' ').includes(phrase)) score += 16;
    return { path: page.path, matches, score };
  })
    .filter(({ matches }) => matches > 0)
    .sort((first, second) => second.matches - first.matches || second.score - first.score)
    .slice(0, 8)
    .map(({ path }) => results.get(path));
}

export function escapeMarkdown(value) {
  return value.replace(/[\\`*_[\]<>]/g, '\\$&');
}

export function formatSearchResults(results) {
  if (results.length === 0) return '# Search results\n\nNo matching pages. Try a different keyword.\n';
  const items = results.map(({ title, url, description }) =>
    `- [${escapeMarkdown(title)}](<${url}>) — ${escapeMarkdown(description)}`,
  );
  return `# Search results\n\n${items.join('\n')}\n`;
}
