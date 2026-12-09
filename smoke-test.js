/* Azz Habits v18 (tasks + sub-tasks surface, oled theme, rAF-coalesced render) — jsdom smoke */
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const html = fs.readFileSync('/home/user/Azz_Habits/index.html', 'utf8');
let fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS' : 'FAIL') + ' · ' + m); };
const H = (o) => Object.assign({ id: 'h' + Math.random().toString(36).slice(2, 7), nm: 'Test', ico: 'star', col: '#047857', type: 'yesno', goal: 0, unit: '', days: [], rem: '', arch: false, cr: Date.now(), area: 'health', pzs: [] }, o);

function mkdom(seedState) {
  const errs = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = String(e.message || e); if (/getContext|scrollTo|Not implemented/.test(m)) return; errs.push('jsdomError: ' + m); });
  vc.on('error', (...a) => errs.push('console.error: ' + a.join(' ')));
  const dom = new JSDOM(html, {
    url: 'https://arbazx1407.github.io/azzhabits/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(win) {
      try { win.localStorage.setItem('azzh_tip', '1'); } catch (e) {}
      if (seedState) {
        try { win.localStorage.setItem('azzhabits_v1', JSON.stringify(seedState)); } catch (e) { errs.push('ls seed: ' + e.message); }
      }
    }
  });
  const api = { dom, w: dom.window, doc: dom.window.document, errs, q: s => dom.window.document.querySelector(s), qa: s => [...dom.window.document.querySelectorAll(s)] };
  return api;
}

/* ================= A · returning user (seeded routine) ================= */
const A = mkdom(null);
const { q, qa, w, doc } = A;

ok(A.errs.length === 0, 'no js errors on boot: ' + A.errs.join(' | '));
ok(q('#sheet').hidden, 'onboarding does NOT auto-open for returning user');

/* motion + a11y css */
const css = A.qa('style').map(s => s.textContent).join('\n');
ok(/@keyframes popIn/.test(css) && /@keyframes badgeIn/.test(css) && /@keyframes drawTick/.test(css), 'motion keyframes present');
ok(/prefers-reduced-motion/.test(css), 'reduced-motion a11y fallback');
ok(/\.bpop/.test(css) && /\.bgrid/.test(css) && /\.pchip/.test(css), 'badge + onboarding css present');

/* badges sheet */
ok(!!q('#badgesbtn') && /Badges/.test(q('#badgesbtn').textContent), 'badges button in footer row');
q('#badgesbtn').click();
ok(!q('#sheet').hidden, 'badges sheet opens');
ok(qa('.bcell').length === 15, '15 badge cells rendered');
ok(qa('.bcell.lock').length > 0, 'locked badges shown dashed');
ok(/earned/.test(q('#shbody').textContent), 'badge stats block present');
q('#shclose').click();
ok(q('#sheet').hidden, 'badges sheet closes');

/* badge unlock on first tick */
const dueCard = qa('#habs .hcard').find(c => c.querySelector('.ckin') && !c.classList.contains('done') && !c.classList.contains('off'));
ok(!!dueCard, 'a due habit card exists to tick');
dueCard.querySelector('.ckin').click();
ok(qa('.bpop').length >= 1, 'badge pop appears after first tick');
ok(/BADGE UNLOCKED/.test(q('.bpop').textContent), 'badge pop label correct');
ok(/First Tick|First Step/.test(q('.bpop').textContent), 'real badge name in pop');
q('#badgesbtn').click();
ok(qa('.bcell.got').length >= 2, 'earned badges marked in grid');
ok(/Earned \d{4}-\d\d-\d\d/.test(q('#shbody').textContent), 'earned badge shows date');
q('#shclose').click();

/* stagger + regression on v8 features */
ok(/--d/.test(qa('#habs .hcard')[0].getAttribute('style') || ''), 'stagger delay custom prop set');
ok(qa('.pxhead svg').length === 4 && qa('.pxhead rect').length > 60, 'pixel headlines still render (4 heads)');
ok(!!q('#qclear') && !!q('#sharebtn'), 'v8 quick-clear + share still wired');
const c0 = qa('.hcard')[0].querySelector('.hnm').textContent;
qa('.hcard')[0].querySelector('.hnm').click();
q('#shdown').click();
ok(qa('.hcard')[0].querySelector('.hnm').textContent !== c0, 'reorder still works');

