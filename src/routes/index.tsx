import { createFileRoute, Link } from "@tanstack/react-router";
import { loadVideos } from "@/lib/youtube";
import { ExternalLink } from "lucide-react";

import { CinematicExperience } from "@/components/cinematic-experience";
import { articles } from "@/lib/articles";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const description =
  "أبحث، أجرّب، أبني، وأشارك ما أتعلّمه. أوثّق رحلتي في صناعة المحتوى وريادة الأعمال والذكاء الاصطناعي.";

const seoDescription = "الموقع الشخصي لمازن القدومي (Mazen Al Qadumi). أوثّق تجربتي في صناعة المحتوى وريادة الأعمال والذكاء الاصطناعي، وأشارك ما أتعلّمه من التجربة.";

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  "@id": `${SITE_URL}#person`,
  alternateName: ["Mazen Al Qadumi", "Mazen Alqadumi"],
  url: SITE_URL,
  sameAs: ["https://www.instagram.com/mazenalqudumi/"],
  description: seoDescription,
  knowsAbout: ["صناعة المحتوى", "ريادة الأعمال", "الذكاء الاصطناعي"],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}#website`,
  name: SITE_NAME,
  alternateName: ["Mazen Al Qadumi", "Mazen Alqadumi"],
  url: SITE_URL,
  inLanguage: "ar",
  publisher: { "@id": `${SITE_URL}#person` },
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "مازن القدومي | Mazen Al Qadumi – الموقع الشخصي" },
      { name: "description", content: seoDescription },
      { property: "og:title", content: "مازن القدومي" },
      { property: "og:description", content: seoDescription },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "ar_AR" },
      { property: "og:url", content: SITE_URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: SITE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify([personSchema, websiteSchema]),
      },
    ],
  }),
  loader: () => loadVideos(),
  staleTime: 3600000,
  component: HomePage,
});

function HomePage() {
  const videos = Route.useLoaderData();
  return (
    <main id="main-content">
      <CinematicExperience />

      <div className="editorial-content">
        <section id="videos" className="content-shell" style={{paddingBlock:"clamp(2rem,5vw,4rem)",maxWidth:"1080px",marginInline:"auto"}} aria-labelledby="videos-title">
          <h2 id="videos-title" className="section-heading">شاهد الرحلة</h2>
          {videos && videos.all.length > 0 ? (() => {
            const all = videos.all;
            const first = all.find(v => /لا تشترك|لا.*اشتراك|don.t subscribe/i.test(v.title)) || all[0];
            const featured = all.find(v => v.id !== first.id && /chat\s*gpt|شات\s*جي\s*بي\s*تي|كورسات/i.test(v.title));
            const remaining = [featured, ...all.filter(v => v.id !== first.id && v.id !== featured?.id)].filter((v): v is typeof first => !!v);
            const player = (v: typeof first) => <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0`} title={v.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen style={{display:"block",width:"100%",aspectRatio:"16/9",border:0,borderRadius:"12px"}}/>;
            return <>
              <article style={{maxWidth:"800px",margin:"1.5rem auto 2.5rem"}}>
                <p style={{opacity:.7,marginBottom:".75rem"}}>ابدأ من هنا</p>
                {player(first)}
                <h3 style={{fontSize:"clamp(1.2rem,3vw,1.8rem)",marginTop:".8rem"}}>{first.title}</h3>
              </article>
              {remaining.length>0 && <section><h3 style={{fontSize:"1.35rem",marginBottom:"1rem"}}>فيديوهات مميزة</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,300px),1fr))",gap:"1.5rem"}}>{remaining.map(v=><article key={v.id}>{player(v)}<h4 style={{fontSize:"1.1rem",marginTop:".75rem"}}>{v.title}</h4></article>)}</div></section>}
            </>;
          })() : <article style={{maxWidth:"800px",margin:"1.5rem auto"}}><iframe src="https://www.youtube-nocookie.com/embed/RN99MrqA1ro?rel=0" title="فيديو مازن القدومي" loading="lazy" allowFullScreen style={{width:"100%",aspectRatio:"16/9",border:0,borderRadius:"12px"}}/></article>}
        </section>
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
