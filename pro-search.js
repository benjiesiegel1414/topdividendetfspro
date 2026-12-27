/* PRO Terminal sticky predictive search (member pages only).
   Adds a compact search row inside the page's sticky header. Searches every ETF in the
   PRO sheet (ticker, name, provider) plus terminal pages and FAQ topics. */
(function () {
  var CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTxCiod-Cwry7E6k9Un9dgrM_ANymC36_IO_wLyNj-YDo2KI7mp_1ZzyNBnBGZOxT48QPM8TCwtsmA4/pub?gid=0&single=true&output=csv";
  var PAGES = [
    { t: "PRO Terminal", s: "All ETFs, filters and ratings", u: "authorized2026.html", k: "home terminal all etfs screener table" },
    { t: "Yield & Return Trends", s: "Distribution raises, cuts and movers", u: "trends.html", k: "trends movers raise cut yield change" },
    { t: "ETFs beating $VOO", s: "Outperformed $VOO since inception", u: "authorized2026-outperformers.html", k: "top performing outperform voo s&p 500 beat best" },
    { t: "Income Planner", s: "Project monthly income from a mix of funds", u: "authorized2026-planner.html", k: "income planner calculator monthly income goal projection" },
    { t: "Compare ETFs", s: "Up to 4 funds side by side", u: "authorized2026-compare.html", k: "compare vs versus side by side tool" },
    { t: "\"Best\" ETFs", s: "Top 25 by annualized return", u: "authorized2026-list.html?l=best", k: "best top performing annualized return highest" },
    { t: "No Price Decay", s: "Share price at or above where it launched", u: "authorized2026-list.html?l=nodecay", k: "no price decay nav erosion" },
    { t: "Top Graded ETFs", s: "Every fund rated A+ or A", u: "authorized2026-list.html?l=top", k: "top graded best rated a+ grade rating" },
    { t: "Stability Score", s: "Every fund scored 1 to 10 on payout stability", u: "authorized2026-stability.html", k: "stability stable steady payout score consistent cuts" },
    { t: "Most Stable Payouts", s: "Stability score 8 or higher", u: "authorized2026-list.html?l=stable", k: "most stable payouts steady" },
    { t: "Upcoming Income ETFs", s: "Income ETFs filed with the SEC, not trading yet", u: "authorized2026-upcoming.html", k: "upcoming new filings sec launch coming soon filed" },
    { t: "Weekly Payers", s: "Funds that pay every week", u: "authorized2026-list.html?l=weekly", k: "weekly payers pay every week" },
    { t: "Tax Grade A", s: "Most tax friendly ETFs", u: "authorized2026-list.html?l=taxa", k: "tax grade a friendly efficient" },
    { t: "$1B+ AUM", s: "The biggest funds by assets", u: "authorized2026-list.html?l=aum1b", k: "aum billion biggest largest assets size" },
    { t: "Frequently Asked Questions", s: "How the data works", u: "authorized2026-faq.html", k: "faq help questions" },
    { t: "FAQ: Price Decay", s: "How we measure it", u: "authorized2026-faq.html#columns", k: "price decay measure" },
    { t: "FAQ: Ratings", s: "How the A+ to F rating works", u: "authorized2026-faq.html#ratings", k: "rating grade methodology a+" },
    { t: "FAQ: Stability Score", s: "How the stability score is calculated", u: "authorized2026-faq.html#stability", k: "stability methodology how calculated" },
    { t: "FAQ: Tax Grade", s: "What the tax grade means", u: "authorized2026-faq.html#columns", k: "tax grade" },
    { t: "FAQ: Where the data comes from", s: "Sources and update schedule", u: "authorized2026-faq.html#data", k: "data source update accurate" }
  ];
  var ETFS = [], loaded = false;

  var css = ""
    + ".ss-bar{position:sticky;top:0;z-index:150;padding:9px 16px;box-sizing:border-box;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 6px 18px rgba(15,23,42,.08)}"
    + ".ss-row{width:100%;display:flex;justify-content:center;font-family:'Inter Tight','Lato',system-ui,Arial,sans-serif;text-align:left}"
    + ".ss-box{position:relative;width:100%;max-width:560px}"
    + ".ss-in{width:100%;height:40px;border-radius:99px;border:1px solid rgba(15,23,42,.14);background:#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%2364748b' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='7' cy='7' r='5'/%3E%3Cpath d='m14 14-3.2-3.2'/%3E%3C/svg%3E\") no-repeat 15px 50%;padding:0 44px 0 40px;font-size:15px;color:#0f172a;outline:none;box-shadow:0 2px 10px rgba(15,23,42,.08);-webkit-appearance:none;appearance:none;font-family:inherit}"
    + ".ss-in:focus{border-color:#14b8a6;box-shadow:0 0 0 3px rgba(20,184,166,.25)}"
    + ".ss-in::placeholder{color:#94a3b8}"
    + ".ss-kbd{position:absolute;right:14px;top:50%;transform:translateY(-50%);font-size:11px;color:#94a3b8;border:1px solid #e2e8f0;border-radius:6px;padding:1px 6px;pointer-events:none}"
    + ".ss-dd{position:absolute;left:0;right:0;top:46px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 18px 40px rgba(15,23,42,.16);overflow:hidden;display:none;z-index:1000;max-height:min(420px,70vh);overflow-y:auto}"
    + ".ss-dd.on{display:block}"
    + ".ss-h{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#94a3b8;padding:10px 14px 4px}"
    + ".ss-it{display:flex;align-items:center;gap:10px;padding:9px 14px;cursor:pointer;text-decoration:none;color:#0f172a}"
    + ".ss-it.act,.ss-it:hover{background:#f0fdfa}"
    + ".ss-sym{font-weight:600;min-width:64px;font-size:14.5px}"
    + ".ss-nm{flex:1;min-width:0;font-size:13.5px;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
    + ".ss-meta{font-size:12.5px;color:#0f766e;white-space:nowrap;font-weight:600}"
    + ".ss-rt{font-size:11px;font-weight:700;border-radius:6px;padding:2px 6px;background:#f1f5f9;color:#334155;white-space:nowrap}"
    + ".ss-pg{width:26px;height:26px;border-radius:8px;background:#f0fdfa;color:#0f766e;display:grid;place-items:center;font-size:13px;flex:none}"
    + ".ss-empty{padding:14px;color:#64748b;font-size:14px}"
    + "@media (max-width:640px){.ss-bar{padding:8px 12px}.ss-in{height:38px;font-size:16px}.ss-kbd{display:none}.ss-meta{display:none}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // Sticky needs a non-scrolling ancestor: overflow-x:hidden on html/body silently breaks it, clip does not.
  try { if (window.CSS && CSS.supports("overflow-x", "clip")) { document.documentElement.style.overflowX = "clip"; document.body.style.overflowX = "clip"; } } catch (e) {}
  var head = null, cands = document.querySelectorAll("body > header, body > .top");
  if (cands.length) head = cands[0];
  var bar = document.createElement("div"); bar.className = "ss-bar";
  var light = true;
  if (head) {
    var bg = getComputedStyle(head).backgroundColor, m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(bg || "");
    if (m && (+m[1] * 0.299 + +m[2] * 0.587 + +m[3] * 0.114) < 160) light = false;
    head.style.position = "relative"; head.style.top = "auto";
  }
  bar.style.background = light ? "rgba(255,255,255,.9)" : (head ? getComputedStyle(head).backgroundColor : "rgba(15,118,110,.9)");
  bar.style.borderBottom = light ? "1px solid #e2e8f0" : "1px solid rgba(255,255,255,.18)";
  var row = document.createElement("div"); row.className = "ss-row";
  row.innerHTML = '<div class="ss-box"><input class="ss-in" type="search" autocomplete="off" spellcheck="false" placeholder="Search any ETF, ticker, provider or page..." aria-label="Search the PRO Terminal"><span class="ss-kbd">/</span><div class="ss-dd" role="listbox"></div></div>';
  bar.appendChild(row);
  if (head && head.parentNode) head.parentNode.insertBefore(bar, head.nextSibling); else document.body.insertBefore(bar, document.body.firstChild);
  if (window.matchMedia && matchMedia("(max-width:640px)").matches) row.querySelector(".ss-in").placeholder = "Search ETFs, tickers or pages...";
  var inp = row.querySelector(".ss-in"), dd = row.querySelector(".ss-dd"), kbd = row.querySelector(".ss-kbd");
  var items = [], act = -1;

  function parse(txt) {
    return txt.trim().split("\n").slice(1).map(function (l) {
      var c = l.split(",").map(function (x) { return x.trim().replace(/^"|"$/g, ""); });
      return c.length >= 12 && c[0] ? { s: c[0], n: c[1], p: c[2], y: c[3], r: c[11] } : null;
    }).filter(Boolean);
  }
  function load() {
    if (loaded) return; loaded = true;
    try { var c = sessionStorage.getItem("pro_ss_csv"); if (c) { ETFS = parse(c); render(); } } catch (e) {}
    fetch(CSV_URL + "&t=" + Date.now()).then(function (r) { return r.text(); }).then(function (t) {
      ETFS = parse(t); try { sessionStorage.setItem("pro_ss_csv", t); } catch (e) {} render();
    }).catch(function () {});
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function render() {
    var q = inp.value.trim().toLowerCase().replace(/^\$/, "");
    kbd.style.display = q ? "none" : "";
    if (!q) { dd.classList.remove("on"); dd.innerHTML = ""; items = []; return; }
    var e = ETFS.map(function (f) {
      var s = f.s.toLowerCase(), sc = -1;
      if (s === q) sc = 100; else if (s.indexOf(q) === 0) sc = 80 - s.length;
      else if (f.n.toLowerCase().indexOf(q) === 0) sc = 50;
      else if (f.n.toLowerCase().indexOf(q) > -1) sc = 35;
      else if (f.p.toLowerCase().indexOf(q) > -1) sc = 25;
      return { f: f, sc: sc };
    }).filter(function (x) { return x.sc >= 0; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 8);
    var pg = PAGES.filter(function (p) { return (p.t + " " + p.k).toLowerCase().indexOf(q) > -1; }).slice(0, 4);
    var h = ""; items = [];
    if (e.length) {
      h += '<div class="ss-h">ETFs</div>';
      e.forEach(function (x) { var f = x.f; items.push("authorized2026-etf.html?t=" + encodeURIComponent(f.s));
        h += '<a class="ss-it" data-i="' + (items.length - 1) + '" href="' + items[items.length - 1] + '"><span class="ss-sym">$' + esc(f.s) + '</span><span class="ss-nm">' + esc(f.n) + '</span><span class="ss-meta">' + esc(f.y) + ' yield</span>' + (f.r ? '<span class="ss-rt">' + esc(f.r) + '</span>' : '') + '</a>'; });
    }
    if (pg.length) {
      h += '<div class="ss-h">Pages</div>';
      pg.forEach(function (p) { items.push(p.u);
        h += '<a class="ss-it" data-i="' + (items.length - 1) + '" href="' + p.u + '"><span class="ss-pg">&rarr;</span><span class="ss-nm"><strong style="color:#0f172a">' + esc(p.t) + '</strong> &nbsp;' + esc(p.s) + '</span></a>'; });
    }
    if (!h) h = '<div class="ss-empty">' + (ETFS.length ? 'No matches for "' + esc(inp.value.trim()) + '"' : 'Loading ETFs...') + '</div>';
    dd.innerHTML = h; dd.classList.add("on"); act = items.length ? 0 : -1; mark();
  }
  function mark() { var a = dd.querySelectorAll(".ss-it"); for (var i = 0; i < a.length; i++) a[i].classList.toggle("act", i === act); if (a[act]) a[act].scrollIntoView({ block: "nearest" }); }

  inp.addEventListener("focus", function () { load(); if (inp.value) render(); });
  inp.addEventListener("input", function () { load(); render(); });
  inp.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowDown") { ev.preventDefault(); if (items.length) { act = (act + 1) % items.length; mark(); } }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); if (items.length) { act = (act - 1 + items.length) % items.length; mark(); } }
    else if (ev.key === "Enter") { if (act > -1 && items[act]) { ev.preventDefault(); location.href = items[act]; } }
    else if (ev.key === "Escape") { dd.classList.remove("on"); inp.blur(); }
  });
  document.addEventListener("click", function (ev) { if (!row.contains(ev.target)) dd.classList.remove("on"); });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && document.activeElement && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { ev.preventDefault(); inp.focus(); }
  });
})();