/* ================= B · empty list (empty states) ================= */
const B = mkdom({ habits: [], log: {}, cnt: {}, notif: {}, seeded: 1, onb: 1 });
const qb = B.q, qab = B.qa;
ok(B.errs.length === 0, 'no js errors on empty boot: ' + B.errs.join(' | '));
ok(qb('#sheet').hidden, 'onboarding not forced when already onboarded');
ok(!!qb('.esvg') && /Start your first habit/.test(qb('#habs').textContent), 'empty state: no habits (art + title)');
ok(qab('#habs [data-emp]').length === 2, 'empty state has 2 CTAs');
qb('#habs [data-emp=add]').click();
ok(qb('#fwrap').style.display === 'block', 'CTA opens the add form');
qb('#fcancel').click();
qab('.chip').find(b => /Not today/.test(b.textContent)).click();
ok(/Everything is due today|Start your first/.test(qb('#habs').textContent), 'not-today chip empty state renders');
qab('.chip').find(b => /Done today/.test(b.textContent)).click();
ok(/No ticks yet today/.test(qb('#habs').textContent), 'done chip empty state renders');
qb('#habs [data-emp=active]').click();
ok(/Start your first habit/.test(qb('#habs').textContent), 'back-to-today CTA returns to active chip');
ok(qb('#sheet').hidden, 'no sheet left open from empty-state CTAs');

/* ================= C · nothing due / archived / done ================= */
const otherDay = (new Date().getDay() + 3) % 7;
const C = mkdom({ habits: [H({ nm: 'Other day only', days: [otherDay] }), H({ nm: 'Old thing', arch: true })], log: {}, cnt: {}, notif: {}, seeded: 1, onb: 1, badges: {} });
const qc = C.q, qac = C.qa;
ok(qac('.chip').length === 4, 'four filter chips (Active / Done / Not today / Archived)');
ok(/Other day only/.test(qc('#habs').textContent), 'off-day habit visible in Active');
qac('.chip').find(b => /Not today/.test(b.textContent)).click();
ok(/Other day only/.test(qc('#habs').textContent), 'Not-today chip lists the off-day habit');
qac('.chip').find(b => /Done today/.test(b.textContent)).click();
ok(/No ticks yet today/.test(qc('#habs').textContent), 'empty state: done chip');
ok(!!qc('#habs [data-emp=active]'), 'done empty state links back to today');
qc('#habs [data-emp=active]').click();
ok(!/No ticks yet/.test(qc('#habs').textContent), 'back-to-today CTA switches chip');
qac('.chip').find(b => /Archived/.test(b.textContent)).click();
ok(qac('#habs .hcard').length === 1 && /Old thing/.test(qc('#habs').textContent), 'archived habit renders as card');
ok(C.errs.length === 0, 'no js errors in empty-state dom: ' + C.errs.join(' | '));

/* ================= D · fresh user onboarding flow ================= */
const D = mkdom({ habits: [], log: {}, cnt: {}, notif: {}, seeded: 1, onb: 0 });
const qd = D.q, qad = D.qa;
ok(D.errs.length === 0, 'no js errors on fresh boot: ' + D.errs.join(' | '));
ok(!qd('#sheet').hidden, 'onboarding auto-opens for fresh user');
ok(qad('.obdots i').length === 3 && qad('.obdots i.on').length === 1, 'step dots 1 of 3 active');
ok(!!qd('#obh1 svg rect'), 'pixel headline inside onboarding');
ok(/offline/i.test(qd('#shbody').textContent), 'step 1 explains offline/local');
ok(!!qd('#obskip'), 'skip option offered');

