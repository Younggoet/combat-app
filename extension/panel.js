(() => {
  const SB = 'https://cguenfdcrqbduluscsel.supabase.co/rest/v1/';
  const KEY = 'sb_publishable_51D_xE2j1vYOWl_0nNc4XQ_r7iAYn8x'; // public (publishable) key, same one the app ships
  const FN = 'https://combat-sync.netlify.app/.netlify/functions/';
  const PTS = { sl: .1, tdl: 2, kd: 8, ct: 1 / 60, sb: 1, rv: 6, tdd: .5 };
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
  const st = { card: [], names: {}, id: null, bout: null, A: null, B: null, clk: null, pa: null, pb: null };

  async function q(path) {
    const r = await fetch(SB + path, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
    if (!r.ok) throw new Error('data ' + r.status);
    return r.json();
  }
  const BCOLS = 'id,cito_bout_id,fighter_a,fighter_b,status,bout_order,event_name,bout_date,weight_class,winner_id,method,end_round';

  async function loadCard() {
    let rows = await q(`bouts?status=eq.live&select=${BCOLS}&limit=1`);
    let date = rows[0] && rows[0].bout_date;
    if (!date) {
      const today = new Date().toLocaleDateString('en-CA');
      const last = await q(`bouts?bout_date=lte.${today}&status=neq.cancelled&select=bout_date&order=bout_date.desc&limit=1`);
      date = last[0] && last[0].bout_date;
    }
    if (!date) { st.card = []; return; }
    st.card = (await q(`bouts?bout_date=eq.${date}&status=neq.cancelled&select=${BCOLS}&order=bout_order.asc`)).filter(b => b.cito_bout_id || b.status === 'live');
    const ids = [...new Set(st.card.flatMap(b => [b.fighter_a, b.fighter_b]))].filter(Boolean);
    if (ids.length) (await q(`fighters?id=in.(${ids.join(',')})&select=id,full_name`)).forEach(f => st.names[f.id] = f.full_name);
  }

  const ZERO = () => ({ sl: 0, sa: 0, tl: 0, hd: 0, bd: 0, lg: 0, ds: 0, cl: 0, gr: 0, kd: 0, tdl: 0, tda: 0, ct: 0, sb: 0, rv: 0 });
  const mapRow = m => ({ sl: m.sig_strikes_landed || 0, sa: m.sig_strikes_attempted || 0, tl: m.total_strikes_landed || 0, hd: m.head_strikes || 0, bd: m.body_strikes || 0, lg: m.leg_strikes || 0, ds: m.distance_strikes || 0, cl: m.clinch_strikes || 0, gr: m.ground_strikes || 0, kd: m.knockdowns || 0, tdl: m.takedowns_landed || 0, tda: m.takedowns_attempted || 0, ct: m.control_time_seconds || 0, sb: m.submission_attempts || 0, rv: m.reversals || 0 });
  const add = (a, b) => { const o = {}; for (const k in a) o[k] = a[k] + b[k]; return o; };

  async function loadStats() {
    const b = st.bout; if (!b) return;
    const fresh = await q(`bouts?id=eq.${b.id}&select=${BCOLS}`);
    if (fresh[0]) { Object.assign(b, fresh[0]); const i = st.card.findIndex(x => x.id === b.id); if (i >= 0) st.card[i] = b; }
    const perfs = await q(`performances?bout_id=eq.${b.id}&select=id,fighter_id`);
    const ms = perfs.length ? await q(`mma_stats?performance_id=in.(${perfs.map(p => p.id).join(',')})&select=*`) : [];
    const totals = fid => {
      // whole-fight row is round_number 0; fall back to adding the rounds up. Duplicate empty performance rows are ignored.
      const mine = perfs.filter(p => p.fighter_id === fid).map(p => p.id);
      const rows = ms.filter(m => mine.includes(m.performance_id));
      const whole = rows.find(m => m.round_number === 0);
      if (whole) return mapRow(whole);
      return rows.filter(m => m.round_number > 0).reduce((s, m) => add(s, mapRow(m)), ZERO());
    };
    st.A = totals(b.fighter_a); st.B = totals(b.fighter_b);
  }

  async function loadClock() {
    const b = st.bout;
    if (!b || b.status !== 'live' || !b.cito_bout_id) { st.clk = null; return; }
    try {
      const r = await fetch(FN + 'live-clock', { cache: 'no-store' });
      const j = await r.json();
      st.clk = (j.bouts && j.bouts[String(b.cito_bout_id)]) || null;
    } catch (e) { /* keep the last reading */ }
  }

  function points(me, op) {
    const tdd = Math.max(0, op.tda - op.tdl);
    const rows = [['Sig. strikes', me.sl * PTS.sl], ['Takedowns', me.tdl * PTS.tdl], ['Knockdowns', me.kd * PTS.kd], ['Control time', me.ct * PTS.ct], ['Sub attempts', me.sb * PTS.sb], ['Reversals', me.rv * PTS.rv], ['TD defense', tdd * PTS.tdd]];
    return { rows, total: rows.reduce((a, r) => a + r[1], 0) };
  }
  function dual(label, a, b, unit, fmt) {
    fmt = fmt || (x => String(Math.round(x))); unit = unit || '';
    const m = Math.max(a, b, 0.0001);
    return `<div class="row"><div class="t"><b>${fmt(a)}${unit}</b><span>${esc(label.toUpperCase())}</span><b style="text-align:right">${fmt(b)}${unit}</b></div><div class="bars"><div><i style="width:${a / m * 100}%"></i></div><div><i style="width:${b / m * 100}%"></i></div></div></div>`;
  }
  function silo(h, bd, l, mx) {
    const c = n => `rgba(226,40,60,${(0.12 + 0.88 * (n / mx)).toFixed(2)})`;
    const t = h + bd + l, pc = n => t ? Math.round(n / t * 100) + '%' : '0%';
    return `<svg viewBox="0 0 110 200" role="img" aria-label="${h} head, ${bd} body, ${l} leg strikes taken"><circle cx="55" cy="18" r="15" fill="${c(h)}" stroke="#3A3A42"/><rect x="28" y="38" width="54" height="62" rx="12" fill="${c(bd)}" stroke="#3A3A42"/><rect x="30" y="104" width="22" height="84" rx="9" fill="${c(l)}" stroke="#3A3A42"/><rect x="58" y="104" width="22" height="84" rx="9" fill="${c(l)}" stroke="#3A3A42"/><rect x="8" y="42" width="16" height="64" rx="8" fill="#2A2A31" stroke="#3A3A42"/><rect x="86" y="42" width="16" height="64" rx="8" fill="#2A2A31" stroke="#3A3A42"/></svg><div class="z"><span>Head ${h}</span><span>${pc(h)}</span></div><div class="z"><span>Body ${bd}</span><span>${pc(bd)}</span></div><div class="z"><span>Legs ${l}</span><span>${pc(l)}</span></div>`;
  }

  function render() {
    const b = st.bout, app = $('#app');
    if (!b) { app.innerHTML = '<div class="note">No fights found yet. Open this panel again when a card is on.</div>'; return; }
    const nA = st.names[b.fighter_a] || 'Fighter A', nB = st.names[b.fighter_b] || 'Fighter B';
    const A = st.A || ZERO(), B = st.B || ZERO();
    const live = b.status === 'live', fin = b.status === 'completed';
    const pa = points(A, B), pb = points(B, A);
    const has = A.sl + B.sl + A.tl + B.tl + A.tdl + B.tdl + A.kd + B.kd > 0;
    const c = st.clk;
    const tag = live ? '<span class="tag live">LIVE</span>' : fin ? '<span class="tag fin">FINAL</span>' : '<span class="tag up">UP NEXT</span>';
    const mid = live ? `<div class="rnd">${c && c.round ? 'R' + esc(c.round) : ''}</div><div class="time">${c && c.time ? esc(c.time) : ''}</div>`
      : fin ? `<div class="note" style="padding:0">${esc((b.method || '').toUpperCase())}${b.end_round ? ' · R' + esc(b.end_round) : ''}</div>` : '';
    let h = `<div class="p"><div class="clk">${tag}</div><div class="names"><div class="nm a">${esc(nA)}</div><div class="nm" style="color:var(--mute)">VS</div><div class="nm b">${esc(nB)}</div></div>
      ${has ? `<div class="names" style="margin-top:6px"><div class="pts">${f1(pa.total)}</div><div class="note" style="padding:0">FANTASY PTS</div><div class="pts">${f1(pb.total)}</div></div>` : ''}<div class="clk">${mid}</div></div>`;
    if (!has) {
      h += `<div class="p"><div class="note" style="padding:0">${b.status === 'confirmed' ? 'Stats show up here once the fight starts.' : 'Stats appear here as soon as the first numbers come in.'}</div></div>`;
    } else {
      h += `<div class="p"><h2>FIGHT STATS</h2>${dual('Sig. strikes', A.sl, B.sl)}${A.sa && B.sa ? dual('Accuracy', A.sl / A.sa * 100, B.sl / B.sa * 100, '%') : ''}${dual('Total strikes', A.tl, B.tl)}${dual('Knockdowns', A.kd, B.kd)}${dual('Takedowns', A.tdl, B.tdl)}${dual('Control time', A.ct / 60, B.ct / 60, ' min', f1)}${dual('Sub attempts', A.sb, B.sb)}${dual('Reversals', A.rv, B.rv)}</div>`;
      const mx = Math.max(1, A.hd, A.bd, A.lg, B.hd, B.bd, B.lg);
      if (A.hd + A.bd + A.lg + B.hd + B.bd + B.lg > 0) {
        h += `<div class="p"><h2>STRIKES TAKEN</h2><div class="hm"><div><h3 style="color:var(--L)">${esc(nA.split(' ').pop().toUpperCase())}</h3>${silo(B.hd, B.bd, B.lg, mx)}</div><div><h3 style="color:var(--R)">${esc(nB.split(' ').pop().toUpperCase())}</h3>${silo(A.hd, A.bd, A.lg, mx)}</div></div>`;
        if (A.ds + B.ds + A.cl + B.cl + A.gr + B.gr) h += `<h2 style="margin-top:12px">POSITION</h2>${dual('Distance', A.ds, B.ds)}${dual('Clinch', A.cl, B.cl)}${dual('Ground', A.gr, B.gr)}`;
        h += '</div>';
      }
      h += `<div class="p"><h2>FIGHT POINTS</h2><table><tr><th></th><th>${esc(nA.split(' ').pop().slice(0, 3).toUpperCase())}</th><th>${esc(nB.split(' ').pop().slice(0, 3).toUpperCase())}</th></tr>${pa.rows.map((r, i) => `<tr><td>${r[0]}</td><td>${f1(r[1])}</td><td>${f1(pb.rows[i][1])}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>${f1(pa.total)}</td><td>${f1(pb.total)}</td></tr></table></div>`;
    }
    app.innerHTML = h;
  }

  function fillPicker() {
    const s = $('#pick');
    s.innerHTML = st.card.map(b => {
      const a = (st.names[b.fighter_a] || '?').split(' ').pop(), c = (st.names[b.fighter_b] || '?').split(' ').pop();
      return `<option value="${esc(b.id)}">${b.status === 'live' ? '● ' : ''}${esc(a)} vs ${esc(c)}${b.status === 'completed' ? ' (final)' : ''}</option>`;
    }).join('');
    s.value = st.id || '';
  }
  async function choose(id) {
    st.id = id; st.bout = st.card.find(b => b.id === id) || null; st.A = st.B = st.clk = null;
    $('#pick').value = id || '';
    try { await loadStats(); await loadClock(); } catch (e) { $('#app').innerHTML = '<div class="note">Can\'t reach the stats right now. Retrying.</div>'; return; }
    render();
  }

  async function boot() {
    try { await loadCard(); } catch (e) { $('#app').innerHTML = '<div class="note">Can\'t reach Combat right now. Retrying.</div>'; setTimeout(boot, 8000); return; }
    const first = st.card.find(b => b.status === 'live') || st.card.find(b => b.status === 'confirmed') || st.card[st.card.length - 1];
    st.id = first && first.id; fillPicker(); await choose(st.id);
    let n = 0;
    setInterval(async () => {
      if (document.hidden) return;
      n++;
      try {
        await loadClock();
        if (n % 4 === 0) { await loadStats(); const live = st.card.find(b => b.status === 'live'); if (live && st.bout && st.bout.status !== 'live' && st.bout.id !== live.id && n % 20 === 0) { /* a new fight went live: keep the user's choice */ } fillPicker(); }
        render();
      } catch (e) { /* keep the last numbers on screen */ }
    }, 3000);
  }
  $('#pick').addEventListener('change', e => choose(e.target.value));
  boot();
})();
