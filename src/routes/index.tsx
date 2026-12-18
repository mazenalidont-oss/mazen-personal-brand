import { useState } from "react";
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

const contactLimits = new Map<string, number>();
let contactWindow = 0;
let contactCount = 0;
async function sendContact(request: Request) {
  const reply = (success: boolean, status: number) => Response.json({success}, {status});
  try {
    const origin = request.headers.get("origin");
    if (origin !== new URL(request.url).origin && origin !== "https://mazenalqadumi.vercel.app") return reply(false,403);
    if (!request.headers.get("content-type")?.includes("application/json")) return reply(false,415);
    const raw = await request.text();
    if (raw.length > 40000) return reply(false,413);
    const data = JSON.parse(raw);
    if (data.website || !["digital","general"].includes(data.type) || typeof data.message !== "string" || !data.message.trim() || data.message.length > 10000) return reply(false,400);
    const now = Date.now();
    if (now-contactWindow > 3600000) {contactWindow=now;contactCount=0;contactLimits.clear();}
    const ip = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "unknown";
    if (contactCount >= 30 || now-(contactLimits.get(ip)||0)<60000) return reply(false,429);
    contactLimits.set(ip,now);contactCount++;
    const url = process.env.CONTACT_SCRIPT_URL;
    const secret = process.env.CONTACT_SECRET;
    if (!url || !secret) return reply(false,503);
    const result = await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:data.type,message:data.message,secret}),signal:AbortSignal.timeout(20000)});
    const outcome = await result.json();
    return reply(result.ok && outcome.success===true,result.ok && outcome.success===true?200:502);
  } catch {return reply(false,502);}
}

