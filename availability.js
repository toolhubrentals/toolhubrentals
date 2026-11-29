/* ToolHub Rentals: tool availability.
   Reads your Google Sheet (shared as "Anyone with the link can view") and works out which tools are out.
   Sheet columns: Tool | Out (pickup date) | Back (return date) | Notes
   A tool is unavailable from its Out date through its Back date, inclusive.
   You do not need to edit this file. Paste your normal sheet link into tools.js (availabilitySheet). */
(function () {
  var DAY = 864e5;
  function dnum(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }
  function fromNum(n) { var d = new Date(n * DAY); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
  function iso(n) { var d = fromNum(n), p = function (x) { return String(x).padStart(2, "0"); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function fmt(n, long) { return fromNum(n).toLocaleDateString("en-CA", long ? { weekday: "short", month: "short", day: "numeric" } : { month: "short", day: "numeric" }); }

  function parseDate(s) {
    s = String(s || "").trim();
    if (!s) return null;
    var m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
    if (m) return dnum(new Date(+m[1], +m[2] - 1, +m[3]));
    m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/);
    if (m) { var y = +m[3]; if (y < 100) y += 2000; return dnum(new Date(y, +m[1] - 1, +m[2])); }
    var t = Date.parse(s);
    return isNaN(t) ? null : dnum(new Date(t));
  }

  function parseCSV(text) {
    var rows = [], row = [], cell = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function matchTool(cell) {
    var c = norm(cell), list = window.TOOLS || [];
    if (!c) return null;
    var hit = list.filter(function (t) { return norm(t.name) === c; })[0]
      || list.filter(function (t) { return t.model && (norm(t.model) === c || norm((t.brand || "") + t.model) === c || c.indexOf(norm(t.model)) >= 0); })[0];
    if (hit) return hit;
    var partial = list.filter(function (t) { return norm(t.name).indexOf(c) >= 0 || c.indexOf(norm(t.name)) >= 0; });
    partial.sort(function (a, b) { return a.name.length - b.name.length; });
    return partial[0] || null;
  }

  var bookings = [], state = "off", unmatched = [];
  function forTool(tool) {
    return bookings.filter(function (b) { return b.tool === tool; }).sort(function (a, b) { return a.from - b.from; });
  }
  function conflict(tool, start, end) {
    var list = forTool(tool);
    for (var i = 0; i < list.length; i++) if (start <= list[i].to && end >= list[i].from) return list[i];
    return null;
  }
  function nextFree(tool, from, len) {
    var s = from;
    for (var i = 0; i < 200; i++) { var c = conflict(tool, s, s + Math.max(0, len)); if (!c) return s; s = c.to + 1; }
    return s;
  }
  function status(tool) {
    if (state !== "ready") return { kind: "unknown" };
    var today = dnum(new Date()), now = conflict(tool, today, today);
    if (now) return { kind: "out", back: now.to, nextFree: nextFree(tool, today, 0) };
    var upcoming = forTool(tool).filter(function (b) { return b.from > today; })[0];
    if (upcoming && upcoming.from - today <= 30) return { kind: "soon", nextOut: upcoming.from };
    return { kind: "available" };
  }

  var resolveReady;
  var ready = new Promise(function (r) { resolveReady = r; });
  function done(s) { state = s; resolveReady(s); try { document.dispatchEvent(new CustomEvent("availability", { detail: s })); } catch (e) {} }

  function cellText(c) {
    if (!c) return "";
    if (typeof c.v === "string") {
      var m = c.v.match(/^Date\((\d+),(\d+),(\d+)/);
      if (m) return m[1] + "-" + (+m[2] + 1) + "-" + m[3];
    }
    return c.f != null ? String(c.f) : c.v != null ? String(c.v) : "";
  }

  function fromGviz(id) {
    return new Promise(function (resolve, reject) {
      var cb = "__toolhubAvail" + Date.now(), sc = document.createElement("script"), timer;
      function clean() { clearTimeout(timer); try { delete window[cb]; } catch (e) { window[cb] = undefined; } sc.remove(); }
      window[cb] = function (res) {
        clean();
        if (!res || res.status === "error" || !res.table) return reject(new Error("Sheet not shared or not found"));
        var head = res.table.cols.map(function (c) { return c.label || ""; });
        var rows = (res.table.rows || []).map(function (r) { return (r.c || []).map(cellText); });
        resolve([head].concat(rows));
      };
      timer = setTimeout(function () { clean(); reject(new Error("Timed out")); }, 12000);
      sc.onerror = function () { clean(); reject(new Error("Could not load sheet")); };
      sc.src = "https://docs.google.com/spreadsheets/d/" + id + "/gviz/tq?headers=1&tqx=out:json;responseHandler:" + cb + "&t=" + Date.now();
      document.head.appendChild(sc);
    });
  }

  function fromCSV(url) {
    var sep = url.indexOf("?") >= 0 ? "&" : "?";
    return fetch(url + (/^https?:/.test(url) ? sep + "t=" + Date.now() : ""), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(parseCSV);
  }

  function useRows(rows) {
    rows = rows.filter(function (r) { return r.some(function (c) { return String(c).trim(); }); });
    bookings = []; unmatched = [];
    if (!rows.length) return;
    var head = rows[0].map(function (h) { return String(h).toLowerCase(); });
    var find = function (re, d) { for (var i = 0; i < head.length; i++) if (re.test(head[i])) return i; return d; };
    var ti = find(/tool|item|equip/, 0), oi = find(/out|pick|from|start/, 1), bi = find(/back|return|until|end|due/, 2);
    var body = /tool|item|out|back|return|pick/.test(head.join(" ")) ? rows.slice(1) : rows;
    body.forEach(function (r) {
      var tool = matchTool(r[ti]), from = parseDate(r[oi]), to = parseDate(r[bi]);
      if (!tool) { if (String(r[ti] || "").trim()) unmatched.push(r[ti]); return; }
      if (from == null && to == null) return;
      if (from == null) from = to; if (to == null) to = from;
      if (to < from) { var x = from; from = to; to = x; }
      bookings.push({ tool: tool, from: from, to: to });
    });
    if (unmatched.length && window.console) console.warn("ToolHub availability: these sheet rows did not match a tool name:", unmatched);
  }

  function load() {
    var url = String((window.BIZ && BIZ.availabilitySheet) || "").trim();
    if (!url) { done("off"); return; }
    state = "loading";
    var m = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{20,})/);
    var job = m && m[1] !== "e" ? fromGviz(m[1]) : fromCSV(url);
    job.then(function (rows) { useRows(rows); done("ready"); })
      .catch(function (e) { if (window.console) console.warn("ToolHub availability: could not read the sheet", e); done("error"); });
  }

  window.Avail = {
    ready: ready, state: function () { return state; }, forTool: forTool, conflict: conflict, nextFree: nextFree,
    status: status, dnum: dnum, fromNum: fromNum, iso: iso, fmt: fmt, parseDate: parseDate, unmatched: function () { return unmatched.slice(); }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load); else load();
})();
