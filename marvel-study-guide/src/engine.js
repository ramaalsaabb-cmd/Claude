{
/* ================= utilities ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* isolate runs of English/LTR text inside Arabic lines so numbers and words keep their order */
const LTR_RUN = /[A-Za-z&$#][A-Za-z0-9 .,:;!?'"()\/_#&=+%$@\-\[\]{}^|\\~]*/g;
const bidi = t => t.split(/(<[^>]+>)/g).map(seg => seg.startsWith('<') ? seg : seg.replace(LTR_RUN, m => {
  let core = m.replace(/[\s.,:;(\[{]+$/, ''); if (!/[A-Za-z]/.test(core)) return m;
  const cnt = (s, c) => s.split(c).length - 1;
  while (core.endsWith(')') && cnt(core, '(') < cnt(core, ')')) core = core.slice(0, -1).replace(/\s+$/, '');
  while (core.endsWith('"') && cnt(core, '"') % 2) core = core.slice(0, -1).replace(/\s+$/, '');
  while (core.endsWith('&quot;') && cnt(core, '&quot;') % 2) core = core.slice(0, -6).replace(/\s+$/, '');
  return `<bdi>${core}</bdi>${m.slice(core.length)}`;
})).join('');
const inl = t => bidi(t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/\[\[([A-Za-z0-9.-]+)(?:\|([^\]]+))?\]\]/g, (m, id, l) => `<a class="chip" href="#${id}">${l || id}</a>`));
const fmt = s => {
  const codes = [];
  const t = String(s).replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return String.fromCharCode(0xE100 + codes.length - 1); });
  return inl(esc(t)).replace(/[\uE100-\uEFFF]/g, ch => `<code class="ic">${esc(codes[ch.charCodeAt(0) - 0xE100])}</code>`);
};
const plain = s => String(s).replace(/`/g, '').replace(/\*\*/g, '').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, a, b) => b || a);
const dedent = lines => {
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const ind = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^\s*/)[0].length));
  return lines.map(l => l.slice(isFinite(ind) ? ind : 0)).join('\n');
};

document.body.insertAdjacentHTML('afterbegin', HERO_DEFS);

/* ================= storage ================= */
let S = { done: {}, quiz: {}, known: {}, bm: null, nb: {}, t: 0 };
try { const raw = localStorage.getItem('it481-marvel'); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { }
let onSave = null; /* set by the cloud-sync section */
const save = () => { S.t = Date.now(); try { localStorage.setItem('it481-marvel', JSON.stringify(S)); } catch (e) { } if (onSave) onSave(); };

/* ================= syntax highlight ================= */
const KW = {
  js: 'var let const function return if else for while do new typeof instanceof true false null undefined try catch finally throw this break continue in of',
  php: 'echo print if else elseif for foreach while do as function return global true false null array die new isset',
  sql: 'SELECT FROM WHERE AND OR DROP TABLE select from where and or'
};
function hlScript(code, lang) {
  const kw = new Set((KW[lang] || KW.js).split(' '));
  const com = lang === 'sql' ? '--[^\\n]*' : '\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*';
  const re = new RegExp(`(${com})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|“[^”\\n]*”)|(\\$[A-Za-z_]\\w*)|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_]\\w*)(?=\\s*\\()|([A-Za-z_]\\w*)`, 'g');
  let out = '', i = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(i, m.index));
    const [t, c, s, v, n, f, w] = m;
    if (c) out += `<span class="t-com">${esc(t)}</span>`;
    else if (s) out += `<span class="t-str">${esc(t)}</span>`;
    else if (v) out += `<span class="t-var">${esc(t)}</span>`;
    else if (n) out += `<span class="t-num">${esc(t)}</span>`;
    else if (f) out += kw.has(f) ? `<span class="t-kw">${esc(t)}</span>` : `<span class="t-fn">${esc(t)}</span>`;
    else if (w && kw.has(w)) out += `<span class="t-kw">${esc(t)}</span>`;
    else out += esc(t);
    i = re.lastIndex;
  }
  return out + esc(code.slice(i));
}
function hlCss(code) {
  const re = /(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|("[^"\n]*"|'[^'\n]*')|([^{};]+)(?=\{)|([\w-]+)(?=\s*:[^:])|(#[0-9a-fA-F]{3,6}\b|\b\d+(?:\.\d+)?(?:px|em|cm|mm|in|pt|%|s)?\b)/g;
  let out = '', i = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(i, m.index));
    const cls = m[1] ? 't-com' : m[2] ? 't-str' : m[3] ? 't-sel' : m[4] ? 't-prop' : 't-num';
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    i = re.lastIndex;
  }
  return out + esc(code.slice(i));
}
function hlTag(t) {
  const m = t.match(/^(<\/?!?[\w:.-]*)([\s\S]*?)(\/?>)$/);
  if (!m) return esc(t);
  const at = m[2].replace(/([\w:.-]+)(\s*=\s*)("[^"]*"|'[^']*'|“[^”]*”|[^\s>]+)|([\w:.-]+)|("[^"]*")|([^\w"]+)/g, (x, n, eq, v, bare, q, other) => {
    if (n) return `<span class="t-at">${esc(n)}</span>${esc(eq)}<span class="t-str">${esc(v)}</span>`;
    if (bare) return `<span class="t-at">${esc(bare)}</span>`;
    if (q) return `<span class="t-str">${esc(q)}</span>`;
    return esc(other);
  });
  return `<span class="t-tag">${esc(m[1])}</span>${at}<span class="t-tag">${esc(m[3])}</span>`;
}
function hlMarkup(code) {
  const re = /<!--[\s\S]*?-->|<\?php[\s\S]*?(?:\?>|$)|<\?xml[\s\S]*?\?>|<\/?[A-Za-z!][^<>]*>/g;
  let out = '', i = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(i, m.index));
    const t = m[0];
    if (t.startsWith('<!--')) out += `<span class="t-com">${esc(t)}</span>`;
    else if (t.startsWith('<?php')) {
      const closed = t.endsWith('?>');
      out += `<span class="t-tag">&lt;?php</span>${hlScript(t.slice(5, closed ? -2 : undefined), 'php')}${closed ? '<span class="t-tag">?&gt;</span>' : ''}`;
    } else {
      out += hlTag(t);
      const nm = ((t.match(/^<([A-Za-z]+)/) || [])[1] || '').toLowerCase();
      if (nm === 'script' || nm === 'style') {
        const end = code.toLowerCase().indexOf('</' + nm, re.lastIndex);
        const stop = end < 0 ? code.length : end;
        const body = code.slice(re.lastIndex, stop);
        out += nm === 'script' ? hlScript(body, 'js') : hlCss(body);
        re.lastIndex = stop;
      }
    }
    i = re.lastIndex;
  }
  return out + esc(code.slice(i));
}
function hl(code, lang) {
  if (lang === 'css') return hlCss(code);
  if (lang === 'sql') return hlScript(code, 'sql');
  if (lang === 'php') return /<\?php|<html|<!doctype|<form|<p>/i.test(code) ? hlMarkup(code) : hlScript(code, 'php');
  if (lang === 'js') return /<script|<html|<body/i.test(code) ? hlMarkup(code) : hlScript(code, 'js');
  if (['html', 'xml', 'dtd', 'xsd'].includes(lang)) return hlMarkup(code);
  return esc(code);
}

/* ================= diagrams ================= */
const tn = (t, r) => `<span class="n${r ? ' root' : ''}">${t}</span>`;
const DG = {
  domtree: `<div class="dg"><div class="cap">شجرة الكائنات — HTML DOM Tree of Objects (كما في الشريحة الأصلية)</div><div class="tree">
<div class="row" style="padding-top:0">${tn('Window', 1)}</div>
<div class="row">${tn('frame')}${tn('parent')}${tn('self')}${tn('top')}</div>
<div class="row">${tn('history')}${tn('document')}${tn('location')}</div>
<div class="row">${tn('link')}${tn('form')}${tn('anchor')}</div>
<div class="row">${tn('radio')}${tn('textarea')}${tn('button')}${tn('text')}${tn('checkbox')}</div>
<div class="row">${tn('password')}${tn('reset')}${tn('select')}</div>
<div class="row">${tn('option')}</div></div>
<p style="margin:10px 0 0">ستورم: <b>Window</b> في القمة، وتحته <code class="ic">history</code> و<code class="ic">document</code> و<code class="ic">location</code>. تحت <code class="ic">document</code> نجد <code class="ic">link</code> و<code class="ic">form</code> و<code class="ic">anchor</code>، وعناصر النموذج (<code class="ic">radio</code>، <code class="ic">textarea</code>، <code class="ic">button</code>، <code class="ic">text</code>، <code class="ic">checkbox</code>، <code class="ic">password</code>، <code class="ic">reset</code>، <code class="ic">select</code>) تتبع <code class="ic">form</code>، و<code class="ic">option</code> يتبع <code class="ic">select</code>.</p></div>`,
  boxmodel: `<div class="dg"><div class="cap">نموذج الصندوق — Margin / Border / Padding / Content (الشريحة 21)</div><div class="box3">
<div style="background:#fff">Margin<div style="background:#9cd0ff;margin-top:6px">Border<div style="background:#ece35a;margin-top:6px">Padding<div style="background:#ffc996;margin-top:6px;padding:18px">Content</div></div></div></div></div>
<p style="margin:10px 0 0">من الخارج إلى الداخل: <b>Margin</b> (مسافة خارج الحد) ← <b>Border</b> (الحد) ← <b>Padding</b> (مسافة بين المحتوى والحد) ← <b>Content</b> (المحتوى). ولكل طبقة أربعة اتجاهات: Top / Right / Bottom / Left.</p></div>`,
  cascade: `<div class="dg"><div class="cap">أولوية قواعد CSS — CSS Rules Overriding</div><div class="flow">
<div class="st" style="background:#ffe0e5"><b>1</b>Inline CSS — خاصية <code class="ic">style</code>: الأعلى أولوية</div>
<div class="st" style="background:#fff4c6"><b>2</b>Embedded CSS — داخل <code class="ic">&lt;style&gt;</code></div>
<div class="st"><b>3</b>External CSS — ملف <code class="ic">.css</code> عبر <code class="ic">&lt;link&gt;</code>: الأدنى أولوية</div></div></div>`,
  semantic: `<div class="dg"><div class="cap">تخطيط العناصر الدلالية في HTML5 (الشريحة 41)</div><div class="lay">
<div class="w">&lt;header&gt;</div><div class="w">&lt;nav&gt;</div><div>&lt;section&gt;</div><div style="grid-row:span 2;display:grid;place-items:center">&lt;aside&gt;</div><div>&lt;article&gt;</div><div class="w">&lt;footer&gt;</div></div></div>`,
  csrf: `<div class="dg"><div class="cap">كيف يعمل هجوم CSRF — How Cross Site Request Forgeries Work (الشريحة 23)</div><div class="flow">
<div class="st"><b>1</b>المهاجم ينشئ طلباً (على شكل URL) لمصلحته من موقع ما.</div>
<div class="st"><b>2</b>يضمّن الطلب داخل رابط (hyperlink) ويرسله لزائر يتوقع أنه مسجّل الدخول في الموقع.</div>
<div class="st"><b>3</b>الزائر يضغط الرابط دون علمه، فيُرسل الطلب إلى الموقع.</div>
<div class="st"><b>4</b>يظن الموقع أن الطلب مشروع فينفّذه، فيرسل بيانات أو أموالاً أو صلاحية وصول للمهاجم.</div></div></div>`,
  xss: `<div class="dg"><div class="cap">مسار هجوم Cross-site scripting المخزَّن (الشريحة 27)</div><div class="flow">
<div class="st"><b>1</b>المهاجم يحقن سكربتاً خبيثاً (Injects malicious script) في صفحة ضعيفة (vulnerable webpage).</div>
<div class="st"><b>2</b>الخادم يحفظ السكربت في قاعدة البيانات (Saves malicious script into a database).</div>
<div class="st"><b>3</b>الضحية يطلب بيانات من الخادم (User request data from server).</div>
<div class="st"><b>4</b>تُحمَّل البيانات المحتوية على السكربت (Data containing the malicious script is loaded).</div>
<div class="st"><b>5</b>قد يُنفَّذ السكربت ويُعيد المعلومات للمهاجم (Malicious script may get executed and call back to the attacker).</div></div></div>`,
  server: `<div class="dg"><div class="cap">نظرة عامة على البرمجة من جهة الخادم (الشريحة 3)</div><div class="flow">
<div class="st"><b>Client</b>المتصفح يرسل Request عبر Internet ويستقبل Response.</div>
<div class="st"><b>APIs</b>تحدد بنية تبادل البيانات بين قاعدة البيانات وأي برنامج يصل إليها.</div>
<div class="st"><b>Server-side software</b>(scripts & frameworks) تعالج الطلبات وتسحب ما تحتاجه من قاعدة البيانات.</div>
<div class="st"><b>Database</b>تخزن البيانات على الخادم.</div></div></div>`,
  trycatch: `<div class="dg"><div class="cap">تدفق try / catch (الشريحة 47)</div><div class="flow">
<div class="st"><b>Begin</b>تنفيذ كتلة <code class="ic">try { // code... }</code></div>
<div class="st" style="background:#e8ffe9"><b>No Errors</b>تجاهل كتلة catch (Ignore catch block)</div>
<div class="st" style="background:#ffe8e8"><b>Error</b>حدث خطأ: تجاهل باقي try ثم نفّذ كتلة catch</div></div></div>`,
  xmldoc: `<div class="dg"><div class="cap">بنية مستند XML: Prolog + Body</div><div class="flow">
<div class="st" style="background:#f1e8ff"><b>Prolog</b>XML declaration + processing instructions + comments (كل ما يسبق العنصر الجذر).</div>
<div class="st" style="background:#e8fff4"><b>Body</b>عنصر جذر واحد (single root element) يحتوي باقي العناصر.</div></div></div>`
};

/* ================= parser ================= */
function splitRow(t) {
  const inner = t.replace(/^\|\s?/, '').replace(/\s?\|$/, '');
  return inner.split(/\s\|\s/).map(c => c.replace(/\\\|/g, '|').trim());
}
function parse(src) {
  const L = src.replace(/\r/g, '').split('\n');
  const units = []; let u = null; const stack = [];
  const tgt = () => stack.length ? stack[stack.length - 1].blocks : (u || (u = (units.push({ type: 'intro', n: '0', title: '', hero: '', blocks: [] }), units[units.length - 1]))).blocks;
  const grab = (i, test) => { const out = []; while (i < L.length && test(L[i].trim())) { out.push(L[i].trim()); i++; } return out; };
  for (let i = 0; i < L.length; i++) {
    const t = L[i].trim(); if (!t) continue; let m;
    if ((m = t.match(/^@([SQ])\s+(.*)$/))) {
      stack.length = 0; const [n, title, hero] = m[2].split('|').map(s => s.trim());
      u = { type: m[1] === 'S' ? 'slide' : 'q', n, title: title || '', hero: hero || '', blocks: [] }; units.push(u); continue;
    }
    if (t.startsWith('```')) {
      const head = t.slice(3).trim(); const sp = head.indexOf(' ');
      const lang = (sp < 0 ? head : head.slice(0, sp)) || 'txt'; const title = sp < 0 ? '' : head.slice(sp + 1);
      const buf = []; i++; while (i < L.length && L[i].trim() !== '```') { buf.push(L[i]); i++; }
      tgt().push({ k: 'code', lang, title, code: dedent(buf) }); continue;
    }
    if ((m = t.match(/^\{\{(sol|more)\s*(.*)$/))) { const b = { k: m[1], title: m[2], blocks: [] }; tgt().push(b); stack.push(b); continue; }
    if (t === '}}') { stack.pop(); continue; }
    if (t.startsWith('| ') || t === '|') { const rows = grab(i, x => x.startsWith('|')); i += rows.length - 1; tgt().push({ k: 'table', rows: rows.map(splitRow) }); continue; }
    if (/^-{1,2} /.test(t)) { const it = grab(i, x => /^-{1,2} /.test(x)); i += it.length - 1; tgt().push({ k: 'ul', items: it.map(x => ({ l: x.startsWith('-- ') ? 2 : 1, t: x.replace(/^-{1,2} /, '') })) }); continue; }
    if (t.startsWith('= ')) { const it = grab(i, x => x.startsWith('= ')); i += it.length - 1; tgt().push({ k: 'defs', items: it.map(x => x.slice(2).split(' :: ')) }); continue; }
    if (t.startsWith('>> ')) { const it = grab(i, x => x.startsWith('>> ')); i += it.length - 1; tgt().push({ k: 'steps', items: it.map(x => x.slice(3)) }); continue; }
    if (t.startsWith('EN: ')) { const it = grab(i, x => x.startsWith('EN: ')); i += it.length - 1; tgt().push({ k: 'orig', t: it.map(x => x.slice(4)).join('\n') }); continue; }
    if ((m = t.match(/^>(X|[A-Z]{2})\s+(.*)$/))) { tgt().push({ k: 'say', h: m[1], t: m[2] }); continue; }
    if ((m = t.match(/^\)(X|[A-Z]{2})\s+(.*)$/))) { tgt().push({ k: 'think', h: m[1], t: m[2] }); continue; }
    if (t.startsWith('~ ')) { tgt().push({ k: 'say', h: 'SM', t: t.slice(2) }); continue; }
    if (t.startsWith('! ')) { tgt().push({ k: 'flag', t: t.slice(2) }); continue; }
    if (t.startsWith('XX ')) { tgt().push({ k: 'mist', t: t.slice(3) }); continue; }
    if (t.startsWith('?? ')) { tgt().push({ k: 'ask', t: t.slice(3) }); continue; }
    if (t.startsWith('KEY: ')) { tgt().push({ k: 'key', items: t.slice(5).split(/\s*,\s*/) }); continue; }
    if (t.startsWith('REF: ')) { tgt().push({ k: 'ref', items: t.slice(5).split(/\s*,\s*/) }); continue; }
    if (t.startsWith('IMG: ')) { tgt().push({ k: 'img', t: t.slice(5) }); continue; }
    if (t.startsWith('@D ')) { tgt().push({ k: 'dg', t: t.slice(3).trim() }); continue; }
    if (t.startsWith('@H ')) { tgt().push({ k: 'h', t: t.slice(3) }); continue; }
    if (t.startsWith('SRC: ')) { if (u) u.src = t.slice(5); continue; }
    tgt().push({ k: 'p', t });
  }
  return units;
}