qd('#obnext').click();
ok(qad('.pchip').length === 8, 'step 2: 8 preset chips');
ok(qad('.pchip.on').length === 3, 'three presets pre-selected');
ok(!qd('#obnext').hasAttribute('disabled'), 'next enabled with selections');
qad('.pchip.on').slice().forEach(c => c.click());
ok(qd('#obnext').hasAttribute('disabled'), 'next disabled when nothing picked (ui-kit disabled state)');
qd('#obname').value = 'My own habit';
qd('#obname').dispatchEvent(new D.w.Event('input', { bubbles: true }));
qad('.pchip')[0].click();
ok(!qd('#obnext').hasAttribute('disabled'), 're-select re-enables next');
qd('#obnext').click();
ok(qad('.thb').length === 7, 'step 3: 7 theme tiles');
qad('.thb')[2].click();
ok(qad('.thb.on')[0].getAttribute('data-th') === 'grape', 'theme tile selectable');
ok(/grape/.test(D.doc.body.getAttribute('data-theme') || ''), 'theme preview applies live');
qd('#obfin').click();
const Sd = JSON.parse(D.w.localStorage.getItem('azzhabits_v1'));
ok(Sd.habits.length === 2, 'onboarding wrote 2 habits (1 preset + custom)');
ok(Sd.habits[1].nm === 'My own habit', 'custom habit name saved');
ok(Sd.habits[0].type === 'yesno' && Sd.habits[0].area === 'deen', 'preset keeps type + area');
ok(Sd.onb === 1, 'onboarding marked complete');
ok(!!Sd.badges && Object.keys(Sd.badges).length >= 1 && Sd.badges.first, 'First Step badge auto-awarded on setup');
ok(qd('#sheet').hidden, 'sheet closed after finish');
ok(/habits ready/.test(qd('#toast').textContent), 'finish toast shown');
ok(qad('#habs .hcard, #habs .hrow').length === 2, 'app renders the new habits');
ok(qad('.bpop').length >= 1, 'badge unlock celebration fired');
qd('#badgesbtn').click();
ok(qad('.bcell.got').length >= 1 && qad('.bcell.lock').length >= 1, 'badges sheet reflects fresh unlocks (got + locked)');

/* ================= E · v10 dashboard patterns ================= */
/* greeting + week strip + schedule (ref R2) */
ok(/Good morning|Good afternoon|Good evening|Night shift/.test(q('#greet').textContent), 'greeting line with time-of-day');
ok(q('#greet').querySelector('b') !== null, 'greeting has emphasized motto');
ok(qa('#wkstrip .wsd').length === 7, 'week strip has 7 day buttons');
ok(qa('#wkstrip .wsd.tdy').length === 1, 'today outlined in week strip');
ok(qa('#wkstrip .wsd.on').length === 1, 'one selected day in week strip');
ok(qa('#schedrows .schrow').length >= 10, 'today schedule lists due habits');
ok(qa('#schedrows .ck, #schedrows .cntwrap').length === qa('#schedrows .schrow').length, 'every today row is interactive');
const todayRows = qa('#schedrows .schrow').length;
const pastBtn = qa('#wkstrip .wsd').find(b => !b.classList.contains('tdy') && b.getAttribute('data-dsw') < new Date().toISOString().slice(0, 10));
ok(!!pastBtn, 'a past day button exists');
const pastDs = pastBtn.getAttribute('data-dsw');
pastBtn.click();
ok(qa('#wkstrip .wsd.on')[0].getAttribute('data-dsw') === pastDs, 'past day becomes selected');
ok(qa('#schedrows .sst').length === todayRows || qa('#schedrows .sst').length >= 1, 'past day rows show status pills');
ok(/MISSED|DONE|DUE/.test(q('#schedrows').textContent), 'status pill text present');
ok(qa('#schedrows .ck').length === 0, 'past day rows are read-only');
qa('#wkstrip .wsd.tdy')[0].click();
ok(qa('#schedrows .ck, #schedrows .cntwrap').length >= 1, 'back to today restores controls');

/* review: bento + donut + status pills (ref R1) */
q('#tabrev').click();
ok(qa('#bento .bnc').length === 3, 'three solid KPI bento cards');
ok(/\d+\/\d+ checks/.test(q('#bento').textContent), 'bento shows value with denominator');
ok(qa('#donutsvg circle').length >= 2, 'donut ring with segments');
ok(/%/.test(q('#donutc').textContent), 'donut center percent');
ok(qa('#dstats .dstat').length === 4, 'four stats under donut (due/done/missed/paused)');
ok(qa('#rvhabs .rvrow .stpill').length === qa('#rvhabs .rvrow').length, 'every report row has status pill');
ok(qa('#rvhabs .rvrow .ppillbar').length === qa('#rvhabs .rvrow').length, 'every report row has progress pill bar');
ok(/BEHIND|REST|STEADY|ON TRACK|PAUSED/.test(q('#rvhabs').textContent), 'status pill labels present');

/* balance: flagged area cards (ref R3 + R5) */
q('#tabbal').click();
ok(qa('#arearows .areagrid .acard').length === 4, 'area cards for seeded areas');
ok(qa('#arearows .aflag').map(f => f.textContent).join(',') === '01,02,03,04', 'corner number flags 01-04');
ok(qa('#arearows .acic').length === 4, 'circular icon tiles on area cards');
ok(/strength/.test(q('#arearows').textContent), 'area card captions carry strength');

