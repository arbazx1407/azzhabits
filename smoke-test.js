/* Azz Habits v8 (ui-kit + pixel heads + share + reorder + snooze) — jsdom smoke */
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

/* 1 · pixel arcade headline */
ok(qa('.pxhead svg').length === 2, 'two pixel headline svgs');
ok(qa('.pxhead rect').length > 60, 'pixel blocks rendered');
ok(q('#px1').getAttribute('aria-label') === 'Build habits', 'a11y label on pixel head');

/* 2 · quick-add clear button */
q('#qadd').value = 'test';
q('#qadd').dispatchEvent(new w.Event('input', { bubbles: true }));
ok(!q('#qclear').hidden, 'clear button appears with text');
q('#qclear').click();
ok(q('#qadd').value === '' && q('#qclear').hidden, 'clear empties + hides');

/* 3 · form validation errors (ui-kit error state) */
q('#addbtn').click();
q('#hform').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
ok(!q('#fnmerr').hidden, 'name error shows on empty submit');
ok(q('#hform [name=nm]').classList.contains('err'), 'input gets err style');
q('#ftype [data-ty=count]').click();
q('#hform [name=nm]').value = 'Water';
q('#hform').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
ok(!q('#fgoalerr').hidden, 'goal error for count w/o target');
q('#hform [name=goal]').value = '8';
q('#hform').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
ok(q('#fnmerr').hidden && q('#fgoalerr').hidden, 'errors clear on valid submit');
ok(qa('.hcard').length === 13, '13th habit added');

/* 4 · reorder via sheet arrows */
const first0 = qa('.hcard')[0].querySelector('.hnm').textContent;
const second0 = qa('.hcard')[1].querySelector('.hnm').textContent;
qa('.hcard')[0].querySelector('.hnm').click();
q('#shdown').click();
ok(qa('.hcard')[0].querySelector('.hnm').textContent === second0, 'move down reorders');
qa('.hcard')[1].querySelector('.hnm').click();
q('#shup').click();
ok(qa('.hcard')[0].querySelector('.hnm').textContent === first0, 'move up restores');

/* 5 · share card (jsdom: graceful toast) */
q('#sharebtn').click();
ok(q('#toast').classList.contains('on'), 'share gives feedback toast in unsupported env');

/* 6 · dock tint + freeze + review regression */
ok(q('#tabtoday').classList.contains('on'), 'today tab active tint class');
qa('.hcard')[0].querySelector('.hnm').click();
ok(/Freeze|Resume/.test(q('#shpause').textContent), 'freeze button present');
q('#shclose').click();
q('#tabrev').click();
ok(qa('#wkdays .wkd').length === 7 && qa('#rvhabs .rvrow').length === 13, 'review renders 13 rows');
q('#tabbal').click();
ok(qa('#kpis .kpi').length === 3, 'KPIs ok');

/* 7 · icons + theme regression */
q('#tabtoday').click();
ok(qa('.htile svg.ic').length === 13, 'line icons intact');
q('#scenebtn').click(); ok(doc.body.classList.contains('dark'), 'dark');
q('#scenebtn').click(); ok(!doc.body.classList.contains('dark'), 'light');

console.log('---');
console.log('SMOKE FAILS:', fails.length ? fails : 'none');
console.log('ERRORS:', errs.length ? errs : 'none');
process.exit(fails.length || errs.length ? 1 : 0);
