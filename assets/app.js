/* كتب تالتة ثانوي — سكربت خفيف: البحث في الرئيسية + تحديث صفحة المادة + عدّاد زيارات */
(function () {
  "use strict";

  /* ---------- عدّاد الزيارات (صامت تماماً، بعد تحميل الصفحة، مش بيعطّل حاجة) ---------- */
  window.addEventListener("load", function () {
    try {
      if (!sessionStorage.getItem("ktv")) {
        sessionStorage.setItem("ktv", "1");
        fetch("https://abacus.jasoncameron.dev/hit/kotobtaltesthanawy/visits", {
          mode: "cors", cache: "no-store", keepalive: true
        }).catch(function () {});
      }
    } catch (e) { /* الوضع الخاص أو التخزين مقفول: نتجاهل بهدوء */ }
  });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- البحث في الصفحة الرئيسية ---------- */
  var q = document.getElementById("q");
  var raw = document.getElementById("site-data");
  var box = document.getElementById("results");
  if (q && raw && box) {
    var D = null;
    try { D = JSON.parse(raw.textContent); } catch (e) { D = null; }
    if (D) {
      q.addEventListener("input", function () {
        var nq = q.value.trim().toLowerCase();
        if (!nq) { box.innerHTML = ""; return; }
        var out = [];
        D.subjects.forEach(function (s) {
          if (s.name.toLowerCase().indexOf(nq) > -1) {
            out.push('<a class="res" href="subject/' + esc(s.id) + '/">' + esc(s.icon || "📘") + " <b>" + esc(s.name) + "</b> — مادة</a>");
          }
          (s.official || []).forEach(function (o) {
            if ((o.title + " " + o.lang).toLowerCase().indexOf(nq) > -1) {
              out.push('<a class="res" href="' + esc(o.url) + '" target="_blank" rel="noopener">📗 <b>' + esc(o.title) + "</b> — " + esc(s.name) + " (كتاب وزارة)</a>");
            }
          });
        });
        box.innerHTML = '<h2>نتايج البحث (' + out.length + ')</h2>' + (out.length ? out.join("") : '<p class="empty">مفيش نتايج. جرّب كلمة تانية زي «كيمياء» أو «الإحصاء».</p>');
      });
    }
  }

  /* ---------- تحديث صفحة المادة لو الملف اتغيّر بعد آخر بناء ---------- */
  var main = document.querySelector('main[data-subject]');
  var books = document.getElementById("books");
  if (main && books && window.fetch) {
    var id = main.getAttribute("data-subject");
    fetch("../../data/books.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d) return;
        var s = (d.subjects || []).filter(function (x) { return x.id === id; })[0];
        if (!s) return;
        var html = (s.official || []).map(function (o) {
          return '<article class="card"><h3>' + esc(o.title) + '</h3><div class="badges"><span class="badge">' +
            esc(o.term || "الترم الأول") + '</span><span class="badge grey">' + esc(o.lang) + '</span>' +
            (o.size ? '<span class="badge grey">' + esc(o.size) + '</span>' : '') +
            '</div><a class="btn" href="' + esc(o.url) + '" target="_blank" rel="noopener">افتح الـ PDF</a></article>';
        }).join("") || '<p class="empty">مفيش كتب مضافة للمادة دي لسه.</p>';
        if (html !== books.innerHTML) books.innerHTML = html;
      })
      .catch(function () {});
  }
})();
