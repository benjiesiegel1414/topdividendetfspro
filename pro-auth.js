/* PRO member sign-in (Supabase). Loaded on the member pages (/terminal...) and on /login and /account.
   Member pages start hidden and are shown only to a signed-in member whose membership is active.
   The key below is the project's publishable key, which is meant to be public. */
(function () {
  if (window.proAuth) return;
  var SB_URL = "https://gzcenahnfvmhzmghbige.supabase.co";
  var SB_KEY = "sb_publishable_f0oC0xxf2N5f8UOfnxk6-g_IlVSlnUf";
  var CACHE = "pro_member", CACHE_MS = 10 * 60 * 1000;
  var client = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

  function cached(email) { try { var c = JSON.parse(sessionStorage.getItem(CACHE)); if (c && c.e === email && Date.now() - c.t < CACHE_MS) return c; } catch (e) {} return null; }
  function remember(email, m) { try { sessionStorage.setItem(CACHE, JSON.stringify({ e: email, t: Date.now(), plan: m.plan, since: m.created_at })); } catch (e) {} }
  function forget() { try { sessionStorage.removeItem(CACHE); } catch (e) {} }
  /* the signed-in person's own membership row, or null (the database only ever returns their own row) */
  function membership() {
    return client.from("members").select("email,plan,status,created_at").maybeSingle().then(function (q) { if (q.error) throw q.error; return q.data; });
  }
  function signOut() { forget(); return client.auth.signOut().catch(function () {}).then(function () { location.replace("/login?state=signedout"); }); }
  function safeNext(n) { return typeof n === "string" && /^\/(terminal|account)[A-Za-z0-9\-]*(\?[^#]*)?(#.*)?$/.test(n) ? n : "/terminal"; }

  window.proAuth = { client: client, membership: membership, signOut: signOut, safeNext: safeNext, remember: remember, forget: forget };

  /* ---- the wall: only on pages that carry the gate ---- */
  var gate = document.getElementById("proGate");
  if (!gate) return;
  function toLogin(state) { location.replace("/login?next=" + encodeURIComponent(location.pathname + location.search + location.hash) + (state ? "&state=" + state : "")); }
  function reveal() { var g = document.getElementById("proGate"); if (g) g.parentNode.removeChild(g); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* small account area at the bottom of the left menu */
  function account(email, plan) {
    var tries = 0, t = setInterval(function () {
      var foot = document.querySelector(".pn-foot"); tries++;
      if (!foot && tries < 60) return;
      clearInterval(t);
      if (!foot || document.getElementById("proAcct")) return;
      var st = document.createElement("style");
      st.textContent = ".pa{margin:0 0 10px;padding:11px 12px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;font:500 13px 'Inter Tight',system-ui,sans-serif;color:#0f172a}"
        + ".pa b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
        + ".pa i{font-style:normal;display:inline-block;margin-top:5px;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#047857;background:#dcfce7;border-radius:99px;padding:2px 8px}"
        + ".pa div{display:flex;gap:14px;margin-top:9px}.pa a{color:#0f766e;font-weight:600;text-decoration:none;cursor:pointer}.pa a:hover{text-decoration:underline}";
      document.head.appendChild(st);
      var el = document.createElement("div"); el.id = "proAcct"; el.className = "pa";
      el.innerHTML = "<b title=\"" + esc(email) + "\">" + esc(email) + "</b><i>" + (plan === "lifetime" ? "Lifetime member" : "Monthly member") + "</i><div><a href=\"/account\">Account</a><a id=\"proOut\" role=\"button\" tabindex=\"0\">Sign out</a></div>";
      foot.insertBefore(el, foot.firstChild);
      document.getElementById("proOut").addEventListener("click", signOut);
    }, 100);
  }

  client.auth.getSession().then(function (r) {
    var s = r.data && r.data.session;
    if (!s) return toLogin();
    var email = s.user.email, c = cached(email);
    if (c) { reveal(); account(email, c.plan); }
    return membership().then(function (m) {
      if (m && m.status === "active") { remember(email, m); if (!c) { reveal(); account(email, m.plan); } }
      else { forget(); toLogin("inactive"); }
    }, function () { if (!c) toLogin("error"); });
  }).catch(function () { toLogin("error"); });
})();
