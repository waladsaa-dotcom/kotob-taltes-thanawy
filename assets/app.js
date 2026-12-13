/* كتب ثالثة ثانوي — سكربت خفيف: بحث + كتاب النهاردة + ظهور الكروت مع السكرول + تحديث صفحة المادة + عدّاد زيارات */
(function () {
  "use strict";
  var d = document;
  var root = d.documentElement;
  root.classList.add("js");

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- عدّاد الزيارات (صامت، بعد تحميل الصفحة، مش بيعطّل حاجة) ---------- */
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

  /* ---------- ظهور الكروت مع السكرول ---------- */
  var els = d.querySelectorAll(".reveal");
  if (!els.length) { /* لا شيء */ }
  else if (reduce || !("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(els, function (e) { e.classList.add("in"); });
  } else {
    Array.prototype.forEach.call(els, function (e) {
      var i = Array.prototype.indexOf.call(e.parentNode.children, e);
      e.style.setProperty("--i", Math.min(i, 8));
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    Array.prototype.forEach.call(els, function (e) { io.observe(e); });
  }

  /* ---------- كتاب النهاردة: بيتغير لوحده كل يوم حسب التاريخ ---------- */
  var daily = d.querySelector("[data-daily]");
  if (daily) {
    try {
      var list = JSON.parse(daily.getAttribute("data-daily") || "[]");
      if (list.length) {
        var pick = list[Math.floor(Date.now() / 86400000) % list.length];
        var t = daily.querySelector("[data-dt]"), m = daily.querySelector("[data-dm]");
        if (t) t.textContent = pick.t;
        if (m) m.textContent = "PDF · " + pick.l + (pick.z ? " · " + pick.z : "");
        daily.setAttribute("href", pick.u);
      }
    } catch (e) { /* نسيبه زي ما اتبني */ }
  }

  /* ---------- البحث في الصفحة الرئيسية ---------- */
  var q = d.getElementById("q");
  var raw = d.getElementById("site-data");
  var box = d.getElementById("results");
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
            out.push('<a class="res" href="subject/' + esc(s.id) + '/"><b>' + esc(s.name) + "</b> — مادة، " + s.official.length + " كتاب</a>");
          }
          (s.official || []).forEach(function (o) {
            if ((o.title + " " + o.lang).toLowerCase().indexOf(nq) > -1) {
              out.push('<a class="res" href="' + esc(o.url) + '" target="_blank" rel="noopener"><b>' + esc(o.title) + "</b> — " + esc(s.name) + " (كتاب وزارة)</a>");
            }
          });
        });
        box.innerHTML = '<h2>نتايج البحث (' + out.length + ')</h2>' + (out.length ? out.join("") : '<p class="empty">مفيش نتايج. جرّب كلمة تانية زي «كيمياء» أو «الإحصاء».</p>');
      });
      var go = d.getElementById("go");
      if (go) go.addEventListener("click", function () { q.focus(); });
    }
  }

  /* ---------- تحديث صفحة المادة لو الملف اتغيّر بعد آخر بناء ---------- */
  var main = d.querySelector("main[data-subject]");
  var books = d.getElementById("books");
  if (main && books && window.fetch) {
    var id = main.getAttribute("data-subject");
    fetch("../../data/books.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (dd) {
        if (!dd) return;
        var s = (dd.subjects || []).filter(function (x) { return x.id === id; })[0];
        if (!s) return;
        var titles = (s.official || []).map(function (o) { return o.title; });
        var dup = titles.filter(function (t, i) { return titles.indexOf(t) === i; }).length !== titles.length;
        var html = (s.official || []).map(function (o) {
          return '<article class="card"><h3>' + esc(dup ? o.title + " — " + o.lang : o.title) + '</h3><div class="badges"><span class="badge">' +
            esc(o.term || "الترم الأول") + '</span><span class="badge grey">' + esc(o.lang) + '</span>' +
            (o.size ? '<span class="badge grey">' + esc(o.size) + '</span>' : '') +
            '</div><a class="btn" href="' + esc(o.url) + '" target="_blank" rel="noopener">افتح الـ PDF</a></article>';
        }).join("") || '<p class="empty">مفيش كتب مضافة للمادة دي لسه.</p>';
        if (html !== books.innerHTML) books.innerHTML = html;
      })
      .catch(function () {});
  }
})();
