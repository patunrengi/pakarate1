import { store } from '../core/store.js';
import { closeModal, openModal, renderDataTable, showToast } from '../core/ui.js';
import { escapeHtml } from '../core/utils.js';

export const sortStandingsByMedals = (standings) =>
  [...standings]
    .sort((a, b) => b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

export const renderBracket = (state) => {
  const mode = state.tournaments[0]?.thirdPlaceMode || 'Juara 3 Bersama';

  return `
    <div class="space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-white">Bagan Pertandingan Otomatis</h1>
          <p class="text-sm text-slate-400">Hanya atlet Valid & kontingen Lunas yang diikutsertakan dalam bracket.</p>
        </div>
        <div class="flex gap-2">
          <button data-action="open-third-place-modal" class="px-3.5 py-2 rounded-xl glass-panel text-xs font-semibold text-slate-200 hover:bg-white/10">Pengaturan Juara 3</button>
          <button data-action="toast-info" data-msg="Bagan berhasil di-generate ulang!" class="px-4 py-2 rounded-xl bg-karate-600 hover:bg-karate-500 text-xs font-semibold text-white">Generate Bagan</button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <select class="neo-input rounded-xl px-3 py-2 text-xs"><option>Open</option><option>Festival</option></select>
        <select class="neo-input rounded-xl px-3 py-2 text-xs"><option>Kumite Perorangan</option><option>Kata Perorangan</option></select>
        <select class="neo-input rounded-xl px-3 py-2 text-xs"><option>Kadet (-50 kg)</option><option>Junior (-53 kg)</option></select>
        <select class="neo-input rounded-xl px-3 py-2 text-xs"><option>Putra</option><option>Putri</option></select>
      </div>

      <div class="bento-card rounded-2xl p-6 overflow-x-auto">
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-6 flex items-center justify-between">
          <span>Visualisasi Bracket — Semifinal & Final</span>
          <span class="text-emerald-400">Mode: ${escapeHtml(mode)}</span>
        </div>
        <div class="min-w-[680px] grid grid-cols-3 gap-8 items-center">
          <div class="space-y-8">
            <div class="space-y-1.5">
              <div class="text-[10px] text-slate-500 uppercase">Semifinal 1</div>
              <div class="rounded-xl overflow-hidden border border-white/10 bg-charcoal-950">
                <div class="px-3.5 py-2.5 flex justify-between items-center border-b border-white/5 bg-karate-600/10">
                  <span class="text-xs font-bold text-white">M. Alif Hidayat <span class="text-[10px] text-slate-400">(Wajo)</span></span>
                  <span class="text-xs font-extrabold text-karate-500">5</span>
                </div>
                <div class="px-3.5 py-2.5 flex justify-between items-center">
                  <span class="text-xs text-slate-400">Ilham Akbar <span class="text-[10px]">(Bone)</span></span>
                  <span class="text-xs text-slate-500">2</span>
                </div>
              </div>
            </div>
            <div class="space-y-1.5">
              <div class="text-[10px] text-slate-500 uppercase">Semifinal 2</div>
              <div class="rounded-xl overflow-hidden border border-white/10 bg-charcoal-950">
                <div class="px-3.5 py-2.5 flex justify-between items-center border-b border-white/5 bg-karate-600/10">
                  <span class="text-xs font-bold text-white">Rendra Kusuma <span class="text-[10px] text-slate-400">(Mks)</span></span>
                  <span class="text-xs font-extrabold text-karate-500">4</span>
                </div>
                <div class="px-3.5 py-2.5 flex justify-between items-center">
                  <span class="text-xs text-slate-400">Kevin Pratama <span class="text-[10px]">(Gowa)</span></span>
                  <span class="text-xs text-slate-500">1</span>
                </div>
              </div>
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="text-[10px] text-amber-400 uppercase font-bold tracking-wider">Final Perebutan Emas</div>
            <div class="rounded-xl overflow-hidden border border-karate-500/40 bg-charcoal-950 shadow-xl shadow-karate-600/10">
              <div class="px-4 py-3 flex justify-between items-center border-b border-white/5 bg-amber-400/10">
                <span class="text-xs font-bold text-white">M. Alif Hidayat</span>
                <span class="text-xs font-extrabold text-amber-300">3</span>
              </div>
              <div class="px-4 py-3 flex justify-between items-center">
                <span class="text-xs text-slate-300">Rendra Kusuma</span>
                <span class="text-xs text-slate-400">1</span>
              </div>
            </div>
          </div>

          <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 to-charcoal-950 border border-amber-400/30 text-center space-y-2">
            <i data-lucide="trophy" class="w-8 h-8 text-amber-400 mx-auto"></i>
            <div class="text-[10px] uppercase tracking-widest text-amber-300 font-bold">Juara 1 (Emas)</div>
            <div class="font-extrabold text-white">M. Alif Hidayat</div>
            <div class="text-xs text-slate-400">INKAI Wajo Raya</div>
          </div>
        </div>
      </div>
    </div>
  `;
};

export const renderResults = (state) => `
  <div class="space-y-6 animate-fade-up">
    <div>
      <h1 class="text-2xl font-bold text-white">Hasil Pertandingan</h1>
      <p class="text-sm text-slate-400">Hanya Super Admin yang memiliki akses menginput hasil pertandingan.</p>
    </div>
    <div class="bento-card rounded-2xl p-6 space-y-4">
      <h2 class="font-bold text-white text-sm">Input Hasil Cepat</h2>
      <form data-form="add-result" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
        <select name="className" class="neo-input rounded-xl px-3 py-2.5"><option>Kumite -50 kg Kadet Putra</option><option>Kata Beregu Junior Putra</option></select>
        <input name="gold" required placeholder="Juara 1 (Emas)" class="neo-input rounded-xl px-3 py-2.5" />
        <input name="silver" required placeholder="Juara 2 (Perak)" class="neo-input rounded-xl px-3 py-2.5" />
        <button type="submit" class="rounded-xl bg-karate-600 hover:bg-karate-500 text-white font-semibold px-4 py-2.5">Simpan Hasil</button>
      </form>
    </div>
    <div class="bento-card rounded-2xl p-6 space-y-3">
      <h2 class="font-bold text-white text-sm">Riwayat Hasil</h2>
      ${state.resultsHistory.map((r) => `
        <div class="p-4 rounded-xl bg-charcoal-950/70 border border-white/5 text-xs space-y-1">
          <div class="flex justify-between font-bold text-white text-sm"><span>${escapeHtml(r.className)}</span><span class="text-slate-500 font-normal text-xs">${escapeHtml(r.time)}</span></div>
          <div class="text-amber-300">🥇 ${escapeHtml(r.gold)}</div>
          <div class="text-slate-300">🥈 ${escapeHtml(r.silver)}</div>
          <div class="text-orange-300">🥉 ${escapeHtml(r.bronze)}</div>
        </div>
      `).join('')}
    </div>
  </div>
`;

export const renderStandings = (state) => {
  const sorted = sortStandingsByMedals(state.standings);
  const rowsHtml = sorted.map((s) => `
    <tr>
      <td class="py-3 px-4 font-bold">${s.rank}</td>
      <td class="py-3 px-4 font-semibold text-white">${escapeHtml(s.kontingen)}</td>
      <td class="py-3 px-4 text-center font-bold text-amber-300">${s.gold}</td>
      <td class="py-3 px-4 text-center">${s.silver}</td>
      <td class="py-3 px-4 text-center">${s.bronze}</td>
      <td class="py-3 px-4 text-center font-extrabold text-white">${s.gold + s.silver + s.bronze}</td>
    </tr>
  `).join('');

  return `
    <div class="space-y-6 animate-fade-up">
      <div>
        <h1 class="text-2xl font-bold text-white">Klasemen Medali</h1>
        <p class="text-sm text-slate-400">Urutan peringkat: Emas terbanyak &rarr; Perak &rarr; Perunggu.</p>
      </div>
      <div class="grid md:grid-cols-3 gap-4">
        ${sorted.slice(0, 3).map((s) => `
          <div class="bento-card rounded-2xl p-5 border ${s.rank === 1 ? 'border-amber-400/40 bg-amber-400/5' : s.rank === 2 ? 'border-slate-300/30' : 'border-orange-400/30'}">
            <div class="text-xs uppercase font-bold ${s.rank === 1 ? 'text-amber-300' : s.rank === 2 ? 'text-slate-300' : 'text-orange-300'}">Peringkat #${s.rank}</div>
            <div class="font-extrabold text-lg text-white mt-1">${escapeHtml(s.kontingen)}</div>
            <div class="flex gap-4 mt-4 text-xs font-bold">
              <span class="text-amber-300">🥇 ${s.gold}</span>
              <span class="text-slate-300">🥈 ${s.silver}</span>
              <span class="text-orange-300">🥉 ${s.bronze}</span>
            </div>
          </div>
        `).join('')}
      </div>
      ${renderDataTable({
        headers: [
          { label: '#' },
          { label: 'Kontingen' },
          { label: 'Emas', align: 'text-center' },
          { label: 'Perak', align: 'text-center' },
          { label: 'Perunggu', align: 'text-center' },
          { label: 'Total', align: 'text-center' },
        ],
        rowsHtml,
      })}
    </div>
  `;
};

const openThirdPlaceModal = () => {
  const mode = store.getState().tournaments[0]?.thirdPlaceMode || 'Juara 3 Bersama';
  openModal(`
    <form data-form="third-place-mode" class="space-y-4">
      <h3 class="text-lg font-bold text-white">Pengaturan Juara 3</h3>
      <div class="space-y-2.5 text-sm">
        <label class="flex items-start gap-3 p-3.5 rounded-xl bg-charcoal-950 border border-white/10 cursor-pointer">
          <input type="radio" name="thirdMode" value="Juara 3 Bersama" ${mode === 'Juara 3 Bersama' ? 'checked' : ''} class="mt-1 accent-karate-600" />
          <div><div class="font-semibold text-white">Juara 3 Bersama (Default)</div><div class="text-xs text-slate-400">Kedua semifinalis yang kalah otomatis meraih perunggu.</div></div>
        </label>
        <label class="flex items-start gap-3 p-3.5 rounded-xl bg-charcoal-950 border border-white/10 cursor-pointer">
          <input type="radio" name="thirdMode" value="Perebutan Juara 3" ${mode === 'Perebutan Juara 3' ? 'checked' : ''} class="mt-1 accent-karate-600" />
          <div><div class="font-semibold text-white">Perebutan Juara 3 Khusus</div><div class="text-xs text-slate-400">Diadakan pertandingan khusus untuk menentukan 1 peraih perunggu.</div></div>
        </label>
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" data-action="close-modal" class="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-sm font-semibold">Batal</button>
        <button type="submit" class="px-4 py-2 rounded-xl bg-karate-600 text-white text-sm font-semibold">Simpan</button>
      </div>
    </form>
  `, 'max-w-md');
};

export const handleBracketAction = (action) => {
  if (action !== 'open-third-place-modal') return false;
  openThirdPlaceModal();
  return true;
};

export const handleBracketSubmit = (formName, form) => {
  if (formName === 'third-place-mode') {
    const fd = new FormData(form);
    const mode = String(fd.get('thirdMode') || 'Juara 3 Bersama');
    store.update((state) => {
      if (state.tournaments[0]) state.tournaments[0].thirdPlaceMode = mode;
    });
    closeModal();
    showToast('Konfigurasi Juara 3 disimpan!');
    return true;
  }

  if (formName === 'add-result') {
    const fd = new FormData(form);
    const className = String(fd.get('className') || '');
    const gold = String(fd.get('gold') || '').trim();
    const silver = String(fd.get('silver') || '').trim();

    store.update((state) => {
      state.resultsHistory.unshift({
        id: `R-0${state.resultsHistory.length + 1}`,
        className,
        gold,
        silver,
        bronze: 'Sesuai mode bagan',
        mode: state.tournaments[0]?.thirdPlaceMode || 'Juara 3 Bersama',
        time: 'Baru saja',
      });
      store.appendLog('Input Hasil', `${className} — ${gold}`, 'Selesai');
    });

    showToast('Hasil pertandingan disimpan & klasemen diperbarui!');
    return true;
  }

  return false;
};