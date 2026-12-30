import { renderBadge, showToast } from '../core/ui.js';
import { escapeHtml, formatMakassarDateTime } from '../core/utils.js';

const CATEGORY_ORDER = {
  'Kata Beregu': 1,
  'Kata Perorangan': 2,
  'Kumite Perorangan': 3,
};

const AGE_ORDER = {
  'Usia Dini': 1,
  'Pra Pemula': 2,
  Pemula: 3,
  Kadet: 4,
  Junior: 5,
  'Under 21': 6,
  Senior: 7,
};

const DRAWING_UI = {
  tab: 'brackets', // 'brackets' | 'tatami' (khusus super_admin)
  typeFilter: 'ALL', // 'ALL' | 'Open' | 'Festival'
  selectedClassId: '',
  tatamiCount: 4,
  selectedKontingen: '',
  locked: false,
  publishedToKontingen: false,
  snapshot: null,
};

const normalizeCategory = (cls) => {
  if (CATEGORY_ORDER[cls.category]) return cls.category;
  const text = `${cls.category || ''} ${cls.name || ''}`.toLowerCase();
  if (text.includes('beregu')) return 'Kata Beregu';
  if (text.includes('kumite')) return 'Kumite Perorangan';
  return 'Kata Perorangan';
};

const sortClassesForTatami = (classes = []) =>
  [...classes].sort((a, b) => {
    const catA = CATEGORY_ORDER[normalizeCategory(a)] ?? 99;
    const catB = CATEGORY_ORDER[normalizeCategory(b)] ?? 99;
    if (catA !== catB) return catA - catB;

    const ageA = AGE_ORDER[a.ageGroup] ?? a.minAge ?? 99;
    const ageB = AGE_ORDER[b.ageGroup] ?? b.minAge ?? 99;
    if (ageA !== ageB) return ageA - ageB;

    return String(a.name || '').localeCompare(String(b.name || ''), 'id');
  });

const buildBracketSlots = (participants = []) => {
  const count = participants.length;
  if (count === 0) return { size: 0, slots: [], matchCount: 0 };

  let size = 2;
  while (size < count) size *= 2;

  const byKontingen = participants.reduce((acc, p) => {
    const key = p.kontingen || 'Umum';
    if (!acc[key]) acc[key] = [];
    acc[key].push(p);
    return acc;
  }, {});

  const sortedGroups = Object.values(byKontingen).sort((a, b) => b.length - a.length);
  const spread = sortedGroups.flatMap((g) => [...g].sort(() => Math.random() - 0.5));

  const slots = Array(size).fill(null);
  let left = 0;
  let right = Math.floor(size / 2);

  spread.forEach((p, idx) => {
    if (idx % 2 === 0 && left < Math.floor(size / 2)) {
      slots[left++] = p;
    } else if (right < size) {
      slots[right++] = p;
    } else {
      const emptyIdx = slots.findIndex((s) => s === null);
      if (emptyIdx !== -1) slots[emptyIdx] = p;
    }
  });

  return { size, slots, matchCount: Math.max(0, count - 1) };
};

const getRoundLabel = (roundIndex, totalRounds) => {
  const remaining = totalRounds - roundIndex;
  if (remaining === 1) return 'Final';
  if (remaining === 2) return 'Semifinal';
  if (remaining === 3) return 'Perempatfinal';
  return `Babak ${roundIndex + 1}`;
};

const buildSingleEliminationTree = (slots = []) => {
  const size = slots.length;
  if (size < 2) return { rounds: [], champion: null };

  const totalRounds = Math.log2(size);
  const rounds = [];

  const round0 = [];
  for (let i = 0; i < size; i += 2) {
    const p1 = slots[i] || null;
    const p2 = slots[i + 1] || null;
    let winner = null;
    if (p1 && !p2) winner = p1;
    if (!p1 && p2) winner = p2;
    round0.push({ id: `R0-M${i / 2}`, p1, p2, winner });
  }
  rounds.push(round0);

  for (let r = 1; r < totalRounds; r++) {
    const prev = rounds[r - 1];
    const current = [];
    for (let m = 0; m < prev.length; m += 2) {
      const p1 = prev[m]?.winner || null;
      const p2 = prev[m + 1]?.winner || null;
      current.push({ id: `R${r}-M${m / 2}`, p1, p2, winner: null });
    }
    rounds.push(current);
  }

  return { rounds, champion: rounds[totalRounds - 1]?.[0]?.winner || null };
};

