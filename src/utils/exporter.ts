import * as XLSX from 'xlsx';
import type { ScrapedArticle } from '../types';

export function exportToExcel(articles: ScrapedArticle[], filename: string = 'articles.xlsx') {
  const data = articles.map((article, index) => ({
    'No.': index + 1,
    'Title': article.title,
    'Content': article.content,
    'URL': article.url,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);

  worksheet['!cols'] = [
    { wch: 5 },
    { wch: 40 },
    { wch: 60 },
    { wch: 50 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Articles');

  XLSX.writeFile(workbook, filename);
}
