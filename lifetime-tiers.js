/* Lifetime price tiers: reads /data/lifetime.json (kept in sync with Stripe) and updates the page.
   Markup hooks: #lt1 / #lt2 cards, [data-lt-price], [data-lt-link], [data-lt-left]. */
(function () {
  var FALLBACK = {tiers: [
    {id: "t1", price: "74.95", limit: 7, sold: 7, active: false, link: "https://buy.stripe.com/8x2cN69MF6Cqc6j40w1Fe03"},
    {id: "t2", price: "97", limit: 190, sold: 90, active: true, link: "https://buy.stripe.com/14AeVe5wp7Gu6LZ7cI1Fe08"}],
    next: "297"};   // the lifetime price after the last tier sells out
  function left(t) { return Math.max(0, t.limit - t.sold); }
  function open(t) { return t.active && left(t) > 0; }
  function money(p) { return "$" + p; }
  function apply(d) {
    var t1 = d.tiers[0], t2 = d.tiers[1], nextAfter = d.next || FALLBACK.next;
    var cur = open(t1) ? t1 : open(t2) ? t2 : null;
    // Cards
    [[t1, document.getElementById("lt1")], [t2, document.getElementById("lt2")]].forEach(function (p) {
      var t = p[0], el = p[1]; if (!el) return;
      var state = open(t) && t === cur ? "open" : (!open(t) ? "soldout" : "locked");
      el.classList.remove("lt-open", "lt-locked", "lt-soldout", "featured");
      el.classList.add("lt-" + state); if (state === "open") el.classList.add("featured");
      var n = left(t), pct = Math.round(100 * n / t.limit);
      var q = function (s) { return el.querySelector(s); };
      var c = q(".lt-count");
      if (c) {
        if (state === "open") c.innerHTML = '<span class="lt-hot">\ud83d\udd25 Only <span class="lt-num">' + n + '</span> Lifetime ' + (n === 1 ? 'member' : 'members') + ' left at this price!</span>' +
          '<span class="lt-sub">' + 'Then the price goes to ' + money(t === t1 ? t2.price : nextAfter) + '</span>';
        else c.textContent = state === "soldout" ? "All " + t.limit + " spots claimed" : t.limit + " spots at this price";
      }
      if (q(".seats-fill")) q(".seats-fill").style.width = (state === "locked" ? 100 : pct) + "%";
      var b = q(".lt-btn");
      if (b) {
        if (state === "open") { b.href = t.link; b.removeAttribute("aria-disabled"); b.textContent = "Claim Lifetime, " + money(t.price) + " →"; }
        else { b.removeAttribute("href"); b.setAttribute("aria-disabled", "true"); b.textContent = state === "soldout" ? "Sold out" : "Unlocks after the last " + money(t1.price) + " spot"; }
      }
      if (q(".lt-badge")) q(".lt-badge").textContent = state === "open" ? (t === t1 ? "🔥 Final spots at this price" : "Lifetime · Limited spots") : state === "locked" ? "Next price" : "Sold out";
    });
    // Extra spots opened on the $97 tier after the first 90 sold out (Dec 14, 2026: +100)
    var extra = t2.limit - 90, d2 = document.querySelector("#lt2 .pricing-plan-desc");
    if (d2) d2.innerHTML = (cur === t2 && extra > 0)
      ? "<strong>Back by popular demand:</strong> the first 90 spots sold out, so we opened " + extra + " more. Then it goes to " + money(nextAfter) + "."
      : "Limited spots, then it goes to " + money(nextAfter);
    if (cur === t2 && extra > 0) document.querySelectorAll(".deal-tag").forEach(function (e) { e.textContent = "More Spots Added"; });
    // Anywhere else on the page
    document.querySelectorAll("[data-lt-price]").forEach(function (e) { e.textContent = cur ? money(cur.price) : ""; });
    document.querySelectorAll("[data-lt-left]").forEach(function (e) { e.textContent = cur ? "Only " + left(cur) + " Lifetime " + (left(cur) === 1 ? "member" : "members") + " left at this price!" : "Lifetime spots are sold out"; });
    document.querySelectorAll("[data-lt-next]").forEach(function (e) { e.textContent = cur ? "Then the price goes to " + money(cur === t1 ? t2.price : nextAfter) + "." : ""; });
    // Urgency banner + price ladder hooks
    var claimed = cur ? Math.round(100 * cur.sold / cur.limit) : 100;
    document.querySelectorAll("[data-lt-num]").forEach(function (e) { e.textContent = cur ? left(cur) : 0; });
    document.querySelectorAll("[data-lt-fill]").forEach(function (e) { e.style.width = claimed + "%"; });
    document.querySelectorAll("[data-lt-claimed]").forEach(function (e) { e.textContent = claimed + "% claimed"; });
    document.querySelectorAll("[data-lt-nextp]").forEach(function (e) { e.textContent = money(cur === t1 ? t2.price : nextAfter); });
    document.querySelectorAll("[data-lt-payback]").forEach(function (e) { e.textContent = cur ? Math.ceil(parseFloat(cur.price) / 12.95) : ""; });
    document.querySelectorAll("a[data-lt-link]").forEach(function (a) {
      if (cur) a.href = cur.link; else { a.href = "#pricing"; a.removeAttribute("target"); }
    });
    if (!cur) document.querySelectorAll("[data-lt-none]").forEach(function (e) {
      e.textContent = e.getAttribute("data-lt-none");
      if (e.hasAttribute("data-lt-none-href")) { e.href = e.getAttribute("data-lt-none-href"); e.target = "_blank"; }
    });
    document.documentElement.classList.toggle("lt-none", !cur);
  }
  apply(FALLBACK);
  fetch("/data/lifetime.json?t=" + Date.now(), {cache: "no-store"}).then(function (r) { return r.json(); }).then(apply).catch(function () {});
})();