/* v11 deep-pass: meta row, sparkline, category panels, circular badges */
ok(/Day \d+/.test(q('#gmeta').textContent) && /habits/.test(q('#gmeta').textContent) && /strength/.test(q('#gmeta').textContent) && /on fire/.test(q('#gmeta').textContent), 'greeting meta row (day/habits/strength/fire)');
ok(q('#bento .bspark polyline') !== null, 'bento card carries 7-day sparkline');
ok(qa('#bento .bspark polyline')[0].getAttribute('points').split(' ').length === 7, 'sparkline has 7 points');
ok(/pts vs last wk/.test(q('#bento .bdelta').textContent), 'delta chip vs last week');
ok(qa('#rvareas .cpanels .cpanel').length === 4, 'area category panels (R4) render');
ok(qa('#rvareas .cph .cn').map(n => n.textContent).join(',') === '01,02,03,04', 'panel number circles 01-04');
ok(qa('#rvareas .cpl').length === 12, 'monospace habit rows across panels');
ok(/% week/.test(q('#rvareas .cpf').textContent), 'panel footer captions');
ok(css.includes('.bcell .bi{border-radius:999px}'), 'badge tiles circular (R5)');

/* streak roadmap stepper (ref R4) */
q('#tabtoday').click();
qa('#habs .hcard')[0].querySelector('.hnm').click();
ok(qa('#shbody .rmstep').length === 6, 'roadmap has 6 milestone nodes');
ok(qa('#shbody .rmlink').length === 5, 'dashed connectors between nodes');
ok(qa('#shbody .rmstep.cur').length === 1, 'current milestone highlighted');
ok(qa('#shbody .rmstep.hit').length === 0, 'no milestones hit at streak 0');
q('#shclose').click();

/* ================= F · roadmap with a live 5-day streak ================= */
const log5 = {};
for (let i = 0; i < 5; i++) {
  const d = new Date(); d.setDate(d.getDate() - i);
  log5[d.toISOString().slice(0, 10)] = { s1: 1 };
}
const E2 = mkdom({ habits: [H({ id: 's1', nm: 'Streaky', rem: '08:00' })], log: log5, cnt: {}, notif: {}, seeded: 1, onb: 1, badges: {} });
const qe = E2.q, qae = E2.qa;
ok(E2.errs.length === 0, 'no js errors on streak dom: ' + E2.errs.join(' | '));
qae('#habs .hcard')[0].querySelector('.hnm').click();
ok(qae('#shbody .rmstep.hit').length === 2, 'D1 + 3D hit at 5-day streak');
ok(/7D/.test(qae('#shbody .rmstep.cur')[0].textContent), '7D is the current target');
qe('#shclose').click();
ok(qe('#sheet').hidden, 'streak sheet closes cleanly');

/* ================= G · v12 R1/R2 applicable patterns ================= */
/* search (R1+R2 search pill) */
q('#searchbtn').click();
ok(!q('#srow').hidden, 'search row opens from header');
q('#sin').value = 'fajr';
q('#sin').dispatchEvent(new w.Event('input', { bubbles: true }));
ok(qa('#habs .hcard').length === 1 && /Fajr/.test(q('#habs').textContent), 'search filters today list');
ok(/Search "fajr"/.test(q('#seclbl').textContent), 'section label shows search term');
ok(qa('#schedrows .schrow').length === 1, 'schedule filtered by search too');
q('#sin').value = 'zzzz';
q('#sin').dispatchEvent(new w.Event('input', { bubbles: true }));
ok(/No matches for/.test(q('#habs').textContent), 'search empty state with clear CTA');
q('#habs [data-emp=clr]').click();
ok(qa('#habs .hcard').length >= 10 && q('#sin').value === '', 'clear search restores list');
q('#sclear').click();

/* priority pills (R1 Important column) */
q('#addbtn').click();
ok(qa('#fpri button').length === 3, 'priority segmented control in form');
q('#fpri [data-pri=high]').click();
ok(q('#fpri [data-pri=high]').classList.contains('on'), 'priority selection toggles');
q('#hform [name=nm]').value = 'Urgent thing';
q('#hform').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
ok(/HIGH/.test(q('#habs').textContent), 'HIGH pill on new habit card');
q('#tabrev').click();
ok(qa('#rvhabs .stpill').some(p => p.textContent === 'HIGH'), 'report row carries HIGH pill');

