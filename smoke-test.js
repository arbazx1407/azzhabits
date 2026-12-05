/* Azz Habits v2 — jsdom smoke suite */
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

/* 1 · empty boot */
ok(q('#habs .empty'), 'empty state on first boot');
ok(qa('#heroring line').length === 40, 'hero tick-ring has 40 ticks');
ok(q('#ringbox').getAttribute('data-pct') === '0', 'hero pct 0');
ok(qa('#gauges .gauge').length === 0 || q('#balsec').hidden, 'balance hidden at boot');

/* 2 · add yes/no habit (area: deen) */
q('#addbtn').click();
ok(q('#fwrap').style.display === 'block', 'form opens');
ok(qa('#farea .achip').length === 7, '7 life-area chips');
const f = q('#hform');
f.querySelector('[name=nm]').value = 'Quran 4 pages';
f.querySelector('[name=emo]').value = '📖';
q('#farea [data-area=deen]').click();
f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
ok(qa('.hcard').length === 1, 'cards view: 1 habit card');
ok(qa('.hcard .hmini rect').length >= 80, 'mini heatmap inside card (>=80 cells)');
ok(q('.hcard').getAttribute('data-hid'), 'card carries habit id');

/* 3 · rows view + tick */
q('#viewbtn').click();
ok(qa('.hrow').length === 1, 'rows view: 1 calm row');
q('.hrow .ck').click();
ok(q('.hrow .ck').classList.contains('on'), 'tick turns on');
ok(/🔥 1/.test(q('.hrow .mt').textContent), 'streak flame shows 1');
ok(q('#ringbox').getAttribute('data-pct') === '100', 'hero ring 100% after tick');
q('#viewbtn').click();
ok(qa('.hcard').length === 1, 'back to cards view');
ok(q('.hcard .ckin').classList.contains('on'), 'check-in pill shows Done');

/* 4 · count habit with weekday schedule */
q('#addbtn').click();
const f2 = q('#hform');
f2.querySelector('[name=nm]').value = 'Water 8 glasses';
f2.querySelector('[name=emo]').value = '💧';
f2.querySelector('[name=unit]').value = 'glasses';
q('#ftype [data-ty=count]').click();
ok(!q('#fgoalrow').hidden, 'goal row appears for count type');
f2.querySelector('[name=goal]').value = '8';
q('#fdays [data-day="1"]').click(); q('#fdays [data-day="3"]').click();
f2.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
ok(qa('.hcard').length === 2, '2 habit cards');
const cc = qa('.hcard').find(c => c.querySelector('.cntwrap'));
ok(cc, 'count card has stepper');
ok(/2×\/wk/.test(cc.closest('.hcard').textContent), 'schedule label 2×/wk');
for (let i = 0; i < 8; i++) cc.querySelector('[data-act=plus]').click();
ok(qa('.hcard').find(c => c.querySelector('.cntwrap')).querySelector('.cn').textContent.trim() === '8/8 glasses', 'count reaches 8/8 glasses');

/* 5 · detail sheet */
qa('.hcard')[0].querySelector('.hnm').click();
ok(!q('#sheet').hidden, 'sheet opens');
ok(qa('#shbody .shs').length === 4, '4 stat tiles');
ok(/Area: 🕌 Deen/.test(q('#shbody').textContent), 'area shown in sheet');
ok(qa('#shbody .hm i').length > 300, '365-day heatmap cells');
ok(qa('#shbody .dw').length === 7, '7 weekday bars');
q('#shclose').click();
ok(q('#sheet').hidden, 'sheet closes');

/* 6 · balance tab: wheel + gauges + area rows */
q('#tabbal').click();
ok(!q('#balsec').hidden && q('#todaysec').hidden, 'balance tab visible');
ok(qa('#wheel path.sec').length === 7, 'wheel has 7 sectors');
ok(qa('#wheel text').length >= 2, 'area emojis on wheel');
ok(/^\d\.\d$/.test(q('#wcenter').getAttribute('data-score')), 'center balance score x.x');
ok(qa('#gauges .gauge').length === 3, '3 glow gauges');
ok(qa('#gauges .dm').length === 3, 'dot-matrix digits in gauges');
ok(qa('#arearows .arow').length === 2, '2 area rows (deen + health)');
ok(/strength/.test(q('#arearows').textContent), 'area rows show strength + trend');

/* 7 · scene toggle (day/night) */
q('#scenebtn').click();
ok(doc.body.classList.contains('dark'), 'scene toggle → dark');
q('#scenebtn').click();
ok(!doc.body.classList.contains('dark'), 'scene toggle → light');

/* 8 · themes incl. new pastel + brutal */
q('#themebtn').click();
ok(qa('#tpop .trow').length === 6, '6 themes in palette popover');
q('#tpop [data-th=brutal]').click();
ok(doc.body.getAttribute('data-theme') === 'brutal', 'brutal theme applies');
q('#tpop [data-th=pastel]').click();
ok(doc.body.getAttribute('data-theme') === 'pastel', 'pastel theme applies');
q('#tpop [data-th=emerald]').click();
ok(!doc.body.getAttribute('data-theme'), 'back to emerald');

/* 9 · back to today */
q('#tabtoday').click();
ok(!q('#todaysec').hidden, 'today tab restored');

console.log('---');
console.log('SMOKE FAILS:', fails.length ? fails : 'none');
console.log('ERRORS:', errs.length ? errs : 'none');
process.exit(fails.length || errs.length ? 1 : 0);
