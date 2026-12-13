/* build.mjs — يبني صفحات الموقع الثابتة من data/books.json
   الاستخدام: node build.mjs */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const BASE = "https://waladsaa-dotcom.github.io/kotob-taltes-thanawy/";
const D = JSON.parse(readFileSync("data/books.json", "utf8"));
const V = "13";
const INDE = "fc0fffa2c6224b7f78f9a8d149255f11";
const YEAR = D.site.year;
const today = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const up = (depth) => "../".repeat(depth);
const asset = (depth) => up(depth) + "assets/";
const home = (depth) => (depth === 0 ? "./" : up(depth));
const branchName = (id) => (D.branches.find((b) => b.id === id) || {}).name || "";

/* شارات حرفين ولون لكل مادة (بدل الإيموجي — شكلها ثابت على كل الأجهزة) */
const MONO = { arabic: "عر", english: "En", french1: "Fr", lang2: "L2", chemistry: "كم", physics: "في", biology: "أح", mathpure: "بح", mathapplied: "تط", statistics: "إح", history: "تا", geography: "جغ", ict: "IT", national: "وط", psych: "نس", religion: "دي" };
const COLOR = { arabic: "#E9724C", english: "#5B9BB5", french1: "#9B7BB8", lang2: "#7FB89A", chemistry: "#E0A32E", physics: "#C4703F", biology: "#C85C7C", mathpure: "#6B7FB0", mathapplied: "#4E9A8F", statistics: "#B08A3E", history: "#A9603A", geography: "#5E8FA8", ict: "#7C6BA8", national: "#C4503A", psych: "#8E6BAF", religion: "#C9962E" };
const FALLBACK = ["#E9724C", "#5B9BB5", "#9B7BB8", "#7FB89A", "#E0A32E", "#C85C7C"];
const shortName = (s) => String(s.name || "").replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
const mono = (s, i) => MONO[s.id] || (s.name || "").replace(/\s/g, "").slice(0, 2) || "ك";
const color = (s, i) => COLOR[s.id] || FALLBACK[i % FALLBACK.length];
const BCOLOR = { sci: "#C4503A", math: "#A9761B", lit: "#7C5C9B" };
const BMONO = { sci: "ع", math: "ر", lit: "أ" };

const officialCount = D.subjects.reduce((a, s) => a + s.official.length, 0);

