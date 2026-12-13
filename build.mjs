/* build.mjs — يبني صفحات الموقع الثابتة من data/books.json
   الاستخدام: node build.mjs */
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";

const BASE = "https://waladsaa-dotcom.github.io/kotob-taltes-thanawy/";
const D = JSON.parse(readFileSync("data/books.json", "utf8"));
const V = "9";
const YEAR = D.site.year;
const today = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const up = (depth) => "../".repeat(depth);
const asset = (depth) => up(depth) + "assets/";
const home = (depth) => (depth === 0 ? "./" : up(depth));
const branchName = (id) => (D.branches.find((b) => b.id === id) || {}).name || "";

function head({ title, desc, canonical, depth, jsonld }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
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
<meta name="theme-color" content="#0f766e">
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
<body${arguments[0].bodyAttrs || ""}>`;
}

function header(depth) {
  return `<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="${home(depth)}"><span class="logo">📚</span><span>كتب ثالثة ثانوي</span></a>
    <span class="pill" dir="ltr">${esc(YEAR)}</span>
  </div>
</header>`;
}

function footer(depth) {
  return `<footer class="wrap foot">
  <p>كل الكتب من المكتبة الإلكترونية لوزارة التربية والتعليم. الموقع مجاني، من غير تسجيل ولا تتبع.</p>
  <p class="dim">آخر تحديث: <span>${esc(D.site.updated)}</span> · <a href="${home(depth)}about/">عن الموقع</a></p>
</footer>
<script src="${asset(depth)}app.js?v=${V}" defer></script>
</body>
</html>`;
}

function officialCard(o, depth) {
  return `<article class="card"><h3>${esc(o.title)}</h3>
      <div class="badges"><span class="badge">${esc(o.term || "الترم الأول")}</span><span class="badge grey">${esc(o.lang)}</span>${o.size ? `<span class="badge grey">${esc(o.size)}</span>` : ""}</div>
      <a class="btn" href="${esc(o.url)}" target="_blank" rel="noopener">افتح الـ PDF</a></article>`;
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

/* ---------- الصفحة الرئيسية ---------- */
const subjectCardsHome = D.branches.map((b) => {
  const n = D.subjects.filter((s) => s.branches && s.branches.includes(b.id)).length;
  return `<a class="card" href="branch/${esc(b.id)}/"><div class="row"><span class="ic">🎓</span><span><span class="t">${esc(b.name)}</span><br><span class="s">${esc(b.desc)}</span><br><span class="s">${n} مواد</span></span></div></a>`;
}).join("");

const chips = D.subjects.map((s) => `<a class="chip" href="subject/${esc(s.id)}/">${esc(s.icon || "📘")} ${esc(s.name)} <small>(${s.official.length})</small></a>`).join("");
const officialCount = D.subjects.reduce((a, s) => a + s.official.length, 0);


const BRANCH_ANSWERS = D.branches.map((b) => {
  const list = D.subjects.filter((x) => x.branches && x.branches.includes(b.id) && !["lang2","religion","ict","national"].includes(x.id)).map((x) => x.name);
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

write("index.html", head({
  title: `كتب ثالثة ثانوي ${YEAR} — تحميل كتب الوزارة PDF لكل المواد والشعب`,
  desc: `كل كتب الوزارة للصف الثالث الثانوي (ثالثة ثانوي) ${YEAR} بصيغة PDF، مرتبة بالمادة والشعبة: علمي علوم، علمي رياضة، وأدبي. ${officialCount} كتاب بتحميل مباشر من المكتبة الإلكترونية للوزارة.`,
  canonical: BASE, depth: 0, jsonld: homeJsonld
}) + header(0) + `
<main id="app" class="wrap" tabindex="-1">
  <section class="hero">
    <h1>كتب ثالثة ثانوي <span dir="ltr">${esc(YEAR)}</span> — كتب الوزارة PDF</h1>
    <p class="lead">كل المواد والشعب في مكان واحد: PDF رسمي من المكتبة الإلكترونية لوزارة التربية والتعليم.</p>
    <div class="stats"><span class="stat">${D.subjects.length} مادة</span><span class="stat">${officialCount} كتاب وزارة</span></div>
  </section>
  <section class="answer">
    <h2>كتب ثالثة ثانوي ${esc(YEAR)}: كل كتب الوزارة الرسمية PDF</h2>
    <p>كتب ثالثة ثانوي ${esc(YEAR)}: كل كتب الوزارة الرسمية PDF لكل المواد والشعب، تحميل مباشر من المكتبة الإلكترونية لوزارة التربية والتعليم.</p>
    <p>الموقع بيغطي ${D.subjects.length} مادة و${officialCount} كتاب للترم الأول ${esc(YEAR)}، منها نسخ عربي وإنجليزي وفرنسي لمواد العلمي. مفيش تسجيل ولا اشتراك ولا إعلانات.</p>
  </section>
  <div class="search"><input id="q" type="search" inputmode="search" placeholder="دوّر على مادة أو كتاب… (كيمياء، الأحياء، الإحصاء)" aria-label="بحث"></div>
  <div id="results"></div>
  <h2>اختار شعبتك</h2>
  <div class="grid branches">${subjectCardsHome}</div>
  <h2>كل المواد</h2>
  <div class="chips">${chips}</div>
  <h2>أسئلة شائعة</h2>
  <section class="faq">
  ${faqHtml}
  </section>
  <div class="note">كتب الوزارة للترم الأول ${esc(YEAR)} نازلة كلها. الترم التاني الوزارة لسه ما نزّلتهوش على المكتبة الرسمية — أول ما ينزل هنضيفه.</div>
</main>
<script type="application/json" id="site-data">${JSON.stringify(D)}</script>
` + footer(0));

/* ---------- صفحات الشعب ---------- */
for (const b of D.branches) {
  const list = D.subjects.filter((s) => s.branches && s.branches.includes(b.id));
  const cards = list.map((s) => `<a class="card" href="../../subject/${esc(s.id)}/"><div class="row"><span class="ic">${esc(s.icon || "📘")}</span><span><span class="t">${esc(s.name)}</span><br><span class="s">${s.official.length} كتاب وزارة</span></span></div></a>`).join("");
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
  <nav class="crumbs" aria-label="مسار"><a href="../../">الرئيسية</a> <span>›</span> <span>${esc(b.name)}</span></nav>
  <h1>كتب ${esc(b.name)} — ثالثة ثانوي ${esc(YEAR)}</h1>
  <p class="lead">${esc(b.desc)}</p>
  <div class="list two">${cards}</div>
  <p class="dim"><a href="../../">كل المواد والشعب</a></p>
</main>
` + footer(2));
}

