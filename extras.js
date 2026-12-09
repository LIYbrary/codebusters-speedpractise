/* Codebusters app extras (added after the Google Play closed-test feedback, Dec 2026).
   make_app.py copies this file to app/extras.js and loads it after the main page script.
   - First-launch walkthrough, with "Take the tour" and Tips & tricks in Settings
   - Android Back on the home screen asks "Exit the app?" (app only; can be turned off in Settings)
   - Rate on Google Play (app only) and Send feedback buttons in Settings
   - Move progress to another device: save / load a backup file */
(() => {
  const $ = id => document.getElementById(id);
  const PKG = 'io.github.liybrary.codebusters';
  const STORE = 'https://play.google.com/store/apps/details?id=' + PKG;
  const FEEDBACK = 'https://github.com/LIYbrary/codebusters-speedpractise/issues/new';
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const set = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} };
  // Inside the Android app (support.js remembers it), or installed as an app on a desktop/phone.
  const inPlayApp = get('liy-play-app') === '1';
  // The exit question is for Android's Back button only: in a desktop window (Microsoft Store) Back can't close the app.
  const asApp = inPlayApp;
  const atHome = () => !$('home').hidden;

  const css = document.createElement('style');
  css.textContent = `
.cbx-dlg{border:1px solid var(--line);border-radius:12px;padding:20px;max-width:360px;width:calc(100% - 32px);background:var(--surface);color:var(--fg);font:1rem/1.45 var(--body)}
.cbx-dlg::backdrop{background:#0008}
.cbx-dlg h3,.cbx-tip h3{text-transform:none;letter-spacing:0;font-size:1.15rem;color:var(--fg)}
.cbx-dlg h3{margin:0 0 8px}.cbx-dlg p{margin:0 0 14px;color:var(--muted)}
.cbx-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.cbx-dlg .cbx-row{justify-content:flex-end}
.cbx-tour{position:fixed;inset:0;z-index:9998;pointer-events:none}
.cbx-hole{position:fixed;border-radius:10px;box-shadow:0 0 0 9999px #000a;outline:3px solid var(--accent);transition:all .25s ease;pointer-events:none}
.cbx-tip{position:fixed;left:50%;translate:-50% 0;width:min(380px,calc(100% - 24px));background:var(--surface);color:var(--fg);border-radius:12px;padding:16px;box-shadow:0 12px 40px #0006;pointer-events:auto}
.cbx-tip h3{margin:0 0 6px;font-size:1.1rem}.cbx-tip p{margin:0 0 12px}
.cbx-tip .cbx-row{justify-content:space-between}
.cbx-dots{color:var(--muted);font-size:.85rem}
#cbx-more ul{margin:4px 0 0;padding-left:20px}#cbx-more li{margin:4px 0}
@media (prefers-reduced-motion:reduce){.cbx-hole{transition:none}}`;
  document.head.append(css);

  /* ---------- walkthrough ---------- */
  const STEPS = [
    { sel: null, title: 'Welcome to Codebusters Speed Guide', text: 'A quick tour of where everything is. It takes 20 seconds, and you can replay it any time from Settings.' },
    { sel: '#nextBtn', tab: 'ciphers', box: el => el.closest('.card'), title: 'Your next step', text: 'The app suggests what to practise next, based on what you have done so far. Tap Start to jump straight in.' },
    { sel: '#homeTabs', tab: 'ciphers', title: 'Four sections', text: 'Ciphers has real tournament questions for every cipher. Speed drills are one-minute games. Tools & flashcards help you check work and learn Morse and Baconian. Settings holds your solving helpers.' },
    { sel: '#q', tab: 'ciphers', title: 'Find a cipher', text: 'Search by cipher name or technique (for example Hill, crib, K2). Each cipher has a demo, the method, and timed practice questions.' },
    { sel: '#settings', tab: 'settings', title: 'Solving helpers', text: 'Helpers like letter counts make practice easier. Tournaments give you none, so switch them off to practise for real. Tips, the tour and feedback live here too.' },
  ];
  let tourEl = null;
  function tour() {
    if (location.hash && location.hash !== '#') { location.hash = ''; setTimeout(tour, 50); return }
    endTour();
    tourEl = document.createElement('div');
    tourEl.className = 'cbx-tour';
    tourEl.innerHTML = '<div class="cbx-hole"></div><div class="cbx-tip" role="dialog" aria-modal="true" aria-labelledby="cbx-tt"><h3 id="cbx-tt"></h3><p></p><div class="cbx-row"><button type="button" class="btn ghost" data-skip>Skip</button><span class="cbx-dots"></span><span class="cbx-row"><button type="button" class="btn ghost" data-back>Back</button><button type="button" class="btn" data-next>Next</button></span></div></div>';
    document.body.append(tourEl);
    let i = 0;
    const hole = tourEl.querySelector('.cbx-hole'), tip = tourEl.querySelector('.cbx-tip');
    const show = () => {
      const s = STEPS[i];
      if (s.tab) document.querySelector(`#homeTabs [data-tab="${s.tab}"]`)?.click();
      let el = s.sel && document.querySelector(s.sel);
      if (el && s.box) el = s.box(el) || el;
      tip.querySelector('h3').textContent = s.title;
      tip.querySelector('p').textContent = s.text;
      tip.querySelector('.cbx-dots').textContent = `${i + 1} of ${STEPS.length}`;
      tip.querySelector('[data-back]').hidden = i === 0;
      tip.querySelector('[data-next]').textContent = i === STEPS.length - 1 ? 'Got it' : 'Next';
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        const r = el.getBoundingClientRect(), p = 6;
        Object.assign(hole.style, { display: '', left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + 2 * p + 'px', height: r.height + 2 * p + 'px' });
        const below = r.top + r.height / 2 < innerHeight / 2;
        tip.style.top = below ? Math.min(r.bottom + 16, innerHeight - 220) + 'px' : '';
        tip.style.bottom = below ? '' : Math.min(innerHeight - r.top + 16, innerHeight - 220) + 'px';
      } else {
        Object.assign(hole.style, { display: '', left: '50%', top: '50%', width: '0', height: '0' });
        tip.style.top = '30%'; tip.style.bottom = '';
      }
      tip.querySelector('[data-next]').focus();
    };
    tip.onclick = e => {
      if (e.target.closest('[data-skip]')) return endTour();
      if (e.target.closest('[data-back]')) { i--; return show() }
      if (e.target.closest('[data-next]')) { if (++i >= STEPS.length) { endTour(); document.querySelector('#homeTabs [data-tab="ciphers"]')?.click(); window.scrollTo(0, 0); return } show() }
    };
    tourEl.addEventListener('keydown', e => { if (e.key === 'Escape') endTour() });
    addEventListener('resize', show);
    tourEl._off = () => removeEventListener('resize', show);
    show();
  }
  function endTour() { set('cb-toured', '1'); if (tourEl) { tourEl._off(); tourEl.remove(); tourEl = null } }
  window.cbTour = tour;

  /* ---------- Settings additions ---------- */
  const TIPS = [
    'Start with Speed drills: letter frequencies, common words and pattern spotting are where most solving time goes.',
    'Look for short words first in aristocrats: one-letter words are almost always A or I, and THE is the most common three-letter word.',
    'Use the Demo on each cipher page to watch a full solve, with narration you can switch off.',
    'Turn on "Time me" to track your solve times, then try to beat your best.',
    'Switch off solving helpers before a tournament. You get none of them on the real test.',
    'Flashcards (Tools & flashcards) drill Morse and Baconian until you can read them without a table.',
    'Your progress is saved on this device only. Use "Save a backup" below to move it to another device.',
  ];
  const sec = document.createElement('section');
  sec.className = 'card';
  sec.dataset.pane = 'settings';
  sec.id = 'cbx-more';
  sec.innerHTML = `
    <h2>Help</h2>
    <div class="cbx-row"><button type="button" class="btn" id="cbx-tourBtn">Take the tour</button></div>
    <details><summary style="cursor:pointer;font-weight:600">Tips &amp; tricks</summary><ul>${TIPS.map(t => `<li>${t}</li>`).join('')}</ul></details>
    <h2>App</h2>
    <label class="small" id="cbx-exitRow" style="display:flex;gap:8px;align-items:flex-start;cursor:pointer" ${asApp ? '' : 'hidden'}><input type="checkbox" id="cbx-exit"> <span>Ask before closing the app with the Back button</span></label>
    <div class="cbx-row">
      ${inPlayApp ? `<a class="btn" id="cbx-rate" href="${STORE}" target="_blank" rel="noopener">⭐ Rate on Google Play</a>` : ''}
      <a class="btn ghost" id="cbx-feedback" href="${FEEDBACK}" target="_blank" rel="noopener">💬 Send feedback</a>
    </div>
    <h2>Move progress to another device</h2>
    <p class="small muted">Progress stays on this device. Save a backup file here, then load it in the app on your other device.</p>
    <div class="cbx-row"><button type="button" class="btn ghost" id="cbx-save">Save a backup</button><button type="button" class="btn ghost" id="cbx-load">Load a backup</button><input type="file" id="cbx-file" accept=".json,application/json" hidden><span class="small muted" id="cbx-msg" role="status"></span></div>`;
  $('settings').after(sec);
  sec.hidden = $('settings').hidden;
  $('cbx-tourBtn').onclick = tour;
  const exitBox = $('cbx-exit');
  exitBox.checked = get('cb-exit-confirm') !== '0';
  exitBox.onchange = () => set('cb-exit-confirm', exitBox.checked ? '1' : '0');

  $('cbx-save').onclick = () => {
    const data = {};
    for (let k = 0; k < localStorage.length; k++) { const key = localStorage.key(k); if (key.startsWith('cb-')) data[key] = localStorage.getItem(key) }
    const blob = new Blob([JSON.stringify({ app: PKG, saved: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'codebusters-progress-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    $('cbx-msg').textContent = 'Backup saved to your downloads.';
  };
  $('cbx-load').onclick = () => $('cbx-file').click();
  $('cbx-file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (j.app !== PKG || typeof j.data !== 'object') throw 0;
      if (!confirm('Replace the progress on this device with the backup from ' + (j.saved || '').slice(0, 10) + '?')) return;
      Object.entries(j.data).forEach(([k, v]) => { if (k.startsWith('cb-') && typeof v === 'string') set(k, v) });
      location.reload();
    } catch (_) { $('cbx-msg').textContent = 'That file is not a Codebusters backup.' }
  };

  /* ---------- Back on the home screen asks before exiting (app only) ---------- */
  if (asApp) {
    const dlg = document.createElement('dialog');
    dlg.className = 'cbx-dlg';
    dlg.innerHTML = '<form method="dialog"><h3>Exit the app?</h3><p>Your progress is saved on this device.</p><div class="cbx-row"><button class="btn ghost" value="exit">Exit</button><button class="btn" value="stay" autofocus>Stay</button></div></form>';
    document.body.append(dlg);
    const guard = () => { if (atHome() && !(history.state && history.state.cbGuard)) history.pushState({ cbGuard: 1 }, '') };
    let leaving = false;
    addEventListener('popstate', e => {
      if (leaving || (e.state && e.state.cbGuard)) return;
      if (!atHome() || get('cb-exit-confirm') === '0') return;
      if (location.hash && location.hash !== '#') return; // went back to a page, not off the home screen
      if (tourEl) endTour();
      dlg.returnValue = '';
      dlg.showModal();
    });
    dlg.addEventListener('close', () => {
      if (dlg.returnValue === 'exit') { leaving = true; history.back() } // leaves the first page: Android closes the app
      else guard();
    });
    addEventListener('hashchange', () => { leaving = false; setTimeout(guard, 0) });
    guard();
  }

  // First launch: show the walkthrough once (not when opened on a deep link).
  if (get('cb-toured') !== '1' && !(location.hash && location.hash !== '#')) setTimeout(tour, 400);
})();
