import { useState, useEffect } from 'react';
import { Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { NewsCard } from './components/NewsCard';
import { FilterBar } from './components/FilterBar';
import { fetchNewsArticles, triggerNewsFetch, NewsArticle } from './lib/supabase';

function App() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPersona, setSelectedPersona] = useState('');
  const [selectedDate, setSelectedDate] = useState('');

  const loadArticles = async () => {
    try {
      setError(null);
      const data = await fetchNewsArticles(selectedPersona, selectedDate, searchQuery);
      setArticles(data);
      setFilteredArticles(data);
    } catch (err) {
      setError('Failed to load articles. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await triggerNewsFetch();
      await new Promise(resolve => setTimeout(resolve, 2000));
      await loadArticles();
    } catch (err) {
      setError('Failed to refresh news. Please try again.');
      console.error(err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  useEffect(() => {
    loadArticles();
  }, [selectedPersona, selectedDate, searchQuery]);

  useEffect(() => {
    const interval = setInterval(() => {
      loadArticles();
    }, 300000);

    return () => clearInterval(interval);
  }, [selectedPersona, selectedDate, searchQuery]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8" />
            <div>
              <h1 className="text-3xl font-bold">AI News Hub</h1>
              <p className="text-blue-100 text-sm mt-1">
                Real-time curated artificial intelligence news from verified sources
              </p>
            </div>
          </div>
        </div>
      </header>

      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedPersona={selectedPersona}
        onPersonaChange={setSelectedPersona}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onRefresh={handleRefresh}
        isRefreshing={refreshing}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-600 text-lg">Loading AI news...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-red-900 font-semibold mb-1">Error Loading News</h3>
              <p className="text-red-700">{error}</p>
              <button
                onClick={handleRefresh}
                className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <Sparkles className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No AI news found
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery || selectedPersona || selectedDate
                ? 'Try adjusting your filters or search query.'
                : 'Click "Refresh News" to fetch the latest AI updates.'}
            </p>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {refreshing ? 'Refreshing...' : 'Refresh News'}
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-gray-600">
                Showing <span className="font-semibold text-gray-900">{filteredArticles.length}</span> article{filteredArticles.length !== 1 ? 's' : ''}
              </p>
              {(searchQuery || selectedPersona || selectedDate) && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedPersona('');
                    setSelectedDate('');
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Clear all filters
                </button>
              )}
            </div>

            <div className="grid gap-6">
              {filteredArticles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          </>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-600 text-sm">
            AI News Hub - Continuously updated with the latest artificial intelligence developments
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
