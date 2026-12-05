/* Azz Habits v3 (neo-brutal) — jsdom smoke suite */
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

/* 1 · brutal boot */
ok(doc.body.getAttribute('data-theme') === 'citrus', 'default brutal colorway citrus');
ok(/Build habits\./.test(q('.bhead').textContent), 'brutal headline present');
ok(q('#habs .empty'), 'empty state on first boot');
ok(q('.hbar').getAttribute('data-pct') === '0', 'progress bar 0');
ok(q('#qadd') && q('#qbtn'), 'quick-add bar + yellow plus');

/* 2 · quick add */
q('#qadd').value = 'Quran 4 pages';
q('#qbtn').click();
ok(qa('.hcard').length === 1, 'quick add creates folder card');
ok(q('.hcard .htab'), 'card has folder tab');
ok(q('.hcard .newbad'), 'NEW badge on fresh habit');
ok(qa('.hcard .hmini rect').length >= 80, 'mini heatmap inside card');

/* 3 · check-in */
q('.hcard .ckin').click();
ok(q('.hcard .ckin').classList.contains('on'), 'check-in pill on');
ok(q('.hbar').getAttribute('data-pct') === '100', 'progress bar 100%');

/* 4 · full form: count habit */
q('#addbtn').click();
ok(q('#fwrap').style.display === 'block', 'full form opens');
ok(qa('#farea .achip').length === 7, '7 life-area chips');
const f = q('#hform');
f.querySelector('[name=nm]').value = 'Water 8 glasses';
f.querySelector('[name=emo]').value = '💧';
f.querySelector('[name=unit]').value = 'glasses';
q('#ftype [data-ty=count]').click();
ok(!q('#fgoalrow').hidden, 'goal row for count type');
f.querySelector('[name=goal]').value = '8';
q('#fdays [data-day="1"]').click(); q('#fdays [data-day="3"]').click();
q('#farea [data-area=deen]').click();
f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
ok(qa('.hcard').length === 2, '2 folder cards');
const cc = qa('.hcard').find(c => c.querySelector('.cntwrap'));
ok(cc, 'count card has stepper');
ok(/2×\/wk/.test(cc.textContent), 'schedule label 2×/wk');
for (let i = 0; i < 8; i++) cc.querySelector('[data-act=plus]').click();
ok(qa('.hcard').find(c => c.querySelector('.cntwrap')).querySelector('.cn').textContent.trim() === '8/8 glasses', 'count reaches 8/8 glasses');

/* 5 · rows view */
q('#viewbtn').click();
ok(qa('.hrow').length === 2, 'rows view: 2 brutal rows');
ok(q('.hrow .ck'), 'row check button');
q('#viewbtn').click();

/* 6 · sheet */
qa('.hcard')[0].querySelector('.hnm').click();
ok(!q('#sheet').hidden, 'sheet opens');
ok(qa('#shbody .shs').length === 4, '4 stat tiles');
ok(/Area: 💪 Health/.test(q('#shbody').textContent), 'area line in sheet');
ok(qa('#shbody .hm i').length > 300, '365-day heatmap');
ok(qa('#shbody .dw').length === 7, '7 weekday bars');
q('#shclose').click();
ok(q('#sheet').hidden, 'sheet closes');

/* 7 · balance */
q('#tabbal').click();
ok(!q('#balsec').hidden && q('#todaysec').hidden, 'balance tab visible');
ok(qa('#wheel path.sec').length === 7, 'wheel 7 sectors');
ok(qa('#wheel text').length >= 2, 'area emojis on wheel');
ok(/^\d\.\d$/.test(q('#wcenter').getAttribute('data-score')), 'balance score x.x');
ok(qa('#gauges .gauge').length === 3, '3 gauges');
ok(qa('#gauges .dm').length === 3, 'dot-matrix digits');
ok(qa('#arearows .arow').length === 2, '2 area rows');

/* 8 · scene toggle */
q('#scenebtn').click();
ok(doc.body.classList.contains('dark'), 'scene → dark (ink brutal)');
q('#scenebtn').click();
ok(!doc.body.classList.contains('dark'), 'scene → light');

/* 9 · colorways */
q('#themebtn').click();
ok(qa('#tpop .trow').length === 6, '6 brutal colorways');
q('#tpop [data-th=grape]').click();
ok(doc.body.getAttribute('data-theme') === 'grape', 'grape applies');
q('#tpop [data-th=mint]').click();
ok(doc.body.getAttribute('data-theme') === 'mint', 'mint applies');
q('#tpop [data-th=citrus]').click();
ok(doc.body.getAttribute('data-theme') === 'citrus', 'back to citrus');

/* 10 · back home */
q('#tabtoday').click();
ok(!q('#todaysec').hidden, 'today tab restored');

console.log('---');
console.log('SMOKE FAILS:', fails.length ? fails : 'none');
console.log('ERRORS:', errs.length ? errs : 'none');
process.exit(fails.length || errs.length ? 1 : 0);
