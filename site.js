/* ToolHub Rentals: Tools menu, footer tool list, live prices and availability.
   Reads tools.js, so new tools and price changes show up in the menu automatically.
   You do not need to edit this file. */
(function () {
  var root = document.documentElement.getAttribute("data-root") || "";
  var home = document.documentElement.getAttribute("data-home");
  if (home == null) home = root + "index.html";
  var hasTools = typeof TOOLS !== "undefined" && TOOLS.length;
  var hasBiz = typeof BIZ !== "undefined";

  var CATS = {
    concrete: { label: "Concrete & demo", page: "concrete-demolition", ico: '<path d="M4 18h16M7 18l2-8h6l2 8M10 10V5h4v5" />' },
    electrical: { label: "Electrical", page: "electrical-tools", ico: '<path d="M13 3L6 13h5l-1 8 7-10h-5z" />' },
    power: { label: "Power tools", page: "power-tools", ico: '<path d="M4 8h11v6H4zM15 10h4M8 14l-1 6h4l1-6" />' },
    plumbing: { label: "Plumbing", page: "plumbing-tools", ico: '<path d="M4 7h7v4h5a4 4 0 0 1 4 4v4h-4v-4h-5v-2H4z" />' }
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "$" + Number(n).toLocaleString("en-CA", { maximumFractionDigits: 2 }); }
  function ico(c) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + CATS[c].ico + "</svg>"; }
  function toolUrl(t) { return t.slug ? root + "rentals/" + t.slug + ".html" : home + "#tools"; }
  function catUrl(k) { return root + "rentals/" + CATS[k].page + ".html"; }
  var here = location.pathname.split("/").pop();

  /* ----- rebuild the Tools menu and footer list from tools.js ----- */
  if (hasTools) {
    var used = Object.keys(CATS).filter(function (k) { return TOOLS.some(function (t) { return t.cat === k; }); });
    var mega = document.getElementById("shMegaIn");
    if (mega) {
      var cols = used.map(function (k) {
        var items = TOOLS.filter(function (t) { return t.cat === k; }).map(function (t) {
          var cur = t.slug && here === t.slug + ".html" ? ' aria-current="page"' : "";
          return '<li><a href="' + toolUrl(t) + '"' + cur + "><span>" + esc(t.name) + (t.brand ? " · " + esc(t.brand) : "") + "</span><small>" + money(t.day) + "/day</small></a></li>";
        }).join("");
        return '<div class="sh-col"><h4><a href="' + catUrl(k) + '">' + ico(k) + esc(CATS[k].label) + "</a></h4><ul>" + items + "</ul></div>";
      }).join("");
      var phone = hasBiz ? BIZ.phone : "";
      mega.innerHTML = cols + '<div class="sh-foot"><a href="' + root + 'rentals/index.html">See all tools and rates &rarr;</a><span>Not sure which tool? Call or text ' + esc(phone) + "</span></div>";
    }
    var dir = document.getElementById("sfDir");
    if (dir) {
      dir.innerHTML = used.map(function (k) {
        return '<div><h4><a href="' + catUrl(k) + '">' + esc(CATS[k].label) + "</a></h4><ul>" +
          TOOLS.filter(function (t) { return t.cat === k; }).map(function (t) {
            return '<li><a href="' + toolUrl(t) + '">' + esc(t.name) + (t.brand ? " (" + esc(t.brand) + ")" : "") + "</a></li>";
          }).join("") + "</ul></div>";
      }).join("");
    }
  }

  /* ----- menu open and close ----- */
  var head = document.querySelector("header.sh");
  if (head) {
    var dd = head.querySelector(".sh-dd"), ddBtn = head.querySelector(".sh-ddbtn"), burger = head.querySelector(".sh-burger");
    var mobile = function () { return window.matchMedia("(max-width:940px)").matches; };
    var setDD = function (open) { if (!dd) return; dd.classList.toggle("open", open); ddBtn.setAttribute("aria-expanded", open); };
    var setNav = function (open) { head.classList.toggle("open", open); if (burger) burger.setAttribute("aria-expanded", open); if (open) setDD(true); };
    var hoverAt = 0;
    if (ddBtn) ddBtn.addEventListener("click", function (e) { e.stopPropagation(); if (Date.now() - hoverAt < 500) return; setDD(!dd.classList.contains("open")); });
    if (burger) burger.addEventListener("click", function (e) { e.stopPropagation(); setNav(!head.classList.contains("open")); });
    var timer;
    if (dd) dd.addEventListener("mouseenter", function () { if (!mobile() && window.matchMedia("(hover:hover)").matches) { clearTimeout(timer); if (!dd.classList.contains("open")) hoverAt = Date.now(); setDD(true); } });
    head.addEventListener("mouseleave", function () { if (!mobile()) timer = setTimeout(function () { setDD(false); }, 200); });
    head.addEventListener("mouseenter", function () { clearTimeout(timer); });
    document.addEventListener("click", function (e) { if (!head.contains(e.target)) { setDD(false); setNav(false); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var was = dd && dd.classList.contains("open"); setDD(false); setNav(false); if (was && ddBtn && !mobile()) ddBtn.focus(); } });
    head.addEventListener("click", function (e) { var a = e.target.closest("a[href*='#']"); if (a) { setDD(false); setNav(false); } });
  }

  /* ----- phone, email and business details ----- */
  if (hasBiz) {
    var tel = "tel:" + BIZ.phone.replace(/[^\d+]/g, "");
    document.querySelectorAll("[data-biz=tel]").forEach(function (a) { a.href = tel; });
    document.querySelectorAll("[data-biz=phone]").forEach(function (a) { a.textContent = BIZ.phone; });
    document.querySelectorAll("[data-biz=email]").forEach(function (a) { a.textContent = BIZ.email; a.href = "mailto:" + BIZ.email; });
    document.querySelectorAll("[data-biz=area]").forEach(function (a) { a.textContent = BIZ.area; });
    document.querySelectorAll("[data-biz=hours]").forEach(function (a) { a.textContent = BIZ.hours; });
    document.querySelectorAll(".sh-call").forEach(function (a) { a.href = tel; a.innerHTML = "Call<span class=\"long\">&nbsp;" + esc(BIZ.phone) + "</span>"; });
  }

  /* ----- live prices on tool pages and cards ----- */
  function findTool(name) { return hasTools ? TOOLS.filter(function (t) { return t.name === name; })[0] : null; }
  document.querySelectorAll("[data-price]").forEach(function (box) {
    var t = findTool(box.getAttribute("data-price")); if (!t) return;
    box.querySelectorAll("[data-k]").forEach(function (b) { var v = t[b.getAttribute("data-k")]; if (v) b.textContent = money(v); });
  });
  document.querySelectorAll("[data-dep]").forEach(function (el) {
    var t = findTool(el.getAttribute("data-dep")); if (!t) return;
    el.textContent = (t.deposit ? "Deposit " + money(t.deposit) : "Deposit varies by tool") + " · Valid ID required";
  });

  /* ----- availability badges (only when a Google Sheet is set in tools.js) ----- */
  function paint() {
    if (!window.Avail || Avail.state() !== "ready") return;
    document.querySelectorAll("[data-av-tool]").forEach(function (el) {
      var t = findTool(el.getAttribute("data-av-tool")); if (!t) return;
      var st = Avail.status(t);
      el.innerHTML = st.kind === "available" ? '<span class="av ok">Available now</span>'
        : st.kind === "soon" ? '<span class="av soon">Available now · booked from ' + esc(Avail.fmt(st.nextOut)) + "</span>"
        : st.kind === "out" ? '<span class="av out">Rented out · available ' + esc(Avail.fmt(st.nextFree)) + "</span>" : "";
    });
  }
  document.addEventListener("availability", paint);
  paint();
})();
