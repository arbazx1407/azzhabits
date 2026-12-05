/* Azz Habits v9 (onboarding + badges + empty states + motion) — jsdom smoke */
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
ok(qa('.bcell').length === 12, '12 badge cells rendered');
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
ok(qa('.pxhead svg').length === 2 && qa('.pxhead rect').length > 60, 'pixel headline still renders');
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
ok(qad('.thb').length === 6, 'step 3: 6 theme tiles');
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

console.log('---');
const allErrs = A.errs.concat(B.errs, C.errs, D.errs);
console.log('SMOKE FAILS:', fails.length ? fails : 'none');
console.log('ERRORS:', allErrs.length ? allErrs : 'none');
process.exit(fails.length || allErrs.length ? 1 : 0);
