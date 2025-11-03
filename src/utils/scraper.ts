import type { ScrapedArticle } from '../types';

const CORS_PROXIES = [
  'https://api.allorigins.win/raw?url=',
  'https://corsproxy.io/?',
];

export async function scrapeNews(targetUrl: string): Promise<ScrapedArticle[]> {
  if (!isValidUrl(targetUrl)) {
    throw new Error('Please enter a valid URL');
  }

  let lastError: Error | null = null;

  for (const proxy of CORS_PROXIES) {
    try {
      const response = await fetch(proxy + encodeURIComponent(targetUrl), {
        headers: {
          'Accept': 'text/html,application/xhtml+xml',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
      }

      const html = await response.text();
      const articles = parseArticles(html, targetUrl);

      if (articles.length === 0) {
        throw new Error('No articles found on this page');
      }

      return articles;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');
      continue;
    }
  }

  throw lastError || new Error('Failed to scrape website using all available proxies');
}

function isValidUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
}

function parseArticles(html: string, sourceUrl: string): ScrapedArticle[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const articles: ScrapedArticle[] = [];

  const title = extractTitle(doc);
  const content = extractContent(doc);

  if (title && content) {
    articles.push({
      title,
      content,
      url: sourceUrl,
    });
  }

  const articleElements = doc.querySelectorAll('article');
  articleElements.forEach((article) => {
    const articleTitle = extractTitleFromElement(article);
    const articleContent = extractContentFromElement(article);

    if (articleTitle && articleContent && articleTitle !== title) {
      articles.push({
        title: articleTitle,
        content: articleContent,
        url: sourceUrl,
      });
    }
  });

  return articles;
}

function extractTitle(doc: Document): string {
  const titleSelectors = [
    'h1',
    'h1[class*="title"]',
    'h1[class*="headline"]',
    '[class*="article-title"]',
    '[class*="post-title"]',
    'meta[property="og:title"]',
    'title',
  ];

  for (const selector of titleSelectors) {
    const element = doc.querySelector(selector);
    if (element) {
      const text = selector.includes('meta')
        ? element.getAttribute('content')
        : element.textContent;

      if (text && text.trim().length > 0) {
        return cleanText(text);
      }
    }
  }

  return '';
}

function extractContent(doc: Document): string {
  const contentSelectors = [
    'article',
    '[class*="article-content"]',
    '[class*="post-content"]',
    '[class*="entry-content"]',
    '[class*="article-body"]',
    '[class*="story-body"]',
    'main',
  ];

  for (const selector of contentSelectors) {
    const element = doc.querySelector(selector);
    if (element) {
      const paragraphs = element.querySelectorAll('p');
      if (paragraphs.length > 0) {
        const content = Array.from(paragraphs)
          .map(p => p.textContent)
          .filter(text => text && text.trim().length > 0)
          .join('\n\n');

        if (content.length > 100) {
          return cleanText(content);
        }
      }
    }
  }

  const allParagraphs = doc.querySelectorAll('p');
  if (allParagraphs.length > 0) {
    const content = Array.from(allParagraphs)
      .map(p => p.textContent)
      .filter(text => text && text.trim().length > 0)
      .join('\n\n');

    if (content.length > 100) {
      return cleanText(content);
    }
  }

  return '';
}

function extractTitleFromElement(element: Element): string {
  const heading = element.querySelector('h1, h2, h3, [class*="title"], [class*="headline"]');
  return heading ? cleanText(heading.textContent || '') : '';
}

function extractContentFromElement(element: Element): string {
  const paragraphs = element.querySelectorAll('p');
  if (paragraphs.length > 0) {
    const content = Array.from(paragraphs)
      .map(p => p.textContent)
      .filter(text => text && text.trim().length > 0)
      .join('\n\n');

    if (content.length > 100) {
      return cleanText(content);
    }
  }
  return '';
}

function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();
}