const propagateTreeWinners = (rounds) => {
  for (let r = 1; r < rounds.length; r++) {
    const prev = rounds[r - 1];
    const curr = rounds[r];
    for (let m = 0; m < curr.length; m++) {
      const nextP1 = prev[m * 2]?.winner || null;
      const nextP2 = prev[m * 2 + 1]?.winner || null;
      curr[m].p1 = nextP1;
      curr[m].p2 = nextP2;
      if (curr[m].winner) {
        const stillValid =
          (nextP1 && curr[m].winner.name === nextP1.name && curr[m].winner.kontingen === nextP1.kontingen) ||
          (nextP2 && curr[m].winner.name === nextP2.name && curr[m].winner.kontingen === nextP2.kontingen);
        if (!stillValid) curr[m].winner = null;
      }
      if (nextP1 && !nextP2) curr[m].winner = nextP1;
      if (!nextP1 && nextP2) curr[m].winner = nextP2;
    }
  }
  return rounds[rounds.length - 1]?.[0]?.winner || null;
};

const renumberTatamis = (tatamis) =>
  tatamis.map((t) => {
    const ordered = sortClassesForTatami(t.classes);
    let cursor = 1;
    const totalMatches = ordered.reduce((sum, c) => sum + c.matchCount, 0);
    const classes = ordered.map((cls, i) => {
      const start = cursor;
      const end = cursor + Math.max(0, cls.matchCount - 1);
      cursor = end + 1;
      return {
        ...cls,
        tatamiNo: t.tatamiNo,
        blockCode: `T${t.tatamiNo}-B${String(i + 1).padStart(2, '0')}`,
        matchRange: cls.matchCount > 0 ? `#${start}–#${end}` : '-',
      };
    });
    return { ...t, totalMatches, classes };
  });

const generateSnapshot = (state) => {
  const paidKontingenSet = new Set(
    state.kontingens.filter((k) => k.paymentStatus === 'Lunas').map((k) => k.name)
  );

  const classEntries = state.classes
    .map((cls) => {
      const isTeam = normalizeCategory(cls) === 'Kata Beregu';
      const participants = isTeam
        ? state.kataTeams
            .filter((t) => t.className === cls.name && t.status === 'Valid' && paidKontingenSet.has(t.kontingen))
            .map((t) => ({ name: t.name, kontingen: t.kontingen }))
        : state.athletes
            .filter((a) => a.status === 'Valid' && paidKontingenSet.has(a.kontingen) && (a.classes || []).includes(cls.name))
            .map((a) => ({ name: a.name, kontingen: a.kontingen }));

      const bracket = buildBracketSlots(participants);
      const tree = buildSingleEliminationTree(bracket.slots);
      return {
        ...cls,
        categoryNormalized: normalizeCategory(cls),
        participants,
        bracket,
        tree,
        matchCount: bracket.matchCount,
      };
    })
    .filter((c) => c.participants.length > 0);

  const tatamis = Array.from({ length: DRAWING_UI.tatamiCount }, (_, idx) => ({
    tatamiNo: idx + 1,
    isMain: idx === 0 || idx === 1,
    totalMatches: 0,
    classes: [],
  }));

  const byLoadDesc = [...classEntries].sort((a, b) => b.matchCount - a.matchCount);
  byLoadDesc.forEach((cls) => {
    const target = [...tatamis].sort((a, b) => {
      if (a.totalMatches !== b.totalMatches) return a.totalMatches - b.totalMatches;
      if (a.isMain !== b.isMain) return a.isMain ? -1 : 1;
      return a.tatamiNo - b.tatamiNo;
    })[0];
    target.classes.push(cls);
    target.totalMatches += cls.matchCount;
  });

  return {
    generatedAt: `${formatMakassarDateTime(new Date())} WITA`,
    tatamis: renumberTatamis(tatamis),
  };
};

const getAllClasses = (snapshot) => (snapshot ? snapshot.tatamis.flatMap((t) => t.classes) : []);

const getClassesByType = (snapshot, typeFilter) => {
  const all = sortClassesForTatami(getAllClasses(snapshot));
  if (!typeFilter || typeFilter === 'ALL') return all;
  return all.filter((cls) => cls.type === typeFilter);
};

const getKontingenFilteredClasses = (snapshot, kontingenName) => {
  const all = getAllClasses(snapshot);
  if (!kontingenName) return all;
  return all.filter((cls) => cls.participants.some((p) => p.kontingen === kontingenName));
};

