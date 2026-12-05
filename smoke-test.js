/* Azz Habits v7 (weekly review + streak freeze) — jsdom smoke suite */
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
qa('body script').forEach(s => s.remove());

/* 1 · boot + 3-tab dock */
ok(qa('.hcard').length === 12, '12 seeded cards');
ok(qa('.dock .tb').length === 3, 'dock: Today / Review / Balance');
ok(/Review/.test(q('#tabrev').textContent), 'review tab label');

/* 2 · streak freeze */
qa('.hcard')[0].querySelector('.hnm').click();
ok(/Freeze/.test(q('#shpause').textContent), 'sheet offers Freeze');
q('#shpause').click();
ok(q('.hcard.paused'), 'card shows paused state');
ok(q('.hcard .ppill'), 'PAUSED pill visible');
ok(q('.hbar').getAttribute('data-pct') === '0', 'paused habit leaves today pool');
q('.hcard.paused .hnm').click();
ok(/Resume/.test(q('#shpause').textContent), 'sheet offers Resume');
q('#shpause').click();
ok(!q('.hcard.paused'), 'resume clears paused state');
ok(q('.hbar').getAttribute('data-pct') === '0', 'back in pool, 0 done');

/* 3 · weekly review screen */
q('#tabrev').click();
ok(!q('#revsec').hidden && q('#todaysec').hidden, 'review tab visible');
ok(/this week/.test(q('#wklbl').textContent), 'week label = this week');
ok(q('#wknext').hasAttribute('disabled'), 'cannot go future weeks');
ok(qa('#wkdays .wkd').length === 7, '7 day bars');
ok(qa('#rvhabs .rvrow').length === 12, '12 habit report rows');
ok(qa('#rvhabs .rvcells i').length === 84, '7 cells x 12 habits');
ok(qa('#rvareas .arow').length === 4, '4 area split rows');
ok(/pts vs last week/.test(q('#wkdelta').textContent), 'delta vs last week');
const lbl0 = q('#wklbl').textContent;
q('#wkprev').click();
ok(q('#wklbl').textContent !== lbl0 && !/this week/.test(q('#wklbl').textContent), 'prev week navigates');
ok(!q('#wknext').hasAttribute('disabled'), 'next enabled after back');
q('#wknext').click();
ok(q('#wklbl').textContent === lbl0, 'back to this week');

/* 4 · tick regression */
q('#tabtoday').click();
qa('.hcard')[0].querySelector('.ckin').click();
ok(q('.hbar').getAttribute('data-pct') === '8', 'tick → 1/12 = 8%');

/* 5 · icons + balance regression */
ok(qa('.htile svg.ic').length === 12, 'line icons intact');
q('#tabbal').click();
ok(qa('#wheel g[color]').length === 4, 'wheel icons intact');
ok(qa('#kpis .kpi').length === 3, 'KPIs intact');

/* 6 · theme/scene regression */
q('#scenebtn').click(); ok(doc.body.classList.contains('dark'), 'dark');
q('#scenebtn').click(); ok(!doc.body.classList.contains('dark'), 'light');

console.log('---');
console.log('SMOKE FAILS:', fails.length ? fails : 'none');
console.log('ERRORS:', errs.length ? errs : 'none');
process.exit(fails.length || errs.length ? 1 : 0);
