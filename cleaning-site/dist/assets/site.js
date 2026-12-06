// Progressive enhancements. Every page works without JavaScript.
(function () {
  var html = document.documentElement;
  var lang = html.lang.slice(0, 2);
  var t = window.__T || {};

  // Mobile nav
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Highlight today's hours + "open now" (Montréal time)
  var hoursEl = document.querySelector("[data-hours]");
  if (hoursEl) {
    try {
      var hours = JSON.parse(hoursEl.getAttribute("data-hours"));
      var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Montreal", weekday: "long", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var get = function (k) { return (parts.find(function (p) { return p.type === k; }) || {}).value; };
      var day = get("weekday"), now = get("hour").replace("24", "00") + ":" + get("minute");
      var today = hours.find(function (h) { return h.days.indexOf(day) > -1; });
      document.querySelectorAll('.hours tr[data-day="' + day + '"]').forEach(function (tr) { tr.classList.add("today"); });
      var openEl = document.querySelector(".open-now");
      if (openEl) {
        var isOpen = today && now >= today.opens && now < today.closes;
        var fmt = function (s) { return lang === "fr" ? s.replace(":", " h ").replace(" h 00", " h") : s; };
        openEl.textContent = isOpen
          ? (lang === "fr" ? "Ouvert maintenant · jusqu'à " + fmt(today.closes) : "Open now · until " + fmt(today.closes))
          : (lang === "fr" ? "Fermé en ce moment · laissez un message" : "Closed right now · leave a message");
        openEl.classList.toggle("closed", !isOpen);
        openEl.hidden = false;
      }
    } catch (e) { /* hours stay static */ }
  }

  // Quote form: AJAX submit when an endpoint is set (or Netlify), graceful fallback otherwise.
  var form = document.getElementById("quote-form");
  if (form) {
    var msg = document.getElementById("form-msg");
    var btn = form.querySelector('button[type="submit"]');
    form.addEventListener("submit", function (e) {
      if (form.querySelector('[name="_gotcha"]').value) { e.preventDefault(); return; }
      if (!window.fetch) return; // plain POST
      e.preventDefault();
      btn.disabled = true; var label = btn.textContent; btn.textContent = t.sending || "…";
      var data = new FormData(form);
      var isNetlify = form.hasAttribute("data-netlify");
      var req = isNetlify
        ? fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data).toString() })
        : fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      req.then(function (r) { if (!r.ok) throw new Error(r.status); return r; })
        .then(function () {
          form.hidden = true; msg.hidden = false; msg.className = "form-msg"; msg.textContent = t.ok;
          if (window.dataLayer) window.dataLayer.push({ event: "generate_lead", service: data.get("service") });
        })
        .catch(function () {
          msg.hidden = false; msg.className = "form-msg err";
          msg.innerHTML = t.err + ' <a href="tel:' + t.phone + '">' + t.phoneDisplay + "</a> · <a href=\"mailto:" + t.email + '">' + t.email + "</a>";
          btn.disabled = false; btn.textContent = label;
        });
    });
    // Preselect the service from ?service=key
    var pre = new URLSearchParams(location.search).get("service");
    var sel = form.querySelector('[name="service"]');
    if (pre && sel && sel.querySelector('option[value="' + pre + '"]')) sel.value = pre;
  }

  // Consent (Law 25): analytics only after an explicit "Accept".
  var KEY = "eclat-consent";
  var banner = document.getElementById("consent");
  var gtm = html.getAttribute("data-gtm");
  function loadGtm() {
    if (!gtm) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=" + gtm; document.head.appendChild(s);
  }
  if (banner) {
    var choice = localStorage.getItem(KEY);
    if (choice === "yes") loadGtm();
    else if (!choice && gtm) banner.hidden = false;
    banner.addEventListener("click", function (e) {
      var v = e.target.getAttribute("data-consent"); if (!v) return;
      localStorage.setItem(KEY, v); banner.hidden = true; if (v === "yes") loadGtm();
    });
  }

  // Click tracking on tel:/CTA links (only reaches GTM if consent given)
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-event]");
    if (a && window.dataLayer) window.dataLayer.push({ event: a.getAttribute("data-event") });
  });
})();
