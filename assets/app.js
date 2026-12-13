/* كتب تالتة ثانوي — موقع ثابت، كل البيانات في data/books.json */
(function () {
  "use strict";

  var REPO = "https://github.com/waladsaa-dotcom/books3sec";
  var D = null;
  var app = document.getElementById("app");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function subj(id) { return D.subjects.filter(function (s) { return s.id === id; })[0]; }
  function branch(id) { return D.branches.filter(function (b) { return b.id === id; })[0]; }
  function money(n) { return Number(n).toLocaleString("en-US") + " ج.م"; }
  function countAll(key) {
    return D.subjects.reduce(function (a, s) { return a + (s[key] ? s[key].length : 0); }, 0);
  }
  function subjectChip(s) {
    var n = (s.official ? s.official.length : 0) + (s.external ? s.external.length : 0);
    return '<a class="chip" href="#/subject/' + esc(s.id) + '">' + esc(s.icon || "📘") + " " + esc(s.name) +
      " <small>(" + n + ")</small></a>";
  }
  function render(html) {
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function viewHome() {
    var shared = D.subjects.filter(function (s) { return s.branches && s.branches.length === 3; });
    var branches = D.branches.map(function (b) {
      var n = D.subjects.filter(function (s) { return s.branches && s.branches.indexOf(b.id) > -1; }).length;
      return '<a class="card" href="#/branch/' + esc(b.id) + '"><div class="row"><span class="ic">🎓</span>' +
        '<span><span class="t">' + esc(b.name) + '</span><br><span class="s">' + esc(b.desc) + '</span><br>' +
        '<span class="s">' + n + " مواد</span></span></div></a>";
    }).join("");

    return '' +
      '<section class="hero">' +
        '<h1>كل كتب تالتة ثانوي في مكان واحد</h1>' +
        '<p class="lead">كتب الوزارة الرسمية PDF + الكتب الخارجية بأسعارها وروابط الشراء. العام الدراسي ' + esc(D.site.year) + '.</p>' +
        '<div class="stats">' +
          '<span class="stat">' + D.subjects.length + ' مادة</span>' +
          '<span class="stat">' + countAll("official") + ' كتاب وزارة</span>' +
          '<span class="stat">' + countAll("external") + ' كتاب خارجي</span>' +
        '</div>' +
      '</section>' +
      '<div class="search"><input id="q" type="search" inputmode="search" placeholder="دوّر على مادة أو كتاب… (كيمياء، الامتحان، برافو)" aria-label="بحث"></div>' +
      '<div id="results"></div>' +
      '<h2>اختار شعبتك</h2><div class="grid branches">' + branches + '</div>' +
      '<h2>مواد كل الشعب</h2><div class="chips">' + shared.map(subjectChip).join("") + '</div>' +
      '<h2>كل المواد</h2><div class="chips">' + D.subjects.map(subjectChip).join("") + '</div>' +
      '<div class="note">كتب الوزارة للترم الأول ' + esc(D.site.year) + ' نازلة كلها. الترم التاني الوزارة لسه ما نزّلتهوش على المكتبة الرسمية — أول ما ينزل هنضيفه.</div>';
  }

  function viewBranch(id) {
    var b = branch(id);
    if (!b) return viewMissing();
    var list = D.subjects.filter(function (s) { return s.branches && s.branches.indexOf(id) > -1; });
    var cards = list.map(function (s) {
      var o = s.official ? s.official.length : 0, e = s.external ? s.external.length : 0;
      return '<a class="card" href="#/subject/' + esc(s.id) + '"><div class="row"><span class="ic">' + esc(s.icon || "📘") + '</span>' +
        '<span><span class="t">' + esc(s.name) + '</span><br><span class="s">' + o + ' كتاب وزارة · ' + e + ' كتاب خارجي</span></span></div></a>';
    }).join("");
    return '<a class="back" href="#/">→ الرئيسية</a><h1>' + esc(b.name) + '</h1><p class="lead">' + esc(b.desc) + '</p>' +
      '<div class="list two">' + cards + '</div>';
  }

  function officialCard(o) {
    return '<article class="card"><h3>' + esc(o.title) + '</h3>' +
      '<div class="badges"><span class="badge">' + esc(o.term || "الترم الأول") + '</span>' +
      '<span class="badge grey">' + esc(o.lang) + '</span>' +
      (o.size ? '<span class="badge grey">' + esc(o.size) + '</span>' : '') + '</div>' +
      '<a class="btn" href="' + esc(o.url) + '" target="_blank" rel="noopener">افتح الـ PDF</a></article>';
  }

  function externalCard(e) {
    return '<article class="card"><div class="badges"><span class="badge">' + esc(e.brand) + '</span>' +
      '<span class="badge grey">' + esc(e.kind) + '</span>' +
      (e.scope ? '<span class="badge grey">' + esc(e.scope) + '</span>' : '') + '</div>' +
      '<h3>' + esc(e.name) + '</h3>' +
      '<p class="price">' + esc(money(e.price)) + '</p>' +
      '<a class="btn alt" href="' + esc(e.url) + '" target="_blank" rel="noopener">اشتري من مكتبتي</a></article>';
  }

  function viewSubject(id) {
    var s = subj(id);
    if (!s) return viewMissing();
    var br = (s.branches || []).map(function (b) { var x = branch(b); return x ? x.name : ""; }).join(" · ");
    var off = (s.official || []).map(officialCard).join("");
    var ext = (s.external || []).map(externalCard).join("");
    return '<a class="back" href="#/">→ الرئيسية</a>' +
      '<h1>' + esc(s.icon || "📘") + ' ' + esc(s.name) + '</h1>' +
      (br ? '<p class="dim">' + esc(br) + '</p>' : '') +
      (s.note ? '<div class="note">' + esc(s.note) + '</div>' : '') +
      '<h2>كتب الوزارة (رسمية)</h2>' +
      '<p class="dim">PDF من المكتبة الإلكترونية لوزارة التربية والتعليم.</p>' +
      '<div class="list two">' + (off || '<p class="empty">مفيش كتب رسمية مضافة للمادة دي.</p>') + '</div>' +
      '<h2>كتب خارجية</h2>' +
      (ext ? '<p class="dim">أسعار المتجر بتاريخ ' + esc(D.site.updated) + '، وبتتغير. اضغط على الكتاب تشوف التفاصيل عند البائع.</p>' +
        '<div class="list two">' + ext + '</div>'
        : '<p class="empty">مفيش كتب خارجية مضافة للمادة دي لسه.</p>');
  }

  function viewAbout() {
    return '<a class="back" href="#/">→ الرئيسية</a><h1>عن الموقع</h1>' +
      '<p>موقع مجاني لطلاب الصف الثالث الثانوي في مصر. فيه كتب الوزارة الرسمية للترم الأول ' + esc(D.site.year) +
      '، وكل الكتب الخارجية المشهورة بأسعارها وأماكن شرائها.</p>' +
      '<h2>المصادر</h2>' +
      '<p>الكتب الرسمية: <a href="' + esc(D.site.sources.official.url) + '" target="_blank" rel="noopener">' + esc(D.site.sources.official.label) + '</a>.</p>' +
      '<p>أسعار الكتب الخارجية: <a href="' + esc(D.site.sources.store.url) + '" target="_blank" rel="noopener">' + esc(D.site.sources.store.label) + '</a>، بتاريخ ' + esc(D.site.updated) + '.</p>' +
      '<h2>الكتب الخارجية</h2>' +
      '<p>الكتب الخارجية ملك أصحابها ومحمية بحقوق النشر. الموقع مش بيستضيف ولا بينزّل نسخ منها — بس بيوصلك بمكان تشتريها منه.</p>' +
      '<h2>إزاي تضيف مادة أو كتاب</h2>' +
      '<p>كل بيانات الموقع في ملف واحد: <code>data/books.json</code>. عشان تضيف كتاب خارجي، افتح الملف وزوّد سطر جوه <code>external</code> بتاع المادة:</p>' +
      '<p><code>{"brand":"اسم السلسلة","name":"اسم الكتاب","kind":"شرح وتدريبات","price":250,"url":"https://…"}</code></p>' +
      '<p>وعشان تضيف مادة جديدة، انسخ مادة موجودة كلها وغيّر <code>id</code> و<code>name</code>. من غير أي كود.</p>' +
      '<p class="dim">الملف على GitHub: <a href="' + esc(REPO) + '/edit/main/data/books.json" target="_blank" rel="noopener">عدّل data/books.json</a></p>' +
      '<h2>ملاحظة</h2>' +
      '<p class="dim">الموقع مش تابع لوزارة التربية والتعليم ولا لأي دار نشر. الأسعار والروابط بتتغير — راجع البائع قبل الشراء.</p>';
  }

  function viewMissing() {
    return '<a class="back" href="#/">→ الرئيسية</a><h1>الصفحة مش موجودة</h1><p class="empty">الرابط غلط أو المادة اتشالت.</p>';
  }

  function doSearch(q) {
    var box = document.getElementById("results");
    if (!box) return;
    q = q.trim();
    if (!q) { box.innerHTML = ""; return; }
    var nq = q.toLowerCase();
    var out = [];
    D.subjects.forEach(function (s) {
      if (s.name.toLowerCase().indexOf(nq) > -1) {
        out.push('<a class="res" href="#/subject/' + esc(s.id) + '">' + esc(s.icon || "📘") + " <b>" + esc(s.name) + "</b> — مادة</a>");
      }
      (s.official || []).forEach(function (o) {
        if ((o.title + " " + o.lang).toLowerCase().indexOf(nq) > -1) {
          out.push('<a class="res" href="' + esc(o.url) + '" target="_blank" rel="noopener">📗 <b>' + esc(o.title) + "</b> — " + esc(s.name) + " (كتاب وزارة)</a>");
        }
      });
      (s.external || []).forEach(function (e) {
        if ((e.name + " " + e.brand + " " + (e.kind || "")).toLowerCase().indexOf(nq) > -1) {
          out.push('<a class="res" href="' + esc(e.url) + '" target="_blank" rel="noopener">📙 <b>' + esc(e.name) + "</b> — " + esc(e.brand) + " · " + esc(s.name) + " · " + esc(money(e.price)) + "</a>");
        }
      });
    });
    box.innerHTML = '<h2>نتايج البحث (' + out.length + ')</h2>' + (out.length ? out.join("") : '<p class="empty">مفيش نتايج. جرّب كلمة تانية زي «كيمياء» أو «المعاصر».</p>');
  }

  function route() {
    if (!D) return;
    var h = location.hash.replace(/^#\/?/, "");
    var parts = h.split("/");
    if (!h) { render(viewHome()); }
    else if (parts[0] === "branch") { render(viewBranch(parts[1])); }
    else if (parts[0] === "subject") { render(viewSubject(parts[1])); }
    else if (parts[0] === "about") { render(viewAbout()); }
    else { render(viewMissing()); }
    var q = document.getElementById("q");
    if (q) {
      q.addEventListener("input", function () { doSearch(q.value); });
    }
  }

  fetch("data/books.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (data) {
      D = data;
      var y = document.getElementById("yearPill"), u = document.getElementById("upd");
      if (y && D.site && D.site.year) y.textContent = D.site.year;
      if (u && D.site && D.site.updated) u.textContent = D.site.updated;
      document.title = "كتب تالتة ثانوي " + (D.site.year || "") + " — كتب الوزارة والكتب الخارجية";
      route();
      window.addEventListener("hashchange", route);
    })
    .catch(function (e) {
      render('<h1>مشكلة في التحميل</h1><p class="empty">الملف data/books.json مش بيتحمّل (' + esc(e.message) + ').</p>');
    });
})();