/* review area filter pill (R1 donut corner "All ▾") */
ok(!!q('#rvfilt'), 'filter pill on overall progress card');
q('#rvfilt').click();
ok(!q('#rvpop').hidden && qa('#rvpop .rp').length === 8, 'filter pop lists All + 7 areas');
q('#rvpop [data-rv=deen]').click();
ok(q('#rvfilt').textContent === 'Deen', 'pill label reflects selection');
ok(qa('#rvhabs .rvrow').length === 4, 'report filtered to deen habits');
ok(qa('#rvareas .cpanel').length === 1, 'panels filtered to one area');
q('#rvfilt').click();
q('#rvpop [data-rv=all]').click();
ok(qa('#rvhabs .rvrow').length >= 10, 'filter back to All');
ok(qa('#bento .bspark polyline').length === 3, 'all three bento cards carry waves (R2)');

/* bell badge (R1 bell) */
const pendTxt = q('#belln').textContent;
ok(/^\d+$/.test(pendTxt) && parseInt(pendTxt, 10) > 0, 'bell badge shows pending count');
q('#bellbtn').click();
ok(!q('#todaysec').hidden, 'bell jumps to today');
ok(q('#schedcard').classList.contains('flash'), 'schedule card flashes on bell tap');

/* desktop rail (R2 sidebar) */
ok(qa('#rail .rb').length === 7, 'rail has 7 buttons');
ok(qa('#rail .rb svg').length === 7, 'rail buttons carry icons');
q('#rail [data-ract=balance]').click();
ok(!q('#balsec').hidden && q('#rail [data-ract=balance]').classList.contains('on'), 'rail switches tabs + active state');
q('#rail [data-ract=today]').click();

/* css presence */
ok(css.includes('@media (min-width:900px)') && css.includes('.rail{display:flex'), 'desktop rail media query');
ok(/\.schrow\{background:color-mix/.test(css.replace(/\n/g, '')), 'schedule rows tinted by area (R2 time bars)');
ok(/flashCard/.test(css), 'flash keyframes present');

/* ================= H · v13 background system ================= */
ok(!!q('#bgpat'), 'pattern layer present');
ok(qa('#bgfx .fx').length === 6 && qa('#bgfx .fx svg').length === 6, 'six floating deco shapes with svg art');
ok(/body\[data-theme=bubble\] #bgpat/.test(css) && /body\[data-theme=grape\] #bgpat/.test(css) && /body\[data-theme=paper\] #bgpat/.test(css), 'per-theme pattern variants');
ok(/body\.dark #bgpat\{background-image:radial-gradient\(rgba\(255,255,255/.test(css), 'dark mode starfield pattern');
ok(/@keyframes blobBreath/.test(css) && /body::before\{animation:blobBreath/.test(css), 'color blobs breathe');
ok(/@keyframes fxFloat/.test(css), 'deco float keyframes');
ok(/prefers-reduced-motion/.test(css), 'reduced-motion still kills bg motion');
/* ================= I · v14 reforms + font + bg life ================= */
ok(qa('#px3 svg rect').length > 40 && qa('#px4 svg rect').length > 40, 'pixel arcade heads on review + balance');
ok(/:focus-visible\{outline:3px/.test(css), 'global focus-visible reform');
ok(/tabular-nums/.test(css) && /--fm:ui-monospace/.test(css), 'tabular nums + mono digit stack');
ok(/body\[data-fs="l"\]\{zoom:1.09\}/.test(css) && /body\.no-motion /.test(css), 'text-size + motion prefs css');
ok(/@keyframes patDrift/.test(css) && /@keyframes twinkle/.test(css), 'pattern drift + star twinkle');
ok(/body\[data-tab="review"\]::before/.test(css), 'per-tab blob mood swap');
ok(q('#aura') !== null && q('#aura').style.opacity !== '', 'progress aura reacts to day completion');
ok(doc.body.getAttribute('data-tab') === 'today', 'body carries active tab for bg mood');

/* settings sheet */
q('#setbtn').click();
ok(!!q('#stfresh') && !!q('#stwipe'), 'settings shows the DATA zone buttons');
ok(!q('#sheet').hidden && qa('#shbody .seg').length === 4, 'settings sheet with 4 preference segs');
q('#stsnd [data-v="0"]').click();
ok(JSON.parse(w.localStorage.getItem('azzhabits_v1')).snd === 0, 'sound pref persists off');
q('#stfs [data-v="l"]').click();
ok(doc.body.getAttribute('data-fs') === 'l', 'large text applies zoom');
q('#stmo [data-v="1"]').click();
ok(doc.body.classList.contains('no-motion'), 'motion-off class applied');
q('#stmo [data-v="0"]').click();
q('#stfs [data-v="m"]').click();
q('#stsnd [data-v="1"]').click();
ok(!doc.body.classList.contains('no-motion') && doc.body.getAttribute('data-fs') === 'm', 'prefs restore cleanly');
ok(/Desktop keys/.test(q('#shbody').textContent), 'shortcut help listed in settings');
q('#shclose').click();

/* keyboard shortcuts */
doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: '2', bubbles: true }));
ok(!q('#revsec').hidden && doc.body.getAttribute('data-tab') === 'review', 'key 2 switches to review');
doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: '1', bubbles: true }));
ok(!q('#todaysec').hidden, 'key 1 back to today');
doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: '/', bubbles: true }));
ok(!q('#srow').hidden && doc.activeElement === q('#sin'), 'slash opens + focuses search');
q('#sin').value = '';
q('#sin').dispatchEvent(new w.Event('input', { bubbles: true }));
doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: '2', bubbles: true }));
q('#sin').dispatchEvent(new w.KeyboardEvent('keydown', { key: '3', bubbles: true }));
ok(!q('#revsec').hidden && q('#balsec').hidden, 'keys ignored while typing in inputs');
doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: '1', bubbles: true }));
q('#sclear').click();

