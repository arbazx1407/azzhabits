/* Azz Habits v5 (clarity wave) — jsdom smoke suite */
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

/* 1 · coach mark + section label + time tags */
ok(!q('#coach').hidden, 'coach mark shows on first run');
q('#coachok').click();
ok(q('#coach').hidden, 'coach dismisses');
ok(/Today's habits · <b>12<\/b>/.test(q('#seclbl').innerHTML), 'section label w/ count');
ok(/⏰7:00 AM/.test(qa('.hcard')[0].textContent), 'time tag 7:00 AM on Fajr card');
ok(qa('.hcard .spill').length === 12, 'streak pills on all cards');
ok(q('.hcard .spill').textContent.includes('0d'), 'pill shows 0d fresh');
ok(q('#perf').hidden, 'perfect-day badge hidden initially');

/* 2 · chronological sort: no-rem habit lands last */
q('#qadd').value = 'Quran 4 pages';
q('#qbtn').click();
ok(qa('.hcard').length === 13, '13 cards');
ok(/Quran 4 pages/.test(qa('.hcard')[12].textContent), 'no-reminder habit sorts last');
ok(/Sleep \(11 PM/.test(qa('.hcard')[11].textContent), 'sleep stays 12th (23:00)');

/* 3 · tick + counter */
qa('.hcard')[0].querySelector('.ckin').click();
ok(q('.hbar').getAttribute('data-pct') === '8', 'progress 8%');
const cc = qa('.hcard').find(c => /Morning study/.test(c.textContent));
cc.querySelector('[data-act=plus]').click();
cc.querySelector('[data-act=plus]').click();
ok(qa('.hcard').find(c => /Morning study/.test(c.textContent)).querySelector('.cn').textContent.trim() === '2/2 hrs', '2/2 hrs');

/* 4 · sheet: legend + tap-a-day */
qa('.hcard')[0].querySelector('.hnm').click();
ok(!q('#sheet').hidden, 'sheet opens');
ok(q('#shbody .hmleg'), 'heatmap legend present');
const cell = q('#shbody .hm i[data-st=miss]');
ok(cell, 'miss cell carries data-st');
cell.click();
ok(q('#toast').classList.contains('on') && /Missed/.test(q('#toast').textContent), 'tap day → toast state');
ok(qa('#shbody .dw').length === 7, 'weekday bars');
q('#shclose').click();

/* 5 · balance: kpis + gauges + areas */
q('#tabbal').click();
ok(qa('#kpis .kpi').length === 3, '3 KPI bento cards');
ok(/perfect days/.test(q('#kpis').textContent), 'perfect-days KPI');
ok(qa('#gauges .gauge').length === 3, '3 gauges');
ok(qa('#arearows .arow').length === 4, '4 area rows');
ok(qa('#wheel path.sec').length === 7, 'wheel 7 sectors');

/* 6 · rows view + pills there too */
q('#tabtoday').click();
q('#viewbtn').click();
ok(qa('.hrow').length === 13, 'rows view 13');
ok(qa('.hrow .spill').length === 13, 'pills in rows view');
ok(/⏰7:00 AM/.test(qa('.hrow')[0].textContent), 'time tag in rows');
q('#viewbtn').click();

/* 7 · scene + themes */
q('#scenebtn').click(); ok(doc.body.classList.contains('dark'), 'dark');
q('#scenebtn').click(); ok(!doc.body.classList.contains('dark'), 'light');
q('#themebtn').click();
ok(qa('#tpop .trow').length === 6, '6 colorways');
q('#tpop [data-th=bubble]').click();
ok(doc.body.getAttribute('data-theme') === 'bubble', 'bubble');
q('#tpop [data-th=citrus]').click();

console.log('---');
console.log('SMOKE FAILS:', fails.length ? fails : 'none');
console.log('ERRORS:', errs.length ? errs : 'none');
process.exit(fails.length || errs.length ? 1 : 0);
