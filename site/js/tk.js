// Shared by opetaja.html (the teacher's host page) and m.html (the student's game).
//
// There is no server. The teacher's browser tab is the host: it holds the quiz, grades every answer,
// keeps the leaderboard and writes the Excel file. Phones connect to that tab directly over WebRTC
// (PeerJS). The PeerJS broker only introduces the two ends to each other; names and answers go
// phone → teacher's tab and nowhere else.
"use strict";

const TK = {
  version: 1,
  prefix: "tunnikontroll-",                   // PeerJS ids are global: keep ours apart from others'
  // Room codes: no 0/o, 1/l/i, so a code read aloud or typed from the screen is not misread.
  alphabet: "abcdefghjkmnpqrstuvwxyz23456789",

  newCode(n = 6) {
    const a = new Uint32Array(n); crypto.getRandomValues(a);
    return [...a].map(v => TK.alphabet[v % TK.alphabet.length]).join("");
  },
  newId() { return TK.newCode(12); },

  peerOptions() {
    // ICE servers: STUN by default. A school network that blocks direct connections needs a TURN
    // server; put it in js/config.js as window.TK_ICE = [{urls, username, credential}, …].
    const o = {debug: 1};
    if (Array.isArray(window.TK_ICE) && window.TK_ICE.length) o.config = {iceServers: window.TK_ICE};
    return o;
  },

  shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  },

  mmss(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  },

  store: {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  },

  clean(v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max); },

  points(ok, ms) { return ok ? 100 + Math.max(0, Math.round(50 - 2 * ms / 1000)) : 0; },

  gameUrl(code) {
    const u = new URL("m.html", location.href);
    u.hash = code;
    return u.href;
  }
};

// Quiz file check, shared by the teacher page and kontrolli.py (which applies the same rules and more).
// Returns a list of problems in Estonian; empty = the file can be used.
TK.checkQuiz = function (z) {
  const p = [];
  if (!z || typeof z !== "object") return ["Fail ei ole tunnikontrolli JSON."];
  if (z.format !== "tunnikontroll/1") p.push('Väli "format" peab olema "tunnikontroll/1".');
  if (!z.title || typeof z.title !== "string") p.push('Puudub pealkiri ("title").');
  const goals = Array.isArray(z.goals) ? z.goals : [];
  if (!Array.isArray(z.questions) || z.questions.length < 1) { p.push("Küsimusi pole."); return p; }
  if (z.questions.length > 20) p.push("Küsimusi on üle 20.");
  z.questions.forEach((q, i) => {
    const n = "Küsimus " + (i + 1);
    if (!Array.isArray(q.variants) || !q.variants.length) { p.push(n + ": versioonid puuduvad."); return; }
    if (q.goal != null && !(Number.isInteger(q.goal) && q.goal >= 0 && q.goal < goals.length))
      p.push(n + ": väli goal ei viita ühelegi eesmärgile.");
    q.variants.forEach((v, j) => {
      const m = n + ", versioon " + (j + 1);
      if (!v.q || typeof v.q !== "string") p.push(m + ": küsimuse tekst puudub.");
      if (!Array.isArray(v.options) || v.options.length < 2 || v.options.length > 4) { p.push(m + ": vastusevariante peab olema 2–4."); return; }
      if (v.options.some(o => typeof o !== "string" || !o.trim())) p.push(m + ": tühi vastusevariant.");
      const norm = v.options.map(o => String(o).replace(/\s+/g, " ").trim());
      if (new Set(norm).size !== norm.length) p.push(m + ": kaks vastusevarianti on ühesugused.");
      if (!Array.isArray(v.why) || v.why.length !== v.options.length) p.push(m + ": why peab olema sama pikk kui options.");
    });
  });
  return p;
};

// A quiz inside the teacher's link: opetaja.html#q=1.<base64url of raw-deflated JSON> (made by the skill's
// scripts/link.py). The part after # never reaches a server.
TK.decodeQuizLink = async function (s) {
  if (!s.startsWith("1.")) throw new Error("unknown link version");
  const b64 = s.slice(2).replace(/-/g, "+").replace(/_/g, "/");
  const bin = Uint8Array.from(atob(b64 + "=".repeat((4 - b64.length % 4) % 4)), c => c.charCodeAt(0));
  const stream = new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return await new Response(stream).text();
};

// A minimal .xlsx writer: sheets of rows (strings and numbers), first row bold. No library, no network:
// the file is built in the teacher's browser and saved on the teacher's computer only.
TK.xlsx = (function () {
  const enc = new TextEncoder();
  const crcTable = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  const crc32 = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = crcTable[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]))
                            .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  const col = i => { let s = ""; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };

  function sheetXml(rows) {
    const width = rows.reduce((w, r) => Math.max(w, r.length), 1);
    const cw = [];
    for (let c = 0; c < width; c++) {
      const len = rows.reduce((m, r) => Math.max(m, r[c] == null ? 0 : String(r[c]).length), 4);
      cw.push('<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + Math.min(60, len + 2) + '" customWidth="1"/>');
    }
    const body = rows.map((r, ri) => '<row r="' + (ri + 1) + '">' + r.map((v, ci) => {
      if (v == null || v === "") return "";
      const ref = col(ci) + (ri + 1), s = ri === 0 ? ' s="1"' : "";
      if (typeof v === "number" && isFinite(v)) return '<c r="' + ref + '"' + s + "><v>" + v + "</v></c>";
      return '<c r="' + ref + '"' + s + ' t="inlineStr"><is><t xml:space="preserve">' + esc(v) + "</t></is></c>";
    }).join("") + "</row>").join("");
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
      "<cols>" + cw.join("") + "</cols><sheetData>" + body + "</sheetData></worksheet>";
  }

  function zip(files) {                         // [{name, data: Uint8Array}] → Blob, stored (no compression)
    const parts = [], central = [];
    let offset = 0;
    const u16 = v => [v & 255, (v >>> 8) & 255], u32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    files.forEach(f => {
      const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      const common = [...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), ...u16(0)];
      const local = new Uint8Array([...u32(0x04034b50), ...common]);
      parts.push(local, name, f.data);
      central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...common, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), name);
      offset += local.length + name.length + size;
    });
    const cdSize = central.reduce((s, b) => s + b.length, 0);
    const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(offset), ...u16(0)]);
    return new Blob([...parts, ...central, end], {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
  }

  // sheets: [{name, rows: [[…], …]}]
  return function (sheets) {
    const safe = n => String(n).replace(/[\\\/\?\*\[\]:]/g, " ").slice(0, 31);
    const f = (name, s) => ({name, data: enc.encode(s)});
    const files = [
      f("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        sheets.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join("") + "</Types>"),
      f("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'),
      f("xl/workbook.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
        sheets.map((s, i) => '<sheet name="' + esc(safe(s.name)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join("") + "</sheets></workbook>"),
      f("xl/_rels/workbook.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        sheets.map((_, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join("") +
        '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'),
      f("xl/styles.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
        '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>' +
        '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
        "</styleSheet>"),
      ...sheets.map((s, i) => f("xl/worksheets/sheet" + (i + 1) + ".xml", sheetXml(s.rows)))
    ];
    return zip(files);
  };
})();

TK.download = function (blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