/* ---------- صفحات المواد ---------- */
for (const s of D.subjects) {
  const canonical = BASE + "subject/" + s.id + "/";
  const br = (s.branches || []).map(branchName).join(" · ");
  const langs = [...new Set(s.official.map((o) => o.lang))].join(" / ");
  const cards = s.official.map((o) => officialCard(o, 2)).join("");
  const siblings = D.subjects.filter((x) => x.id !== s.id && x.branches && s.branches && x.branches.some((b) => s.branches.includes(b))).slice(0, 8);
  const sibChips = siblings.map((x) => `<a class="chip" href="../../subject/${esc(x.id)}/">${esc(x.icon || "📘")} ${esc(x.name)}</a>`).join("");
  write(`subject/${s.id}/index.html`, head({
    title: `كتب ${s.name} للصف الثالث الثانوي ${YEAR} PDF — كتب الوزارة`,
    desc: `تحميل كتب ${s.name} لثالثة ثانوي ${YEAR} PDF رسمية من وزارة التربية والتعليم (${langs}). ${s.official.length} كتاب، الترم الأول${br ? " — " + br : ""}.`,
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
  <nav class="crumbs" aria-label="مسار"><a href="../../">الرئيسية</a> <span>›</span> <span>${esc(s.name)}</span></nav>
  <h1>${esc(s.icon || "📘")} ${esc(s.name)}</h1>
  ${br ? `<p class="dim">${esc(br)}</p>` : ""}
  <p class="lead">${esc(subjectSummary(s))}</p>
  ${s.note ? `<div class="note">${esc(s.note)}</div>` : ""}
  <h2>كتب الوزارة (رسمية)</h2>
  <p class="dim">PDF من المكتبة الإلكترونية لوزارة التربية والتعليم — الترم الأول ${esc(YEAR)}.</p>
  <div class="list two" id="books">${cards || '<p class="empty">مفيش كتب مضافة للمادة دي لسه.</p>'}</div>
  ${sibChips ? `<h2>مواد تانية</h2><div class="chips">${sibChips}</div>` : ""}
  <p class="dim"><a href="../../">كل المواد والشعب</a></p>
</main>
` + footer(2));
}

/* ---------- عن الموقع ---------- */
write("about/index.html", head({
  title: "عن الموقع — كتب ثالثة ثانوي",
  desc: "موقع مجاني لطلاب الصف الثالث الثانوي في مصر: كتب الوزارة الرسمية PDF للترم الأول، من غير تسجيل ولا تتبع.",
  canonical: BASE + "about/", depth: 1,
  jsonld: { "@context": "https://schema.org", "@type": "AboutPage", url: BASE + "about/", name: "عن الموقع", inLanguage: "ar" }
}) + header(1) + `
<main id="app" class="wrap" tabindex="-1">
  <nav class="crumbs" aria-label="مسار"><a href="../">الرئيسية</a> <span>›</span> <span>عن الموقع</span></nav>
  <h1>عن الموقع</h1>
  <p>موقع مجاني لطلاب الصف الثالث الثانوي في مصر. فيه كتب الوزارة الرسمية للترم الأول ${esc(YEAR)}، مرتبة بالمادة والشعبة.</p>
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
  { loc: BASE + "about/", p: "0.3" }
];
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>${u.p}</priority></url>`).join("\n")}
</urlset>
`);
writeFileSync("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);

console.log(`built: 1 home, ${D.branches.length} branches, ${D.subjects.length} subjects, about, sitemap (${urls.length} urls), robots`);
