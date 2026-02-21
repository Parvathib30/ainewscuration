import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface NewsArticle {
  id: string;
  headline: string;
  brief: string;
  summary: string;
  source_name: string;
  source_url: string;
  published_at: string;
  created_at: string;
  personas?: string[];
}

export interface ArticlePersona {
  id: string;
  article_id: string;
  persona: string;
}

export const PERSONAS = [
  "Students & Researchers",
  "Medical & Healthcare Professionals",
  "Developers & Programmers",
  "Founders & Business Leaders",
  "Investors & Venture Capitalists",
  "Journalists & Media Professionals",
  "Advertising & Marketing Professionals",
  "Graphic Designers & Creative Professionals"
] as const;

export async function fetchNewsArticles(
  personaFilter?: string,
  dateFilter?: string,
  searchQuery?: string
): Promise<NewsArticle[]> {
  try {
    let query = supabase
      .from('news_articles')
      .select(`
        *,
        article_personas (
          persona
        )
      `)
      .order('published_at', { ascending: false });

    if (dateFilter) {
      const startOfDay = new Date(dateFilter);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(dateFilter);
      endOfDay.setHours(23, 59, 59, 999);

      query = query
        .gte('published_at', startOfDay.toISOString())
        .lte('published_at', endOfDay.toISOString());
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching articles:', error);
      return [];
    }

    let articles: NewsArticle[] = (data || []).map((article: any) => ({
      ...article,
      personas: article.article_personas?.map((ap: any) => ap.persona) || []
    }));

    if (personaFilter) {
      articles = articles.filter(article =>
        article.personas?.includes(personaFilter)
      );
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      articles = articles.filter(article =>
        article.headline.toLowerCase().includes(query) ||
        article.brief.toLowerCase().includes(query) ||
        article.summary.toLowerCase().includes(query) ||
        article.source_name.toLowerCase().includes(query)
      );
    }

    return articles;
  } catch (error) {
    console.error('Error in fetchNewsArticles:', error);
    return [];
  }
}

export async function triggerNewsFetch(): Promise<{ success: boolean; message?: string }> {
  try {
    const response = await fetch(
      `${supabaseUrl}/functions/v1/fetch-ai-news`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const data = await response.json();
    return { success: data.success, message: data.error };
  } catch (error) {
    console.error('Error triggering news fetch:', error);
    return { success: false, message: 'Failed to fetch news' };
  }
}