export const Route = createFileRoute("/")({
  server: { handlers: { POST: ({request}) => sendContact(request) } },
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

function ContactSection() {
  const [kind, setKind] = useState("digital");
  const [sending,setSending]=useState(false);
  const [status,setStatus]=useState("");
  const [wantReply,setWantReply]=useState(true);
  const [confirmContact,setConfirmContact]=useState("");

  return <section id="contact" className="contact-finale" dir="rtl" aria-labelledby="contact-title">
    <style>{`
      .contact-finale{background:#111110;color:#f0ece4;padding:clamp(4rem,9vw,8rem) clamp(1.5rem,6vw,5rem);border-top:1px solid #ad9d8533}
      .contact-inner{max-width:1180px;margin:auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:clamp(2rem,6vw,6rem);align-items:start}
      .contact-kicker{color:#ad9d85;font-size:12px;letter-spacing:.24em;margin-bottom:1rem}
      .contact-finale h2{font-size:clamp(2.8rem,6vw,5rem);line-height:1.2;margin:0 0 1rem}
      .contact-intro{color:#c5c1b9;line-height:1.9;margin-bottom:2rem}
      .contact-choice{display:block;width:100%;text-align:right;background:#171715;color:#f0ece4;border:1px solid #ffffff22;padding:1.3rem;margin-bottom:.8rem;cursor:pointer;font:inherit}
      .contact-choice[aria-pressed=true]{border-color:#ad9d85;background:#24211c}
      .contact-choice small{display:block;color:#ad9d85;letter-spacing:.12em;font-size:11px;margin-bottom:.6rem}
      .contact-choice strong{display:block;font-size:1.2rem;margin-bottom:.4rem}
      .contact-choice span{display:block;color:#c5c1b9;font-size:.95rem;line-height:1.8}
      .contact-form{border-top:1px solid #ad9d8555;padding-top:1.5rem}
      .contact-form label{display:block;margin:0 0 1.3rem;font-size:1rem;color:#f0ece4}
      .contact-form input,.contact-form textarea{display:block;width:100%;box-sizing:border-box;background:#191917;color:#f0ece4;border:1px solid #ffffff30;border-radius:3px;padding:.85rem;margin-top:.5rem;font:inherit;line-height:1.7}
      .contact-form textarea{resize:vertical;min-height:85px}
      .contact-form .reply-toggle{display:flex;align-items:center;gap:.65rem;margin-bottom:.8rem;cursor:pointer}
      .contact-form .reply-toggle input{width:1.15rem;height:1.15rem;margin:0;padding:0;accent-color:#ad9d85;flex-shrink:0}
      .contact-form .reply-help{font-size:.85rem;color:#c5c1b9;line-height:1.7;margin:0 0 1rem}
      .contact-form :focus-visible,.contact-choice:focus-visible{outline:2px solid #ad9d85;outline-offset:3px}
      .contact-submit{background:#ad9d85;color:#111110;border:0;padding:1rem 1.5rem;width:100%;font:inherit;font-weight:700;cursor:pointer}
      .contact-note{font-size:.85rem;color:#c5c1b9;line-height:1.8;margin-top:.8rem}
      .reply-dialog{box-sizing:border-box;width:min(460px,calc(100% - 32px));max-height:calc(100% - 32px);overflow:auto;border:1px solid #ad9d8566;border-radius:16px;padding:clamp(22px,5vw,36px);background:linear-gradient(145deg,#25231f,#141413 70%);color:#f0ece4;box-shadow:0 24px 100px #0009;font:inherit;text-align:right;direction:rtl}\n      .reply-dialog::backdrop{background:#000b;backdrop-filter:blur(7px)}\n      .reply-dialog .dialog-mark{width:48px;height:48px;display:grid;place-items:center;border:1px solid #ad9d8577;border-radius:50%;color:#ad9d85;margin-bottom:22px}\n      .reply-dialog h3{font-size:clamp(1.35rem,4vw,1.8rem);line-height:1.5;margin:0 0 10px;font-weight:700}\n      .reply-dialog p{font-size:.95rem;color:#c5c1b9;line-height:1.85;margin:0 0 18px}\n      .reply-dialog .dialog-data{background:#111110;border:1px solid #ad9d8544;border-radius:8px;padding:14px;margin-bottom:24px}\n      .reply-dialog .dialog-data small{display:block;color:#ad9d85;margin-bottom:8px}\n      .reply-dialog .dialog-data strong{display:block;overflow-wrap:anywhere;text-align:left;font-size:1.05rem}\n      .reply-dialog .dialog-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n      .reply-dialog button{border-radius:6px;padding:13px 8px;font:inherit;font-weight:700;cursor:pointer;border:1px solid #ad9d8566;background:transparent;color:#f0ece4}\n      .reply-dialog button.dialog-confirm{background:#ad9d85;color:#111110;border-color:#ad9d85}\n      .contact-link{display:inline-block;color:#f0ece4;text-decoration:underline;margin-top:.8rem}
      @media(max-width:850px){.contact-inner{grid-template-columns:1fr;max-width:640px}}
    `}</style>
    <div className="contact-inner">
      <div>
        <p className="contact-kicker" lang="en">LET'S CONNECT</p>
        <h2 id="contact-title">تواصل معي.</h2>
        <p className="contact-intro">اختر سبب تواصلك معي.</p>
        <button type="button" className="contact-choice" aria-pressed={kind==="digital"} onClick={()=>{setKind("digital");setStatus("");setWantReply(true)}}><small lang="en">01 / DIGITAL PRODUCTS</small><strong>خلّينا نبني منتجك الرقمي.</strong><span>حاب تتعلّم كيف تبني منتجك الرقمي، أو نشتغل عليه مع بعض كشركاء؟</span></button>
        <button type="button" className="contact-choice" aria-pressed={kind==="general"} onClick={()=>{setKind("general");setStatus("");setWantReply(true)}}><small lang="en">02 / GENERAL INQUIRIES</small><strong>حاب تتواصل معي؟</strong><span>سؤال، فكرة، اقتراح، أو حتى محادثة.</span></button>
      </div>
      <form key={kind} className="contact-form" onSubmit={async e=>{e.preventDefault();if(sending)return;const form=e.currentTarget;const d=new FormData(form);const baseMessage=kind==="digital"?["الاسم: "+d.get("name"),"المجال: "+d.get("field"),"المشكلة: "+d.get("problem"),"النتيجة: "+d.get("goal")].join("\n\n"):String(d.get("message")||"");const contact=String(d.get("replyContact")||"").trim();if(wantReply&&!contact){setStatus("أضف وسيلة للتواصل أو ألغِ خيار الحصول على رد.");return;}if(wantReply){const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);const phone=/^\+?[\d\s().-]+$/.test(contact)&&contact.replace(/\D/g,"").length>=7&&contact.replace(/\D/g,"").length<=15;if(!email&&!phone){setStatus("يرجى إدخال بريد إلكتروني أو رقم واتساب صحيح الصيغة، مع رمز الدولة عند الحاجة.");return;}const dialog=form.querySelector<HTMLDialogElement>(".reply-dialog");if(!dialog){setStatus("تعذر فتح نافذة التأكيد.");return;}setConfirmContact(contact);dialog.returnValue="";const confirmed=await new Promise<boolean>(resolve=>{dialog.addEventListener("close",()=>resolve(dialog.returnValue==="confirm"),{once:true});dialog.showModal();});if(!confirmed){form.querySelector<HTMLInputElement>("[name=replyContact]")?.focus();return;}}const message=baseMessage+"\n\n"+(wantReply?"وسيلة الرد: "+contact:"لا يطلب المرسل ردًا.");setSending(true);setStatus("");try{const res=await fetch("/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:kind,message,website:d.get("website")})});const result=await res.json();if(!res.ok||!result.success)throw Error();setStatus("تم إرسال رسالتك بنجاح.");form.reset();setWantReply(true);}catch{setStatus("تعذر إرسال الرسالة. حاول مرة أخرى بعد قليل.");}finally{setSending(false);}}}>
        {kind==="digital" ? <>
        <label>اسمك<input name="name" autoComplete="name" required maxLength={120} placeholder="الاسم"/></label>
        <label>01 — ما مجالك أو خبرتك؟<textarea name="field" required maxLength={1500} rows={2} placeholder="عرّفني عن نفسك ومجالك."/></label>
        <label>02 — ما المشكلة التي تواجهك حاليًا؟<textarea name="problem" required maxLength={3000} rows={3} placeholder="احكي لي عن التحدي اللي بتواجهه."/></label>
        <label>03 — ما النتيجة التي ترغب في الوصول إليها؟<textarea name="goal" required maxLength={2000} rows={3} placeholder="شو حاب تحقق؟"/></label>
        </> : <label>رسالتك<textarea name="message" required maxLength={5000} rows={6} placeholder="اكتب اسمك ورسالتك هنا..."/></label>}
        <label className="reply-toggle"><input type="checkbox" checked={wantReply} onChange={e=>setWantReply(e.target.checked)} disabled={sending}/>أرغب في الحصول على رد</label>
        {wantReply && <><p className="reply-help">أضف وسيلة للتواصل معك، مثل رقم الواتساب أو البريد الإلكتروني.</p><label>وسيلة التواصل<input name="replyContact" required maxLength={250} placeholder="رقم الواتساب أو البريد الإلكتروني" autoComplete="off"/></label></>}
        <dialog className="reply-dialog" aria-labelledby="reply-dialog-title" aria-describedby="reply-dialog-desc">
          <div className="dialog-mark" aria-hidden="true"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></div>
          <h3 id="reply-dialog-title">هل بيانات التواصل صحيحة؟</h3>
          <p id="reply-dialog-desc">راجع بياناتك قبل الإرسال حتى أتمكن من الرد عليك.</p>
          <div className="dialog-data"><small>وسيلة التواصل</small><strong dir="ltr">{confirmContact}</strong></div>
          <div className="dialog-actions"><button type="button" className="dialog-confirm" onClick={e=>e.currentTarget.closest("dialog")?.close("confirm")}>تأكيد الإرسال</button><button type="button" autoFocus onClick={e=>e.currentTarget.closest("dialog")?.close("edit")}>تعديل البيانات</button></div>
        </dialog>
        <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off"/></div>
        <button className="contact-submit" type="submit" disabled={sending}>{sending?"جارٍ الإرسال...":"إرسال الرسالة"}</button>
        <p className="contact-note" role="status">{status}</p>
      </form>
    </div>
  </section>;
}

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

        <ContactSection />
        <footer className="site-footer content-shell">
          <Link to="/" className="brand-wordmark" aria-label="العودة إلى بداية الصفحة">
            مازن القدومي
          </Link>
        </footer>
      </div>
    </main>
  );
}