const renderSlotButton = (clsId, roundIdx, matchIdx, side, player, winner, selectedKontingen, locked) => {
  const isMine = Boolean(selectedKontingen && player && player.kontingen === selectedKontingen);
  const isWinner = Boolean(player && winner && winner.name === player.name && winner.kontingen === player.kontingen);
  const disabled = !player || locked;

  return `
    <button
      type="button"
      ${disabled ? 'disabled' : ''}
      data-action="drawing-pick-winner"
      data-class-id="${escapeHtml(clsId)}"
      data-round="${roundIdx}"
      data-match="${matchIdx}"
      data-side="${side}"
      class="w-full text-left px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center justify-between gap-2 transition ${
        !player
          ? 'bg-charcoal-950/40 border-white/5 text-slate-500 italic cursor-default'
          : isWinner
            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 font-semibold'
            : isMine
              ? 'bg-karate-600/20 border-karate-500/40 text-white font-semibold hover:bg-karate-600/30'
              : 'bg-charcoal-950/80 border-white/10 text-slate-200 hover:border-white/25'
      }">
      <span class="truncate">${player ? escapeHtml(player.name) : 'BYE'}</span>
      <span class="text-[10px] shrink-0 ${isMine ? 'text-red-300' : 'text-slate-500'}">${player ? escapeHtml(player.kontingen) : ''}</span>
    </button>
  `;
};

const renderBracketTree = (cls, selectedKontingen, locked) => {
  const rounds = cls.tree?.rounds || [];
  if (!rounds.length) return `<div class="text-xs text-slate-500 py-4 text-center">Belum cukup peserta untuk tree.</div>`;

  return `
    <div class="overflow-x-auto pb-2">
      <div class="inline-flex items-stretch gap-6 min-w-max">
        ${rounds
          .map((matches, rIdx) => `
            <div class="flex flex-col justify-around gap-3 w-56 relative">
              <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center mb-1">${escapeHtml(getRoundLabel(rIdx, rounds.length))}</div>
              <div class="flex-1 flex flex-col justify-around gap-3">
                ${matches
                  .map((m, mIdx) => `
                    <div class="relative flex items-center">
                      <div class="w-full rounded-xl bg-charcoal-950/70 border border-white/10 p-1.5 space-y-1">
                        ${renderSlotButton(cls.id, rIdx, mIdx, 'p1', m.p1, m.winner, selectedKontingen, locked)}
                        ${renderSlotButton(cls.id, rIdx, mIdx, 'p2', m.p2, m.winner, selectedKontingen, locked)}
                      </div>
                      ${rIdx < rounds.length - 1 ? `<div class="w-6 h-px bg-white/20 shrink-0"></div>` : ''}
                    </div>
                  `)
                  .join('')}
              </div>
            </div>
          `)
          .join('')}

        <div class="flex flex-col justify-center w-48 shrink-0">
          <div class="text-[10px] font-bold uppercase tracking-wider text-amber-300 text-center mb-2">Juara Kelas</div>
          <div class="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-3 text-center">
            ${
              cls.tree?.champion
                ? `<div class="text-xs font-extrabold text-white">${escapeHtml(cls.tree.champion.name)}</div>
                   <div class="text-[10px] text-amber-200 mt-0.5">${escapeHtml(cls.tree.champion.kontingen)}</div>`
                : `<div class="text-[11px] text-slate-400">Klik nama di tree untuk melajukan pemenang</div>`
            }
          </div>
        </div>
      </div>
    </div>
  `;
};

