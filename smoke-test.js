/* Azz Habits v4 (seeded routine) — jsdom smoke suite */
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

/* 1 · seeded routine boots */
ok(qa('.hcard').length === 12, '12 seeded routine habits');
ok(/Fajr \(Farz\)/.test(qa('.hcard')[0].textContent), 'first card Fajr (Farz)');
ok(/Sleep \(11 PM/.test(qa('.hcard')[11].textContent), 'last card Sleep');
ok(qa('.newbad').length === 0, 'no NEW badges on seeded set');
ok(qa('.hcard .cntwrap').length === 2, '2 count habits (morning + night study)');
ok(qa('.hcard').some(c => /6×\/wk/.test(c.textContent)), 'school entries Mon-Sat label');

/* 2 · quick add on top */
q('#qadd').value = 'Quran 4 pages';
q('#qbtn').click();
ok(qa('.hcard').length === 13, 'quick add → 13 cards');
ok(qa('.newbad').length === 1, 'NEW badge only on fresh one');

/* 3 · tick Fajr */
qa('.hcard')[0].querySelector('.ckin').click();
ok(qa('.hcard')[0].querySelector('.ckin').classList.contains('on'), 'Fajr check-in on');
ok(q('.hbar').getAttribute('data-pct') === '8', 'progress 1/12 = 8%');

/* 4 · morning study counter */
const cc = qa('.hcard').find(c => /Morning study/.test(c.textContent));
cc.querySelector('[data-act=plus]').click();
cc.querySelector('[data-act=plus]').click();
ok(qa('.hcard').find(c => /Morning study/.test(c.textContent)).querySelector('.cn').textContent.trim() === '2/2 hrs', 'morning study 2/2 hrs');

/* 5 · rows view */
q('#viewbtn').click();
ok(qa('.hrow').length === 13, 'rows view 13');
q('#viewbtn').click();

/* 6 · sheet */
qa('.hcard')[0].querySelector('.hnm').click();
ok(!q('#sheet').hidden, 'sheet opens');
ok(/Area: 🕌 Deen/.test(q('#shbody').textContent), 'Fajr area Deen');
ok(qa('#shbody .hm i').length > 0, 'heatmap cells');
ok(qa('#shbody .dw').length === 7, '7 weekday bars');
q('#shclose').click();

/* 7 · balance */
q('#tabbal').click();
ok(qa('#wheel path.sec').length === 7, 'wheel 7 sectors');
ok(qa('#wheel text').length === 4, '4 active areas on wheel');
ok(qa('#arearows .arow').length === 4, '4 area rows');
ok(qa('#gauges .gauge').length === 3, '3 gauges');

/* 8 · scene + themes */
q('#scenebtn').click(); ok(doc.body.classList.contains('dark'), 'dark on');
q('#scenebtn').click(); ok(!doc.body.classList.contains('dark'), 'dark off');
q('#themebtn').click();
ok(qa('#tpop .trow').length === 6, '6 colorways');
q('#tpop [data-th=citrus]').click();
ok(doc.body.getAttribute('data-theme') === 'citrus', 'citrus');

/* 9 · home */
q('#tabtoday').click();
ok(!q('#todaysec').hidden, 'today tab');

console.log('---');
console.log('SMOKE FAILS:', fails.length ? fails : 'none');
console.log('ERRORS:', errs.length ? errs : 'none');
process.exit(fails.length || errs.length ? 1 : 0);
