import { createFileRoute, Link } from "@tanstack/react-router";
import frontAsset from "@/assets/front.webp.asset.json";
import { loadVideos } from "@/lib/youtube";

import { CinematicExperience } from "@/components/cinematic-experience";
import { articles } from "@/lib/articles";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const story = [
  "أنا مازن القدومي. فلسطيني، بس ولدت ونشأت في السعودية.",
  "من صغري وأنا أحب أفهم كيف الأشياء تشتغل، وأحب أتعلم المهارة وأطبقها بإيدي. بس وقتها ما كان عندي طريق واضح، ولا كنت عارف إيش بدي أكون بالمستقبل.",
  "بعمر 14 سنة بدأت أتعلم البرمجة: HTML، ثم CSS، ثم JavaScript. كنت أقضي حوالي 8 ساعات باليوم أتعلم وأطبق وأبني مواقع وتطبيقات.",
  "بعدها جربت مجالات ثانية. تدربت في محل حوالي 6 أشهر، ثم دخلت مجال المبيعات في شركة أبواب.",
  "وهناك فهمت إن المنتج لوحده ما يكفي. لازم تفهم الناس، وتعرف احتياجاتهم، وتقدر توصل لهم القيمة، وتعرف كيف تبيعها.",
  "نقطة التحول كانت مشاركتي في إطلاق دورة تدريبية، وكان دوري في المبيعات. بدأنا البيع قبل ما تنطلق الدورة، وحقق الفريق حوالي 40 ألف ريال في المرحلة الأولى، ووصل إجمالي مبيعات الفريق لحوالي 1.5 مليون ريال خلال ثلاثة أشهر تقريباً.",
  "التجربة خلتني أسأل سؤال غيّر طريقة تفكيري: كيف أي شخص عنده معرفة أو خبرة يحولها لمنتج، ويبني منها مشروع يعيش منه؟",
  "عشان أفهم هذا المجال من جوا، استثمرت حوالي 4,000 ريال في تعلم المنتجات الرقمية والتسويق. كنت بدي أفهم كيف المعرفة تتحول لمنتج، والمنتج يتحول لمشروع.",
  "اليوم أنا طالب في جامعة القصيم، وبنفس الوقت أبني مساري في ريادة الأعمال وصناعة المحتوى.",
  "أركز على تحويل المعرفة والخبرات لمنتجات وخدمات رقمية، وأساعد صنّاع المحتوى والخبراء اللي عندهم جمهور، بس ما عرفوا بعد كيف يحولوا هذا الجمهور لمشروع ومصدر دخل.",
  "هدفي إني أبني مشروع تجاري مستدام، وأوصل للحرية المالية، وأساعد غيري يستفيد من خبرته بنفس الطريقة.",
  "وبشارك رحلتي والدروس اللي أتعلمها على يوتيوب، باسم مازن القدومي. إذا بدك تتابعها، ابحث عن الاسم هناك."
];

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
          {(() => {
            const all = Array.from(new Map((videos?.all ?? []).map(v => [v.id, v])).values());
            const first = all.find(v => v.id === "swWPH89-C78") ?? {id:"swWPH89-C78",title:"لا تشترك في القناة",image:"",views:0};
            const featured = all.find(v => v.id !== first.id && /chat\s*gpt|شات\s*جي\s*بي\s*تي|كورسات/i.test(v.title));
            const others = all.filter(v => v.id !== first.id && v.id !== featured?.id);
            if (!others.some(v => v.id === "RN99MrqA1ro") && featured?.id !== "RN99MrqA1ro") others.push({id:"RN99MrqA1ro",title:"كيف تعمل فلوق لما تكون حياتك عادية؟",image:"",views:0});
            const remaining = [featured, ...others].filter((v): v is typeof first => !!v);
            const player = (v: typeof first) => <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0`} title={v.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen style={{display:"block",width:"100%",aspectRatio:"16/9",border:0,borderRadius:"12px"}}/>;
            return <>
              <article style={{maxWidth:"960px",margin:"1.5rem auto 3rem"}}>
                <p style={{opacity:.7,marginBottom:".75rem",fontSize:".85rem"}}>01 / تعرّف على القناة</p>
                {player(first)}
                <h3 style={{fontSize:"clamp(1.2rem,3vw,1.8rem)",marginTop:".8rem"}}>{first.title}</h3><p style={{opacity:.7,marginTop:".5rem"}}>قبل أن تشترك، تعرّف على القناة والرحلة.</p>
              </article>
              {remaining.length>0 && <section style={{borderTop:"1px solid #8885",paddingTop:"1.75rem",maxWidth:"960px",marginInline:"auto"}}><h3 style={{fontSize:"1.35rem",marginBottom:"1.5rem"}}>فيديوهات مميزة</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,340px),1fr))",gap:"clamp(1rem,3vw,2rem)"}}>{remaining.map((v,i)=><article key={v.id}><p style={{fontSize:".8rem",opacity:.55,marginBottom:".5rem"}}>{String(i+2).padStart(2,"0")}</p>{player(v)}<h4 style={{fontSize:"1.1rem",marginTop:".75rem"}}>{v.title}</h4></article>)}</div></section>}
            </>;
          })()}
        </section>
        <section id="about" aria-labelledby="about-title" className="personal-story">
          <style>{`
            .personal-story {position:relative;isolation:isolate;background:#111110;color:#f0ece4;padding:clamp(4rem,9vw,9rem) clamp(1.5rem,6vw,5rem);scroll-margin-top:2rem;}
            .personal-story::before {content:"";position:absolute;inset:0 0 auto;height:1px;background:linear-gradient(90deg,transparent,#ad9d8555,transparent);}
            .personal-story-layout {max-width:1180px;margin:auto;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(2.5rem,7vw,7rem);align-items:start;}
            .personal-story-photo {position:sticky;top:clamp(1rem,8vh,5rem);align-self:start;margin:0;min-width:0;}
            .personal-story-portrait {position:relative;isolation:isolate;aspect-ratio:4/5;display:flex;align-items:end;justify-content:center;background:radial-gradient(ellipse at 50% 43%,#6d594044 0%,#443a2d30 35%,transparent 72%);}
            .personal-story-portrait img {display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 12px 24px #0005);mask-image:linear-gradient(to bottom,#000 0%,#000 78%,transparent 100%);}
            .personal-story-caption {text-align:center;font-size:10px;letter-spacing:.3em;color:#ad9d85;margin-top:1rem;direction:ltr;}
            .personal-story-copy {max-width:640px;min-width:0;}
            .personal-story-kicker {font-size:12px;letter-spacing:.24em;color:#ad9d85;margin:0 0 1rem;font-weight:500;}
            .personal-story #about-title {font-size:clamp(3rem,6vw,5rem);line-height:1.15;font-weight:700;letter-spacing:normal;color:#f0ece4;margin:0 0 2rem;}
            .personal-story-copy .story-paragraph {font-size:clamp(1.0625rem,1.4vw,1.1875rem);font-weight:400;line-height:2;color:#c5c1b9;margin:0 0 1.35em;overflow-wrap:break-word;}
            .personal-story-copy .story-opening {font-size:clamp(1.25rem,2vw,1.5rem);font-weight:500;color:#f0ece4;line-height:1.85;margin-bottom:1.4em;}
            @media(max-width:900px){.personal-story-layout{grid-template-columns:1fr;gap:2.5rem;max-width:640px}.personal-story-photo{position:static;grid-row:1;width:min(100%,380px);margin-inline:auto}.personal-story-copy{max-width:none}.personal-story-portrait{aspect-ratio:4/4.5}}
            @media(max-width:480px){.personal-story{padding-inline:1.5rem}.personal-story-photo{width:min(100%,300px)}}
          `}</style>
          <div className="personal-story-layout" dir="rtl">
            <div className="personal-story-copy">
              <p className="personal-story-kicker" lang="en">ABOUT ME</p>
              <h2 id="about-title">عنّي.</h2>
              {story.map((paragraph,index)=><p className={index===0?"story-paragraph story-opening":"story-paragraph"} key={index}>{paragraph}</p>)}
            </div>
            <figure className="personal-story-photo">
              <div className="personal-story-portrait"><img src={frontAsset.url} alt="مازن القدومي" width={1024} height={1205} loading="lazy" decoding="async"/></div>
              <figcaption className="personal-story-caption" lang="en">MAZEN AL QADUMI</figcaption>
            </figure>
          </div>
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