const buildBracketPrintHtml = (tournamentName, kontingenName, generatedAt, classes) => {
  const sections = classes
    .map((cls) => {
      const roundsHtml = (cls.tree?.rounds || [])
        .map((matches, rIdx) => {
          const cards = matches
            .map((m) => {
              const p1Text = m.p1 ? `${escapeHtml(m.p1.name)} (${escapeHtml(m.p1.kontingen)})` : '<em>BYE</em>';
              const p2Text = m.p2 ? `${escapeHtml(m.p2.name)} (${escapeHtml(m.p2.kontingen)})` : '<em>BYE</em>';
              const winText = m.winner ? `<strong>${escapeHtml(m.winner.name)}</strong>` : '__________';
              return `<div style="border:1px solid #94a3b8;border-radius:6px;padding:6px 8px;margin-bottom:8px;background:#fff;">
                <div style="padding:2px 0;border-bottom:1px dashed #cbd5e1;">${p1Text}</div>
                <div style="padding:2px 0;">${p2Text}</div>
                <div style="font-size:10px;color:#0f766e;margin-top:3px;">Win: ${winText}</div>
              </div>`;
            })
            .join('');
          return `<div style="min-width:190px;flex:1;">
            <div style="font-size:11px;font-weight:bold;text-align:center;background:#e2e8f0;padding:4px;border-radius:4px;margin-bottom:8px;">${escapeHtml(getRoundLabel(rIdx, cls.tree.rounds.length))}</div>
            ${cards}
          </div>`;
        })
        .join('');

      return `
        <div style="margin-bottom:24px;page-break-inside:avoid;">
          <div style="background:#0f172a;color:#fff;padding:10px 14px;border-radius:8px 8px 0 0;display:flex;justify-content:space-between;align-items:center;">
            <div><strong>${escapeHtml(cls.blockCode)}</strong> &bull; ${escapeHtml(cls.name)} <span style="font-size:12px;color:#cbd5e1;">(${escapeHtml(cls.categoryNormalized)} • ${escapeHtml(cls.ageGroup)})</span></div>
            <div style="font-size:12px;">Tatami ${cls.tatamiNo} &bull; Partai ${escapeHtml(cls.matchRange)} &bull; Waktu: _______</div>
          </div>
          <div style="border:1px solid #cbd5e1;border-top:none;padding:12px;display:flex;gap:14px;overflow-x:auto;background:#f8fafc;">${roundsHtml}</div>
        </div>
      `;
    })
    .join('');

  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8" /><title>Bagan — ${escapeHtml(kontingenName || 'Kelas Terpilih')}</title></head>
  <body style="font-family:Arial,sans-serif;color:#0f172a;padding:24px;max-width:1100px;margin:auto;">
    <div style="border-bottom:2px solid #dc2626;padding-bottom:12px;margin-bottom:20px;">
      <h1 style="margin:0;font-size:20px;">${escapeHtml(tournamentName)}</h1>
      <p style="margin:4px 0 0;font-size:13px;color:#475569;">Bagan Single Elimination: <strong>${escapeHtml(kontingenName || 'Kelas Terpilih')}</strong> &bull; ${escapeHtml(generatedAt)}</p>
    </div>
    ${sections || '<p>Tidak ada bagan untuk dicetak.</p>'}
  </body></html>`;
};

const buildTatamiRunSheetHtml = (tournamentName, generatedAt, tatamis) => {
  const blocks = tatamis
    .map((t) => {
      const rows = t.classes
        .map(
          (cls) => `
          <tr>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(cls.blockCode)}</td>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(cls.matchRange)}</td>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;"><strong>${escapeHtml(cls.name)}</strong></td>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(cls.ageGroup)}</td>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">${cls.matchCount}</td>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;width:110px;">____ : ____</td>
          </tr>`
        )
        .join('');

      return `
        <div style="margin-bottom:22px;page-break-inside:avoid;">
          <h3 style="margin:0 0 8px;">Tatami ${t.tatamiNo} ${t.isMain ? '(Utama)' : ''} — Total ${t.totalMatches} Partai</h3>
          <table style="width:100%;border-collapse:collapse;font-size:12px;">
            <thead><tr style="background:#f1f5f9;">
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Blok</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Partai</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Kelas Pertandingan</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Usia</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">Jml</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Waktu (Manual)</th>
            </tr></thead>
            <tbody>${rows || '<tr><td colspan="6" style="padding:10px;border:1px solid #cbd5e1;text-align:center;">Kosong</td></tr>'}</tbody>
          </table>
        </div>`;
    })
    .join('');

  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8" /><title>Urutan Tatami</title></head>
  <body style="font-family:Arial,sans-serif;color:#0f172a;padding:24px;max-width:1000px;margin:auto;">
    <h1 style="margin:0 0 4px;font-size:20px;">${escapeHtml(tournamentName)} — Urutan Pertandingan per Tatami</h1>
    <p style="margin:0 0 18px;font-size:12px;color:#475569;">Urutan: Kata Beregu &rarr; Kata Perorangan &rarr; Kumite Perorangan (Usia Terkecil ke Terbesar) &bull; ${escapeHtml(generatedAt)}</p>
    ${blocks}
  </body></html>`;
};