/* ================= renderers ================= */
const avatar = h => `<div class="av">${heroSVG(h)}</div>`;
function codeHTML(b) {
  const out = b.lang === 'out';
  return `<div class="code${out ? ' out' : ''}"><div class="bar"><span class="tag">${out ? 'OUTPUT' : esc(b.lang.toUpperCase())}</span>${b.title ? `<span class="fn">${esc(b.title)}</span>` : ''}<span>${out ? 'EXPECTED OUTPUT' : 'STARK INDUSTRIES // TERMINAL'}</span><button class="cp" type="button">Copy</button></div><pre><code>${out ? esc(b.code) : hl(b.code, b.lang)}</code></pre></div>`;
}
function ulHTML(items) {
  let h = '<ul>', open = false;
  items.forEach((it, i) => {
    if (it.l === 1) { if (open) { h += '</ul></li>'; open = false; } else if (i) h += '</li>'; h += `<li>${fmt(it.t)}`; }
    else { if (!open) { h += '<ul>'; open = true; } h += `<li>${fmt(it.t)}</li>`; }
  });
  return h + (open ? '</ul>' : '') + '</li></ul>';
}
function blocksHTML(bs) {
  return bs.map(b => {
    switch (b.k) {
      case 'p': return `<p>${fmt(b.t)}</p>`;
      case 'h': return `<div class="h3">${fmt(b.t)}</div>`;
      case 'ul': return ulHTML(b.items);
      case 'code': return codeHTML(b);
      case 'table': return `<div class="tw"><table><thead><tr>${b.rows[0].map(c => `<th>${fmt(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.slice(1).map(r => `<tr>${r.map(c => `<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      case 'defs': return `<div class="defs">${b.items.map(([d, x]) => `<dl class="def"><dt>${esc(d)}</dt><dd>${fmt(x || '')}</dd></dl>`).join('')}</div>`;
      case 'steps': return `<div class="steps">${b.items.map(x => `<div class="step"><div>${fmt(x)}</div></div>`).join('')}</div>`;
      case 'orig': return `<div class="orig">${esc(b.t)}</div>`;
      case 'say': case 'think': { const H = HEROES[b.h] || HEROES.X; return `<div class="say${b.k === 'think' ? ' think' : ''}">${avatar(b.h)}<div class="bub"><span class="who" style="color:${H.c1}">${H.name} <span class="en" style="font-family:Bangers;color:#777">${H.en}</span></span>${fmt(b.t)}</div></div>`; }
      case 'flag': return `<div class="flag">${fmt(b.t)}</div>`;
      case 'mist': return `<div class="mist"><div class="av">${heroSVG(b.h || 'WV')}</div><div class="t">${fmt(b.t)}</div></div>`;
      case 'ask': return `<div class="ask">${fmt(b.t)}</div>`;
      case 'key': return `<div class="chips">${b.items.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>`;
      case 'ref': return `<div class="chips"><span style="font-family:Lalezar">مرتبط بـ:</span>${b.items.map(x => { const [id, lab] = x.split('='); return `<a class="chip" href="#${esc(id.trim())}">${esc((lab || refLabel(id.trim())).trim())}</a>`; }).join('')}</div>`;
      case 'img': return `<div class="imgnote">${fmt(b.t)}</div>`;
      case 'dg': return DG[b.t] || '';
      case 'sol': return `<details class="sol"><summary>${fmt(b.title || 'اكشف الحل')}</summary><div class="inner">${blocksHTML(b.blocks)}</div></details>`;
      case 'more': return `<details><summary>${fmt(b.title || 'شرح موسّع')}</summary><div class="inner">${blocksHTML(b.blocks)}</div></details>`;
    }
    return '';
  }).join('');
}
const blockText = bs => bs.map(b => b.t || (b.items ? b.items.map(x => Array.isArray(x) ? x.join(' ') : (x.t || x)).join(' ') : '') || (b.rows ? b.rows.flat().join(' ') : '') || b.code || (b.blocks ? blockText(b.blocks) : '') || '').join(' ');

/* ================= model ================= */
const CHS = window.CH;
CHS.forEach(ch => {
  ch.units = parse(ch.body);
  ch.units.forEach(u => {
    u.id = u.type === 'intro' ? `${ch.id}-intro` : `${ch.id}-${u.type === 'q' ? 'q' : 's'}${u.n}`;
    u.ch = ch;
  });
});
const byId = id => CHS.find(c => c.id === id);
/* every issue has its own cast: the most-used speaker becomes the lead, and so on */
CHS.forEach(ch => {
  const st = typeof STORY !== 'undefined' && STORY[ch.id]; if (!st) return;
  const freq = {};
  const walk = (bs, f) => bs.forEach(b => { f(b); if (b.blocks) walk(b.blocks, f); });
  ch.units.forEach(u => { if (u.hero) freq[u.hero] = (freq[u.hero] || 0) + 2; walk(u.blocks, b => { if ((b.k === 'say' || b.k === 'think') && b.h) freq[b.h] = (freq[b.h] || 0) + 1; }); });
  const map = {}; Object.keys(freq).sort((a, b) => freq[b] - freq[a]).forEach((k, i) => { map[k] = st.cast[i % st.cast.length]; });
  ch.units.forEach(u => {
    if (u.hero) u.hero = map[u.hero] || u.hero;
    walk(u.blocks, b => { if ((b.k === 'say' || b.k === 'think') && map[b.h]) b.h = map[b.h]; if (b.k === 'mist') b.h = st.villain[0]; });
  });
  ch.hero = st.cast[0]; ch.story = st;
});
const ST = ch => ch && ch.story;
const hname = k => (HEROES[k] || HEROES.X).name;
const panelHTML = (p, cls) => { const H = HEROES[p.h] || HEROES.X; return `<figure class="cpanel${cls ? ' ' + cls : ''}${H.villain ? ' vil' : ''}"><figcaption class="cap">${fmt(p.cap)}</figcaption><div class="art">${heroSVG(p.h)}</div><div class="bubble"><b style="color:${H.villain ? H.c2 : H.c1 === '#f2f2f2' || H.c1 === '#e9eef5' ? '#c2186b' : H.c1}">${esc(H.name)}</b>${fmt(p.say)}</div></figure>`; };
const duoArt = (st, big) => `<div class="duo ${st.motif}${big ? ' big' : ''}">${big ? `<span class="burst">${esc(st.sfx)}</span>` : ''}${heroSVG(st.cast[0], 'd1')}${heroSVG(st.cast[1], 'd2')}${big ? heroSVG(st.villain[0], 'dv') : ''}</div>`;
const unitById = id => { for (const c of CHS) for (const u of c.units) if (u.id === id) return u; return null; };
function refLabel(id) {
  const u = unitById(id); if (!u) return id;
  const ch = u.ch; return `${ch.short} — ${u.type === 'q' ? 'Q' : ch.kind === 'express' ? 'Card ' : 'Slide '}${u.n}`;
}
const countable = ch => ch.units.filter(u => u.type !== 'intro');
const prog = ch => { const us = countable(ch); return us.length ? Math.round(100 * us.filter(u => S.done[u.id]).length / us.length) : 0; };

/* quiz bank */
const QZ = [], FC = [];
(window.QUIZ_SRC || []).forEach(src => {
  let cur = '';
  src.split('\n').forEach(line => {
    const t = line.trim(); if (!t) return;
    if (t.startsWith('#')) { cur = t.slice(1).trim(); return; }
    const m = t.match(/^(MCQ|TF|FC|FILL|BUG|PRAC):\s*(.*)$/); if (!m) return;
    const P = m[2].split(' || ').map(s => s.trim()); const nl = s => (s || '').replace(/\\n/g, '\n');
    const id = `${cur}-${m[1]}-${QZ.length + FC.length}`;
    if (m[1] === 'MCQ') { const parts = P[0].split(' | '); const opts = parts.slice(1); QZ.push({ id, c: cur, t: 'mcq', q: parts[0], o: opts.map(o => o.replace(/^\*/, '')), a: opts.findIndex(o => o.startsWith('*')), e: P[1], r: P[2] }); }
    else if (m[1] === 'TF') { const [q, v] = P[0].split(' | '); QZ.push({ id, c: cur, t: 'tf', q, a: v.trim() === 'T', e: P[1], r: P[2] }); }
    else if (m[1] === 'FC') FC.push({ id, c: cur, f: P[0], b: P[1], r: P[2] });
    else if (m[1] === 'FILL') QZ.push({ id, c: cur, t: 'fill', q: P[0], lang: P[1], code: nl(P[2]), a: nl(P[3]), e: P[4], r: P[5] });
    else if (m[1] === 'BUG') QZ.push({ id, c: cur, t: 'bug', q: P[0], lang: P[1], code: nl(P[2]), a: P[3], fix: nl(P[4]), r: P[5] });
    else if (m[1] === 'PRAC') QZ.push({ id, c: cur, t: 'prac', q: P[0], lang: P[1], code: nl(P[2]), e: P[3], r: P[4] });
  });
});
const TYN = { mcq: 'MCQ — اختيار من متعدد', tf: 'TRUE / FALSE — صح أو خطأ', fill: 'CODE COMPLETION — أكمل الكود', bug: 'FIND THE ERROR — اكتشف الخطأ', prac: 'PRACTICAL — تطبيق عملي' };
function quizHTML(list) {
  return list.map((q, i) => {
    const ans = S.quiz[q.id]; const head = `<div class="qh"><span class="ty">${TYN[q.t].split(' — ')[0]}</span><span style="font-size:14px;color:#5a5248">${TYN[q.t].split(' — ')[1]}</span>${q.r ? `<a class="chip" href="#${esc(q.r)}">${esc(refLabel(q.r))}</a>` : ''}</div>`;
    if (q.t === 'mcq' || q.t === 'tf') {
      const opts = q.t === 'tf' ? ['صح (True)', 'خطأ (False)'] : q.o;
      const correct = q.t === 'tf' ? (q.a ? 0 : 1) : q.a;
      const done = ans !== undefined;
      return `<div class="qz" data-q="${q.id}" data-a="${correct}"><div>${head}</div><div class="q">${i + 1}. ${fmt(q.q)}</div><div class="opts">${opts.map((o, k) => `<button class="opt${done ? (k === correct ? ' ok' : (k === ans ? ' no' : '')) : ''}" data-k="${k}" type="button">${fmt(o)}</button>`).join('')}</div><div class="fb${done ? ' show' : ''}${done && ans !== correct ? ' bad' : ''}"><b>${done ? (ans === correct ? 'إجابة صحيحة! ' : 'إجابة خاطئة. ') : ''}</b>${fmt(q.e || '')}</div></div>`;
    }
    const code = q.code ? codeHTML({ lang: q.lang || 'txt', code: q.code }) : '';
    if (q.t === 'fill') return `<div class="qz">${head}<div class="q">${i + 1}. ${fmt(q.q)}</div>${code}<details class="sol"><summary>اكشف الإجابة</summary><div class="inner">${codeHTML({ lang: q.lang, code: q.a })}${q.e ? `<p>${fmt(q.e)}</p>` : ''}</div></details></div>`;
    if (q.t === 'bug') return `<div class="qz">${head}<div class="q">${i + 1}. ${fmt(q.q)}</div>${code}<details class="sol"><summary>اكشف الخطأ والتصحيح</summary><div class="inner"><p>${fmt(q.a)}</p>${q.fix ? codeHTML({ lang: q.lang, code: q.fix }) : ''}</div></details></div>`;
    return `<div class="qz">${head}<div class="q">${i + 1}. ${fmt(q.q)}</div><details class="sol"><summary>اكشف الحل الكامل</summary><div class="inner">${codeHTML({ lang: q.lang, code: q.code })}${q.e ? `<p>${fmt(q.e)}</p>` : ''}</div></details></div>`;
  }).join('');
}

/* ================= views ================= */
const LECS = CHS.filter(c => c.kind === 'lecture'), LABS = CHS.filter(c => c.kind === 'lab');
const card = ch => `<a class="card" href="#${ch.id}" style="--c1:${ch.c1};--c2:${ch.c2}"><span class="lab">${esc(ch.badge)}</span><div class="top">${ST(ch) ? duoArt(ST(ch)) : heroSVG(ch.hero)}</div><div class="cb">${ST(ch) ? `<div class="ctitle">${esc(ST(ch).title)}</div><div class="cduo">${esc(ST(ch).duo)}</div>` : ''}<h3>${esc(ch.ar)}</h3><p>${esc(ch.en)}</p><div class="meter"><i style="width:${prog(ch)}%"></i></div><small>${prog(ch)}% — ${countable(ch).length} ${ch.kind === 'lab' ? 'سؤال/قسم' : ch.kind === 'express' ? 'بطاقة مراجعة' : 'شريحة'}</small></div></a>`;

function home() {
  const all = CHS.filter(c => c.kind === 'lecture' || c.kind === 'lab').flatMap(countable);
  const done = all.filter(u => S.done[u.id]).length;
  return `<section class="cover"><div class="in"><div class="tbox"><span class="issue">IT 481 T • ISSUE #1</span><h1>WEB SYSTEMS &amp; TECHNOLOGIES</h1><div class="art">أكاديمية الأبطال لتقنيات الويب — مدرسة إكزافيير × برج المنتقمين</div>
<div class="blurb">دليل دراسة كامل لكل محاضرات ومعامل المقرر: ${LECS.length} محاضرات (${LECS.flatMap(countable).length} شريحة) و${LABS.length} معامل بحلولها الرسمية. كل شريحة مترجمة إلى العربية مع إبقاء المصطلحات والأكواد بالإنجليزية، ومرجع لكل شريحة ورقم سؤال من الملف الأصلي. أنجزت <b>${done}</b> من <b>${all.length}</b> وحدة.</div>
<div class="toolbar" style="margin-top:14px">${bmLink('fbtn red')}<a class="fbtn" href="#lec1">ابدأ من المحاضرة 1</a><a class="fbtn gold" href="#express">⚡ مراجعة سريعة بدون شرائح</a><a class="fbtn red" href="#battle">المعركة النهائية</a><a class="fbtn alt" href="#cards">البطاقات</a></div></div>
<div class="heroes">${['BC', 'SM', 'GM', 'RG', 'BW', 'WS', 'SW'].map(k => heroSVG(k)).join('')}</div></div></section>
${CHS.filter(c => c.kind === 'express').map(c => `<a class="xpress" href="#${c.id}"><div class="xi">${heroSVG(c.hero)}</div><div class="xb"><span class="issue">${esc(c.badge)}</span><b>ما عندك وقت للنظري؟</b><p>${esc(c.ar)} — كل المحاضرات السبع مكثّفة في ${countable(c).length} بطاقة: التعريفات، الجداول، الأكواد، الفخاخ، واختبار ذاتي. لا حاجة لفتح الشرائح.</p><div class="meter"><i style="width:${prog(c)}%"></i></div><small>${prog(c)}% أنجزت</small></div></a>`).join('')}
<h2 class="sec-title">المحاضرات <span class="en">XAVIER'S SCHOOL &amp; AVENGERS ACADEMY</span></h2><div class="grid">${LECS.map(card).join('')}</div>
<h2 class="sec-title">المعامل <span class="en">STARK LABS &amp; DANGER ROOM</span></h2><div class="grid">${LABS.map(card).join('')}</div>
<h2 class="sec-title">الربط والمراجعة <span class="en">AVENGERS TOWER</span></h2><div class="grid">${CHS.filter(c => c.kind === 'links' || c.kind === 'battle').map(card).join('')}<a class="card" href="#cards" style="--c1:#4b1d6e;--c2:#6c3a99"><span class="lab">FLASHCARDS</span><div class="top">${heroSVG('DP')}</div><div class="cb"><h3>البطاقات التفاعلية</h3><p>${FC.length} cards</p><div class="meter"><i style="width:${FC.length ? Math.round(100 * FC.filter(f => S.known[f.id]).length / FC.length) : 0}%"></i></div><small>ما تعرفه منها</small></div></a></div>
<h2 class="sec-title">أبطال كل عدد <span class="en">THE CAST OF EVERY ISSUE</span></h2><div class="castlist">${CHS.filter(c => ST(c) && !ST(c).same).map(c => { const st = ST(c); return `<a class="castrow" href="#${c.id}" style="--c1:${c.c1};--c2:${c.c2}"><div class="ci"><span class="issue">${esc(c.badge)}</span><b>${esc(st.title)}</b><small>${esc(st.ar)} — ${esc(st.duo)}</small></div><div class="cm">${st.cast.concat([st.villain[0]]).map(k => `<span class="m${HEROES[k].villain ? ' v' : ''}">${heroSVG(k)}<i>${esc(HEROES[k].name)}</i></span>`).join('')}</div></a>`; }).join('')}</div>
<div class="flag" style="margin-top:26px">طريقة القراءة: كل شريحة لوحة (panel) تبدأ بعنوانها الإنجليزي الأصلي ورقمها واسم ملفها. النص العربي هو الترجمة، وفقاعات الأبطال شروح إضافية لا تحل محل المحتوى. الصناديق المختومة S.H.I.E.L.D. تنبّه إلى أخطاء أو تناقضات في الملفات الأصلية كما هي، دون تصحيح صامت.</div>`;
}

function chapterView(ch) {
  const us = ch.units;
  const quiz = QZ.filter(q => q.c === ch.id && (q.t === 'mcq' || q.t === 'tf'));
  const st = ST(ch);
  return `<section class="cover ch${st ? ' story ' + st.motif : ''}" style="--c1:${ch.c1};--c2:${ch.c2}"><div class="in"><div class="tbox"><span class="issue">${esc(ch.badge)}</span>${st ? `<div class="stitle">${esc(st.title)}</div><div class="sduo">${esc(st.duo)} • ${esc(st.ar)}</div>` : ''}<h1>${esc(ch.en)}</h1><div class="art">${esc(ch.ar)}</div><div class="blurb">${st ? `<p class="logline">${fmt(st.logline)}</p>` : ''}${fmt(ch.tag)}<br><small class="en" style="font-family:JetBrains Mono">${esc(ch.file)}</small></div></div>${st ? duoArt(st, true) : `<div class="bighero">${heroSVG(ch.hero)}</div>`}</div></section>
${st ? `<section class="strip noprint-story" aria-label="بداية القصة"><div class="strip-h"><span>${esc(st.title)}</span><small>القصة — لا تغني عن المحتوى</small></div><div class="panels">${st.open.map(p => panelHTML(p)).join('')}</div></section>` : ''}
<div class="toolbar noprint">${ch.kind === 'lecture' || ch.kind === 'lab' ? `<button class="fbtn" id="nbk" type="button">✍️ دفتر ملاحظات ${esc(ch.short)} (قلم)</button>` : ''}<button class="fbtn alt" id="pm" type="button">وضع الصفحات (لوحة بلوحة)</button><button class="fbtn alt" id="rm" type="button">وضع القراءة / ملء الشاشة</button><button class="fbtn alt" id="pr" type="button">نسخة للطباعة / PDF</button><button class="fbtn alt" id="ex" type="button">افتح كل الشروح</button><span class="score">${prog(ch)}%</span></div>
${us.map(u => unitHTML(u)).join('')}
${quiz.length ? `<section class="panel unit" id="${ch.id}-check"><div class="ph" style="background:var(--purple);color:#fff"><span class="num">DANGER ROOM</span><h2 style="color:#fff">CHECKPOINT</h2></div><div class="pb"><p>اختبار سريع على هذا الفصل؛ الإجابة تظهر فوراً مع الشرح ورقم الشريحة.</p>${quizHTML(quiz)}</div></section>` : ''}
${st ? `<section class="strip end" aria-label="نهاية العدد">${panelHTML(st.end, 'wide')}<div class="tbc"><b>TO BE CONTINUED…</b><span>${fmt(st.end.next)}</span></div></section>` : ''}
<div class="pager noprint" id="pager" style="display:none"><button class="fbtn" id="pv" type="button">السابق</button><span class="pageinfo" id="pi"></span><button class="fbtn" id="nx" type="button">التالي</button></div>
${navFoot(ch)}`;
}
function navFoot(ch) {
  const seq = CHS.filter(c => c.kind !== 'battle-hidden'); const i = seq.indexOf(ch);
  const p = seq[i - 1], n = seq[i + 1];
  return `<div class="toolbar noprint" style="justify-content:space-between;margin-top:20px">${p ? `<a class="fbtn alt" href="#${p.id}">→ ${esc(p.ar)}</a>` : '<span></span>'}${n ? `<a class="fbtn" href="#${n.id}">${esc(n.ar)} ←</a>` : ''}</div>`;
}
function unitHTML(u) {
  const ch = u.ch;
  const num = u.type === 'q' ? `Q ${u.n}` : ch.kind === 'express' && u.type === 'slide' ? (u.n === '99' ? 'FINAL' : `CARD ${u.n}`) : u.type === 'slide' ? `SLIDE ${u.n}` : 'BRIEFING';
  const src = u.src || (ch.kind === 'express' ? '' : u.type === 'slide' ? `${ch.file} • Slide ${u.n}` : u.type === 'q' ? `${ch.file}` : '');
  const d = !!S.done[u.id], b = !!(S.bm && S.bm.id === u.id);
  return `<section class="panel unit slide-${u.type}${d ? ' studied' : ''}${b ? ' bmk' : ''}" id="${u.id}"><div class="ph"><span class="num">${esc(num)}</span>${u.hero ? `<span style="width:44px;height:44px;border:3px solid #141414;border-radius:50%;background:#fff;overflow:hidden;display:inline-block">${heroSVG(u.hero)}</span>` : ''}<h2>${fmt(u.title || ch.en)}</h2>${src ? `<span class="src">${esc(src)}</span>` : ''}${u.type !== 'intro' && (ch.kind === 'lecture' || ch.kind === 'lab' || ch.kind === 'express') ? `<button class="bm-btn${b ? ' on' : ''}" data-bm="${u.id}" type="button" title="وصلت هنا" aria-label="ضع علامة: وصلت هنا">${b ? '📌 وصلت هنا' : '📌'}</button>` : ''}${u.type !== 'intro' ? `<button class="done-btn${d ? ' on' : ''}" data-id="${u.id}" type="button">${d ? '✓ تمت الدراسة' : 'تحديد كمدروس'}</button>` : ''}</div><div class="pb">${ST(ch) && ST(ch).beats && ST(ch).beats[u.n] ? panelHTML(ST(ch).beats[u.n], 'beat') : ''}${blocksHTML(u.blocks)}</div></section>`;
}

function battleView(ch) {
  const glossary = CHS.filter(c => c.kind === 'lecture' || c.kind === 'lab').map(c => {
    const ds = []; const walk = bs => bs.forEach(b => { if (b.k === 'defs') b.items.forEach(x => ds.push(x)); if (b.blocks) walk(b.blocks); });
    c.units.forEach(u => walk(u.blocks));
    return ds.length ? `<div class="h3">${esc(c.ar)}</div><div class="defs">${ds.map(([d, x]) => `<dl class="def"><dt>${esc(d)}</dt><dd>${fmt(x || '')}</dd></dl>`).join('')}</div>` : '';
  }).join('');
  const opts = CHS.filter(c => c.kind === 'lecture' || c.kind === 'lab').map(c => `<option value="${c.id}">${esc(c.ar)}</option>`).join('');
  return chapterView(ch).replace(/<div class="pager[\s\S]*$/, '') + `
<section class="panel unit" id="battle-glossary"><div class="ph"><span class="num">INTEL</span><h2>GLOSSARY — DEFINITIONS &amp; KEYWORDS</h2></div><div class="pb"><p>كل التعريفات والكلمات المفتاحية المذكورة في الفصول، مجمّعة آلياً حسب الفصل.</p>${glossary}</div></section>
<section class="panel" id="battle-arena"><div class="ph" style="background:var(--red)"><span class="num">FINAL BATTLE</span><h2 style="color:#fff">QUESTION ARENA</h2></div><div class="pb">
<div class="toolbar"><select id="fc1"><option value="">كل الفصول</option>${opts}</select><select id="ft1"><option value="">كل الأنواع</option>${Object.entries(TYN).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><button class="fbtn red" id="rst" type="button">إعادة ضبط الإجابات</button><span class="score" id="sc"></span></div><div id="arena"></div></div></section>${navFoot(ch)}`;
}
function drawArena() {
  const c = $('#fc1')?.value || '', t = $('#ft1')?.value || '';
  const list = QZ.filter(q => (!c || q.c === c) && (!t || q.t === t));
  $('#arena').innerHTML = quizHTML(list) || '<p>لا توجد أسئلة بهذا التصفية.</p>';
  score(list);
}
function score(list) {
  const el = $('#sc'); if (!el) return;
  const ob = (list || QZ).filter(q => q.t === 'mcq' || q.t === 'tf');
  const ans = ob.filter(q => S.quiz[q.id] !== undefined);
  const ok = ans.filter(q => S.quiz[q.id] === (q.t === 'tf' ? (q.a ? 0 : 1) : q.a)).length;
  el.textContent = `${ok} / ${ans.length} correct • ${ob.length} total`;
}

let fcI = 0, fcList = [], fcBack = false;
function cardsView() {
  const opts = CHS.filter(c => FC.some(f => f.c === c.id)).map(c => `<option value="${c.id}">${esc(c.ar)}</option>`).join('');
  return `<section class="cover ch" style="--c1:#4b1d6e;--c2:#6c3a99"><div class="in"><div class="tbox"><span class="issue">TRAINING DECK</span><h1>FLASHCARDS</h1><div class="art">بطاقات الحفظ التفاعلية</div><div class="blurb">اضغط البطاقة لقلبها. الأسهم للتنقل، والمسافة للقلب. علّم ما تعرفه ليُحسب في تقدّمك.</div></div><div class="bighero">${heroSVG('DP')}</div></div></section>
<div class="toolbar"><select id="fcs"><option value="">كل الفصول</option>${opts}</select><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="fcu"> غير المحفوظة فقط</label><button class="fbtn alt" id="fsh" type="button">خلط</button></div>
<div class="fcwrap"><div class="fc" id="fc" tabindex="0" role="button"></div><div class="toolbar"><button class="fbtn" id="fp" type="button">السابق</button><button class="fbtn alt" id="ff" type="button">اقلب</button><button class="fbtn" id="fn" type="button">التالي</button><button class="fbtn red" id="fk" type="button">أعرفها ✓</button></div></div>`;
}
function fcFilter() {
  const c = $('#fcs').value, un = $('#fcu').checked;
  fcList = FC.filter(f => (!c || f.c === c) && (!un || !S.known[f.id])); fcI = 0; fcBack = false; fcDraw();
}
function fcDraw() {
  const el = $('#fc'); if (!el) return;
  if (!fcList.length) { el.className = 'fc'; el.innerHTML = '<div class="fh"><span>—</span></div><div class="fbody">لا توجد بطاقات هنا. أحسنت!</div><div class="ff"></div>'; return; }
  const f = fcList[fcI]; const ch = byId(f.c);
  el.className = 'fc' + (fcBack ? ' back' : '');
  el.innerHTML = `<div class="fh"><span>${esc(ch ? ch.ar : f.c)}</span><span class="en">${fcI + 1} / ${fcList.length}${S.known[f.id] ? ' ✓' : ''}</span></div><div class="fbody"><div>${fmt(fcBack ? f.b : f.f)}</div></div><div class="ff">${fcBack ? (f.r ? `المرجع: <a href="#${esc(f.r)}">${esc(refLabel(f.r))}</a>` : '') : 'اضغط للقلب'}</div>`;
}

/* ================= TOC & router ================= */
function tocHTML(cur, curCh) {
  const link = (c) => `<a href="#${c.id}" class="${curCh === c ? 'on' : ''}"><span>${esc(c.ar)}</span><span class="pc">${c.kind === 'lecture' || c.kind === 'lab' || c.kind === 'express' ? prog(c) + '%' : ''}</span></a>${curCh === c ? `<div class="sub">${c.units.filter(u => u.type !== 'intro').map(u => `<a href="#${u.id}" class="${S.done[u.id] ? 'done' : ''}"><span>${u.type === 'q' ? 'Q' : ''}${esc(u.n)}. <span class="en">${esc(plain(u.title).slice(0, 34))}</span></span></a>`).join('')}</div>` : ''}`;
  return `<a href="#home" class="${cur === 'home' ? 'on' : ''}"><span>الغلاف والفهرس</span></a>
<h3>مراجعة سريعة</h3>${CHS.filter(c => c.kind === 'express').map(link).join('')}<h3>المحاضرات</h3>${LECS.map(link).join('')}<h3>المعامل</h3>${LABS.map(link).join('')}
<h3>الربط والمراجعة</h3>${CHS.filter(c => c.kind === 'links' || c.kind === 'battle').map(link).join('')}<a href="#cards" class="${cur === 'cards' ? 'on' : ''}"><span>البطاقات التفاعلية</span></a>`;
}
function updateMast() {
  const all = CHS.filter(c => c.kind === 'lecture' || c.kind === 'lab').flatMap(countable);
  const p = all.length ? Math.round(100 * all.filter(u => S.done[u.id]).length / all.length) : 0;
  $('#pbi').style.width = p + '%'; $('#ptx').textContent = `التقدم ${p}%`;
}
let curChapter = null, pageMode = false, pageIdx = 0;
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let chId = h.split('-')[0]; let target = h;
  if (h === 'battle-arena' || h === 'battle-glossary') chId = 'battle';
  const ch = byId(chId);
  const main = $('#main');
  document.body.classList.remove('tocopen');
  if (ch) {
    if (curChapter !== ch) {
      main.innerHTML = ch.kind === 'battle' ? battleView(ch) : chapterView(ch);
      curChapter = ch; bindChapter(ch);
      if (ch.kind === 'battle') drawArena();
      if (target === ch.id) window.scrollTo(0, 0);
    }
    if (target !== ch.id) { const el = document.getElementById(target); if (el) { if (pageMode) showPage($$('.unit').indexOf(el)); el.scrollIntoView({ block: 'start' }); } }
  } else {
    curChapter = null; pageMode = false; document.body.classList.remove('pagemode');
    main.innerHTML = h === 'cards' ? cardsView() : home();
    if (h === 'cards') { fcFilter(); bindCards(); }
    window.scrollTo(0, 0);
  }
  document.body.dataset.motif = ch && ST(ch) ? ST(ch).motif : '';
  $('#toc').innerHTML = tocHTML(h, ch);
  $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.k === (ch ? ch.kind : h)));
  const onA = $('#toc .sub a[href="#' + CSS.escape(h) + '"]'); if (onA) onA.scrollIntoView({ block: 'nearest' });
  updateMast();
}
function showPage(i) {
  const us = $$('.unit'); if (!us.length) return;
  pageIdx = Math.max(0, Math.min(us.length - 1, i));
  us.forEach((u, k) => u.classList.toggle('cur', k === pageIdx));
  $('#pi').textContent = `PAGE ${pageIdx + 1} / ${us.length}`;
  window.scrollTo(0, ($('.toolbar') || document.body).offsetTop - 90);
}
function bindChapter(ch) {
  const pg = $('#pager');
  $('#pm') && ($('#pm').onclick = () => { pageMode = !pageMode; document.body.classList.toggle('pagemode', pageMode); pg.style.display = pageMode ? 'flex' : 'none'; $('#pm').textContent = pageMode ? 'عرض كل اللوحات' : 'وضع الصفحات (لوحة بلوحة)'; if (pageMode) showPage(0); });
  if (pageMode) { document.body.classList.add('pagemode'); pg.style.display = 'flex'; showPage(0); }
  $('#nbk') && ($('#nbk').onclick = () => openNotebook(ch.id));
  $('#pv') && ($('#pv').onclick = () => showPage(pageIdx - 1));
  $('#nx') && ($('#nx').onclick = () => showPage(pageIdx + 1));
  $('#rm') && ($('#rm').onclick = () => { const on = document.body.classList.toggle('reading'); try { if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => { }); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => { }); } catch (e) { } });
  $('#ex') && ($('#ex').onclick = () => { const open = !$$('#main details').every(d => d.open); $$('#main details').forEach(d => d.open = open); });
  $('#pr') && ($('#pr').onclick = () => { $$('#main details').forEach(d => d.open = true); try { window.print(); } catch (e) { } });
  if (ch.kind === 'battle') { $('#fc1').onchange = drawArena; $('#ft1').onchange = drawArena; $('#rst').onclick = () => { QZ.forEach(q => delete S.quiz[q.id]); save(); drawArena(); }; }
}
function bindCards() {
  $('#fcs').onchange = fcFilter; $('#fcu').onchange = fcFilter;
  $('#fsh').onclick = () => { for (let i = fcList.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [fcList[i], fcList[j]] = [fcList[j], fcList[i]]; } fcI = 0; fcBack = false; fcDraw(); };
  $('#fc').onclick = e => { if (e.target.closest('a')) return; fcBack = !fcBack; fcDraw(); };
  $('#ff').onclick = () => { fcBack = !fcBack; fcDraw(); };
  $('#fp').onclick = () => { if (fcList.length) { fcI = (fcI - 1 + fcList.length) % fcList.length; fcBack = false; fcDraw(); } };
  $('#fn').onclick = () => { if (fcList.length) { fcI = (fcI + 1) % fcList.length; fcBack = false; fcDraw(); } };
  $('#fk').onclick = () => { const f = fcList[fcI]; if (!f) return; S.known[f.id] = !S.known[f.id]; if (!S.known[f.id]) delete S.known[f.id]; save(); fcDraw(); };
}

/* ================= global events ================= */
document.addEventListener('click', e => {
  const cp = e.target.closest('.cp');
  if (cp) {
    const txt = cp.closest('.code').querySelector('pre').textContent;
    const ok = () => { cp.textContent = 'Copied ✓'; setTimeout(() => cp.textContent = 'Copy', 1400); };
    const fallback = () => { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (x) { cp.textContent = 'Select & copy'; } ta.remove(); };
    try { navigator.clipboard.writeText(txt).then(ok, fallback); } catch (x) { fallback(); }
    return;
  }
  const bb = e.target.closest('.bm-btn');
  if (bb) { setBookmark(S.bm && S.bm.id === bb.dataset.bm ? null : bb.dataset.bm); return; }
  const db = e.target.closest('.done-btn');
  if (db) {
    const id = db.dataset.id; S.done[id] = !S.done[id]; if (!S.done[id]) delete S.done[id]; save();
    db.classList.toggle('on', !!S.done[id]); db.textContent = S.done[id] ? '✓ تمت الدراسة' : 'تحديد كمدروس';
    db.closest('.panel').classList.toggle('studied', !!S.done[id]);
    $('#toc').innerHTML = tocHTML(location.hash.slice(1), curChapter); updateMast();
    const sc = $('.toolbar .score'); if (sc && curChapter && !$('#sc')) sc.textContent = prog(curChapter) + '%';
    return;
  }
  const op = e.target.closest('.opt');
  if (op) {
    const box = op.closest('.qz'); const id = box.dataset.q, a = +box.dataset.a, k = +op.dataset.k;
    S.quiz[id] = k; save();
    $$('.opt', box).forEach(b => { b.classList.remove('ok', 'no'); const kk = +b.dataset.k; if (kk === a) b.classList.add('ok'); else if (kk === k) b.classList.add('no'); });
    const q = QZ.find(x => x.id === id); const fb = $('.fb', box);
    fb.className = 'fb show' + (k === a ? '' : ' bad'); fb.innerHTML = `<b>${k === a ? 'إجابة صحيحة! ' : 'إجابة خاطئة. '}</b>${fmt(q.e || '')}`;
    score(QZ.filter(x => (!$('#fc1') || !$('#fc1').value || x.c === $('#fc1').value) && (!$('#ft1') || !$('#ft1').value || x.t === $('#ft1').value)));
    return;
  }
  if (e.target.closest('#tocb')) { document.body.classList.toggle('tocopen'); return; }
  if (e.target.closest('#sres a')) { $('#sres').classList.remove('show'); }
  if (!e.target.closest('.srch') && !e.target.closest('#sres')) $('#sres').classList.remove('show');
});
document.addEventListener('keydown', e => {
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || document.body.classList.contains('nb-full')) return;
  const fwd = e.key === 'ArrowLeft', back = e.key === 'ArrowRight'; // RTL: left = next
  if ($('#fc')) { if (fwd) $('#fn').click(); if (back) $('#fp').click(); if (e.key === ' ') { e.preventDefault(); $('#ff').click(); } return; }
  if (pageMode && curChapter) { if (fwd) showPage(pageIdx + 1); if (back) showPage(pageIdx - 1); }
  if (e.key === 'Escape') { document.body.classList.remove('reading', 'tocopen'); }
});
window.addEventListener('beforeprint', () => $$('#main details').forEach(d => d.open = true));

/* search */
const IDX = [];
CHS.forEach(ch => ch.units.forEach(u => IDX.push({ id: u.id, ch, u, text: (plain(u.title) + ' ' + plain(blockText(u.blocks))).replace(/\s+/g, ' ') })));
QZ.forEach(q => IDX.push({ id: q.r || q.c, ch: byId(q.c), u: null, text: plain(q.q + ' ' + (q.e || '') + ' ' + (q.code || '')), quiz: true }));
const norm = s => s.toLowerCase().replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
let st;
$('#q').addEventListener('input', () => {
  clearTimeout(st); st = setTimeout(() => {
    const raw = $('#q').value.trim(); const box = $('#sres');
    if (raw.length < 2) { box.classList.remove('show'); return; }
    const qn = norm(raw); const hits = [];
    for (const r of IDX) { const i = norm(r.text).indexOf(qn); if (i >= 0) hits.push([r, i]); if (hits.length > 60) break; }
    box.innerHTML = hits.length ? hits.map(([r, i]) => {
      const s = r.text.slice(Math.max(0, i - 50), i + raw.length + 70);
      const k = norm(s).indexOf(qn);
      const snip = esc(s.slice(0, k)) + '<mark>' + esc(s.slice(k, k + raw.length)) + '</mark>' + esc(s.slice(k + raw.length));
      const lab = r.quiz ? `${r.ch ? r.ch.short : ''} — سؤال مراجعة` : (r.u.type === 'intro' ? r.ch.short : refLabel(r.id));
      return `<a href="#${r.id}"><b>${esc(lab)} ${r.u ? '<span class="en" style="font-family:Cairo">' + esc(plain(r.u.title).slice(0, 50)) + '</span>' : ''}</b><small>…${snip}…</small></a>`;
    }).join('') : '<div class="empty">لا نتائج. جرّب كلمة إنجليزية مثل innerHTML أو كلمة عربية.</div>';
    box.classList.add('show');
  }, 160);
});

/* ================= bookmark ("وصلت هنا") ================= */
function bmLink(cls) {
  if (!S.bm || !S.bm.id) return '';
  const u = CHS.flatMap(c => c.units).find(x => x.id === S.bm.id); if (!u) return '';
  return `<a class="${cls} bmgo" href="#${u.id}">📌 متابعة من حيث التوقف: ${esc(refLabel(u.id))}</a>`;
}
function paintBookmark() {
  const id = S.bm && S.bm.id;
  $$('.bm-btn').forEach(b => { const on = b.dataset.bm === id; b.classList.toggle('on', on); b.textContent = on ? '📌 وصلت هنا' : '📌'; b.closest('.panel').classList.toggle('bmk', on); });
  const m = $('#mbm'); if (m) m.innerHTML = bmLink('tbtn');
  const hb = $('.cover .bmgo'); if (hb && !id) hb.remove();
  if (!curChapter && (location.hash === '' || location.hash === '#home')) { const t = $('.cover .toolbar'); if (t && !$('.bmgo', t) && id) t.insertAdjacentHTML('afterbegin', bmLink('fbtn red')); }
}
function setBookmark(id) { S.bm = id ? { id, t: Date.now() } : { id: null, t: Date.now() }; save(); paintBookmark(); }
$('.mast').insertAdjacentHTML('beforeend', '<span id="mbm" class="mbm"></span><span id="sync" class="sync" title="حالة الحفظ"></span>');

/* ================= cloud sync (Claude account) =================
   Progress, bookmark and pen notes live in the owner-only collection "me".
   localStorage keeps a copy so the page also works offline / signed out. */
const dbReady = (window.claude && typeof window.claude.use === 'function')
  ? Promise.race([window.claude.use('db').catch(() => null), new Promise(r => setTimeout(() => r(null), 12000))])
  : Promise.resolve(null);
let DB = null;
function setSync(txt, cls) { const el = $('#sync'); if (el) { el.textContent = txt; el.className = 'sync ' + (cls || ''); } }
/* one awaited write at a time per document, debounced, always the latest data */
const writers = {};
function queueWrite(path, getData, delay = 1200) {
  const w = writers[path] || (writers[path] = { timer: null, busy: false, again: false, waiters: [] });
  w.get = getData; clearTimeout(w.timer);
  w.run = async () => {
    w.timer = null;
    if (!DB) { w.waiters.splice(0).forEach(r => r(false)); return; }
    if (w.busy) { w.again = true; return; }
    w.busy = true; setSync('☁️ جارٍ الحفظ…', 'busy');
    const ws = w.waiters.splice(0); let ok = true;
    try { await DB.doc(path).set(w.get()); } catch (e) { ok = false; console.warn('save failed', path, e); }
    w.busy = false;
    setSync(ok ? '☁️ محفوظ في حسابك' : '⚠️ لم يُحفظ سحابياً (محفوظ على الجهاز)', ok ? 'ok' : 'bad');
    ws.forEach(r => r(ok));
    if (w.again) { w.again = false; w.run(); }
  };
  const pr = new Promise(r => w.waiters.push(r));
  w.timer = setTimeout(w.run, delay);
  return pr;
}
const stateData = () => ({ done: S.done, quiz: S.quiz, known: S.known, bm: S.bm, nb: S.nb, t: S.t });
dbReady.then(async db => {
  DB = db;
  if (!DB) { setSync('💾 محفوظ على هذا الجهاز', 'local'); return; }
  setSync('☁️ مزامنة…', 'busy');
  try {
    const snap = await DB.doc('me/state').get();
    if (snap && snap.exists) {
      const r = snap.data() || {};
      if ((r.t || 0) > (S.t || 0) && r.done) { S.done = r.done || {}; S.quiz = r.quiz || {}; S.known = r.known || {}; }
      if (r.bm && (!S.bm || (r.bm.t || 0) > (S.bm.t || 0))) S.bm = r.bm;
      S.nb = S.nb || {}; Object.entries(r.nb || {}).forEach(([k, v]) => { S.nb[k] = Math.max(S.nb[k] || 1, v || 1); });
    }
    try { localStorage.setItem('it481-marvel', JSON.stringify(S)); } catch (e) { }
    onSave = () => queueWrite('me/state', stateData);
    await queueWrite('me/state', stateData, 0);
    /* repaint with the merged state */
    const keepY = window.scrollY; curChapter = null; route(); window.scrollTo(0, keepY);
    paintBookmark();
  } catch (e) { console.warn(e); setSync('💾 محفوظ على هذا الجهاز', 'local'); }
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') nbFlush(); });
paintBookmark();

/* ================= pen notebook (one per lecture / lab) ================= */
const PW = 1000, PH = 1414, LINE = 42; /* logical page size (A4 ratio) and ruled-line spacing */
const PENS = ['#141414', '#c8102e', '#0a6cff', '#0d8a3a', '#6c2bd9', '#ff7a00'];
let NB = null; /* {ch, page, strokes, undo, redo, tool, color, size, penOnly, sawPen, cv, ctx, scale, dirty} */
const nbKey = (ch, p) => `n-${ch}-${p}`;
/* stroke: {c, w, h(1=highlighter), d:"x,y,p,dx,dy,dp,…"} — x,y in tenths of a logical unit, p 0..100, delta-encoded */
const enc = pts => { const out = []; let px = 0, py = 0, pp = 0; pts.forEach(([x, y, p], i) => { const X = Math.round(x * 10), Y = Math.round(y * 10), P = Math.round(p * 100); out.push(X - px, Y - py, P - pp); px = X; py = Y; pp = P; }); return out.join(','); };
const dec = d => { const a = d.split(',').map(Number), pts = []; let x = 0, y = 0, p = 0; for (let i = 0; i + 2 < a.length; i += 3) { x += a[i]; y += a[i + 1]; p += a[i + 2]; pts.push([x / 10, y / 10, p / 100]); } return pts; };
const nbLocal = (ch, p) => { try { return JSON.parse(localStorage.getItem('it481-' + nbKey(ch, p)) || 'null'); } catch (e) { return null; } };

document.body.insertAdjacentHTML('beforeend', `<div class="nb" id="nb" hidden role="dialog" aria-label="دفتر الملاحظات">
<div class="nbbar">
 <b class="nbt">✍️</b><select id="nbch" aria-label="دفتر أي فصل">${LECS.concat(LABS).map(c => `<option value="${c.id}">${esc(c.short)}</option>`).join('')}</select>
 <div class="grp" id="nblay"><button type="button" data-m="side" title="بجانب السلايدات">◧<span class="lbl"> جانبي</span></button><button type="button" data-m="bottom" title="أسفل السلايدات">⬓<span class="lbl"> سفلي</span></button><button type="button" data-m="full" title="ملء الشاشة">⛶<span class="lbl"> كامل</span></button></div>
 <div class="grp"><button type="button" id="nbzo" aria-label="تصغير">－</button><button type="button" id="nbzi" aria-label="تكبير">＋</button></div>
 <div class="grp" id="nbpens">${PENS.map((c, i) => `<button type="button" class="sw${i ? '' : ' on'}" data-c="${c}" style="--c:${c}" aria-label="لون ${c}"></button>`).join('')}</div>
 <div class="grp" id="nbsize"><button type="button" data-s="2" aria-label="رفيع"><i style="width:5px;height:5px"></i></button><button type="button" data-s="3.5" class="on" aria-label="متوسط"><i style="width:9px;height:9px"></i></button><button type="button" data-s="6" aria-label="عريض"><i style="width:14px;height:14px"></i></button></div>
 <div class="grp" id="nbtool"><button type="button" data-t="pen" class="on" title="قلم">🖊️<span class="lbl"> قلم</span></button><button type="button" data-t="hl" title="تظليل">🖍️<span class="lbl"> تظليل</span></button><button type="button" data-t="er" title="ممحاة">🧽<span class="lbl"> ممحاة</span></button></div>
 <div class="grp"><button type="button" id="nbu" aria-label="تراجع">↶</button><button type="button" id="nbr" aria-label="إعادة">↷</button></div>
 <div class="grp"><button type="button" id="nbprev" aria-label="الصفحة السابقة">→</button><span id="nbpi"></span><button type="button" id="nbnext" aria-label="الصفحة التالية">←</button><button type="button" id="nbadd" title="صفحة جديدة">📄<span class="lbl">＋ صفحة</span></button></div>
 <label class="grp po" title="القلم فقط: لمس اليد يحرّك الصفحة ولا يرسم"><input type="checkbox" id="nbpo"> ✋<span class="lbl"> القلم فقط</span></label>
 <div class="grp"><button type="button" id="nbclr" title="مسح الصفحة">🗑️</button><button type="button" id="nbx" class="x" title="إغلاق">✕<span class="lbl"> إغلاق</span></button></div>
 <span class="sync" id="nbs"></span>
</div>
<div class="nbscroll" id="nbsc"><canvas id="nbcv"></canvas></div></div>
<button type="button" class="nbfab" id="nbfab" aria-label="افتح دفتر الملاحظات">✍️<span>ملاحظاتي</span></button>`);

function nbStatus(t, cls) { const el = $('#nbs'); el.textContent = t; el.className = 'sync ' + (cls || ''); }
/* notebook UI state survives reloads: open?, layout, zoom, last chapter, last page per chapter */
let NBUI = { open: false, mode: '', zoom: 1, ch: 'lec1', pg: {} };
try { Object.assign(NBUI, JSON.parse(localStorage.getItem('it481-nbui') || '{}')); } catch (e) { }
const saveUI = () => { try { localStorage.setItem('it481-nbui', JSON.stringify(NBUI)); } catch (e) { } };
const autoMode = () => innerWidth < 700 ? 'bottom' : innerWidth >= innerHeight ? 'side' : 'bottom';
const LAYOUTS = ['nb-side', 'nb-bottom', 'nb-full'];
function nbLayout(mode) {
  NBUI.mode = mode; saveUI();
  const m = mode || autoMode(), cl = document.body.classList;
  LAYOUTS.forEach(c => cl.toggle(c, c === 'nb-' + m));
  $$('#nblay button').forEach(x => x.classList.toggle('on', x.dataset.m === m));
  requestAnimationFrame(nbResize);
}
async function openNotebook(chId) {
  const ch = byId(chId) || byId(NBUI.ch) || LECS[0];
  const box = $('#nb'); box.hidden = false; document.body.classList.add('nbopen');
  NBUI.open = true; NBUI.ch = ch.id; saveUI();
  if (NB && NB.ch && NB.ch !== ch.id) await nbFlush();
  NB = Object.assign(NB || { tool: 'pen', color: PENS[0], size: 3.5, penOnly: false, sawPen: false }, { ch: ch.id, short: ch.short, page: 1, strokes: [], undo: [], redo: [], dirty: false });
  $('#nbch').value = ch.id;
  NB.cv = $('#nbcv'); NB.ctx = NB.cv.getContext('2d');
  nbLayout(NBUI.mode);
  nbResize(); await nbLoad(Math.min(NBUI.pg[ch.id] || 1, nbPages()));
}
async function closeNotebook() {
  await nbFlush(); $('#nb').hidden = true;
  const cl = document.body.classList; cl.toggle('nbopen', false); LAYOUTS.forEach(c => cl.toggle(c, false));
  NBUI.open = false; saveUI();
}
/* follow the chapter being read: open lec7 -> lec7's notebook */
function nbFollow() {
  if ($('#nb').hidden || !curChapter || !(curChapter.kind === 'lecture' || curChapter.kind === 'lab') || (NB && NB.ch === curChapter.id)) return;
  openNotebook(curChapter.id);
}
function nbPages() { return Math.max(1, (S.nb && S.nb[NB.ch]) || 1); }
async function nbLoad(p) {
  await nbFlush();
  NB.page = p; NB.undo = []; NB.redo = []; NB.loading = true; NBUI.pg[NB.ch] = p; saveUI();
  const loc = nbLocal(NB.ch, p);
  NB.strokes = loc ? loc.s : []; NB.t = loc ? loc.t : 0;
  $('#nbpi').textContent = `${p} / ${nbPages()}`; nbDraw();
  nbStatus('جارٍ التحميل…', 'busy');
  const db = await dbReady;
  if (db) {
    try {
      const snap = await db.doc('me/' + nbKey(NB.ch, p)).get();
      if (NB.page === p && snap && snap.exists) { const r = snap.data(); if ((r.t || 0) > (NB.t || 0)) { NB.strokes = r.s || []; NB.t = r.t; nbDraw(); } }
      nbStatus('☁️ محفوظ في حسابك', 'ok');
    } catch (e) { nbStatus('💾 على هذا الجهاز', 'local'); }
  } else nbStatus('💾 محفوظ على هذا الجهاز', 'local');
  NB.loading = false;
}
function nbResize() {
  if (!NB) return;
  const sc = $('#nbsc'); if (!sc.clientWidth) return;
  const cssW = Math.max(240, Math.round(Math.min(sc.clientWidth - 24, 1100) * (NBUI.zoom || 1)));
  NB.scale = cssW / PW; const dpr = Math.min(window.devicePixelRatio || 1, 3);
  sc.classList.toggle('wide', cssW > sc.clientWidth - 24);
  NB.cv.style.width = cssW + 'px'; NB.cv.style.height = PH * NB.scale + 'px';
  NB.cv.width = Math.round(cssW * dpr); NB.cv.height = Math.round(PH * NB.scale * dpr);
  NB.cv.style.backgroundSize = `100% ${LINE * NB.scale}px, 100% 100%`;
  NB.cv.style.backgroundPosition = `0 ${(LINE * 2 - 1) * NB.scale}px, 0 0`;
  NB.ctx.setTransform(dpr * NB.scale, 0, 0, dpr * NB.scale, 0, 0);
  nbDraw();
}
window.addEventListener('resize', () => { if (NB && !$('#nb').hidden) { if (!NBUI.mode) nbLayout(''); else nbResize(); } });
function drawStroke(ctx, s, pts) {
  pts = pts || s._p || (s._p = dec(s.d));
  if (!pts.length) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = s.c; ctx.fillStyle = s.c;
  if (s.h) {
    ctx.globalAlpha = .33; ctx.globalCompositeOperation = 'multiply'; ctx.lineWidth = s.w * 5; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.forEach(q => ctx.lineTo(q[0], q[1])); if (pts.length === 1) ctx.lineTo(pts[0][0] + .1, pts[0][1]); ctx.stroke();
  } else if (pts.length === 1) {
    ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], s.w * (.4 + pts[0][2] * .7) / 2, 0, 7); ctx.fill();
  } else {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], m0 = i > 1 ? [(pts[i - 2][0] + a[0]) / 2, (pts[i - 2][1] + a[1]) / 2] : a, m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.lineWidth = s.w * (.4 + ((a[2] + b[2]) / 2) * .7);
      ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(a[0], a[1], m1[0], m1[1]);
      if (i === pts.length - 1) ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
  }
  ctx.restore();
}
function nbDraw() {
  if (!NB || !NB.ctx) return; const c = NB.ctx;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, NB.cv.width, NB.cv.height); c.restore();
  NB.strokes.forEach(s => drawStroke(c, s));
}
function nbChanged() {
  NB.dirty = true; NB.t = Date.now();
  const rec = { s: NB.strokes.map(({ c, w, h, d }) => h ? { c, w, h, d } : { c, w, d }), t: NB.t };
  const json = JSON.stringify(rec);
  try { localStorage.setItem('it481-' + nbKey(NB.ch, NB.page), json); } catch (e) { nbStatus('⚠️ ذاكرة الجهاز ممتلئة', 'bad'); }
  if (json.length > 240000) { nbStatus('⚠️ الصفحة ممتلئة — يلزم صفحة جديدة (＋ صفحة)', 'bad'); return; }
  const ch = NB.ch, p = NB.page;
  if (DB) { nbStatus('☁️ جارٍ الحفظ…', 'busy'); queueWrite('me/' + nbKey(ch, p), () => rec, 1500).then(ok => { if (NB && NB.ch === ch && NB.page === p) { NB.dirty = !ok; nbStatus(ok ? '☁️ محفوظ في حسابك' : '⚠️ لم يُحفظ سحابياً (محفوظ على الجهاز)', ok ? 'ok' : 'bad'); } }); }
  else nbStatus('💾 محفوظ على هذا الجهاز', 'local');
}
async function nbFlush() {
  /* send every pending debounced write now */
  await Promise.all(Object.values(writers).filter(w => w.timer).map(w => { const pr = new Promise(r => w.waiters.push(r)); clearTimeout(w.timer); w.run(); return pr; }));
}
function snapshot() { NB.undo.push(NB.strokes.slice()); if (NB.undo.length > 80) NB.undo.shift(); NB.redo = []; }

/* drawing input */
(function bindPen() {
  const cv = $('#nbcv'), sc = $('#nbsc');
  let cur = null, pts = null, panY = null, panX = null, erasing = false;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / NB.scale, (e.clientY - r.top) / NB.scale, e.pointerType === 'pen' ? (e.pressure || .5) : .5]; };
  const ignoreTouch = e => e.pointerType === 'touch' && (NB.penOnly || NB.sawPen);
  cv.addEventListener('pointerdown', e => {
    if (!NB || NB.loading) return;
    if (e.pointerType === 'pen' && !NB.sawPen) { NB.sawPen = true; $('#nbpo').checked = true; NB.penOnly = true; }
    if (ignoreTouch(e)) { panY = e.clientY; panX = e.clientX; return; } /* finger = scroll, pen = write */
    if (e.button > 0) return;
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    if (NB.tool === 'er') { snapshot(); erasing = true; eraseAt(pos(e)); return; }
    cur = { c: NB.tool === 'hl' ? (NB.color === '#141414' ? '#ffd400' : NB.color) : NB.color, w: NB.size, h: NB.tool === 'hl' ? 1 : 0 };
    pts = [pos(e)]; drawStroke(NB.ctx, cur, pts);
  });
  cv.addEventListener('pointermove', e => {
    if (!NB) return;
    if (panY !== null && e.pointerType === 'touch') { sc.scrollTop -= e.clientY - panY; sc.scrollLeft -= e.clientX - panX; panY = e.clientY; panX = e.clientX; return; }
    if (erasing) { (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => eraseAt(pos(ev))); return; }
    if (!cur) return;
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    const start = Math.max(0, pts.length - 2);
    evs.forEach(ev => { const q = pos(ev), l = pts[pts.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) >= .6) pts.push(q); });
    if (cur.h) { nbDraw(); drawStroke(NB.ctx, cur, pts); } /* highlighter: redraw as one path (no dark overlaps) */
    else drawStroke(NB.ctx, cur, pts.slice(start));
  });
  const end = e => {
    if (panY !== null && e.pointerType === 'touch') { panY = null; return; }
    if (erasing) { erasing = false; if (NB.undo.length && NB.undo[NB.undo.length - 1].length === NB.strokes.length) NB.undo.pop(); else nbChanged(); return; }
    if (!cur) return;
    snapshot(); cur.d = enc(pts); cur._p = dec(cur.d); NB.strokes.push(cur); cur = null; pts = null;
    nbDraw(); nbChanged();
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  function eraseAt([x, y]) {
    const r = 10 + NB.size * 2; const before = NB.strokes.length;
    NB.strokes = NB.strokes.filter(s => !(s._p || (s._p = dec(s.d))).some(q => Math.hypot(q[0] - x, q[1] - y) < r + s.w * (s.h ? 2.5 : .6)));
    if (NB.strokes.length !== before) nbDraw();
  }
  /* stop iOS selection / magnifier / double-tap zoom while writing */
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  cv.addEventListener('contextmenu', e => e.preventDefault());
})();

/* toolbar */
$('#nb').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !NB) return;
  const pick = (grp, el) => { $$('#' + grp + ' button').forEach(x => x.classList.toggle('on', x === el)); };
  if (b.dataset.c) { NB.color = b.dataset.c; pick('nbpens', b); if (NB.tool === 'er') { NB.tool = 'pen'; pick('nbtool', $('#nbtool [data-t=pen]')); } }
  else if (b.dataset.s) { NB.size = +b.dataset.s; pick('nbsize', b); }
  else if (b.dataset.t) { NB.tool = b.dataset.t; pick('nbtool', b); }
  else if (b.id === 'nbu') { if (NB.undo.length) { NB.redo.push(NB.strokes); NB.strokes = NB.undo.pop(); nbDraw(); nbChanged(); } }
  else if (b.id === 'nbr') { if (NB.redo.length) { NB.undo.push(NB.strokes); NB.strokes = NB.redo.pop(); nbDraw(); nbChanged(); } }
  else if (b.id === 'nbclr') { if (NB.strokes.length && confirm('مسح كل ما في هذه الصفحة؟ (يمكن التراجع ↶)')) { snapshot(); NB.strokes = []; nbDraw(); nbChanged(); } }
  else if (b.id === 'nbprev') { if (NB.page > 1) { await nbLoad(NB.page - 1); $('#nbsc').scrollTop = 0; } }
  else if (b.id === 'nbnext') { if (NB.page < nbPages()) { await nbLoad(NB.page + 1); $('#nbsc').scrollTop = 0; } }
  else if (b.id === 'nbadd') { S.nb[NB.ch] = nbPages() + 1; save(); await nbLoad(nbPages()); $('#nbsc').scrollTop = 0; }
  else if (b.id === 'nbx') await closeNotebook();
  else if (b.dataset.m) nbLayout(b.dataset.m);
  else if (b.id === 'nbzi' || b.id === 'nbzo') { NBUI.zoom = Math.max(.6, Math.min(2.5, Math.round(((NBUI.zoom || 1) * (b.id === 'nbzi' ? 1.25 : .8)) * 100) / 100)); saveUI(); nbResize(); }
});
$('#nbch').addEventListener('change', e => openNotebook(e.target.value));
$('#nbfab').addEventListener('click', () => openNotebook(curChapter && (curChapter.kind === 'lecture' || curChapter.kind === 'lab') ? curChapter.id : NBUI.ch));
$('#nbpo').addEventListener('change', e => { NB.penOnly = e.target.checked; if (!NB.penOnly) NB.sawPen = false; });
document.addEventListener('keydown', e => {
  if (!NB || $('#nb').hidden) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); $(e.shiftKey ? '#nbr' : '#nbu').click(); }
  if (e.key === 'Escape' && document.body.classList.contains('nb-full')) closeNotebook();
});

/* optional night mode, remembered on this device */
function paintTheme() { const n = document.documentElement.dataset.theme === 'night'; const b = $('#thm'); if (b) { b.textContent = n ? '☀️' : '🌙'; b.title = n ? 'الوضع النهاري' : 'الوضع الليلي'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', n); } }
$('#thm').addEventListener('click', () => { const n = document.documentElement.dataset.theme !== 'night'; if (n) document.documentElement.dataset.theme = 'night'; else delete document.documentElement.dataset.theme; try { localStorage.setItem('it481-theme', n ? 'night' : 'day'); } catch (e) {} paintTheme(); });
paintTheme();
window.addEventListener('hashchange', route);
window.addEventListener('hashchange', nbFollow);
route();
paintBookmark();
if (NBUI.open) openNotebook(curChapter && (curChapter.kind === 'lecture' || curChapter.kind === 'lab') ? curChapter.id : NBUI.ch);
}
