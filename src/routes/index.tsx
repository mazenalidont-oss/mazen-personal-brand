import { useState, useEffect, useRef } from "react";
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

const socialProfiles = [
  { label: "إنستغرام", url: "https://www.instagram.com/mazenalqudumi/" },
  { label: "يوتيوب", url: "https://www.youtube.com/channel/UCu_fVqt8ojz0XOG3MDOKHVw" },
];

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  "@id": `${SITE_URL}#person`,
  alternateName: ["مازن قدومي", "Mazen Al Qadumi", "Mazen Qadumi", "Mazen Alqadumi"],
  url: SITE_URL,
  sameAs: socialProfiles.map((profile) => profile.url),
  image: new URL(frontAsset.url, SITE_URL).href,
  description: seoDescription,
  knowsAbout: ["صناعة المحتوى", "ريادة الأعمال", "الذكاء الاصطناعي"],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}#website`,
  name: SITE_NAME,
  alternateName: ["Mazen Al Qadumi", "Mazen Qadumi", "مازن قدومي", "Mazen Alqadumi"],
  url: SITE_URL,
  inLanguage: "ar",
  publisher: { "@id": `${SITE_URL}#person` },
};

const profilePageSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${SITE_URL}#profile`,
  url: SITE_URL,
  name: `${SITE_NAME} — الموقع الشخصي`,
  inLanguage: "ar",
  isPartOf: { "@id": `${SITE_URL}#website` },
  mainEntity: personSchema,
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
        children: JSON.stringify([profilePageSchema, websiteSchema]),
      },
    ],
  }),
  loader: () => loadVideos(),
  staleTime: 3600000,
  component: HomePage,
});