const renderKontingenBracketView = (state, snap, kontingenName, canPrint) => {
  if (!canPrint) {
    return `
      <div class="bento-card rounded-2xl p-8 text-center space-y-2">
        <div class="text-base font-bold text-white">Bagan Pertandingan Belum Dipublikasikan</div>
        <p class="text-sm text-slate-400">Super Admin belum mengunci dan memublikasikan hasil drawing. Silakan tunggu pengumuman setelah Technical Meeting.</p>
      </div>
    `;
  }

  const myClasses = getKontingenFilteredClasses(snap, kontingenName);

  return `
    <div class="space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-extrabold text-white tracking-tight">Bagan Pertandingan — ${escapeHtml(kontingenName)}</h1>
          <p class="text-sm text-slate-400">Menampilkan bagan khusus kelas yang diikuti kontingen Anda (${myClasses.length} kelas).</p>
        </div>
        <div class="flex gap-2">
          <button data-action="drawing-print" data-kontingen="${escapeHtml(kontingenName)}" class="px-4 py-2 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-xs font-semibold flex items-center gap-1.5 transition">
            <i data-lucide="printer" class="w-4 h-4"></i> Cetak Bagan Kontingen
          </button>
          <button data-action="drawing-download" data-kontingen="${escapeHtml(kontingenName)}" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-1.5 transition">
            <i data-lucide="download" class="w-4 h-4"></i> Unduh HTML
          </button>
        </div>
      </div>

      <div class="space-y-4">
        ${
          myClasses.length
            ? myClasses
                .map(
                  (cls) => `
              <div class="bento-card rounded-2xl p-5 space-y-4">
                <div class="flex flex-wrap items-start justify-between gap-2 border-b border-white/5 pb-3">
                  <div>
                    <div class="text-[11px] font-mono text-karate-500 font-bold">${escapeHtml(cls.blockCode)} &bull; Tatami ${cls.tatamiNo} &bull; Partai ${escapeHtml(cls.matchRange)}</div>
                    <h3 class="font-bold text-white text-base mt-0.5">${escapeHtml(cls.name)}</h3>
                    <div class="text-xs text-slate-400">${escapeHtml(cls.categoryNormalized)} &bull; ${escapeHtml(cls.ageGroup)} &bull; Waktu: <span class="text-slate-300">_____ (Manual)</span></div>
                  </div>
                  ${renderBadge(cls.type)}
                </div>
                ${renderBracketTree(cls, kontingenName, true)}
              </div>
            `
                )
                .join('')
            : `<div class="bento-card rounded-2xl p-8 text-center text-slate-400 text-sm">Belum ada kelas aktif yang terdaftar untuk kontingen ini.</div>`
        }
      </div>
    </div>
  `;
};

