import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";

import { CinematicExperience } from "@/components/cinematic-experience";
import { articles } from "@/lib/articles";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const description =
  "أبحث، أجرّب، أبني، وأشارك ما أتعلّمه. أوثّق رحلتي في صناعة المحتوى وريادة الأعمال والذكاء الاصطناعي.";

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  alternateName: ["مازن قدومي", "Mazen Qadumi"],
  url: SITE_URL,
  description,
  knowsAbout: ["صناعة المحتوى", "ريادة الأعمال", "الذكاء الاصطناعي"],
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "مازن القدومي — محتوى وريادة أعمال وذكاء اصطناعي" },
      { name: "description", content: description },
      { property: "og:title", content: "مازن القدومي" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "ar_AR" },
      { property: "og:url", content: SITE_URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: SITE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(personSchema),
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <main id="main-content">
      <CinematicExperience />

      <div className="editorial-content">
        <section id="about" className="about-section content-shell" aria-labelledby="about-title">
          <h2 id="about-title" className="section-heading">
            نبذة
          </h2>
          <p className="about-copy">{description}</p>
        </section>

        <section id="insights" className="insights-section content-shell" aria-labelledby="insights-title">
          <h2 id="insights-title" className="section-heading">
            رؤى
          </h2>

          {articles.length === 0 ? (
            <div className="articles-empty">
              <div className="empty-copy">
                <h3>لا توجد مقالات منشورة حاليًا.</h3>
                <p>ستظهر الرؤى هنا فور إضافتها.</p>
              </div>
              <a
                className="youtube-link"
                href="https://youtu.be/RN99MrqA1ro"
                target="_blank"
                rel="noreferrer"
              >
                مشاهدة فيديو مازن على يوتيوب
                <ExternalLink size={17} strokeWidth={1.6} aria-hidden="true" />
              </a>
            </div>
          ) : (
            <ul className="article-list">
              {articles.map((article) => (
                <li key={article.slug} className="article-list-item">
                  <article>
                    <time dateTime={article.publishedAt}>{article.publishedAtLabel}</time>
                    <h3>
                      <Link to="/articles/$slug" params={{ slug: article.slug }}>
                        {article.title}
                      </Link>
                    </h3>
                    <p>{article.excerpt}</p>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="site-footer content-shell">
          <Link to="/" className="brand-wordmark" aria-label="العودة إلى بداية الصفحة">
            مازن القدومي
          </Link>
        </footer>
      </div>
    </main>
  );
}
