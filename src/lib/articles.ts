export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  publishedAtLabel: string;
  body: string[];
};

// Add real, publication-ready articles here. An empty collection intentionally
// renders the honest empty state and keeps unknown article URLs as 404s.
export const articles: Article[] = [];

export function getArticleBySlug(slug: string) {
  return articles.find((article) => article.slug === slug);
}
