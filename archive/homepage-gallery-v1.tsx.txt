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
        <section id="videos" className="content-shell" style={{paddingBlock:"3rem"}} aria-labelledby="videos-title">
          <h2 id="videos-title" className="section-heading">فيديوهاتي</h2>
          {videos ? <>
            <a className="youtube-link" href={`https://www.youtube.com/channel/${videos.channel}`} target="_blank" rel="noreferrer">قناتي على يوتيوب <ExternalLink size={17}/></a>
            {[{title:"فيديوهات مميزة",items:videos.featured},{title:"رحلة الـ30 يومًا",items:videos.journey},{title:"الأكثر مشاهدة",items:videos.popular},{title:"جميع الفيديوهات",items:videos.all}].map(group=>group.items.length>0 && <section key={group.title} style={{marginBlock:"2rem"}}><h3 style={{fontSize:"1.5rem",marginBottom:"1rem"}}>{group.title}</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,260px),1fr))",gap:"1.25rem"}}>{group.items.map(video=><article key={video.id} style={{display:"block",color:"inherit"}}><iframe src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`} title={video.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen style={{width:"100%",aspectRatio:"16/9",border:0,borderRadius:"12px"}}/><h4 style={{marginTop:".65rem",fontSize:"1.1rem"}}>{video.title}</h4><p style={{opacity:.7,fontSize:".85rem"}}>{video.views.toLocaleString("ar")} مشاهدة</p></article>)}</div></section>)}
          </> : <a className="youtube-link" href="https://youtu.be/RN99MrqA1ro" target="_blank" rel="noreferrer">شاهد فيديوهاتي على يوتيوب <ExternalLink size={17}/></a>}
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
