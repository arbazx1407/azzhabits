/* Azz Habits v6 (line icons instead of emoji) — jsdom smoke suite */
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const html = fs.readFileSync('/home/user/Azz_Habits/index.html', 'utf8');
const errs = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { const m = String(e.message || e); if (/getContext|scrollTo|Not implemented/.test(m)) return; errs.push('jsdomError: ' + m); });
vc.on('error', (...a) => errs.push('console.error: ' + a.join(' ')));
const dom = new JSDOM(html, { url: 'https://arbazx1407.github.io/azzhabits/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window, doc = w.document;
const q = s => doc.querySelector(s), qa = s => [...doc.querySelectorAll(s)];
let fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS' : 'FAIL') + ' · ' + m); };
const EMO = /[\u{1F300}-\u{1FAFF}]/u; /* pictographic emoji only; ✓/• typographic marks are fine */
qa('body script').forEach(s => s.remove()); /* strip inline script text before emoji scan */

/* 1 · line icons everywhere */
ok(qa('.htile svg.ic').length === 12, '12 habit tiles w/ line icons');
ok(q('#blogo svg.ic'), 'brand logo = flame line icon');
ok(qa('.fbtn svg.ic').length === 3, 'backup/csv/restore line icons');
ok(q('#perf svg.ic'), 'perfect badge line icon');
ok(qa('.ttag svg.ic').length >= 12, 'clock icons in time tags');
ok(!q('#hform [name=emo]'), 'emoji input removed');
ok(qa('#fico .icob').length === 18, 'icon picker: 18 line icons');
ok(!EMO.test(doc.body.textContent), 'no emoji glyphs in rendered UI text');

/* 2 · coach + label + sort (regression) */
ok(!q('#coach').hidden, 'coach shows');
q('#coachok').click();
ok(/Today's habits · <b>12<\/b>/.test(q('#seclbl').innerHTML), 'section label');
ok(/7:00 AM/.test(qa('.hcard')[0].textContent), 'time tag text');
q('#qadd').value = 'Quran 4 pages';
q('#qbtn').click();
ok(qa('.hcard').length === 13, '13 cards');
ok(/Quran 4 pages/.test(qa('.hcard')[12].textContent), 'no-rem sorts last');

/* 3 · icon picker in form */
q('#addbtn').click();
q('#fico [data-ico=mosque]').click();
ok(q('#fico [data-ico=mosque]').classList.contains('on'), 'icon picker selects');
const f = q('#hform');
f.querySelector('[name=nm]').value = 'Witr prayer';
f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
ok(qa('.hcard').length === 14, 'habit added w/ chosen icon');

/* 4 · tick + sheet icons */
qa('.hcard')[0].querySelector('.ckin').click();
ok(q('.hbar').getAttribute('data-pct') === '7', 'progress 1/14 = 7%');
qa('.hcard')[0].querySelector('.hnm').click();
ok(!q('#sheet').hidden, 'sheet opens');
ok(q('#shtitle svg.ic'), 'sheet title line icon');
ok(/Area:/.test(q('#shbody').textContent) && /Deen/.test(q('#shbody').textContent), 'area line w/ icon');
ok(q('#shbody .hmleg'), 'heatmap legend');
q('#shbody .hm i[data-st=miss]').click();
ok(/Missed/.test(q('#toast').textContent), 'tap day toast');
q('#shclose').click();

/* 5 · balance: wheel icons + kpis */
q('#tabbal').click();
ok(qa('#wheel g[color]').length === 4, 'wheel sector line icons (4 areas)');
ok(qa('#kpis .kpi').length === 3, 'KPI cards');
ok(qa('#arearows .atile svg.ic').length === 4, 'area row line icons');
ok(qa('#gauges .gauge').length === 3, 'gauges');

/* 6 · views/themes/scene regression */
q('#tabtoday').click();
q('#viewbtn').click();
ok(qa('.hrow .etile svg.ic').length === 14, 'rows view line icons');
q('#viewbtn').click();
q('#scenebtn').click(); ok(doc.body.classList.contains('dark'), 'dark');
q('#scenebtn').click(); ok(!doc.body.classList.contains('dark'), 'light');
q('#themebtn').click();
q('#tpop [data-th=grape]').click();
ok(doc.body.getAttribute('data-theme') === 'grape', 'grape');
q('#tpop [data-th=citrus]').click();

console.log('---');
console.log('SMOKE FAILS:', fails.length ? fails : 'none');
console.log('ERRORS:', errs.length ? errs : 'none');
process.exit(fails.length || errs.length ? 1 : 0);
