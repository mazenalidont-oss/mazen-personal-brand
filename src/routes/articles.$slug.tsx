import {
  createFileRoute,
  Link,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";

import { SiteHeader } from "@/components/site-header";
import { getArticleBySlug } from "@/lib/articles";
import { articleUrl, SITE_NAME, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/articles/$slug")({
  loader: ({ params }) => {
    const article = getArticleBySlug(params.slug);
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.title} | مازن القدومي` : "رؤى | مازن القدومي" },
      {
        name: "description",
        content: loaderData?.excerpt ?? "رؤى ومقالات مازن القدومي.",
      },
      { property: "og:title", content: loaderData?.title ?? "رؤى | مازن القدومي" },
      {
        property: "og:description",
        content: loaderData?.excerpt ?? "رؤى ومقالات مازن القدومي.",
      },
      { property: "og:type", content: "article" },
      { property: "og:locale", content: "ar_AR" },
      { name: "twitter:card", content: "summary" },
      ...(loaderData ? [{ property: "og:url", content: articleUrl(loaderData.slug) }] : []),
      ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
    ],
    links: loaderData ? [{ rel: "canonical", href: articleUrl(loaderData.slug) }] : [],
    scripts: loaderData ? [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Article",
        headline: loaderData.title, description: loaderData.excerpt,
        datePublished: loaderData.publishedAt, inLanguage: "ar",
        author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
        mainEntityOfPage: articleUrl(loaderData.slug),
      }),
    }] : [],
  }),
  component: ArticlePage,
  notFoundComponent: ArticleNotFound,
  errorComponent: ArticleError,
});

function ArticlePage() {
  const article = Route.useLoaderData();

  return (
    <div className="article-page">
      <SiteHeader tone="light" />
      <main id="main-content" className="article-shell">
        <article>
          <header className="article-header">
            <Link to="/" hash="insights" className="article-back-link">
              رؤى
            </Link>
            <h1>{article.title}</h1>
            <time dateTime={article.publishedAt}>{article.publishedAtLabel}</time>
          </header>
          <div className="article-body">
            {article.body.map((paragraph, index) => (
              <p key={`${article.slug}-${index}`}>{paragraph}</p>
            ))}
          </div>
        </article>
      </main>
    </div>
  );
}

function ArticleNotFound() {
  return (
    <main id="main-content" className="state-page">
      <div className="state-content">
        <h1>هذه الرؤية غير متاحة.</h1>
        <p>الرابط لا يقود إلى مقال منشور.</p>
        <Link to="/" className="state-link">
          العودة إلى الرئيسية
        </Link>
      </div>
    </main>
  );
}

function ArticleError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);

  return (
    <main id="main-content" className="state-page">
      <div className="state-content">
        <h1>تعذّر تحميل المقال.</h1>
        <p>يمكنك المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية.</p>
        <div className="state-actions">
          <button
            type="button"
            className="state-button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            المحاولة مرة أخرى
          </button>
          <Link to="/" className="state-link">
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>
    </main>
  );
}
