import { useState } from 'react';
import { Newspaper, Search, Loader2, AlertCircle, Trash2, Plus, Download, X } from 'lucide-react';
import { scrapeNews } from './utils/scraper';
import { exportToExcel } from './utils/exporter';
import ResultsTable from './components/ResultsTable';
import type { ScrapedArticle } from './types';

function App() {
  const [urls, setUrls] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ScrapedArticle[]>([]);
  const [currentScrapingUrl, setCurrentScrapingUrl] = useState<string | null>(null);

  const handleAddUrl = () => {
    setUrls([...urls, '']);
  };

  const handleRemoveUrl = (index: number) => {
    if (urls.length > 1) {
      setUrls(urls.filter((_, i) => i !== index));
    }
  };

  const handleUrlChange = (index: number, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);
  };

  const handleScrape = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setResults([]);

    const validUrls = urls.filter(url => url.trim().length > 0);

    if (validUrls.length === 0) {
      setError('Please enter at least one URL');
      setLoading(false);
      return;
    }

    const allArticles: ScrapedArticle[] = [];

    for (const url of validUrls) {
      try {
        setCurrentScrapingUrl(url);
        const articles = await scrapeNews(url);
        allArticles.push(...articles);
      } catch (err) {
        console.error(`Failed to scrape ${url}:`, err);
      }
    }

    setCurrentScrapingUrl(null);

    if (allArticles.length === 0) {
      setError('No articles found from any of the URLs provided');
    } else {
      setResults(allArticles);
    }

    setLoading(false);
  };

  const handleClear = () => {
    setUrls(['']);
    setResults([]);
    setError(null);
    setCurrentScrapingUrl(null);
  };

  const handleExport = () => {
    if (results.length > 0) {
      const timestamp = new Date().toISOString().slice(0, 10);
      exportToExcel(results, `articles_${timestamp}.xlsx`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg">
            <Newspaper className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">News Scraper</h1>
          <p className="text-slate-600 text-lg">Extract articles from multiple news websites</p>
        </header>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <form onSubmit={handleScrape} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                Website URLs
              </label>
              <div className="space-y-3">
                {urls.map((urlValue, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="url"
                      value={urlValue}
                      onChange={(e) => handleUrlChange(index, e.target.value)}
                      placeholder="https://example.com/article"
                      disabled={loading}
                      className="flex-1 px-4 py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all disabled:bg-slate-50 disabled:text-slate-500"
                    />
                    {urls.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveUrl(index)}
                        disabled={loading}
                        className="px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddUrl}
                disabled={loading}
                className="mt-3 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-5 h-5" />
                Add Another URL
              </button>
            </div>

            <div className="flex gap-3 flex-wrap">
              <button
                type="submit"
                disabled={loading || urls.every(u => !u.trim())}
                className="flex-1 min-w-48 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Scraping {currentScrapingUrl ? `${urls.indexOf(currentScrapingUrl) + 1}/${urls.filter(u => u.trim()).length}` : '...'}
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Scrape Articles
                  </>
                )}
              </button>

              {results.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleExport}
                    className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    Export to Excel
                  </button>

                  <button
                    type="button"
                    onClick={handleClear}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-3 px-6 rounded-xl transition-all flex items-center gap-2"
                  >
                    <Trash2 className="w-5 h-5" />
                    Clear
                  </button>
                </>
              )}
            </div>
          </form>

          {error && (
            <div className="mt-6 bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900 mb-1">Error</h3>
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          )}
        </div>

        {results.length > 0 && <ResultsTable articles={results} />}
      </div>
    </div>
  );
}

export default App;