function head({ title, desc, canonical, depth, jsonld, bodyAttrs = "" }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="كتب ثالثة ثانوي">
<meta property="og:locale" content="ar_EG">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="theme-color" id="tc" content="#E9724C">
<script>try{var t=localStorage.getItem("kt-theme")||((window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light");document.documentElement.setAttribute("data-theme",t);}catch(e){}</script>
<link rel="stylesheet" href="${asset(depth)}style.css?v=${V}">
<link rel="icon" type="image/png" sizes="16x16" href="${BASE}assets/brand/favicon-16.png">
<link rel="icon" type="image/png" sizes="32x32" href="${BASE}assets/brand/favicon-32.png">
<link rel="icon" type="image/png" sizes="48x48" href="${BASE}assets/brand/favicon-48.png">
<link rel="icon" type="image/png" sizes="192x192" href="${BASE}assets/brand/favicon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="${BASE}assets/brand/apple-touch-icon.png">
<link rel="manifest" href="${BASE}site.webmanifest">
<meta property="og:image" content="${BASE}assets/brand/og-image.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="كتب ثالثة ثانوي 2026-2027 — كتب الوزارة الرسمية PDF">
<meta name="twitter:image" content="${BASE}assets/brand/og-image.jpg">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ""}
</head>
<body${bodyAttrs}>`;
}

function header(depth, opts = {}) {
  return `<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="${home(depth)}"><span class="mark">ث</span><span>كتب ثالثة ثانوي</span></a>
    <span class="hacts">
      <a class="toplink" href="${home(depth)}plan/">جدول مذاكرة</a>
      <button class="themebtn" id="theme" type="button" aria-pressed="false" aria-label="الوضع الليلي"><span class="sun"></span></button>
    </span>
  </div>
</header>`;
}

function footer(depth) {
  const nav = [
    `<a href="${home(depth)}">الرئيسية</a>`,
    ...D.branches.map((x) => `<a href="${home(depth)}branch/${x.id}/">كتب ${esc(x.name)}</a>`),
    `<a href="${home(depth)}plan/">جدول مذاكرة</a>`,
    `<a href="${home(depth)}about/">عن الموقع</a>`
  ].join("");
  return `<footer class="wrap foot">
  <nav class="footnav" aria-label="روابط الموقع">${nav}</nav>
  <p>كل الكتب من المكتبة الإلكترونية لوزارة التربية والتعليم. الموقع مجاني، من غير تسجيل ولا تتبع.</p>
  <p>آخر تحديث: <span>${esc(D.site.updated)}</span> · <a href="${home(depth)}about/">عن الموقع</a></p>
</footer>
<script src="${asset(depth)}app.js?v=${V}" defer></script>
</body>
</html>`;
}

function officialCard(o, dup, s, i) {
  const t = dup ? `${o.title} — ${o.lang}` : o.title;
  const key = `dl-${s.id}-${i}`;
  const page = BASE + "subject/" + s.id + "/";
  const share = "https://wa.me/?text=" + encodeURIComponent(`${t} (${s.name}) — كتب ثالثة ثانوي ${YEAR}: ${page}`);
  return `<article class="card"><h3>${esc(t)}</h3>
      <div class="badges"><span class="badge">${esc(o.term || "الترم الأول")}</span><span class="badge grey">${esc(o.lang)}</span>${o.size ? `<span class="badge grey">${esc(o.size)}</span>` : ""}</div>
      <a class="btn" href="${esc(o.url)}" target="_blank" rel="noopener" data-book data-ns="kotobtaltesthanawy" data-key="${key}" data-title="${esc(t)}" data-subject="${esc(s.name)}" data-page="${esc(page)}">حمّل الكتاب</a>
      <div class="bfoot">
        <span class="dlcount" data-count data-ns="kotobtaltesthanawy" data-key="${key}">—</span>
        <a class="share" href="${esc(share)}" target="_blank" rel="noopener" aria-label="شارك الكتاب على واتساب"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm0 18.15c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.24-8.24s8.24 3.7 8.24 8.24-3.7 8.24-8.18 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.96-.14.17-.29.19-.54.06-.25-.12-1.06-.39-2.02-1.25-.75-.67-1.25-1.49-1.4-1.74-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.44 1.03 2.6c.12.17 1.75 2.79 4.26 3.81.6.26 1.06.41 1.42.53.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.19.21-.58.21-1.08.14-1.19-.06-.1-.23-.16-.48-.28z"/></svg>واتساب</a>
      </div></article>`;
}

function subjectSummary(s) {
  const bs = s.branches || [];
  let where;
  if (bs.length === 3) where = "مادة أساسية في الشعب الثلاثة (علمي علوم، علمي رياضة، وأدبي)";
  else if (bs.includes("sci") && bs.includes("math")) where = "مادة أساسية في علمي علوم وعلمي رياضة";
  else if (bs.includes("lit") && bs.length === 1) where = "مادة أساسية في الشعبة الأدبية";
  else if (bs.length === 0) where = "مادة مش ضمن مواد المجموع في الثانوية العامة";
  else where = "مادة في " + bs.map(branchName).join(" و");
  const langs = [...new Set(s.official.map((o) => o.lang))];
  const langTxt = langs.length > 1 ? " بنسخ " + langs.join(" و") + " حسب لغة الدراسة" : "";
  return s.name + " " + where + ". على الصفحة دي " + s.official.length + " كتاب وزارة للصف الثالث الثانوي " + YEAR + " (الترم الأول)" + langTxt + "، بروابط تحميل PDF مباشرة من المكتبة الإلكترونية لوزارة التربية والتعليم.";
}

function write(p, html) {
  mkdirSync(p.split("/").slice(0, -1).join("/") || ".", { recursive: true });
  writeFileSync(p, html);
}

/* ---------- بيانات كارت «كتاب النهاردة» ---------- */
const allBooks = [];
D.subjects.forEach((s, i) => {
  s.official.forEach((o) => allBooks.push({ t: o.title, s: s.name, l: o.lang, z: o.size || "", u: o.url }));
});
const dayIndex = Math.floor(Date.now() / 86400000) % allBooks.length;
const todayBook = allBooks[dayIndex];
const dailyAttr = esc(JSON.stringify(allBooks));

const dailyCard = `<a class="daily reveal" href="${esc(todayBook.u)}" target="_blank" rel="noopener" data-daily="${dailyAttr}">
      <span class="spine"></span>
      <span class="dtxt"><span class="dlbl">كتاب النهاردة · بيتغير كل يوم</span><b data-dt>${esc(todayBook.t)}</b><i data-dm>PDF · ${esc(todayBook.l)}${todayBook.z ? " · " + esc(todayBook.z) : ""}</i></span>
      <span class="open">افتحه</span>
    </a>`;

/* ---------- الرئيسية ---------- */
const branchCards = D.branches.map((b) => {
  const n = D.subjects.filter((s) => s.branches && s.branches.includes(b.id)).length;
  const c = BCOLOR[b.id] || "#C4503A";
  return `<a class="b reveal" href="branch/${esc(b.id)}/"><span class="bi" style="background:${c}1f;color:${c}">${esc(BMONO[b.id] || "ش")}</span><b>${esc(b.name)}</b><i>${n} مواد</i></a>`;
}).join("\n      ");

const subjectRows = D.subjects.map((s, i) => {
  const c = color(s, i);
  return `<a class="s reveal" href="subject/${esc(s.id)}/" title="${esc(s.name)}"><span class="d" style="background:${c}1f;color:${c}">${esc(mono(s, i))}</span><span class="sn"><b>${esc(shortName(s))}</b><i>${s.official.length} كتب</i></span><span class="ch">‹</span></a>`;
}).join("\n      ");

const BRANCH_ANSWERS = D.branches.map((b) => {
  const list = D.subjects.filter((x) => x.branches && x.branches.includes(b.id) && !["lang2", "religion", "ict", "national"].includes(x.id)).map((x) => x.name);
  return `${b.name}: ${list.join("، ")}`;
}).join(". ");

const FAQ = [
  { q: "فين ألاقي كتب الوزارة للصف الثالث الثانوي؟", a: `كتب الوزارة موجودة في المكتبة الإلكترونية لوزارة التربية والتعليم (studentbooks.moe.gov.eg). الموقع ده بيجمع روابط الكتب الرسمية لكل مادة في صفحات مرتبة، والتحميل نفسه بيتم من سيرفرات الوزارة.` },
  { q: "هل تحميل الكتب مجاني؟", a: `أيوه، التحميل مجاني بالكامل. كل الكتب PDF رسمية من الوزارة، ومن غير تسجيل ولا اشتراك ولا إعلانات.` },
  { q: "إيه الفرق بين الشعب في ثالثة ثانوي؟", a: `${BRANCH_ANSWERS}.` },
  { q: "إيه مواد علمي علوم؟", a: `مواد علمي علوم داخل المجموع: اللغة العربية، اللغة الأجنبية الأولى، الأحياء، الفيزياء، الكيمياء.` },
  { q: "كتب الترم التاني نزلت؟", a: `لأ. المتاح حالياً على المكتبة الرسمية كتب الترم الأول ${YEAR}، والترم التاني هيتضاف أول ما الوزارة تنزّله.` },
  { q: "كام كتاب على الموقع؟", a: `${officialCount} كتاب وزارة في ${D.subjects.length} مادة، منها نسخ عربي وإنجليزي وفرنسي لمواد العلمي.` }
];
const faqHtml = FAQ.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n  ");

const homeJsonld = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": BASE + "#website", url: BASE, name: "كتب ثالثة ثانوي", inLanguage: "ar", description: "كتب الوزارة الرسمية للصف الثالث الثانوي 2026-2027 بصيغة PDF، مرتبة بالمادة والشعبة." },
    { "@type": "CollectionPage", "@id": BASE + "#page", url: BASE, name: `كتب ثالثة ثانوي ${YEAR} — كتب الوزارة PDF`, isPartOf: { "@id": BASE + "#website" }, inLanguage: "ar" },
    { "@type": "ItemList", name: "المواد", numberOfItems: D.subjects.length, itemListElement: D.subjects.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: BASE + "subject/" + s.id + "/" })) },
    { "@type": "FAQPage", "@id": BASE + "#faq", inLanguage: "ar", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }
  ]
};

const waShare = "https://wa.me/?text=" + encodeURIComponent(`كتب ثالثة ثانوي ${YEAR} — كل كتب الوزارة الرسمية PDF في مكان واحد: ${BASE}`);

write("index.html", head({
  title: `كتب ثالثة ثانوي ${YEAR} — تحميل كتب الوزارة PDF لكل المواد والشعب`,
  desc: `كل كتب الوزارة للصف الثالث الثانوي (ثالثة ثانوي) ${YEAR} بصيغة PDF، مرتبة بالمادة والشعبة: علمي علوم، علمي رياضة، وأدبي. ${officialCount} كتاب بتحميل مباشر من المكتبة الإلكترونية للوزارة.`,
  canonical: BASE, depth: 0, jsonld: homeJsonld
}) + header(0) + `
<main id="app" class="wrap" tabindex="-1">
  <div class="banner" id="newbanner" hidden><b>نزل كتاب جديد</b><span data-nb></span><button type="button" class="bclose" data-nbclose>تم</button></div>
  <section class="hero">
    <div class="hero-row"><span class="mark">ث</span><span class="yr" dir="ltr">${esc(YEAR)}</span></div>
    <p class="hey">أهلاً بيك</p>
    <h1>كتب <em>ثالثة ثانوي</em></h1>
    <p class="hero-sub">كل كتب الوزارة الرسمية PDF لكل المواد والشعب — تحميل مباشر من المكتبة الإلكترونية لوزارة التربية والتعليم.</p>
    <div class="hero-chips"><span class="hchip">${D.subjects.length} مادة</span><span class="hchip">${officialCount} كتاب</span><span class="hchip">من غير تسجيل</span></div>
  </section>

  <div class="search"><input id="q" type="search" inputmode="search" placeholder="دوّر على مادة أو كتاب…" aria-label="بحث"><button class="go" type="button" id="go">ابحث</button></div>
  <div id="results"></div>

  ${dailyCard}

  <a class="daily" id="resume" hidden href="#">
      <span class="spine"></span>
      <span class="dtxt"><span class="dlbl">كمّل من حيث ما وقفت</span><b data-rt></b><i data-rs></i></span>
      <span class="open">افتحه</span>
    </a>

  <h2>اختار شعبتك</h2>
  <div class="branches">
      ${branchCards}
  </div>

  <h2>المواد</h2>
  <div class="subs">
      ${subjectRows}
  </div>
  <a class="plancard reveal" href="${home(0)}plan/">
      <span class="pico">ج</span>
      <span class="ptxt"><b>جدول مذاكرة في دقيقة</b><i>اكتب مادتك في كل يوم، وسيبه على جهازك، واطبعه وعلّقه قدامك.</i></span>
      <span class="pgo">‹</span>
    </a>
  <a class="cta" href="${esc(waShare)}" target="_blank" rel="noopener">ابعت اللينك لأصحابك</a>

  <section class="answer">
    <h2>كتب ثالثة ثانوي ${esc(YEAR)}: كل كتب الوزارة الرسمية PDF</h2>
    <p>كتب ثالثة ثانوي ${esc(YEAR)}: كل كتب الوزارة الرسمية PDF لكل المواد والشعب، تحميل مباشر من المكتبة الإلكترونية لوزارة التربية والتعليم.</p>
    <p>الموقع بيغطي ${D.subjects.length} مادة و${officialCount} كتاب للترم الأول ${esc(YEAR)}، منها نسخ عربي وإنجليزي وفرنسي لمواد العلمي. مفيش تسجيل ولا اشتراك ولا إعلانات.</p>
  </section>

  <h2>أسئلة شائعة</h2>
  <section class="faq">
  ${faqHtml}
  </section>

  <div class="note">كتب الوزارة للترم الأول ${esc(YEAR)} نازلة كلها. الترم التاني الوزارة لسه ما نزّلتهوش على المكتبة الرسمية — أول ما ينزل هنضيفه.</div>
  <button type="button" class="btn alt" id="asknotify">فعّل تنبيه الكتب الجديدة</button>
  <p class="dim" style="text-align:center">التنبيه بيوصلك على المتصفح أول ما تفتح الموقع وتلاقي كتاب جديد. مفيش إيميل ولا رقم تليفون.</p>
</main>
<script type="application/json" id="site-data">${JSON.stringify(D)}</script>
` + footer(0));

/* ---------- صفحات الشعب ---------- */
for (const b of D.branches) {
  const list = D.subjects.filter((s) => s.branches && s.branches.includes(b.id));
  const cards = list.map((s, i) => `<a class="card" href="../../subject/${esc(s.id)}/"><h3>${esc(s.name)}</h3>
      <div class="badges"><span class="badge">${s.official.length} كتاب وزارة</span><span class="badge grey">${esc(s.official.map((o) => o.lang).filter((v, k, a) => a.indexOf(v) === k).join(" / "))}</span></div>
      <span class="btn alt">شوف كتب المادة</span></a>`).join("\n      ");
  const canonical = BASE + "branch/" + b.id + "/";
  write(`branch/${b.id}/index.html`, head({
    title: `كتب الصف الثالث الثانوي ${b.name} ${YEAR} PDF — كل المواد`,
    desc: `كل كتب وزارة ${b.name} لثالثة ثانوي ${YEAR} PDF: ${list.map((s) => s.name).join("، ")}. تحميل مباشر من المكتبة الإلكترونية للوزارة.`,
    canonical, depth: 2,
    jsonld: {
      "@context": "https://schema.org", "@graph": [
        { "@type": "CollectionPage", url: canonical, name: `كتب ${b.name} — الصف الثالث الثانوي ${YEAR}`, inLanguage: "ar" },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: BASE },
          { "@type": "ListItem", position: 2, name: b.name, item: canonical }] },
        { "@type": "ItemList", numberOfItems: list.length, itemListElement: list.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: BASE + "subject/" + s.id + "/" })) }
      ]
    }
  }) + header(2) + `
<main id="app" class="wrap" tabindex="-1">
  <section class="hero page">
    <div class="hero-row"><span class="mark">${esc(BMONO[b.id] || "ش")}</span><span class="yr" dir="ltr">${esc(YEAR)}</span></div>
    <nav class="crumbs" aria-label="مسار"><a href="../../">الرئيسية</a><span>›</span>${esc(b.name)}</nav>
    <h1>كتب ${esc(b.name)}</h1>
    <p class="hero-sub">${list.length} مواد · ${list.reduce((a, s) => a + s.official.length, 0)} كتاب وزارة</p>
  </section>
  <div class="list two" style="margin-top:16px">${cards}</div>
  <h2>شعب تانية</h2>
  <div class="chips">${D.branches.filter((x) => x.id !== b.id).map((x) => `<a class="chip" href="../${esc(x.id)}/">كتب ${esc(x.name)}</a>`).join("")}</div>
  <a class="cta" href="../../" style="margin-top:14px">كل المواد والشعب</a>
</main>
` + footer(2));
}

/* ---------- صفحات المواد ---------- */
for (const s of D.subjects) {
  const canonical = BASE + "subject/" + s.id + "/";
  const br = (s.branches || []).map(branchName).join(" · ");
  const langs = [...new Set(s.official.map((o) => o.lang))].join(" / ");
  const titles = s.official.map((o) => o.title);
  const dup = new Set(titles).size !== titles.length;
  const cards = s.official.map((o, i) => officialCard(o, dup, s, i)).join("");
  const idx = D.subjects.indexOf(s);
  const c = color(s, idx);
  const siblings = D.subjects.filter((x) => x.id !== s.id && x.branches && s.branches && x.branches.some((b) => s.branches.includes(b))).slice(0, 8);
  const sibChips = siblings.map((x, i) => `<a class="chip" href="../../subject/${esc(x.id)}/">${esc(x.name)} <small>(${x.official.length})</small></a>`).join("");
  write(`subject/${s.id}/index.html`, head({
    title: `كتب ${s.name} للصف الثالث الثانوي ${YEAR} PDF — كتب الوزارة`,
    desc: `تحميل كتب ${s.name} لثالثة ثانوي ${YEAR} PDF رسمية من وزارة التربية والتعليم (${langs}). ${s.official.length} كتاب الترم الأول${br ? " — " + br : ""}.`,
    canonical, depth: 2,
    jsonld: {
      "@context": "https://schema.org", "@graph": [
        { "@type": "CollectionPage", url: canonical, name: `كتب ${s.name} — الصف الثالث الثانوي ${YEAR}`, inLanguage: "ar" },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: BASE },
          { "@type": "ListItem", position: 2, name: s.name, item: canonical }] },
        { "@type": "ItemList", numberOfItems: s.official.length, itemListElement: s.official.map((o, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "CreativeWork", name: `${o.title} — ${s.name} (${o.lang})`, url: o.url, inLanguage: o.lang === "عربي" ? "ar" : o.lang === "إنجليزي" ? "en" : "fr", isPartOf: { "@type": "Book", name: `كتاب ${s.name} — الصف الثالث الثانوي ${YEAR}` } } })) }
      ]
    }
  }) + header(2) + `
<main id="app" class="wrap" tabindex="-1" data-subject="${esc(s.id)}">
  <section class="hero page">
    <div class="hero-row"><span class="mark" style="background:${c};color:#fff">${esc(mono(s, idx))}</span><span class="yr" dir="ltr">${esc(YEAR)}</span></div>
    <nav class="crumbs" aria-label="مسار"><a href="../../">الرئيسية</a><span>›</span>${esc(s.name)}</nav>
    <h1>كتب ${esc(s.name)}</h1>
    <p class="hero-sub">${s.official.length} كتاب وزارة · ${esc(br || "مادة عامة")}</p>
  </section>
  <p class="lead">${esc(subjectSummary(s))}</p>
  ${s.note ? `<div class="note">${esc(s.note)}</div>` : ""}
  <h2>كتب الوزارة (رسمية)</h2>
  <p class="dim">PDF من المكتبة الإلكترونية لوزارة التربية والتعليم — الترم الأول <bdi>${esc(YEAR)}</bdi>.</p>
  <div class="list two" id="books">${cards || '<p class="empty">مفيش كتب مضافة للمادة دي لسه.</p>'}</div>
  ${(s.branches || []).length ? `<h2>كتب الشعبة</h2><div class="chips">${(s.branches || []).map((bid) => `<a class="chip" href="../../branch/${esc(bid)}/">كل مواد ${esc(branchName(bid))}</a>`).join("")}</div>` : ""}
  ${sibChips ? `<h2>مواد تانية</h2><div class="chips">${sibChips}</div>` : ""}
  <a class="cta" href="../../" style="margin-top:16px">كل المواد والشعب</a>
</main>
` + footer(2));
}

/* ---------- جدول المذاكرة ---------- */
const DAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
const SLOTS = ["صباح", "بعد الضهر", "بالليل"];
const planRows = DAYS.map((day) => `    <div class="pday"><b>${esc(day)}</b>${SLOTS.map((sl) => `<input type="text" list="subs" placeholder="${esc(sl)}" aria-label="${esc(day)} — ${esc(sl)}">`).join("")}</div>`).join("\n");
const subsList = `<datalist id="subs">${D.subjects.map((x) => `<option value="${esc(shortName(x))}"></option>`).join("")}</datalist>`;
write("plan/index.html", head({
  title: `جدول مذاكرة للصف الثالث الثانوي ${YEAR} — كتب ثالثة ثانوي`,
  desc: `جدول مذاكرة أسبوعي بسيط لطلاب ثالثة ثانوي ${YEAR}: تكتب فيه موادك لكل يوم، بيتسجل على جهازك بس من غير حساب، وتقدر تطبعه.`,
  canonical: BASE + "plan/", depth: 1,
  jsonld: { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", url: BASE + "plan/", name: "جدول مذاكرة", inLanguage: "ar" },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: BASE },
      { "@type": "ListItem", position: 2, name: "جدول مذاكرة", item: BASE + "plan/" }] }
  ] }
}) + header(1) + `
<main id="app" class="wrap" tabindex="-1">
  <section class="hero page">
    <div class="hero-row"><span class="mark">ث</span><span class="yr" dir="ltr">${esc(YEAR)}</span></div>
    <nav class="crumbs" aria-label="مسار"><a href="../">الرئيسية</a><span>›</span>جدول مذاكرة</nav>
    <h1>جدول مذاكرة</h1>
    <p class="hero-sub">اكتب مادتك في كل وقت، واطبعه وعلّقه قدامك.</p>
  </section>
  <p class="lead">الجدول بيتسجل على جهازك انت بس — مفيش حساب ولا سيرفر ولا حد بيشوفه.</p>
  <div class="phead" aria-hidden="true"><span></span>${SLOTS.map((sl) => `<span>${esc(sl)}</span>`).join("")}</div>
  <div class="plan" id="plan">
${planRows}
  </div>
  <div class="pactions">
    <button type="button" class="btn" id="plan-print">اطبع الجدول</button>
    <button type="button" class="btn alt" id="plan-clear">امسح الكل</button>
  </div>
  ${subsList}
  <p class="dim" id="plan-status" role="status"></p>
  <h2>نصايح سريعة</h2>
  <p class="dim">قسّم المادة على أكتر من يوم، وسيب يوم مراجعة قبل كل امتحان. الكتب كلها PDF على الموقع، فتقدر تفتح أي كتاب وتذاكر منه على طول.</p>
  <a class="cta" href="../" style="margin-top:14px">كل المواد والكتب</a>
</main>
` + footer(1));

/* ---------- عن الموقع ---------- */
write("about/index.html", head({
  title: "عن الموقع — كتب ثالثة ثانوي",
  desc: "موقع مجاني لطلاب الصف الثالث الثانوي في مصر: كتب الوزارة الرسمية PDF للترم الأول، من غير تسجيل ولا تتبع.",
  canonical: BASE + "about/", depth: 1,
  jsonld: { "@context": "https://schema.org", "@graph": [
    { "@type": "AboutPage", url: BASE + "about/", name: "عن الموقع — كتب ثالثة ثانوي", inLanguage: "ar" },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: BASE },
      { "@type": "ListItem", position: 2, name: "عن الموقع", item: BASE + "about/" }] }
  ] }
}) + header(1, { about: true }) + `
<main id="app" class="wrap" tabindex="-1">
  <section class="hero page">
    <div class="hero-row"><span class="mark">ث</span><span class="yr" dir="ltr">${esc(YEAR)}</span></div>
    <nav class="crumbs" aria-label="مسار"><a href="../">الرئيسية</a><span>›</span>عن الموقع</nav>
    <h1>عن الموقع</h1>
    <p class="hero-sub">مجاني، من غير تسجيل، وكل الكتب من الوزارة مباشرة.</p>
  </section>
  <p class="lead">موقع مجاني لطلاب الصف الثالث الثانوي في مصر. فيه كتب الوزارة الرسمية للترم الأول ${esc(YEAR)}، مرتبة بالمادة والشعبة.</p>
  <h2>المصادر</h2>
  <p>كل الكتب من <a href="${esc(D.site.sources.official.url)}" target="_blank" rel="noopener">${esc(D.site.sources.official.label)}</a> مباشرة.</p>
  <h2>إزاي تضيف كتاب أو مادة</h2>
  <p>كل بيانات الموقع في ملف واحد: <code>data/books.json</code>. عشان تضيف كتاب، افتح الملف وزوّد سطر جوه <code>official</code> بتاع المادة:</p>
  <p><code>{"title":"اسم الكتاب","lang":"عربي","term":"الترم الأول","url":"https://…pdf","size":"18 MB"}</code></p>
  <p>وعشان تضيف مادة جديدة، انسخ مادة موجودة كلها وغيّر <code>id</code> و<code>name</code>، وبعدين شغّل <code>node build.mjs</code>.</p>
  <p class="dim">الملف على GitHub: <a href="https://github.com/waladsaa-dotcom/kotob-taltes-thanawy/edit/main/data/books.json" target="_blank" rel="noopener">عدّل data/books.json</a></p>
  <h2>ملاحظة</h2>
  <p class="dim">الموقع مش تابع لوزارة التربية والتعليم. الروابط بتتغير — لو رابط كتاب وقف، بلّغنا.</p>
</main>
` + footer(1));

/* ---------- sitemap + robots ---------- */
const urls = [
  { loc: BASE, p: "1.0" },
  ...D.branches.map((b) => ({ loc: BASE + "branch/" + b.id + "/", p: "0.8" })),
  ...D.subjects.map((s) => ({ loc: BASE + "subject/" + s.id + "/", p: "0.9" })),
  { loc: BASE + "plan/", p: "0.6" },
  { loc: BASE + "about/", p: "0.3" }
];
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>${u.p}</priority></url>`).join("\n")}
</urlset>
`);
writeFileSync(`${INDE}.txt`, INDE);
writeFileSync("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);

console.log(`built: 1 home, ${D.branches.length} branches, ${D.subjects.length} subjects, about, sitemap (${urls.length} urls), robots`);