export const renderBracketUnified = (state) => {
  if (!DRAWING_UI.snapshot) {
    DRAWING_UI.snapshot = generateSnapshot(state);
  }
  const snap = DRAWING_UI.snapshot;

  if (state.role === 'kontingen') {
    const kontingenName = state.activeKontingenName || state.kontingens[0]?.name || '';
    const canPrint = DRAWING_UI.locked && DRAWING_UI.publishedToKontingen;
    return renderKontingenBracketView(state, snap, kontingenName, canPrint);
  }

  const isSuperAdmin = state.role === 'super_admin';
  const classesByType = getClassesByType(snap, DRAWING_UI.typeFilter);
  const activeClass =
    classesByType.find((c) => c.id === DRAWING_UI.selectedClassId) || classesByType[0] || null;
  if (activeClass) DRAWING_UI.selectedClassId = activeClass.id;

  const kontingenOptions = state.kontingens
    .map((k) => `<option value="${escapeHtml(k.name)}">${escapeHtml(k.name)}</option>`)
    .join('');

  return `
    <div class="space-y-5 animate-fade-up">
      <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-extrabold text-white tracking-tight">Bagan Pertandingan</h1>
          <p class="text-sm text-slate-400">Drawing otomatis, tree per kelas, cetak kontingen, serta pengaturan urutan kelas per tatami.</p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="inline-flex bg-charcoal-950/80 p-1 rounded-xl border border-white/10">
            <button data-action="drawing-tab" data-tab="brackets" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition ${DRAWING_UI.tab === 'brackets' ? 'bg-karate-600 text-white' : 'text-slate-400 hover:text-white'}">
              Bagan & Cetak
            </button>
            <button data-action="drawing-tab" data-tab="tatami" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition ${DRAWING_UI.tab === 'tatami' ? 'bg-karate-600 text-white' : 'text-slate-400 hover:text-white'}">
              Urutan Tatami
            </button>
          </div>

          ${
            isSuperAdmin
              ? `
            <select data-drawing-tatami-count class="neo-input rounded-xl px-3 py-2 text-xs font-semibold">
              ${[2, 3, 4, 5, 6]
                .map((n) => `<option value="${n}" ${DRAWING_UI.tatamiCount === n ? 'selected' : ''}>${n} Tatami</option>`)
                .join('')}
            </select>
            <button data-action="drawing-regenerate" ${DRAWING_UI.locked ? 'disabled' : ''} class="px-3.5 py-2 rounded-xl bg-karate-600 hover:bg-karate-500 disabled:opacity-40 text-white text-xs font-semibold transition">
              Drawing Ulang
            </button>
            <button data-action="drawing-toggle-lock" class="px-3.5 py-2 rounded-xl ${DRAWING_UI.locked ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-white/10 hover:bg-white/15 text-white'} text-xs font-semibold transition">
              ${DRAWING_UI.locked ? 'Terkunci (Buka)' : 'Kunci Bagan'}
            </button>
            <button data-action="drawing-toggle-publish" ${!DRAWING_UI.locked ? 'disabled' : ''} class="px-3.5 py-2 rounded-xl ${DRAWING_UI.publishedToKontingen ? 'bg-emerald-600 text-white' : 'bg-white/10 hover:bg-white/15 text-slate-200 disabled:opacity-40'} text-xs font-semibold transition">
              ${DRAWING_UI.publishedToKontingen ? 'Terpublikasi' : 'Publikasikan'}
            </button>
          `
              : ''
          }
        </div>
      </div>

      ${
        DRAWING_UI.tab === 'tatami'
          ? `
        <div class="flex items-center justify-between bento-card rounded-2xl p-4">
          <div class="text-xs text-slate-300">
            Urutan otomatis: <strong class="text-white">Kata Beregu &rarr; Kata Perorangan &rarr; Kumite Perorangan</strong> (usia terkecil ke terbesar). Selisih beban ke Tatami 1 & 2.
          </div>
          <button data-action="drawing-print-tatami" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 transition">
            <i data-lucide="printer" class="w-4 h-4"></i> Cetak Urutan Tatami
          </button>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          ${snap.tatamis
            .map(
              (t) => `
            <div class="bento-card rounded-2xl p-5 space-y-3">
              <div class="flex items-center justify-between border-b border-white/5 pb-2.5">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-white text-sm">Tatami ${t.tatamiNo}</span>
                  ${t.isMain ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-karate-600/20 text-red-300 border border-karate-500/30">Utama</span>` : ''}
                </div>
                <span class="text-xs text-slate-400">${t.totalMatches} partai &bull; ${t.classes.length} kelas</span>
              </div>

              <div class="space-y-2">
                ${
                  t.classes.length
                    ? t.classes
                        .map(
                          (cls) => `
                      <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-charcoal-950/70 border border-white/5 text-xs">
                        <div class="min-w-0">
                          <div class="font-mono text-[10px] text-karate-500 font-bold">${escapeHtml(cls.blockCode)} &bull; Partai ${escapeHtml(cls.matchRange)} &bull; Waktu: ____:____</div>
                          <div class="font-semibold text-white truncate">${escapeHtml(cls.name)}</div>
                          <div class="text-[11px] text-slate-400">${escapeHtml(cls.categoryNormalized)} &bull; ${escapeHtml(cls.ageGroup)} (${cls.matchCount} partai)</div>
                        </div>
                        ${
                          isSuperAdmin
                            ? `
                          <select data-move-class-id="${escapeHtml(cls.id)}" data-from-tatami="${t.tatamiNo}" class="neo-input rounded-lg px-2 py-1 text-[11px] shrink-0">
                            ${snap.tatamis
                              .map((opt) => `<option value="${opt.tatamiNo}" ${opt.tatamiNo === t.tatamiNo ? 'selected' : ''}>Ke T${opt.tatamiNo}</option>`)
                              .join('')}
                          </select>
                        `
                            : ''
                        }
                      </div>
                    `
                        )
                        .join('')
                    : `<div class="text-xs text-slate-500 py-4 text-center">Belum ada kelas di tatami ini.</div>`
                }
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `
          : `
        <!-- Filter Ringkas: Open/Festival + Kelas Pertandingan + Cetak -->
        <div class="bento-card rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2.5">
            <select data-drawing-type-filter class="neo-input rounded-xl px-3 py-2 text-xs font-semibold">
              <option value="ALL" ${DRAWING_UI.typeFilter === 'ALL' ? 'selected' : ''}>Semua Jenis</option>
              <option value="Open" ${DRAWING_UI.typeFilter === 'Open' ? 'selected' : ''}>Open</option>
              <option value="Festival" ${DRAWING_UI.typeFilter === 'Festival' ? 'selected' : ''}>Festival</option>
            </select>

            <select data-drawing-class-select class="neo-input rounded-xl px-3 py-2 text-xs min-w-[240px]">
              ${
                classesByType.length
                  ? classesByType
                      .map(
                        (c) =>
                          `<option value="${escapeHtml(c.id)}" ${activeClass && activeClass.id === c.id ? 'selected' : ''}>${escapeHtml(c.name)} (T${c.tatamiNo})</option>`
                      )
                      .join('')
                  : `<option value="">Tidak ada kelas</option>`
              }
            </select>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <select data-drawing-print-kontingen class="neo-input rounded-xl px-3 py-2 text-xs">
              <option value="">Cetak Kelas Ini Saja</option>
              ${kontingenOptions}
            </select>
            <button data-action="drawing-print-selected" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-1.5 transition">
              <i data-lucide="printer" class="w-4 h-4"></i> Cetak
            </button>
          </div>
        </div>

        <!-- Tree Single Elimination Tunggal untuk Kelas Terpilih -->
        ${
          activeClass
            ? `
          <div class="bento-card rounded-2xl p-5 space-y-4">
            <div class="flex flex-wrap items-start justify-between gap-2 border-b border-white/5 pb-3">
              <div>
                <div class="text-[11px] font-mono text-karate-500 font-bold">${escapeHtml(activeClass.blockCode)} &bull; Tatami ${activeClass.tatamiNo} &bull; Partai ${escapeHtml(activeClass.matchRange)}</div>
                <h2 class="font-bold text-white text-base mt-0.5">${escapeHtml(activeClass.name)}</h2>
                <div class="text-xs text-slate-400">${escapeHtml(activeClass.categoryNormalized)} &bull; ${escapeHtml(activeClass.ageGroup)} &bull; Waktu: <span class="text-slate-300">_____ (Manual)</span></div>
              </div>
              ${renderBadge(activeClass.type)}
            </div>
            ${renderBracketTree(activeClass, '', DRAWING_UI.locked)}
          </div>
        `
            : `<div class="bento-card rounded-2xl p-8 text-center text-slate-500 text-sm">Tidak ada kelas pada filter jenis ini.</div>`
        }
      `
      }
    </div>
  `;
};

export const handleDrawingAction = (action, state, actionEl = null) => {
  if (action === 'drawing-tab' && actionEl) {
    DRAWING_UI.tab = actionEl.dataset.tab === 'tatami' ? 'tatami' : 'brackets';
    return true;
  }

  if (action === 'drawing-pick-winner' && actionEl) {
    if (DRAWING_UI.locked) return true;
    const clsId = actionEl.dataset.classId;
    const roundIdx = Number(actionEl.dataset.round);
    const matchIdx = Number(actionEl.dataset.match);
    const side = actionEl.dataset.side === 'p2' ? 'p2' : 'p1';

    const targetClass = getAllClasses(DRAWING_UI.snapshot).find((c) => c.id === clsId);
    const match = targetClass?.tree?.rounds?.[roundIdx]?.[matchIdx];
    const picked = match?.[side];
    if (!match || !picked) return true;

    match.winner = picked;
    targetClass.tree.champion = propagateTreeWinners(targetClass.tree.rounds);
    showToast(`Pemenang dicatat: ${picked.name}`, 'success');
    return true;
  }

  if (action === 'drawing-regenerate') {
    if (DRAWING_UI.locked) return true;
    DRAWING_UI.snapshot = generateSnapshot(state);
    DRAWING_UI.publishedToKontingen = false;
    showToast('Drawing ulang berhasil dibuat.', 'success');
    return true;
  }

  if (action === 'drawing-toggle-lock') {
    DRAWING_UI.locked = !DRAWING_UI.locked;
    if (!DRAWING_UI.locked) DRAWING_UI.publishedToKontingen = false;
    showToast(DRAWING_UI.locked ? 'Bagan dikunci.' : 'Kunci dibuka (publikasi kontingen dijeda).', 'info');
    return true;
  }

  if (action === 'drawing-toggle-publish') {
    if (!DRAWING_UI.locked) return true;
    DRAWING_UI.publishedToKontingen = !DRAWING_UI.publishedToKontingen;
    showToast(
      DRAWING_UI.publishedToKontingen
        ? 'Bagan dipublikasikan ke sisi Kontingen.'
        : 'Publikasi ke Kontingen ditarik.',
      'success'
    );
    return true;
  }

  if (action === 'drawing-print-tatami') {
    const snap = DRAWING_UI.snapshot || generateSnapshot(state);
    const tName = state.tournaments[0]?.name || 'PAKARATE';
    const html = buildTatamiRunSheetHtml(tName, snap.generatedAt, snap.tatamis);
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      win.print();
    } else {
      showToast('Pop-up cetak diblokir browser.', 'error');
    }
    return true;
  }

  if (action === 'drawing-print-selected') {
    const snap = DRAWING_UI.snapshot || generateSnapshot(state);
    const tName = state.tournaments[0]?.name || 'PAKARATE';
    const kontingenSelect = document.querySelector('[data-drawing-print-kontingen]');
    const kontingenName = kontingenSelect ? kontingenSelect.value : '';

    const classesByType = getClassesByType(snap, DRAWING_UI.typeFilter);
    const activeClass = classesByType.find((c) => c.id === DRAWING_UI.selectedClassId) || classesByType[0];
    const classes = kontingenName
      ? getKontingenFilteredClasses(snap, kontingenName)
      : activeClass
        ? [activeClass]
        : [];

    const html = buildBracketPrintHtml(tName, kontingenName || activeClass?.name || '', snap.generatedAt, classes);
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      win.print();
    } else {
      showToast('Pop-up cetak diblokir browser.', 'error');
    }
    return true;
  }

  if (action === 'drawing-print' || action === 'drawing-download') {
    const snap = DRAWING_UI.snapshot || generateSnapshot(state);
    const tName = state.tournaments[0]?.name || 'PAKARATE';
    const kontingenName = actionEl?.dataset.kontingen ?? '';
    const classes = getKontingenFilteredClasses(snap, kontingenName);
    const html = buildBracketPrintHtml(tName, kontingenName, snap.generatedAt, classes);

    if (action === 'drawing-print') {
      const win = window.open('', '_blank');
      if (win) {
        win.document.write(html);
        win.document.close();
        win.focus();
        win.print();
      } else {
        showToast('Pop-up cetak diblokir browser.', 'error');
      }
      return true;
    }

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (kontingenName || 'Kelas').replace(/\s+/g, '-');
    a.href = url;
    a.download = `Bagan-${slug}.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Berhasil mengunduh Bagan-${slug}.html`, 'success');
    return true;
  }

  return false;
};

