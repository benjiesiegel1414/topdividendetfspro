/* Sale source tracking. Remembers where a visitor came from (X, YouTube, one of our sites, Google...)
   and adds it to the Stripe checkout link at the moment it is clicked. thanks.html reads it back.
   Everything is wrapped in try/catch: if anything here fails, the buy buttons work exactly as before. */
(function () {
  var PLANS = {
    fZu14of6Z3qe4DReFa1Fe02: ["monthly", 12.95],
    "8x2cN69MF6Cqc6j40w1Fe03": ["lifetime", 74.95],
    "14AeVe5wp7Gu6LZ7cI1Fe08": ["lifetime", 97],
    "8x27sMgb38Kyc6jeFa1Fe0j": ["lifetime", 67],
    cNi6oIaQJbWK3zNcx21Fe0o: ["lifetime", 48.5],
    cNi00k2kd1i6c6jcx21Fe0r: ["lifetime", 59],
    "6oU9AU1g91i6fiveFa1Fe0t": ["lifetime", 79]
  };
  var DAY = 864e5;
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function clean(s, n) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, n || 40); }

  function source() {
    var q = new URLSearchParams(location.search), u = clean(q.get("utm_source"));
    if (u) {
      var c = clean(q.get("utm_campaign") || q.get("utm_medium"), 30);
      return c ? u + "-" + c : u;
    }
    if (q.get("twclid")) return "x-ad";
    var h = ""; try { h = new URL(document.referrer).hostname.replace(/^(www|m|l|lm|out|old)\./, ""); } catch (e) {}
    if (!h) return "direct";
    if (/(^|\.)(topdividendetfspro\.com|stripe\.com)$/.test(h)) return "";   // moving around the site, or back from checkout
    if (/(^|\.)(t\.co|x\.com|twitter\.com)$/.test(h)) return "x";
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(h)) return "youtube";
    if (/(^|\.)(facebook\.com|fb\.com)$/.test(h)) return "facebook";
    if (/(^|\.)reddit\.com$/.test(h)) return "reddit";
    if (/^google\./.test(h)) return "google";
    return clean(h.replace(/\.com$/, ""));
  }

  var now = Date.now(), cur = "direct";
  try {
    var s = source(), last = get("pro_src"), first = get("pro_first");
    if (last && now - last.t > 30 * DAY) last = null;
    if (s && (s !== "direct" || !last)) { last = { s: s, t: now }; put("pro_src", last); }   // a direct visit never erases a known source
    if (last) cur = last.s;
    if (!first) { first = { s: cur, t: now }; put("pro_first", first); }
  } catch (e) {}

  function tag(ev) {
    try {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href^="https://buy.stripe.com/"]') : null;
      if (!a) return;
      var u = new URL(a.href), p = PLANS[u.pathname.slice(1)];
      if (!p) return;                                    // other products are left alone
      var f = (get("pro_first") || {}).s || cur;
      var page = clean(location.pathname.replace(/\.html$/, ""), 30) || "home";
      u.searchParams.set("client_reference_id", ("src-" + cur + "_first-" + f + "_page-" + page).slice(0, 190));
      a.href = u.href;
      put("pro_buy", { plan: p[0], value: p[1], src: cur, first: f, page: page, t: Date.now() });
    } catch (e) {}
  }
  ["pointerdown", "click", "auxclick"].forEach(function (n) { document.addEventListener(n, tag, true); });
})();
