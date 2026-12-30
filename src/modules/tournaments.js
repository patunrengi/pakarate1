import { store } from '../core/store.js';
import { closeModal, openModal, renderBadge, renderDataTable, showToast } from '../core/ui.js';
import { escapeHtml, formatRp } from '../core/utils.js';

export const renderRingkasan = (state) => {
  if (state.role === 'admin') {
    return `
      <div class="space-y-6 animate-fade-up">
        <div>
          <h1 class="text-2xl font-bold text-white">Ringkasan Admin Verifikator</h1>
          <p class="text-sm text-slate-400">Fokus tugas: verifikasi dokumen atlet & validasi bukti pembayaran kontingen.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bento-card rounded-2xl p-5">
            <div class="flex items-center justify-between text-slate-400 text-xs font-medium"><span>Dokumen Menunggu</span><i data-lucide="file-clock" class="w-4 h-4 text-amber-400"></i></div>
            <div class="text-3xl font-extrabold text-white mt-3">${state.athletes.filter((a) => a.status === 'Menunggu').length}</div>
            <div class="text-xs text-amber-400 mt-1">Perlu segera ditinjau</div>
          </div>
          <div class="bento-card rounded-2xl p-5">
            <div class="flex items-center justify-between text-slate-400 text-xs font-medium"><span>Pembayaran Menunggu</span><i data-lucide="wallet" class="w-4 h-4 text-karate-500"></i></div>
            <div class="text-3xl font-extrabold text-white mt-3">${state.kontingens.filter((k) => k.paymentStatus === 'Menunggu Verifikasi').length}</div>
            <div class="text-xs text-slate-400 mt-1">Cek mutasi kontingen</div>
          </div>
          <div class="bento-card rounded-2xl p-5">
            <div class="flex items-center justify-between text-slate-400 text-xs font-medium"><span>Dokumen Valid</span><i data-lucide="check-circle" class="w-4 h-4 text-emerald-400"></i></div>
            <div class="text-3xl font-extrabold text-white mt-3">${state.athletes.filter((a) => a.status === 'Valid').length}</div>
            <div class="text-xs text-emerald-400 mt-1">Siap masuk bagan</div>
          </div>
          <div class="bento-card rounded-2xl p-5">
            <div class="flex items-center justify-between text-slate-400 text-xs font-medium"><span>Total Kontingen</span><i data-lucide="shield" class="w-4 h-4 text-slate-300"></i></div>
            <div class="text-3xl font-extrabold text-white mt-3">${state.kontingens.length}</div>
            <div class="text-xs text-slate-400 mt-1">Terdaftar aktif</div>
          </div>
        </div>
        <div class="bento-card rounded-2xl p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-bold text-white">Riwayat Verifikasi Terbaru</h2>
            <button data-action="navigate" data-page="logs" class="text-xs text-karate-500 hover:text-red-400 font-semibold">Lihat Semua &rarr;</button>
          </div>
          <div class="space-y-3">
            ${state.logs.slice(0, 4).map((l) => `
              <div class="flex items-center justify-between p-3 rounded-xl bg-charcoal-950/60 border border-white/5 text-sm">
                <div>
                  <div class="font-medium text-white">${escapeHtml(l.action)} — <span class="text-slate-300">${escapeHtml(l.target)}</span></div>
                  <div class="text-xs text-slate-500 mt-0.5">Oleh ${escapeHtml(l.admin)} &bull; ${escapeHtml(l.time)}</div>
                </div>
                ${renderBadge(l.status)}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  if (state.role === 'kontingen') {
    const activeK = state.kontingens[0];
    return `
      <div class="space-y-6 animate-fade-up">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-bold text-white">Halo, ${escapeHtml(activeK.name)}</h1>
            <p class="text-sm text-slate-400">Kelola atlet, tim Kata Beregu, dan status pembayaran kontingen Anda.</p>
          </div>
          <button data-action="navigate" data-page="register-athlete" class="px-4 py-2.5 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-sm font-semibold flex items-center gap-2 self-start shadow-lg shadow-karate-600/25">
            <i data-lucide="user-plus" class="w-4 h-4"></i> Daftar Atlet Baru
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bento-card rounded-2xl p-5">
            <div class="text-xs text-slate-400">Total Atlet Terdaftar</div>
            <div class="text-3xl font-extrabold text-white mt-2">${activeK.athletes}</div>
            <div class="text-xs text-emerald-400 mt-1">${activeK.docValid} Valid &bull; ${activeK.docPending} Menunggu</div>
          </div>
          <div class="bento-card rounded-2xl p-5">
            <div class="text-xs text-slate-400">Tim Kata Beregu</div>
            <div class="text-3xl font-extrabold text-white mt-2">${state.kataTeams.filter((t) => t.kontingen === activeK.name).length}</div>
            <div class="text-xs text-slate-400 mt-1">Khusus kelas Open</div>
          </div>
          <div class="bento-card rounded-2xl p-5">
            <div class="text-xs text-slate-400">Total Tagihan</div>
            <div class="text-2xl font-extrabold text-white mt-2">${formatRp(activeK.totalFee)}</div>
            <div class="mt-2">${renderBadge(activeK.paymentStatus)}</div>
          </div>
          <div class="bento-card rounded-2xl p-5">
            <div class="text-xs text-slate-400">Batas Akhir Revisi</div>
            <div class="text-xl font-extrabold text-white mt-2">${escapeHtml(state.tournaments[0]?.deadline || '-')}</div>
            <div class="text-xs text-amber-400 mt-1">Pastikan data sudah final</div>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-white">Ringkasan Super Admin</h1>
          <p class="text-sm text-slate-400">${escapeHtml(state.tournaments[0]?.name || '')} &bull; Pantauan real-time seluruh modul.</p>
        </div>
        <div class="flex gap-2">
          <button data-action="navigate" data-page="bracket" class="px-4 py-2 rounded-xl glass-panel hover:bg-white/10 text-xs sm:text-sm font-semibold text-white flex items-center gap-2"><i data-lucide="git-fork" class="w-4 h-4 text-karate-500"></i> Bagan Otomatis</button>
          <button data-action="open-add-tournament" class="px-4 py-2 rounded-xl bg-karate-600 hover:bg-karate-500 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-karate-600/25 flex items-center gap-2"><i data-lucide="plus" class="w-4 h-4"></i> Pertandingan</button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-4">
        <div class="bento-card rounded-2xl p-5 xl:col-span-3 flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-400">Total Kontingen</span>
            <div class="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><i data-lucide="shield" class="w-4 h-4 text-slate-200"></i></div>
          </div>
          <div class="mt-4">
            <div class="text-3xl font-extrabold text-white">42</div>
            <div class="text-xs text-emerald-400 mt-1">+6 kontingen minggu ini</div>
          </div>
        </div>

        <div class="bento-card rounded-2xl p-5 xl:col-span-3 flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-400">Total Atlet</span>
            <div class="w-8 h-8 rounded-lg bg-karate-600/15 flex items-center justify-center"><i data-lucide="users" class="w-4 h-4 text-karate-500"></i></div>
          </div>
          <div class="mt-4">
            <div class="text-3xl font-extrabold text-white">386</div>
            <div class="text-xs text-slate-400 mt-1">342 Valid &bull; 44 Menunggu</div>
          </div>
        </div>

        <div class="bento-card rounded-2xl p-5 xl:col-span-2 flex flex-col justify-between">
          <div class="flex items-center justify-between"><span class="text-xs font-medium text-slate-400">Total Kelas</span><i data-lucide="layers" class="w-4 h-4 text-slate-400"></i></div>
          <div class="mt-4"><div class="text-3xl font-extrabold text-white">64</div><div class="text-xs text-slate-400 mt-1">40 Open / 24 Fest</div></div>
        </div>

        <div class="bento-card rounded-2xl p-5 xl:col-span-2 flex flex-col justify-between">
          <div class="flex items-center justify-between"><span class="text-xs font-medium text-slate-400">Tim Beregu</span><i data-lucide="users-round" class="w-4 h-4 text-slate-400"></i></div>
          <div class="mt-4"><div class="text-3xl font-extrabold text-white">28</div><div class="text-xs text-slate-400 mt-1">Khusus kelas Open</div></div>
        </div>

        <div class="bento-card rounded-2xl p-5 xl:col-span-2 bg-gradient-to-br from-karate-700/30 to-charcoal-900 border-karate-500/30 flex flex-col justify-between">
          <div class="flex items-center justify-between"><span class="text-xs font-medium text-red-200">Total Pendapatan</span><i data-lucide="trending-up" class="w-4 h-4 text-red-300"></i></div>
          <div class="mt-4"><div class="text-xl font-extrabold text-white">Rp 84,6 Jt</div><div class="text-xs text-red-200/80 mt-1">Lunas terverifikasi</div></div>
        </div>

        <div class="bento-card rounded-2xl p-6 xl:col-span-7 space-y-5">
          <div class="flex items-center justify-between">
            <h2 class="font-bold text-white">Ringkasan Verifikasi & Pembayaran</h2>
            <span class="text-xs text-slate-400">Update otomatis</span>
          </div>
          <div class="grid sm:grid-cols-2 gap-4">
            <div class="p-4 rounded-xl bg-charcoal-950/70 border border-white/5 space-y-3">
              <div class="flex items-center justify-between text-xs"><span class="text-slate-400 font-medium">Verifikasi Dokumen</span><span class="text-white font-bold">88.6%</span></div>
              <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-gradient-to-r from-karate-600 to-emerald-500 rounded-full" style="width:88.6%"></div></div>
            </div>
            <div class="p-4 rounded-xl bg-charcoal-950/70 border border-white/5 space-y-3">
              <div class="flex items-center justify-between text-xs"><span class="text-slate-400 font-medium">Status Pembayaran</span><span class="text-white font-bold">78.5%</span></div>
              <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-emerald-500 rounded-full" style="width:78.5%"></div></div>
            </div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button data-action="navigate" data-page="verify-docs" class="p-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 text-left transition"><i data-lucide="file-check" class="w-4 h-4 text-emerald-400 mb-1.5"></i><div class="text-xs font-semibold text-white">Cek Dokumen</div></button>
            <button data-action="navigate" data-page="verify-pay" class="p-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 text-left transition"><i data-lucide="wallet" class="w-4 h-4 text-amber-400 mb-1.5"></i><div class="text-xs font-semibold text-white">Cek Bayar</div></button>
            <button data-action="navigate" data-page="results" class="p-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 text-left transition"><i data-lucide="award" class="w-4 h-4 text-karate-500 mb-1.5"></i><div class="text-xs font-semibold text-white">Input Hasil</div></button>
            <button data-action="navigate" data-page="admins" class="p-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 text-left transition"><i data-lucide="user-cog" class="w-4 h-4 text-sky-400 mb-1.5"></i><div class="text-xs font-semibold text-white">Kelola Admin</div></button>
          </div>
        </div>

        <div class="bento-card rounded-2xl p-6 xl:col-span-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-bold text-white">Aktivitas Terbaru</h2>
            <button data-action="navigate" data-page="verify-docs" class="text-xs text-karate-500 font-semibold">Detail</button>
          </div>
          <div class="space-y-3">
            ${state.logs.slice(0, 4).map((l) => `
              <div class="flex items-start justify-between gap-3 p-3 rounded-xl bg-charcoal-950/60 border border-white/5">
                <div class="min-w-0">
                  <div class="text-sm font-medium text-white truncate">${escapeHtml(l.action)}</div>
                  <div class="text-xs text-slate-400 truncate">${escapeHtml(l.target)}</div>
                  <div class="text-[11px] text-slate-500 mt-1">${escapeHtml(l.admin)} &bull; ${escapeHtml(l.time)}</div>
                </div>
                <div class="shrink-0">${renderBadge(l.status)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
};

export const renderTournaments = (state) => `
  <div class="space-y-6 animate-fade-up">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-white">Manajemen Pertandingan</h1>
        <p class="text-sm text-slate-400">Kelola jadwal, biaya kelas, rekening pembayaran, dan status pertandingan.</p>
      </div>
      <button data-action="open-add-tournament" class="px-4 py-2.5 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-sm font-semibold flex items-center gap-2 self-start shadow-lg shadow-karate-600/25">
        <i data-lucide="plus" class="w-4 h-4"></i> Tambah Pertandingan
      </button>
    </div>

    <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
      ${state.tournaments.map((t) => `
        <div class="bento-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="text-xs font-mono text-slate-400">${escapeHtml(t.id)}</span>
              ${renderBadge(t.status)}
            </div>
            <h3 class="font-bold text-lg text-white leading-snug">${escapeHtml(t.name)}</h3>
            <div class="mt-3 space-y-1.5 text-xs text-slate-400">
              <div class="flex items-center gap-2"><i data-lucide="calendar" class="w-3.5 h-3.5 text-karate-500"></i> ${escapeHtml(t.startDate)} s/d ${escapeHtml(t.endDate)}</div>
              <div class="flex items-center gap-2"><i data-lucide="map-pin" class="w-3.5 h-3.5 text-karate-500"></i> ${escapeHtml(t.location)}</div>
              <div class="flex items-center gap-2"><i data-lucide="clock" class="w-3.5 h-3.5 text-slate-500"></i> Batas Daftar: ${escapeHtml(t.deadline)}</div>
            </div>
          </div>
          <div class="border-t border-white/5 pt-3 flex items-center justify-between text-xs">
            <div class="text-slate-300 font-semibold">${t.kontingenCount} Kontingen &bull; ${t.athleteCount} Atlet</div>
            <button data-action="inspect-tournament" data-id="${escapeHtml(t.id)}" class="text-karate-500 hover:text-red-400 font-semibold">Kelola &rarr;</button>
          </div>
        </div>
      `).join('')}
    </div>
  </div>
`;

export const renderClasses = (state) => {
  const rowsHtml = state.classes.map((c) => `
    <tr class="hover:bg-white/[0.02]">
      <td class="py-3.5 px-4">
        <div class="font-semibold text-white">${escapeHtml(c.name)}</div>
        <div class="text-xs text-slate-500">${escapeHtml(c.note)}</div>
      </td>
      <td class="py-3.5 px-4">${renderBadge(c.type)}</td>
      <td class="py-3.5 px-4 text-slate-300">${escapeHtml(c.category)}</td>
      <td class="py-3.5 px-4 text-slate-300">${c.minAge}–${c.maxAge} th</td>
      <td class="py-3.5 px-4 text-slate-300">${c.maxWeight !== null ? `${c.minWeight}–${c.maxWeight} kg` : '—'}</td>
      <td class="py-3.5 px-4 text-slate-300">${escapeHtml(c.gender)}</td>
    </tr>
  `).join('');

  return `
    <div class="space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-white">Kelas Pertandingan</h1>
          <p class="text-sm text-slate-400">Kata Beregu hanya tersedia untuk Open. Kumite wajib memiliki batas berat badan.</p>
        </div>
        <button data-action="toast-info" data-msg="Form tambah kelas siap digunakan!" class="px-4 py-2.5 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-sm font-semibold flex items-center gap-2 self-start">
          <i data-lucide="plus" class="w-4 h-4"></i> Tambah Kelas
        </button>
      </div>
      ${renderDataTable({
        headers: [
          { label: 'Nama Kelas' },
          { label: 'Tipe' },
          { label: 'Jenis' },
          { label: 'Usia' },
          { label: 'Berat' },
          { label: 'Gender' },
        ],
        rowsHtml,
      })}
    </div>
  `;
};

export const openAddTournamentModal = () => {
  openModal(`
    <div class="flex items-center justify-between mb-5">
      <h3 class="text-lg font-bold text-white">Tambah Pertandingan Baru</h3>
      <button data-action="close-modal" class="p-1.5 rounded-lg hover:bg-white/10 text-slate-400"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form data-form="add-tournament" class="space-y-4 text-sm">
      <div class="grid sm:grid-cols-2 gap-3">
        <div class="sm:col-span-2">
          <label class="block text-xs text-slate-400 mb-1">Nama Pertandingan</label>
          <input name="name" required type="text" placeholder="Contoh: Piala Gubernur Sulsel 2027" class="w-full neo-input rounded-xl px-3.5 py-2.5" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Tanggal Mulai</label>
          <input name="startDate" required type="date" class="w-full neo-input rounded-xl px-3.5 py-2.5" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Tanggal Selesai</label>
          <input name="endDate" required type="date" class="w-full neo-input rounded-xl px-3.5 py-2.5" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Batas Akhir Pendaftaran</label>
          <input name="deadline" required type="date" class="w-full neo-input rounded-xl px-3.5 py-2.5" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">Status</label>
          <select name="status" class="w-full neo-input rounded-xl px-3.5 py-2.5">
            <option>Draft</option>
            <option>Pendaftaran Dibuka</option>
            <option>Pendaftaran Ditutup</option>
            <option>Selesai</option>
          </select>
        </div>
        <div class="sm:col-span-2">
          <label class="block text-xs text-slate-400 mb-1">Tempat Pelaksanaan</label>
          <input name="location" required type="text" placeholder="GOR / Sport Center" class="w-full neo-input rounded-xl px-3.5 py-2.5" />
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div><label class="block text-[11px] text-slate-400 mb-1">Biaya Kontingen</label><input name="kontingenFee" type="number" value="250000" class="w-full neo-input rounded-xl px-3 py-2 text-xs" /></div>
        <div><label class="block text-[11px] text-slate-400 mb-1">Kelas Open</label><input name="openFee" type="number" value="200000" class="w-full neo-input rounded-xl px-3 py-2 text-xs" /></div>
        <div><label class="block text-[11px] text-slate-400 mb-1">Kelas Festival</label><input name="festivalFee" type="number" value="150000" class="w-full neo-input rounded-xl px-3 py-2 text-xs" /></div>
        <div><label class="block text-[11px] text-slate-400 mb-1">Kata Beregu</label><input name="kataTeamFee" type="number" value="450000" class="w-full neo-input rounded-xl px-3 py-2 text-xs" /></div>
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-white/10">
        <button type="button" data-action="close-modal" class="px-4 py-2 rounded-xl bg-white/5 text-slate-300 font-semibold">Batal</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-karate-600 hover:bg-karate-500 text-white font-semibold">Simpan Pertandingan</button>
      </div>
    </form>
  `);
};

export const handleTournamentAction = (action, el) => {
  if (action === 'open-add-tournament') {
    openAddTournamentModal();
    return true;
  }
  if (action === 'inspect-tournament') {
    const t = store.getState().tournaments.find((x) => x.id === el.dataset.id);
    if (t) {
      showToast(`Membuka detail ${t.name} (${formatRp(t.fees.kontingen)}/kontingen)`, 'info');
    }
    return true;
  }
  return false;
};

export const handleTournamentSubmit = (formName, form) => {
  if (formName !== 'add-tournament') return false;
  const fd = new FormData(form);

  store.update((state) => {
    const newId = `T-00${state.tournaments.length + 1}`;
    const name = String(fd.get('name') || '').trim();
    state.tournaments.unshift({
      id: newId,
      name,
      startDate: String(fd.get('startDate') || ''),
      endDate: String(fd.get('endDate') || ''),
      deadline: String(fd.get('deadline') || ''),
      location: String(fd.get('location') || ''),
      kontingenCount: 0,
      athleteCount: 0,
      status: String(fd.get('status') || 'Draft'),
      fees: {
        kontingen: Number(fd.get('kontingenFee') || 250000),
        open: Number(fd.get('openFee') || 200000),
        festival: Number(fd.get('festivalFee') || 150000),
        kataTeam: Number(fd.get('kataTeamFee') || 450000),
      },
      bank: { name: 'Bank Mandiri', acc: '170-00-0987654-3', holder: 'Panitia Pakarate' },
      wa: '0812-3456-7890',
      thirdPlaceMode: 'Juara 3 Bersama',
    });
    store.appendLog('Tambah Pertandingan', name, 'Aktif');
  });

  closeModal();
  showToast('Pertandingan berhasil ditambahkan!');
  return true;
};