/* ================= J · v15 charts + widgets ================= */
q('#tabrev').click();
ok(q('#linechart svg polyline') !== null && q('#linechart defs linearGradient') !== null, 'line chart w/ gradient area fill');
ok(qa('#linechart circle.lcnode').length === 7, '7 node dots at 7d range');
q('#lrseg [data-lr="30"]').click();
ok(qa('#linechart circle.lcnode').length === 30, 'range toggle rebuilds 30 nodes');
ok(q('#lrseg [data-lr="30"]').classList.contains('on'), 'range pill active state');
q('#lrseg [data-lr="7"]').click();
ok(qa('#barschart .cb').length === 6, 'six week capsule bars');
ok(qa('#barschart .cb.hatch').length === 1, 'current week hatched');
ok(q('#barschart .cbavg') !== null, 'dashed average line');
ok(/Week resets in/.test(q('#dtiles').textContent) && qa('#dtiles .dtile').length >= 1, 'countdown digit tiles');
q('#tabtoday').click();
ok(qa('#wkstrip .wsd b').length === 7 && qa('#wkstrip .wsd i').length === 7, 'week chips: circle dates + completion dots');
ok(/GOAL!/.test(q('#stickgoal').textContent) && /\d+\/\d+ today/.test(q('#goaltxt').textContent), 'folded goal sticker live');
ok(/DONE/.test(q('#burstown').textContent) && q('.stick.burst polygon') !== null, 'starburst sticker with count');
ok(qa('#lcdclock svg rect').length >= 10, 'LCD 7-seg clock rendered');
ok(qa('.footrow .fbtn i').length === 6 && qa('.footrow .fbtn span').length === 6, 'squircle icon buttons in footer');
ok(/\.seg\{border-radius:999px/.test(css) && /\.seg button\.on\{background:var\(--line2\)/.test(css), 'pill segmented control restyle');
ok(/\.dock\{background:var\(--acc\)/.test(css), 'dock pill tinted like ref');
ok(/\.pxhead\{background:color-mix/.test(css) && /body\[data-tab="review"\] \.pxhead/.test(css), 'tinted pixel-head bands per tab');

/* ================= K · v16 brand wave (logo + icons + manifest + sw) ================= */
const OB = mkdom({ habits: [], seeded: 1 });
{
  const onb = OB.doc.querySelector('.oblogo');
  ok(!!onb, 'onboarding shows brand logo hero');
  ok(onb && /assets\/logo-azzx1427\.png$/.test(onb.getAttribute('src')||''), 'oblogo src = assets/logo-azzx1427.png');
  ok(/\.oblogo\{display:block;width:92px;height:92px/.test(html), 'oblogo css squircle 92px');
  const sw = fs.readFileSync('/home/user/Azz_Habits/sw.js','utf8');
  ok(/azzhabits-v18/.test(sw), 'service worker cache = azzhabits-v18');
  const mf = fs.readFileSync('/home/user/Azz_Habits/manifest.webmanifest','utf8');
  ok(/"theme_color": "#f59e0b"/.test(mf), 'manifest theme_color = brand amber');
  ['icon-32.png','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png','assets/logo-azzx1427.png'].forEach(f=>{
    ok(fs.existsSync('/home/user/Azz_Habits/'+f) && fs.statSync('/home/user/Azz_Habits/'+f).size>400, 'brand asset present: '+f);
  });
  ok(/<link rel="icon" href="icon-192.png">/.test(html), 'favicon wired to icon-192');
}

w.dispatchEvent(new w.Event('scroll'));
setTimeout(() => {
  ok(/translateY/.test(q('#bgfx').style.transform || ''), 'parallax transform applied on scroll');
  console.log('---');
  const allErrs = A.errs.concat(B.errs, C.errs, D.errs, E2.errs, OB.errs);
  console.log('SMOKE FAILS:', fails.length ? fails : 'none');
  console.log('ERRORS:', allErrs.length ? allErrs : 'none');
  process.exitCode = fails.length || allErrs.length ? 1 : 0;
}, 150);

/* ================= R · reset wave ================= */
const seedState = {
  habits: [H({ id: 'h1', nm: 'Fajr', days: ['2026-01-01', '2026-01-02'] }),
           H({ id: 'h2', nm: 'Water', type: 'count', goal: 8, days: [] })],
  log: { '2026-01-01': { h1: 1 } }, cnt: { '2026-01-02': { h2: 3 } },
  notif: {}, badges: { streak3: '2026-01-03' }, snz: { k: '05:00' }, seeded: 1
};

const R1 = mkdom(seedState);
R1.w.confirm = () => true;
R1.q('#setbtn').click();
R1.q('#stfresh').click();
const after = JSON.parse(R1.w.localStorage.getItem('azzhabits_v1'));
ok(after.habits.length === 2, 'fresh start keeps the habit list');
ok(after.habits.every(h => h.days.length === 0 && (h.pzs || []).length === 0), 'fresh start clears every check-in');
ok(Object.keys(after.log).length === 0 && Object.keys(after.cnt).length === 0, 'fresh start clears log + counts');
ok(!after.badges.streak3 && Object.keys(after.snz || {}).length === 0, 'fresh start clears old badges + snoozes (baseline badges may re-earn)');
ok(after.habits[0].cr > Date.now() - 60000, 'habit stamps reset to today');

const R2 = mkdom(seedState);
R2.w.confirm = () => false;
R2.q('#setbtn').click();
R2.q('#stfresh').click();
const kept = JSON.parse(R2.w.localStorage.getItem('azzhabits_v1'));
ok(kept.habits[0].days.length === 2 && Object.keys(kept.log).length === 1, 'cancelling leaves history untouched');

const R3 = mkdom(seedState);
R3.w.confirm = () => true;
R3.q('#setbtn').click();
try { R3.q('#stwipe').click(); } catch (e) { /* jsdom has no navigation for reload */ }
ok(R3.w.localStorage.getItem('azzhabits_v1') === null, 'erase-all removes the stored state');


(async () => {
/* ================= T · v18 tasks & sub-tasks ================= */
const pad2 = n => String(n).padStart(2, "0");
const NOW = new Date();
const TODAY = NOW.getFullYear() + "-" + pad2(NOW.getMonth() + 1) + "-" + pad2(NOW.getDate());
const tseed = {
  habits: [H({ id: 'h1', nm: 'Fajr', days: [] })],
  log: {}, cnt: {}, notif: {}, badges: {}, seeded: 1,
  tasks: [{ id: 't1', ti: 'Physics chapter 4', note: 'prep for test', area: 'study', pri: 'high',
            due: TODAY, done: '', cr: 1,
            subs: [{ id: 's1', t: 'Read pages 1-10', d: false }, { id: 's2', t: 'Make notes', d: true }] }],
  tdone: 0, sdone: 0
};
const T = mkdom(tseed);
const tq = s2 => T.q(s2), tqa = s2 => T.qa(s2);
if (T.doc.readyState !== 'complete') await new Promise(r => T.w.addEventListener('load', r));
await new Promise(r => setTimeout(r, 250));
T.w.confirm = () => true;

tq('#tabtsk').click();
await new Promise(r => setTimeout(r, 120));
ok(T.doc.body.getAttribute('data-tab') === 'tasks', 'tasks tab activates');
ok(tqa('#tskwrap .tcard').length === 1, 'task card renders');
ok(/Physics chapter 4/.test(tq('#tskwrap').textContent), 'task title shown');
ok(/1\/2 subs/.test(tq('#tskwrap').textContent), 'sub-task progress chip 1/2');
ok(tq('#taskn').hidden === false && tq('#taskn').textContent === '1', 'tab badge shows due-today count');

tq('#tskwrap [data-tact="exp"]').click();
await new Promise(r => setTimeout(r, 60));
ok(tq('#ts_t1').hidden === false, 'sub-task panel expands');
ok(tqa('#ts_t1 .srow').length === 2, 'two sub-tasks listed');

tq('#ts_t1 .srow[data-sid="s1"] .sck').click();
await new Promise(r => setTimeout(r, 80));
let st = JSON.parse(T.w.localStorage.getItem('azzhabits_v1'));
ok(st.tasks[0].subs[0].d === true, 'sub-task ticks on');
ok(st.sdone === 1, 'sub-task counter increments');

const si = tq('#si_t1');
si.value = 'Solve mock paper';
si.dispatchEvent(new T.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
await new Promise(r => setTimeout(r, 80));
st = JSON.parse(T.w.localStorage.getItem('azzhabits_v1'));
ok(st.tasks[0].subs.length === 3 && st.tasks[0].subs[2].t === 'Solve mock paper', 'Enter adds a sub-task');

tq('#tskwrap .tchk').click();
await new Promise(r => setTimeout(r, 80));
st = JSON.parse(T.w.localStorage.getItem('azzhabits_v1'));
ok(st.tasks[0].done === TODAY, 'task completes with today stamp');
ok(st.tdone === 1, 'task completion counter increments');
ok(st.badges && st.badges.task1, 'Task Rookie badge earned');

tq('#tskadd').click();
await new Promise(r => setTimeout(r, 60));
ok(T.q('#sheet').hidden === false, 'new-task sheet opens');
T.q('#tk_ti').value = 'Chemistry revision';
T.q('#tk_newsub').value = 'step one';
T.q('#tk_addsub').click();
T.q('#tk_save').click();
await new Promise(r => setTimeout(r, 80));
st = JSON.parse(T.w.localStorage.getItem('azzhabits_v1'));
ok(st.tasks.length === 2, 'task saved from sheet');
const nt = st.tasks.filter(x => x.ti === 'Chemistry revision')[0];
ok(nt && nt.subs.length === 1 && nt.subs[0].t === 'step one', 'sheet sub-task persisted');
ok(T.q('#sheet').hidden === true, 'sheet closes after save');

const openId = st.tasks.filter(x => !x.done)[0].id;
tq('#ts_' + openId + ' [data-tact="del"]').click();
await new Promise(r => setTimeout(r, 80));
st = JSON.parse(T.w.localStorage.getItem('azzhabits_v1'));
ok(st.tasks.length === 1, 'delete removes the task (confirm stubbed true)');

T.doc.body.dispatchEvent(new T.w.KeyboardEvent('keydown', { key: '1', bubbles: true }));
await new Promise(r => setTimeout(r, 40));
ok(T.doc.body.getAttribute('data-tab') === 'today', 'key 1 returns to today');
T.doc.body.dispatchEvent(new T.w.KeyboardEvent('keydown', { key: '4', bubbles: true }));
await new Promise(r => setTimeout(r, 40));
ok(T.doc.body.getAttribute('data-tab') === 'tasks', 'key 4 jumps to tasks');

const cssAll = tqa('style').map(x => x.textContent).join('\n');
ok(/body\[data-theme=oled\]/.test(cssAll), 'OLED true-night theme present');
ok(/content-visibility:auto/.test(cssAll), 'content-visibility perf hint on cards');
ok(/#tsksec/.test(cssAll) && /\.tsubs/.test(cssAll), 'tasks surface css present');

console.log('---');
console.log('HABITS18 FAILS:', fails.length ? fails : 'none');
if (fails.length) process.exitCode = 1;
  console.log('T-ERRS:', T.errs.length ? T.errs : 'none');
})().catch(e => { console.log('T-SECTION ERROR:', e && e.stack || e); process.exitCode = 1; }).finally(() => process.exit(process.exitCode || 0));