export const handleDrawingChange = (el, state) => {
  if (el.matches('[data-drawing-type-filter]')) {
    DRAWING_UI.typeFilter = el.value || 'ALL';
    DRAWING_UI.selectedClassId = '';
    return true;
  }

  if (el.matches('[data-drawing-class-select]')) {
    DRAWING_UI.selectedClassId = el.value;
    return true;
  }

  if (el.matches('[data-move-class-id]')) {
    const clsId = el.dataset.moveClassId;
    const targetTatamiNo = Number(el.value);
    const snap = DRAWING_UI.snapshot;
    if (!snap) return true;

    let movedClass = null;
    snap.tatamis.forEach((t) => {
      const idx = t.classes.findIndex((c) => c.id === clsId);
      if (idx !== -1) {
        [movedClass] = t.classes.splice(idx, 1);
      }
    });

    if (movedClass) {
      const dest = snap.tatamis.find((t) => t.tatamiNo === targetTatamiNo);
      if (dest) {
        dest.classes.push(movedClass);
        snap.tatamis = renumberTatamis(snap.tatamis);
        showToast(`${movedClass.name} dipindah ke Tatami ${targetTatamiNo}.`, 'info');
      }
    }
    return true;
  }

  if (el.matches('[data-drawing-tatami-count]')) {
    DRAWING_UI.tatamiCount = Number(el.value) || 4;
    if (!DRAWING_UI.locked) {
      DRAWING_UI.snapshot = generateSnapshot(state);
      DRAWING_UI.publishedToKontingen = false;
    }
    return true;
  }

  return false;
};