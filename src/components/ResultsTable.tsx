import { ExternalLink } from 'lucide-react';
import type { ScrapedArticle } from '../types';

interface ResultsTableProps {
  articles: ScrapedArticle[];
}

export default function ResultsTable({ articles }: ResultsTableProps) {
  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
        <h2 className="text-2xl font-bold text-white">Scraped Articles</h2>
        <p className="text-blue-100 mt-1">Found {articles.length} article{articles.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b-2 border-slate-200">
              <th className="px-8 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                Title
              </th>
              <th className="px-8 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                Content
              </th>
              <th className="px-8 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider w-24">
                Link
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {articles.map((article, index) => (
              <tr
                key={index}
                className="hover:bg-slate-50 transition-colors"
              >
                <td className="px-8 py-6 align-top">
                  <div className="font-semibold text-slate-900 text-lg leading-relaxed">
                    {article.title}
                  </div>
                </td>
                <td className="px-8 py-6 align-top">
                  <div className="text-slate-700 leading-relaxed whitespace-pre-line max-w-2xl">
                    {article.content}
                  </div>
                </td>
                <td className="px-8 py-6 align-top">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="sr-only">View article</span>
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