const countryDialCodes = "SA:966 PS:970 AE:971 JO:962 EG:20 IQ:964 QA:974 KW:965 BH:973 OM:968 YE:967 SY:963 LB:961 MA:212 DZ:213 TN:216 LY:218 SD:249 SO:252 DJ:253 MR:222 KM:269 AF:93 AL:355 AX:358 AD:376 AO:244 AI:1 AG:1 AR:54 AM:374 AW:297 AU:61 AT:43 AZ:994 BS:1 BD:880 BB:1 BY:375 BE:32 BZ:501 BJ:229 BM:1 BT:975 BO:591 BQ:599 BA:387 BW:267 BR:55 IO:246 BN:673 BG:359 BF:226 BI:257 KH:855 CM:237 CA:1 CV:238 KY:1 CF:236 TD:235 CL:56 CN:86 CX:61 CC:61 CO:57 CG:242 CD:243 CK:682 CR:506 CI:225 HR:385 CU:53 CW:599 CY:357 CZ:420 DK:45 DM:1 DO:1 EC:593 SV:503 GQ:240 ER:291 EE:372 SZ:268 ET:251 FK:500 FO:298 FJ:679 FI:358 FR:33 GF:594 PF:689 GA:241 GM:220 GE:995 DE:49 GH:233 GI:350 GR:30 GL:299 GD:1 GP:590 GU:1 GT:502 GG:44 GN:224 GW:245 GY:592 HT:509 HN:504 HK:852 HU:36 IS:354 IN:91 ID:62 IR:98 IE:353 IM:44 IT:39 JM:1 JP:81 JE:44 KZ:7 KE:254 KI:686 KP:850 KR:82 XK:383 KG:996 LA:856 LV:371 LS:266 LR:231 LI:423 LT:370 LU:352 MO:853 MG:261 MW:265 MY:60 MV:960 ML:223 MT:356 MH:692 MQ:596 MU:230 YT:262 MX:52 FM:691 MD:373 MC:377 MN:976 ME:382 MS:1 MZ:258 MM:95 NA:264 NR:674 NP:977 NL:31 NC:687 NZ:64 NI:505 NE:227 NG:234 NU:683 NF:672 MK:389 MP:1 NO:47 PK:92 PW:680 PA:507 PG:675 PY:595 PE:51 PH:63 PL:48 PT:351 PR:1 RE:262 RO:40 RU:7 RW:250 BL:590 KN:1 LC:1 MF:590 PM:508 VC:1 WS:685 SM:378 ST:239 SN:221 RS:381 SC:248 SL:232 SG:65 SX:1 SK:421 SI:386 SB:677 ZA:27 SS:211 ES:34 LK:94 SH:290 SR:597 SJ:47 SE:46 CH:41 TW:886 TJ:992 TZ:255 TH:66 TL:670 TG:228 TK:690 TO:676 TT:1 TR:90 TM:993 TC:1 TV:688 UG:256 UA:380 GB:44 US:1 UY:598 UZ:998 VU:678 VA:39 VE:58 VN:84 VG:1 VI:1 WF:681 EH:212 ZM:260 ZW:263 AC:247 TA:290 PN:64 AQ:672 TF:262 GS:500 HM:672 BV:47 UM:1".split(" ").map((entry,index)=>{const [iso,dial]=entry.split(":");return {iso,dial:"+"+dial,index};});
function WhatsAppCountryPicker({country,setCountry}:{country:string;setCountry:(value:string)=>void}) {
  const [open,setOpen]=useState(false);
  const [query,setQuery]=useState("");
  const names=new Intl.DisplayNames(["ar"],{type:"region"});
  const english=new Intl.DisplayNames(["en"],{type:"region"});
  const flag=(iso:string)=>String.fromCodePoint(...Array.from(iso,c=>127397+c.charCodeAt(0)));
  const current=countryDialCodes.find(c=>c.iso===country)||countryDialCodes[0];
  const filtered=countryDialCodes.filter(c=>[names.of(c.iso),english.of(c.iso),c.dial,c.iso].some(v=>v?.toLowerCase().includes(query.trim().toLowerCase()))).sort((a,b)=>a.index<22||b.index<22?(a.index<22?a.index:999)-(b.index<22?b.index:999): (names.of(a.iso)||a.iso).localeCompare(names.of(b.iso)||b.iso,"ar"));
  return <div className="country-picker" onKeyDown={e=>{if(e.key==="Escape")setOpen(false);}}>
    <button type="button" className="country-trigger" aria-expanded={open} aria-label="اختر رمز الدولة" onClick={()=>{setOpen(!open);setQuery("");}}><span>{flag(current.iso)}</span><b dir="ltr">{current.dial}</b><span aria-hidden="true">⌄</span></button>
    {open&&<div className="country-menu"><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث باسم الدولة أو الرمز..." aria-label="البحث عن الدولة"/><div className="country-options">{filtered.map(c=><button key={c.iso} type="button" aria-pressed={country===c.iso} onClick={()=>{setCountry(c.iso);setOpen(false);}}><span>{flag(c.iso)} {names.of(c.iso)||c.iso}</span><b dir="ltr">{c.dial}</b></button>)}{!filtered.length&&<p>لا توجد نتائج.</p>}</div></div>}
  </div>;
}

function ContactSection() {
  const [kind, setKind] = useState("digital");
  const [sending,setSending]=useState(false);
  const [status,setStatus]=useState("");
  const [wantReply,setWantReply]=useState(true);
  const [country,setCountry]=useState("SA");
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
      .phone-entry{display:flex;gap:8px;align-items:stretch;direction:ltr;margin:-.8rem 0 1.3rem}.phone-entry>input{flex:1;min-width:0;margin:0}.country-picker{position:relative;flex-shrink:0;direction:rtl}.country-trigger{height:100%;display:flex;align-items:center;gap:8px;padding:0 12px;background:#24211c;color:#f0ece4;border:1px solid #ad9d8566;border-radius:4px;font:inherit;cursor:pointer}.country-menu{position:absolute;left:0;top:calc(100% + 8px);width:min(320px,80vw);z-index:20;background:#211f1b;border:1px solid #ad9d8566;border-radius:10px;padding:10px;box-shadow:0 16px 40px #0009}.country-menu input{margin:0 0 8px}.country-options{max-height:260px;overflow:auto}.country-options button{display:flex;justify-content:space-between;gap:10px;width:100%;padding:10px;background:transparent;border:0;color:#f0ece4;font:inherit;cursor:pointer;text-align:right}.country-options button:hover,.country-options button[aria-pressed=true]{background:#ad9d8522}.country-options b{color:#ad9d85;white-space:nowrap}\n      .contact-form textarea{resize:vertical;min-height:85px}
      .contact-form .reply-toggle{display:flex;align-items:center;gap:.65rem;margin-bottom:.8rem;cursor:pointer}
      .contact-form .reply-toggle input{width:1.15rem;height:1.15rem;margin:0;padding:0;accent-color:#ad9d85;flex-shrink:0}
      .contact-form .reply-help{font-size:.85rem;color:#c5c1b9;line-height:1.7;margin:0 0 1rem}
      .contact-form :focus-visible,.contact-choice:focus-visible{outline:2px solid #ad9d85;outline-offset:3px}
      .contact-submit{background:#ad9d85;color:#111110;border:0;padding:1rem 1.5rem;width:100%;font:inherit;font-weight:700;cursor:pointer}
      .contact-note{font-size:.85rem;color:#c5c1b9;line-height:1.8;margin-top:.8rem}
      .reply-dialog{box-sizing:border-box;width:min(460px,calc(100% - 32px));max-height:calc(100% - 32px);overflow:auto;border:1px solid #ad9d8566;border-radius:16px;padding:clamp(22px,5vw,36px);background:linear-gradient(145deg,#25231f,#141413 70%);color:#f0ece4;box-shadow:0 24px 100px #0009;font:inherit;text-align:right;direction:rtl}\n      .reply-dialog::backdrop{background:#000b;backdrop-filter:blur(7px)}\n      .reply-dialog .dialog-mark{width:48px;height:48px;display:grid;place-items:center;border:1px solid #ad9d8577;border-radius:50%;color:#ad9d85;margin-bottom:22px}\n      .reply-dialog h3{font-size:clamp(1.35rem,4vw,1.8rem);line-height:1.5;margin:0 0 10px;font-weight:700}\n      .reply-dialog p{font-size:.95rem;color:#c5c1b9;line-height:1.85;margin:0 0 18px}\n      .reply-dialog .dialog-data{background:#111110;border:1px solid #ad9d8544;border-radius:8px;padding:14px;margin-bottom:24px}\n      .reply-dialog .dialog-data small{display:block;color:#ad9d85;margin-bottom:8px}\n      .reply-dialog .dialog-data strong{display:block;overflow-wrap:anywhere;text-align:left;font-size:1.05rem}\n      .reply-dialog .dialog-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n      .reply-dialog button{border-radius:6px;padding:13px 8px;font:inherit;font-weight:700;cursor:pointer;border:1px solid #ad9d8566;background:transparent;color:#f0ece4}\n      .reply-dialog button.dialog-confirm{background:#ad9d85;color:#111110;border-color:#ad9d85}\n      .contact-link{display:inline-block;color:#f0ece4;text-decoration:underline;margin-top:.8rem}
      .contact-finale,.contact-finale *{box-sizing:border-box}
      .contact-inner>*,.contact-form,.phone-entry{min-width:0;max-width:100%}
      .contact-choice,.contact-submit,.contact-form label,.contact-note{overflow-wrap:anywhere}
      .contact-form input,.contact-form textarea{font-size:max(16px,1rem)}
      .phone-entry{position:relative}
      .country-picker{position:static}
      .country-menu{width:min(100%,360px);max-width:100%;left:0;right:auto}
      .country-options{max-height:min(260px,35dvh);overscroll-behavior:contain}
      .country-options button{min-height:44px}
      .country-options button span{min-width:0;overflow-wrap:anywhere}
      .country-trigger,.contact-submit,.reply-dialog button{min-height:48px}
      .reply-dialog{position:fixed!important;inset:auto!important;top:50%!important;left:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;margin:0!important;width:min(460px,calc(100vw - 32px))!important;height:auto;max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);text-align:center;overscroll-behavior:contain;overflow-y:auto;overflow-x:hidden;z-index:9999}\n      .reply-dialog:not([open]){display:none!important}\n      .reply-dialog[open]{display:block!important}\n      .reply-dialog>*{max-width:100%;min-width:0}\n      .reply-dialog .dialog-actions button{white-space:normal;overflow-wrap:anywhere}\n      .contact-finale{width:100%;max-width:100%;min-width:0}\n      .contact-inner{width:100%}\n      .phone-entry>input{width:0;flex:1 1 0%}\n      .country-menu{box-sizing:border-box}\n      @media(max-height:440px){.reply-dialog{padding:12px 16px}.reply-dialog .dialog-mark{margin-bottom:8px;width:36px;height:36px}.reply-dialog .dialog-data{margin-bottom:12px}.reply-dialog p{margin-bottom:10px}}
      .reply-dialog .dialog-mark{margin:0 auto 22px}
      .reply-dialog .dialog-data strong{text-align:center}
      .reply-dialog .dialog-actions{grid-template-columns:repeat(2,minmax(0,1fr))}
      .contact-note{text-align:center}
      .contact-note:empty{display:none}
      @media(max-width:850px){.contact-inner{grid-template-columns:minmax(0,1fr);max-width:640px}}
      @media(max-width:480px){.contact-finale{padding-inline:16px}.contact-inner{gap:2rem}.country-trigger{padding-inline:9px}.reply-dialog{padding:22px 16px}.reply-dialog .dialog-actions{grid-template-columns:minmax(0,1fr)}}
      @media(max-width:340px){.phone-entry{gap:5px}.country-trigger{gap:4px;padding-inline:6px}.contact-form input{padding-inline:8px}}
    `}</style>
    <div className="contact-inner">
      <div>
        <p className="contact-kicker" lang="en">LET'S CONNECT</p>
        <h2 id="contact-title">تواصل معي.</h2>
        <p className="contact-intro">اختر سبب تواصلك معي.</p>
        <button type="button" className="contact-choice" aria-pressed={kind==="digital"} onClick={()=>{setKind("digital");setStatus("");setWantReply(true)}}><small lang="en">01 / DIGITAL PRODUCTS</small><strong>خلّينا نبني منتجك الرقمي.</strong><span>حاب تتعلّم كيف تبني منتجك الرقمي، أو نشتغل عليه مع بعض كشركاء؟</span></button>
        <button type="button" className="contact-choice" aria-pressed={kind==="general"} onClick={()=>{setKind("general");setStatus("");setWantReply(true)}}><small lang="en">02 / GENERAL INQUIRIES</small><strong>حاب تتواصل معي؟</strong><span>سؤال، فكرة، اقتراح، أو حتى محادثة.</span></button>
      </div>
      <form key={kind} className="contact-form" onSubmit={async e=>{e.preventDefault();if(sending)return;const form=e.currentTarget;const d=new FormData(form);const baseMessage=kind==="digital"?["الاسم: "+d.get("name"),"المجال: "+d.get("field"),"المشكلة: "+d.get("problem"),"النتيجة: "+d.get("goal")].join("\n\n"):String(d.get("message")||"");const localNumber=String(d.get("replyContact")||"").trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[\s().-]/g,"");const dial=countryDialCodes.find(c=>c.iso===country)?.dial||"+966";const contact=localNumber.startsWith("+")?localNumber:localNumber?dial+(country==="IT"||country==="VA"?localNumber:localNumber.replace(/^0/,"")):"";if(wantReply&&!contact){setStatus("أضف وسيلة للتواصل أو ألغِ خيار الحصول على رد.");return;}if(wantReply){const phone=/^\+[1-9][0-9]{6,14}$/.test(contact.replace(/[\s().-]/g,""));if(!phone){setStatus("يرجى إدخال رقم واتساب مع رمز الدولة، مثل +9665XXXXXXXX.");return;}const dialog=form.querySelector<HTMLDialogElement>(".reply-dialog");if(!dialog){setStatus("تعذر فتح نافذة التأكيد.");return;}setConfirmContact(contact);dialog.returnValue="";const confirmed=await new Promise<boolean>(resolve=>{dialog.addEventListener("close",()=>resolve(dialog.returnValue==="confirm"),{once:true});dialog.showModal();});if(!confirmed){form.querySelector<HTMLInputElement>("[name=replyContact]")?.focus();return;}}const message=baseMessage+"\n\n"+(wantReply?"رقم الواتساب: "+contact:"لا يطلب المرسل ردًا.");setSending(true);setStatus("");try{const res=await fetch("/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:kind,message,website:d.get("website")})});const result=await res.json();if(!res.ok||!result.success)throw Error();setStatus("تم إرسال رسالتك بنجاح.");form.reset();setWantReply(true);}catch{setStatus("تعذر إرسال الرسالة. حاول مرة أخرى بعد قليل.");}finally{setSending(false);}}}>
        {kind==="digital" ? <>
        <label>اسمك<input name="name" autoComplete="name" required maxLength={120} placeholder="الاسم"/></label>
        <label>01 — ما مجالك أو خبرتك؟<textarea name="field" required maxLength={1500} rows={2} placeholder="عرّفني عن نفسك ومجالك."/></label>
        <label>02 — ما المشكلة التي تواجهك حاليًا؟<textarea name="problem" required maxLength={3000} rows={3} placeholder="احكي لي عن التحدي اللي بتواجهه."/></label>
        <label>03 — ما النتيجة التي ترغب في الوصول إليها؟<textarea name="goal" required maxLength={2000} rows={3} placeholder="شو حاب تحقق؟"/></label>
        </> : <label>رسالتك<textarea name="message" required maxLength={5000} rows={6} placeholder="اكتب اسمك ورسالتك هنا..."/></label>}
        <label className="reply-toggle"><input type="checkbox" checked={wantReply} onChange={e=>setWantReply(e.target.checked)} disabled={sending}/>أرغب في الحصول على رد</label>
        {wantReply && <><p className="reply-help">أضف رقم الواتساب مع رمز الدولة حتى أتمكن من الرد عليك.</p><label>رقم الواتساب</label><div className="phone-entry"><WhatsAppCountryPicker country={country} setCountry={setCountry}/><input aria-label="رقم الواتساب بدون رمز الدولة" name="replyContact" type="tel" dir="ltr" required maxLength={30} placeholder="رقم الجوال" autoComplete="tel-national"/></div></>}
        <dialog className="reply-dialog" aria-labelledby="reply-dialog-title" aria-describedby="reply-dialog-desc">
          <div className="dialog-mark" aria-hidden="true"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.8 7.3L3 20l1.2-4.7A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8 8c0 4 4 8 8 8l1-2-3-1-1 1c-2-1-3-2-4-4l1-1-1-3Z"/></svg></div>
          <h3 id="reply-dialog-title">هل رقم الواتساب صحيح؟</h3>
          <p id="reply-dialog-desc">راجع رقم الواتساب قبل الإرسال حتى أتمكن من الرد عليك.</p>
          <div className="dialog-data"><small>رقم الواتساب</small><strong dir="ltr">{confirmContact}</strong></div>
          <div className="dialog-actions"><button type="button" className="dialog-confirm" onClick={e=>e.currentTarget.closest("dialog")?.close("confirm")}>تأكيد الإرسال</button><button type="button" autoFocus onClick={e=>e.currentTarget.closest("dialog")?.close("edit")}>تعديل الرقم</button></div>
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
  const timelineRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    const markers = Array.from(timeline.querySelectorAll<HTMLElement>(".story-chapter-marker"));
    let frame = 0;
    const update = () => {
      frame = 0;
      const target = window.innerHeight * .55;
      const rect = timeline.getBoundingClientRect();
      timeline.style.setProperty("--lit-length", Math.max(0, Math.min(rect.height, target - rect.top)) + "px");
      markers.forEach(marker => marker.classList.toggle("is-lit", marker.getBoundingClientRect().top <= target));
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", schedule);
    return () => { window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); if(frame) window.cancelAnimationFrame(frame); };
  }, []);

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
            .personal-story-portrait {position:relative;isolation:isolate;aspect-ratio:4/5;display:flex;align-items:end;justify-content:center;overflow:hidden;background:radial-gradient(ellipse at 42% 30%,#75624b 0%,#493e32 24%,#29251f 47%,#171614 72%,#111110 100%);mask-image:linear-gradient(to bottom,transparent,#000 8%,#000 78%,transparent 100%);-webkit-mask-image:linear-gradient(to bottom,transparent,#000 8%,#000 78%,transparent 100%);}
            .personal-story-portrait::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 50% 85%,#080807aa,transparent 65%);pointer-events:none}
            .personal-story-portrait img {display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 10px 22px #0006);mask-image:linear-gradient(to bottom,#000 0%,#000 49%,rgba(0,0,0,.8) 58%,rgba(0,0,0,.22) 67%,transparent 73%);-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 49%,rgba(0,0,0,.8) 58%,rgba(0,0,0,.22) 67%,transparent 73%);}
            .personal-story-portrait::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#111110 0%,transparent 13%,transparent 87%,#111110 100%),linear-gradient(0deg,#111110 0%,#111110 28%,rgba(17,17,16,.95) 34%,rgba(17,17,16,.55) 43%,transparent 57%);}
            .personal-story-caption {text-align:center;font-size:10px;letter-spacing:.3em;color:#ad9d85;margin-top:1rem;direction:ltr;}
            .personal-story-copy {max-width:640px;min-width:0;}
            .personal-story-kicker {font-size:12px;letter-spacing:.24em;color:#ad9d85;margin:0 0 1rem;font-weight:500;}
            .personal-story #about-title {font-size:clamp(3rem,6vw,5rem);line-height:1.15;font-weight:700;letter-spacing:normal;color:#f0ece4;margin:0 0 2rem;}
            .personal-story-copy .story-paragraph {font-size:clamp(1.0625rem,1.4vw,1.1875rem);font-weight:400;line-height:2;color:#c5c1b9;margin:0 0 1.35em;overflow-wrap:break-word;}
            .personal-story-copy .story-opening {font-size:clamp(1.25rem,2vw,1.5rem);font-weight:500;color:#f0ece4;line-height:1.85;margin-bottom:1.4em;}
            .story-journey{position:relative;margin-top:clamp(2rem,5vw,4rem);padding-inline-start:clamp(1.4rem,3vw,2.5rem);border-inline-start:1px solid #ad9d8555}
            .story-chapter{position:relative;padding-bottom:clamp(2.5rem,6vw,5rem);min-width:0}
            .story-chapter:last-child{padding-bottom:0}
            .story-chapter-marker{position:absolute;inset-inline-start:calc(-1 * clamp(1.4rem,3vw,2.5rem) - 6px);top:.3rem;width:11px;height:11px;border:1px solid #ad9d85;border-radius:50%;background:#111110;display:grid;place-items:center}
            .story-chapter-marker span{width:5px;height:5px;border-radius:50%;background:#ad9d85}
            .story-chapter-label{font-size:.8rem;color:#ad9d85;margin:0 0 .7rem}
            .story-chapter h3{font-size:clamp(1.4rem,3vw,2.2rem);line-height:1.45;color:#f0ece4;margin:0 0 1.1rem;font-weight:600}
            .story-next{display:inline-flex;gap:.7rem;align-items:center;color:#ad9d85;text-decoration:none;border-bottom:1px solid #ad9d8566;padding-bottom:.5rem;min-height:44px}
            .story-journey::before{content:"";position:absolute;inset-inline-start:-1px;top:0;width:2px;height:var(--lit-length,0px);background:#e5c18a;box-shadow:0 0 9px #e5c18a88;pointer-events:none}
            .story-chapter-marker.is-lit{border-color:#ffe0a4;box-shadow:0 0 0 4px #e5c18a33,0 0 14px #e5c18a99}
            .story-chapter-marker.is-lit span{background:#ffe0a4}
            .story-chapter-marker{transition:box-shadow .2s,border-color .2s}
            @media(prefers-reduced-motion:reduce){.story-chapter-marker{transition:none}}
            @supports(animation-timeline:view()){ @media(prefers-reduced-motion:no-preference){.story-chapter{animation:story-arrival linear both;animation-timeline:view();animation-range:entry 0% entry 30%}@keyframes story-arrival{from{opacity:.45;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}}}
            @media(max-width:900px){.personal-story-layout{grid-template-columns:1fr;gap:2.5rem;max-width:640px}.personal-story-photo{position:static;grid-row:1;width:min(100%,380px);margin-inline:auto}.personal-story-copy{max-width:none}.personal-story-portrait{aspect-ratio:4/5}}
            @media(max-width:480px){.personal-story{padding-inline:1.5rem}.personal-story-photo{width:min(100%,300px)}}
          `}</style>
          <div className="personal-story-layout" dir="rtl">
            <div className="personal-story-copy">
              <p className="personal-story-kicker" lang="en">ABOUT ME</p>
              <h2 id="about-title">عنّي.</h2>
              <p className="story-paragraph story-opening">{story[0]}</p>
              <div ref={timelineRef} className="story-journey">
                {[
                  {title:"البداية",label:"الفضول",range:[1,2]},
                  {title:"بعمر 14 سنة",label:"من الفضول إلى التطبيق",range:[2,3]},
                  {title:"تجربة مختلفة",label:"من البرمجة إلى المبيعات",range:[3,5]},
                  {title:"نقطة التحول",label:"سؤال غيّر طريقة تفكيري",range:[5,7]},
                  {title:"الاستثمار في المعرفة",label:"فهم المنتجات الرقمية",range:[7,8]},
                  {title:"اليوم",label:"رحلة ما زالت مستمرة",range:[8,12]},
                ].map((chapter,index)=><article className="story-chapter" key={chapter.title}>
                  <div className="story-chapter-marker" aria-hidden="true"><span/></div>
                  <p className="story-chapter-label">{chapter.title}</p>
                  <h3>{chapter.label}</h3>
                  {story.slice(...(chapter.range as [number,number])).map((paragraph,i)=><p className="story-paragraph" key={i}>{paragraph}</p>)}
                  {index===5&&<a className="story-next" href="#videos">شاهد الرحلة على يوتيوب <span aria-hidden="true">←</span></a>}
                </article>)}
              </div>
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
          <nav aria-label="حساباتي الرسمية" style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            {socialProfiles.map((profile) => (
              <a key={profile.url} href={profile.url} target="_blank" rel="noopener noreferrer">{profile.label}</a>
            ))}
          </nav>
        </footer>
      </div>
    </main>
  );
}
