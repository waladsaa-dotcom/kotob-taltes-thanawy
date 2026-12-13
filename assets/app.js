/* كتب ثالثة ثانوي — سكربت الموقع
   كل حاجة هنا على جهاز الزائر بس: مفيش حسابات ولا تتبع شخصي. عدّاد التحميل رقم مجمّع لكل كتاب. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
    } catch (e) { /* التخزين مقفول */ }
    return null;
  }

  /* ---------- الوضع الليلي ---------- */
  var TC = { light: "#E9724C", dark: "#1A1512" };
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    var m = d.getElementById("tc");
    if (m) m.setAttribute("content", TC[t] || TC.light);
    var b = d.getElementById("theme");
    if (b) {
      b.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
      b.setAttribute("aria-label", t === "dark" ? "الوضع النهاري" : "الوضع الليلي");
    }
  }
  var savedTheme = ls("kt-theme");
  setTheme(savedTheme || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  var tb = d.getElementById("theme");
  if (tb) tb.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    ls("kt-theme", next);
    setTheme(next);
  });

  /* ---------- عدّاد الزيارات (صامت، بعد التحميل) ---------- */
  window.addEventListener("load", function () {
    try {
      if (!sessionStorage.getItem("ktv")) {
        sessionStorage.setItem("ktv", "1");
        fetch("https://abacus.jasoncameron.dev/hit/kotobtaltesthanawy/visits", { mode: "cors", cache: "no-store", keepalive: true }).catch(function () {});
      }
    } catch (e) { /* الوضع الخاص */ }
  });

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
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    Array.prototype.forEach.call(els, function (e) { io.observe(e); });
  }

  /* ---------- كتاب النهاردة ---------- */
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

  /* ---------- كمّل من حيث ما وقفت ---------- */
  var resume = d.getElementById("resume");
  if (resume) {
    var last = null;
    try { last = JSON.parse(ls("kt-last") || "null"); } catch (e) { last = null; }
    if (last && last.t) {
      var rt = resume.querySelector("[data-rt]"), rs = resume.querySelector("[data-rs]");
      if (rt) rt.textContent = last.t;
      if (rs) rs.textContent = last.s || "";
      resume.setAttribute("href", last.p || last.u || "#");
      resume.hidden = false;
    }
  }

  /* ---------- عدّاد تحميل لكل كتاب ---------- */
  var API = "https://abacus.jasoncameron.dev";
  function paint(el, n) { el.textContent = n === 0 ? "أول واحد يحمّله" : n + " تحميل"; el.classList.add("on"); }
  Array.prototype.forEach.call(d.querySelectorAll("[data-count]"), function (el) {
    var ns = el.getAttribute("data-ns"), key = el.getAttribute("data-key");
    if (!ns || !key || !window.fetch) return;
    fetch(API + "/get/" + ns + "/" + encodeURIComponent(key), { mode: "cors", cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && typeof j.value === "number") paint(el, j.value); })
      .catch(function () {});
  });

  /* ---------- تحميل الكتاب: عدّاد + تذكّر آخر كتاب ---------- */
  Array.prototype.forEach.call(d.querySelectorAll("a[data-book]"), function (a) {
    a.addEventListener("click", function () {
      var key = a.getAttribute("data-key"), ns = a.getAttribute("data-ns");
      if (ns && key && window.fetch) {
        fetch(API + "/hit/" + ns + "/" + encodeURIComponent(key), { mode: "cors", cache: "no-store", keepalive: true })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (j) {
            var el = d.querySelector('[data-count][data-key="' + key + '"]');
            if (el && j && typeof j.value === "number") paint(el, j.value);
          })
          .catch(function () {});
      }
      try {
        ls("kt-last", JSON.stringify({
          t: a.getAttribute("data-title") || "",
          s: a.getAttribute("data-subject") || "",
          u: a.getAttribute("href") || "",
          p: a.getAttribute("data-page") || a.getAttribute("href") || ""
        }));
      } catch (e) { /* تجاهل */ }
    });
  });

  /* ---------- تنبيه الكتب الجديدة ---------- */
  var banner = d.getElementById("newbanner");
  var raw = d.getElementById("site-data");
  if (banner && raw) {
    var D = null;
    try { D = JSON.parse(raw.textContent); } catch (e) { D = null; }
    if (D) {
      var books = [];
      (D.subjects || []).forEach(function (s) { (s.official || []).forEach(function (o) { books.push({ t: o.title, s: s.name, id: s.id }); }); });
      var stamp = books.length + ":" + books.map(function (b) { return b.t; }).join("|");
      var seen = ls("kt-books");
      if (seen && seen !== stamp) {
        var newest = books[books.length - 1];
        var nb = banner.querySelector("[data-nb]");
        if (nb) nb.textContent = newest ? newest.t + " — " + newest.s : "كتب جديدة";
        banner.hidden = false;
        var btn = banner.querySelector("[data-nbclose]");
        if (btn) btn.addEventListener("click", function () { banner.hidden = true; ls("kt-books", stamp); });
        if (window.Notification && Notification.permission === "granted") {
          try { new Notification("نزل كتاب جديد على كتب ثالثة ثانوي", { body: newest ? newest.t + " — " + newest.s : "" }); } catch (e) {}
        }
      }
      if (!seen) ls("kt-books", stamp);
      var ask = d.getElementById("asknotify");
      if (ask) {
        if (!window.Notification || Notification.permission === "granted") { ask.hidden = true; }
        else if (Notification.permission === "denied") { ask.hidden = true; }
        else ask.addEventListener("click", function () {
          Notification.requestPermission().then(function (p) {
            if (p === "granted") { ask.textContent = "التنبيه اتفعّل"; setTimeout(function () { ask.hidden = true; }, 1800); }
          });
        });
      }
    }
  }

  /* ---------- البحث الفوري ---------- */
  var q = d.getElementById("q");
  var box = d.getElementById("results");
  if (q && raw && box) {
    var SITE = null;
    try { SITE = JSON.parse(raw.textContent); } catch (e) { SITE = null; }
    var rows = d.querySelectorAll(".subs .s");
    if (SITE) {
      q.addEventListener("input", function () {
        var nq = q.value.trim().toLowerCase();
        Array.prototype.forEach.call(rows, function (r) {
          var name = (r.getAttribute("title") || "").toLowerCase();
          r.style.display = !nq || name.indexOf(nq) > -1 ? "" : "none";
        });
        if (!nq) { box.innerHTML = ""; return; }
        var out = [];
        SITE.subjects.forEach(function (s) {
          if (s.name.toLowerCase().indexOf(nq) > -1) {
            out.push('<a class="res" href="subject/' + esc(s.id) + '/"><b>' + esc(s.name) + "</b> — مادة، " + s.official.length + " كتاب</a>");
          }
          (s.official || []).forEach(function (o) {
            if ((o.title + " " + o.lang).toLowerCase().indexOf(nq) > -1) {
              out.push('<a class="res" href="subject/' + esc(s.id) + '/"><b>' + esc(o.title) + "</b> — " + esc(s.name) + " · " + esc(o.lang) + " (كتاب وزارة)</a>");
            }
          });
        });
        box.innerHTML = '<h2>نتايج البحث (' + out.length + ')</h2>' + (out.length ? out.join("") : '<p class="empty">مفيش نتايج. جرّب كلمة تانية زي «كيمياء» أو «الإحصاء».</p>');
      });
      var go = d.getElementById("go");
      if (go) go.addEventListener("click", function () { q.focus(); });
    }
  }

  /* ---------- جدول المذاكرة ---------- */
  var plan = d.getElementById("plan");
  if (plan) {
    var status = d.getElementById("plan-status");
    var saved = null;
    try { saved = JSON.parse(ls("kt-plan") || "null"); } catch (e) { saved = null; }
    var inputs = plan.querySelectorAll("input");
    Array.prototype.forEach.call(inputs, function (inp, i) {
      if (saved && saved[i]) inp.value = saved[i];
      inp.addEventListener("input", function () {
        var vals = [];
        Array.prototype.forEach.call(inputs, function (x) { vals.push(x.value); });
        ls("kt-plan", JSON.stringify(vals));
        if (status) { status.textContent = "اتحفظ على جهازك"; status.classList.add("on"); }
      });
    });
    var clr = d.getElementById("plan-clear");
    if (clr) clr.addEventListener("click", function () {
      Array.prototype.forEach.call(inputs, function (x) { x.value = ""; });
      ls("kt-plan", null);
      if (status) status.textContent = "اتمسح";
    });
    var pr = d.getElementById("plan-print");
    if (pr) pr.addEventListener("click", function () { window.print(); });
  }
})();
