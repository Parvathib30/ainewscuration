import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface GNewsArticle {
  title: string;
  description: string;
  content: string;
  url: string;
  image: string;
  publishedAt: string;
  source: {
    name: string;
    url: string;
  };
}

const PERSONAS = [
  "Students & Researchers",
  "Medical & Healthcare Professionals",
  "Developers & Programmers",
  "Founders & Business Leaders",
  "Investors & Venture Capitalists",
  "Journalists & Media Professionals",
  "Advertising & Marketing Professionals",
  "Graphic Designers & Creative Professionals"
];

function classifyPersonas(headline: string, content: string): string[] {
  const text = (headline + " " + content).toLowerCase();
  const relevantPersonas: string[] = [];

  if (text.match(/research|study|paper|academic|university|student|education|learning|phd|scholar|science/i)) {
    relevantPersonas.push("Students & Researchers");
  }

  if (text.match(/medical|healthcare|health|patient|doctor|hospital|clinic|diagnosis|treatment|drug|medicine|disease/i)) {
    relevantPersonas.push("Medical & Healthcare Professionals");
  }

  if (text.match(/code|coding|programming|developer|software|api|github|python|javascript|framework|library|open[-\s]?source|model|llm|gpt|claude/i)) {
    relevantPersonas.push("Developers & Programmers");
  }

  if (text.match(/business|founder|startup|company|enterprise|ceo|cto|strategy|revenue|growth|product|management|leadership/i)) {
    relevantPersonas.push("Founders & Business Leaders");
  }

  if (text.match(/invest|funding|venture|capital|valuation|vc|series [a-z]|raise|round|market|stock|financial/i)) {
    relevantPersonas.push("Investors & Venture Capitalists");
  }

  if (text.match(/media|journalist|news|report|press|publication|story|article|editor|writer/i)) {
    relevantPersonas.push("Journalists & Media Professionals");
  }

  if (text.match(/marketing|advertising|campaign|brand|customer|engagement|social media|content|seo|analytics/i)) {
    relevantPersonas.push("Advertising & Marketing Professionals");
  }

  if (text.match(/design|creative|graphic|art|image|video|visual|generation|midjourney|dall-e|stable diffusion|illustrat/i)) {
    relevantPersonas.push("Graphic Designers & Creative Professionals");
  }

  if (relevantPersonas.length === 0) {
    relevantPersonas.push("Developers & Programmers");
  }

  return relevantPersonas;
}

function generateBrief(headline: string, description: string): string {
  const text = description || headline;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  if (sentences.length > 0) {
    return sentences[0].trim().substring(0, 150) + (sentences[0].length > 150 ? "..." : "");
  }
  return headline.substring(0, 150);
}

function generateSummary(headline: string, description: string, content: string): string {
  const fullText = content || description || headline;
  const sentences = fullText.split(/[.!?]+/).filter(s => s.trim().length > 20);

  let summary = "";
  let sentenceCount = 0;

  for (const sentence of sentences.slice(0, 5)) {
    const trimmed = sentence.trim();
    if (trimmed && sentenceCount < 4) {
      summary += trimmed + ". ";
      sentenceCount++;
      if (summary.length > 300) break;
    }
  }

  return summary.trim() || headline;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const GNEWS_API_KEY = Deno.env.get("GNEWS_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!GNEWS_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Missing required environment variables");
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const aiKeywords = [
      "artificial intelligence",
      "machine learning",
      "deep learning",
      "neural network",
      "OpenAI",
      "ChatGPT",
      "Claude",
      "Gemini",
      "GPT",
      "LLM",
      "AI model",
      "generative AI",
      "AI technology"
    ];

    let allArticles: GNewsArticle[] = [];

    for (const keyword of aiKeywords.slice(0, 3)) {
      try {
        const gnewsUrl = `https://gnews.io/api/v4/search?q=${encodeURIComponent(keyword)}&lang=en&country=us&max=10&apikey=${GNEWS_API_KEY}`;
        const response = await fetch(gnewsUrl);

        if (!response.ok) {
          console.error(`GNews API error for "${keyword}":`, response.status);
          continue;
        }

        const data = await response.json();
        if (data.articles && Array.isArray(data.articles)) {
          allArticles = allArticles.concat(data.articles);
        }
      } catch (error) {
        console.error(`Error fetching news for "${keyword}":`, error);
      }
    }

    const uniqueArticles = Array.from(
      new Map(allArticles.map(article => [article.url, article])).values()
    );

    let processedCount = 0;
    let skippedCount = 0;

    for (const article of uniqueArticles) {
      try {
        const { data: existing } = await supabase
          .from("news_articles")
          .select("id")
          .eq("source_url", article.url)
          .maybeSingle();

        if (existing) {
          skippedCount++;
          continue;
        }

        const brief = generateBrief(article.title, article.description);
        const summary = generateSummary(article.title, article.description, article.content);
        const personas = classifyPersonas(article.title, article.content || article.description);

        const { data: newArticle, error: insertError } = await supabase
          .from("news_articles")
          .insert({
            headline: article.title,
            brief: brief,
            summary: summary,
            source_name: article.source.name,
            source_url: article.url,
            published_at: article.publishedAt,
            raw_content: article.content
          })
          .select()
          .single();

        if (insertError) {
          console.error("Error inserting article:", insertError);
          continue;
        }

        if (newArticle) {
          const personaInserts = personas.map(persona => ({
            article_id: newArticle.id,
            persona: persona
          }));

          const { error: personaError } = await supabase
            .from("article_personas")
            .insert(personaInserts);

          if (personaError) {
            console.error("Error inserting personas:", personaError);
          } else {
            processedCount++;
          }
        }
      } catch (error) {
        console.error("Error processing article:", error);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        processed: processedCount,
        skipped: skippedCount,
        total: uniqueArticles.length
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Edge function error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
