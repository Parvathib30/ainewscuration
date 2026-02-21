import { ExternalLink, Calendar } from 'lucide-react';
import { NewsArticle } from '../lib/supabase';

interface NewsCardProps {
  article: NewsArticle;
}

const PERSONA_COLORS: Record<string, string> = {
  "Students & Researchers": "bg-blue-100 text-blue-800 border-blue-200",
  "Medical & Healthcare Professionals": "bg-green-100 text-green-800 border-green-200",
  "Developers & Programmers": "bg-purple-100 text-purple-800 border-purple-200",
  "Founders & Business Leaders": "bg-orange-100 text-orange-800 border-orange-200",
  "Investors & Venture Capitalists": "bg-emerald-100 text-emerald-800 border-emerald-200",
  "Journalists & Media Professionals": "bg-cyan-100 text-cyan-800 border-cyan-200",
  "Advertising & Marketing Professionals": "bg-pink-100 text-pink-800 border-pink-200",
  "Graphic Designers & Creative Professionals": "bg-amber-100 text-amber-800 border-amber-200"
};

export function NewsCard({ article }: NewsCardProps) {
  const publishedDate = new Date(article.published_at);
  const formattedDate = publishedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  const formattedTime = publishedDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <article className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-200">
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 leading-tight mb-2">
            {article.headline}
          </h2>
          <p className="text-sm font-medium text-gray-600 italic">
            {article.brief}
          </p>
        </div>

        <p className="text-gray-700 leading-relaxed">
          {article.summary}
        </p>

        <div className="flex flex-wrap gap-2 pt-2">
          {article.personas?.map((persona) => (
            <span
              key={persona}
              className={`px-3 py-1 text-xs font-medium rounded-full border ${PERSONA_COLORS[persona] || 'bg-gray-100 text-gray-800 border-gray-200'}`}
            >
              {persona}
            </span>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="font-medium">{article.source_name}</span>
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{formattedDate} at {formattedTime}</span>
            </div>
          </div>

          <a
            href={article.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
          >
            Read Original
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
