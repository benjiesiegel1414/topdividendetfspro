/* PRO Terminal left-hand navigation (member pages only).
   Desktop (1100px and wider): a fixed menu on the left, with the page shifted right.
   Phones and tablets: a "Menu" button at the bottom left that opens the same menu as a drawer.
   To add a page or tool, add a line to GROUPS below. */
(function () {
  if (window.__proNav) return; window.__proNav = true;
  var HOME = "authorized2026.html";
  var GROUPS = [
    ["Screens & lists", [
      ["All ETFs", HOME],
      ["No Price Decay", "authorized2026-list.html?l=nodecay"],
      ["Top Graded ETFs", "authorized2026-list.html?l=top"],
      ["$1B+ AUM", "authorized2026-list.html?l=aum1b"],
      ["Weekly Payers", "authorized2026-list.html?l=weekly"],
      ["Most Stable Payouts", "authorized2026-list.html?l=stable", "NEW"],
      ["\"Best\" ETFs", "authorized2026-list.html?l=best", "NEW"],
      ["My Watchlist", HOME + "#watchlist"]
    ]],
    ["Research", [
      ["Stability Score", "authorized2026-stability.html", "NEW"],
      ["Yield & Return Trends", "trends.html"],
      ["ETFs beating $VOO", "authorized2026-outperformers.html"]
    ]],
    ["Tools", [
      ["Compare ETFs", "authorized2026-compare.html", "NEW"],
      ["Income Planner", "authorized2026-planner.html", "NEW"],
      ["ETF Value Tool", "authorized2026-value.html", "NEW"]
    ]],
    ["Discover", [
      ["Upcoming Income ETFs", "authorized2026-upcoming.html", "NEW"]
    ]],
    ["One on one", [
      ["Ask Benjie", "authorized2026-ask.html", "NEW"]
    ]]
  ];

  // One small line icon per menu item (keyed by its label). Items without one fall back to a dot.
  var ICONS = {
    "All ETFs": '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    "No Price Decay": '<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/><path d="M9 12l2.2 2.2L15.2 10"/>',
    "Top Graded ETFs": '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z"/>',
    "$1B+ AUM": '<path d="M3 10l9-6 9 6"/><path d="M5.5 10v8M10 10v8M14 10v8M18.5 10v8M3 21h18"/>',
    "Weekly Payers": '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M8 14h3"/>',
    "Most Stable Payouts": '<path d="M4 20h16M6.5 20v-8M11 20v-8M15.5 20v-8M20 20"/><path d="M4 8h16"/>',
    "\"Best\" ETFs": '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
    "My Watchlist": '<path d="M6.5 4h11v16.5l-5.5-4-5.5 4z"/>',
    "Stability Score": '<path d="M4 17a8 8 0 0 1 16 0"/><path d="M12 17l4-5.5"/><circle cx="12" cy="17" r="1"/>',
    "Yield & Return Trends": '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    "ETFs beating $VOO": '<path d="M12 18V5M6.5 10.5L12 5l5.5 5.5M5 21h14"/>',
    "Compare ETFs": '<path d="M7.5 20V4M4.5 7l3-3 3 3M16.5 4v16M13.5 17l3 3 3-3"/>',
    "Income Planner": '<rect x="5.5" y="3" width="13" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',
    "ETF Value Tool": '<path d="M12 4v16M8 20h8M5 7h14"/><path d="M6 7l-3 7h6zM18 7l-3 7h6z"/>',
    "Upcoming Income ETFs": '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    "Income Backtester": '<path d="M3.5 12a8.5 8.5 0 1 0 2.8-6.3"/><path d="M3.5 4v5h5M12 8v4l3 2"/>',
    "Payout Calendar": '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
    "Ask Benjie": '<circle cx="12" cy="8.2" r="3.7"/><path d="M4.5 20.5c.6-4.2 3.6-6.6 7.5-6.6s6.9 2.4 7.5 6.6"/>',
    "Payout Alerts": '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'
  };
  function ico(name) { return ICONS[name] ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + "</svg>" : "<i></i>"; }

  var file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var params = new URLSearchParams(location.search);
  function isActive(href) {
    if (!href) return false;
    var parts = href.split("#"), u = parts[0].split("?"), f = u[0].toLowerCase(), q = new URLSearchParams(u[1] || "");
    if (f !== file) return false;
    if (parts[1]) return location.hash === "#" + parts[1];
    if (f === HOME.toLowerCase()) return location.hash !== "#watchlist";
    if (q.get("l")) return (params.get("l") || "nodecay") === q.get("l");
    return true;
  }
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); };

  var css = ""
    + ".pn{position:fixed;top:0;left:0;bottom:0;width:248px;box-sizing:border-box;background:#fff;border-right:1px solid #e2e8f0;z-index:400;display:flex;flex-direction:column;gap:12px;padding:16px 14px 16px;overflow-y:auto;font-family:'Inter Tight','Lato',system-ui,-apple-system,Segoe UI,Arial,sans-serif;color:#0f172a;-webkit-font-smoothing:antialiased}"
    + ".pn *{box-sizing:border-box}"
    + ".pn-brand{display:flex;align-items:center;gap:10px;text-decoration:none!important;color:#0f172a;padding:2px 6px}"
    + ".pn-logo{width:34px;height:34px;border-radius:9px;background:#0f766e;display:grid;place-items:center;flex:none}"
    + ".pn-bt{display:flex;flex-direction:column;line-height:1.15}.pn-bt b{font-family:'Lato',sans-serif;font-weight:900;font-size:15px}.pn-bt span{font-size:10.5px;font-weight:700;letter-spacing:.12em;color:#0f766e}"
    + ".pn-home{display:flex;align-items:center;justify-content:center;gap:8px;background:#0f766e;color:#fff!important;text-decoration:none!important;border-radius:10px;padding:11px 12px;font-weight:600;font-size:14px;transition:background .15s}"
    + ".pn-home:hover{background:#0b5f58}"
    + ".pn-g{display:flex;flex-direction:column;gap:1px}"
    + ".pn-h{font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#64748b;padding:6px 10px 3px}"
    + ".pn-i{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:8px;text-decoration:none!important;font-size:14px;font-weight:500;color:#1e293b!important;line-height:1.3}"
    + "a.pn-i:hover{background:#f1f5f9}"
    + ".pn-i i{width:6px;height:6px;border-radius:50%;background:#cbd5e1;flex:none}"
    + ".pn-i svg{width:17px;height:17px;flex:none;color:#64748b}.pn-i.on svg{color:#0f766e}.pn-i.soon svg{color:#cbd5e1}a.pn-i:hover svg{color:#0f766e}"
    + ".pn-i.glow{position:relative;background:linear-gradient(90deg,#ecfdf5,#f0fdfa);box-shadow:inset 0 0 0 1px #99f6e4;animation:pnGlow 2.6s ease-in-out infinite}.pn-i.glow svg{color:#0f766e}.pn-i.glow.on{animation:none}"
    + "@keyframes pnGlow{0%,100%{box-shadow:inset 0 0 0 1px #99f6e4,0 0 0 0 rgba(20,184,166,0)}50%{box-shadow:inset 0 0 0 1px #2dd4bf,0 0 14px 2px rgba(20,184,166,.45)}}@media (prefers-reduced-motion:reduce){.pn-i.glow{animation:none}}"
    + ".pn-i.on{background:#e6f4f1;color:#0f5e57!important;font-weight:700}.pn-i.on i{background:#0f766e}"
    + ".pn-i.soon{color:#94a3b8!important;cursor:default}"
    + ".pn-i span{flex:1}"
    + ".pn-b{font-size:9.5px;font-weight:800;letter-spacing:.06em;border-radius:5px;padding:2px 6px;background:#dcf3e8;color:#0b6b48}"
    + ".pn-b.s{background:#f1f5f9;color:#64748b}"
    + ".pn-foot{margin-top:auto;display:flex;flex-direction:column;gap:8px;padding-top:6px}"
    + ".pn-faq{display:flex;align-items:center;justify-content:center;background:#fcd34d;color:#0f172a!important;border-radius:10px;padding:10px;text-decoration:none!important;font-weight:700;font-size:13.5px}"
    + ".pn-faq:hover{background:#fbbf24}"
    + ".pn-x{display:none}"
    + ".pn-btn{display:none}"
    + "@media (min-width:1100px){body.pn-on{padding-left:248px!important}}"
    + "@media (max-width:1099px){"
    + ".pn{transform:translateX(-105%);transition:transform .22s ease;width:290px;box-shadow:0 0 40px rgba(15,23,42,.25);z-index:2001}"
    + ".pn.open{transform:none}"
    + ".pn-x{display:grid;place-items:center;position:absolute;top:14px;right:12px;width:40px;height:40px;border:0;border-radius:10px;background:#f1f5f9;font-size:22px;line-height:1;cursor:pointer;color:#0f172a}"
    + ".pn-ov{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:2000;display:none}.pn-ov.open{display:block}"
    + ".pn-btn{display:flex;align-items:center;gap:8px;position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:1999;border:0;border-radius:999px;background:#0f766e;color:#fff;font:700 14px 'Inter Tight','Lato',system-ui,Arial,sans-serif;padding:12px 18px;box-shadow:0 8px 24px rgba(15,23,42,.28);cursor:pointer}"
    + "}"
    + "@media print{.pn,.pn-btn,.pn-ov{display:none!important}body.pn-on{padding-left:0!important}}";

  function build() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var html = '<a class="pn-brand" href="' + HOME + '" aria-label="PRO Terminal home"><span class="pn-logo"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 18h6M5 13h10M5 8h14"/></svg></span><span class="pn-bt"><b>Top Dividend ETFs</b><span>PRO TERMINAL</span></span></a>'
      + '<button class="pn-x" type="button" aria-label="Close menu">&times;</button>'
      + '<a class="pn-home" href="' + HOME + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>Terminal home</a>';
    GROUPS.forEach(function (g) {
      html += '<div class="pn-g"><div class="pn-h">' + esc(g[0]) + '</div>';
      g[1].forEach(function (it) {
        var badge = it[2] ? '<em class="pn-b' + (it[2] === "SOON" ? " s" : "") + '" style="font-style:normal">' + it[2] + "</em>" : "";
        if (!it[1]) html += '<div class="pn-i soon" aria-disabled="true">' + ico(it[0]) + '<span>' + esc(it[0]) + "</span>" + badge + "</div>";
        else html += '<a class="pn-i' + (it[0] === "Ask Benjie" ? " glow" : "") + (isActive(it[1]) ? " on" : "") + '" href="' + it[1] + '"' + (isActive(it[1]) ? ' aria-current="page"' : "") + ">" + ico(it[0]) + "<span>" + esc(it[0]) + "</span>" + badge + "</a>";
      });
      html += "</div>";
    });
    html += '<div class="pn-foot"><a class="pn-faq" href="authorized2026-faq.html">Frequently Asked Questions</a></div>';
    var nav = document.createElement("nav"); nav.className = "pn"; nav.setAttribute("aria-label", "PRO Terminal menu"); nav.innerHTML = html;
    var ov = document.createElement("div"); ov.className = "pn-ov";
    var btn = document.createElement("button"); btn.className = "pn-btn"; btn.type = "button"; btn.setAttribute("aria-label", "Open the PRO menu");
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menu';
    document.body.insertBefore(nav, document.body.firstChild);
    document.body.appendChild(ov); document.body.appendChild(btn);
    document.body.classList.add("pn-on");
    var open = function () { nav.classList.add("open"); ov.classList.add("open"); };
    var close = function () { nav.classList.remove("open"); ov.classList.remove("open"); };
    btn.addEventListener("click", open); ov.addEventListener("click", close);
    nav.querySelector(".pn-x").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () {
      // same-page watchlist link: switch the table to the watchlist without a reload
      if (a.getAttribute("href") === HOME + "#watchlist" && file === HOME.toLowerCase()) { close(); setTimeout(watch, 0); }
    }); });
  }

  // "My Watchlist" opens the terminal with the watchlist view switched on
  function watch() {
    var tries = 0;
    (function go() {
      var t = document.getElementById("watchlistToggle"), rows = document.querySelectorAll("#etfBody tr.etf-row").length;
      if (t && rows) {
        if (!t.classList.contains("active")) t.click();
        var tb = document.getElementById("etfTable"); if (tb) tb.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (++tries < 60) setTimeout(go, 250);
    })();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
  if (file === HOME.toLowerCase() && location.hash === "#watchlist") window.addEventListener("load", watch);
})();
