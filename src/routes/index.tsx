import { createFileRoute, Link } from "@tanstack/react-router";
import { loadVideos } from "@/lib/youtube";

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
        <section id="videos" className="content-shell" style={{paddingBlock:"clamp(2rem,5vw,4rem)",maxWidth:"1180px",marginInline:"auto"}} aria-labelledby="videos-title">
          <div style={{borderTop:"1px solid #8885",paddingTop:"2rem",marginBottom:"2rem"}}><p style={{fontSize:".8rem",letterSpacing:".18em",opacity:.65,marginBottom:".65rem"}}>YOUTUBE / FILMS</p><h2 id="videos-title" className="section-heading">شاهد الرحلة</h2><p style={{opacity:.7,marginTop:".5rem"}}>تجارب وأفكار أوثّقها بالفيديو.</p></div>
          {videos && videos.all.length > 0 ? (() => {
            const all = Array.from(new Map(videos.all.map(v => [v.id, v])).values());
            const first = all.find(v => /لا\s*تشترك|ليش.*تشترك|لماذا.*تشترك|لا.*اشتراك|don.t subscribe|why.*subscribe/i.test(v.title)) || all[0];
            const featured = all.find(v => v.id !== first.id && /chat\s*gpt|شات\s*جي\s*بي\s*تي|كورسات/i.test(v.title));
            const remaining = [featured, ...all.filter(v => v.id !== first.id && v.id !== featured?.id)].filter((v): v is typeof first => !!v);
            const player = (v: typeof first) => <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0`} title={v.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen style={{display:"block",width:"100%",aspectRatio:"16/9",border:0,borderRadius:"12px"}}/>;
            return <>
              <article style={{maxWidth:"960px",margin:"1.5rem auto 3rem"}}>
                <p style={{opacity:.7,marginBottom:".75rem",fontSize:".85rem"}}>01 / تعرّف على القناة</p>
                {player(first)}
                <h3 style={{fontSize:"clamp(1.2rem,3vw,1.8rem)",marginTop:".8rem"}}>{first.title}</h3><p style={{opacity:.7,marginTop:".5rem"}}>قبل أن تشترك، تعرّف على القناة والرحلة.</p>
              </article>
              {remaining.length>0 && <section style={{borderTop:"1px solid #8885",paddingTop:"1.75rem",maxWidth:"960px",marginInline:"auto"}}><h3 style={{fontSize:"1.35rem",marginBottom:"1.5rem"}}>فيديوهات مميزة</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,340px),1fr))",gap:"clamp(1rem,3vw,2rem)"}}>{remaining.map((v,i)=><article key={v.id}><p style={{fontSize:".8rem",opacity:.55,marginBottom:".5rem"}}>{String(i+2).padStart(2,"0")}</p>{player(v)}<h4 style={{fontSize:"1.1rem",marginTop:".75rem"}}>{v.title}</h4></article>)}</div></section>}
            </>;
          })() : <article style={{maxWidth:"800px",margin:"1.5rem auto"}}><iframe src="https://www.youtube-nocookie.com/embed/RN99MrqA1ro?rel=0" title="فيديو مازن القدومي" loading="lazy" allowFullScreen style={{width:"100%",aspectRatio:"16/9",border:0,borderRadius:"12px"}}/></article>}
        </section>
        <section id="about" className="about-section content-shell" aria-labelledby="about-title">
          <h2 id="about-title" className="section-heading">
            نبذة
          </h2>
          <p className="about-copy">{description}</p>
        </section>

        {articles.length > 0 && (
        <section id="insights" className="insights-section content-shell" aria-labelledby="insights-title">
          <h2 id="insights-title" className="section-heading">
            رؤى
          </h2>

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
        </section>
        )}

        <footer className="site-footer content-shell">
          <Link to="/" className="brand-wordmark" aria-label="العودة إلى بداية الصفحة">
            مازن القدومي
          </Link>
        </footer>
      </div>
    </main>
  );
}
