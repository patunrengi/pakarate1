import { renderBadge } from '../core/ui.js';
import { escapeHtml, formatMakassarDate, formatMakassarDateTime, formatRp } from '../core/utils.js';

const PUBLIC_UI = {
  classFilter: 'Semua', // 'Semua' | 'Open' | 'Festival'
  standingQuery: '',
};

const getFeaturedTournament = (state) => {
  if (state.featuredTournamentId) {
    const found = state.tournaments.find((t) => t.id === state.featuredTournamentId);
    if (found) return found;
  }
  return state.tournaments[0];
};

const shouldShowStandings = (tournament) =>
  tournament && (tournament.status === 'Berlangsung' || tournament.status === 'Selesai');

export const setPublicClassFilter = (filter) => {
  PUBLIC_UI.classFilter = filter;
};

export const setPublicStandingQuery = (query) => {
  PUBLIC_UI.standingQuery = String(query || '').trim();
};

const buildWaLink = (phone, tournamentName) => {
  const digits = String(phone || '').replace(/\D/g, '');
  const intl = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const text = encodeURIComponent(`Halo Panitia ${tournamentName}, saya ingin bertanya mengenai pendaftaran kontingen.`);
  return `https://wa.me/${intl}?text=${text}`;
};

export const computeCountdownParts = (targetIsoDate) => {
  const target = new Date(`${targetIsoDate}T08:00:00+08:00`).getTime();
  const rawDiff = target - Date.now();
  const isStarted = rawDiff <= 0;
  const totalSec = Math.floor(Math.max(0, rawDiff) / 1000);

  return {
    isStarted,
    days: String(Math.floor(totalSec / 86400)).padStart(2, '0'),
    hours: String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0'),
    mins: String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0'),
    secs: String(totalSec % 60).padStart(2, '0'),
  };
};

export const syncCountdownDom = (state) => {
  const activeT = getFeaturedTournament(state);
  if (!activeT) return;
  const parts = computeCountdownParts(activeT.startDate);

  const map = {
    'cd-days': parts.days,
    'cd-hours': parts.hours,
    'cd-mins': parts.mins,
    'cd-secs': parts.secs,
    'live-clock-wita': `${formatMakassarDateTime(new Date())} WITA`,
  };

  Object.entries(map).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });

  const statusEl = document.getElementById('cd-status');
  if (statusEl) {
    statusEl.textContent = parts.isStarted ? 'Pertandingan Sedang Berlangsung' : 'Menuju Hari Pertandingan';
  }
};

export const filterStandingsRowsHtml = (standings, query) => {
  const q = String(query || '').toLowerCase();
  const filtered = q
    ? standings.filter((s) => s.kontingen.toLowerCase().includes(q))
    : standings;

  if (!filtered.length) {
    return `<tr><td colspan="6" class="py-8 px-3 text-center text-slate-500 text-sm">Kontingen "${escapeHtml(query)}" tidak ditemukan.</td></tr>`;
  }

  return filtered
    .map(
      (s) => `
      <tr class="hover:bg-white/[0.03] transition ${s.rank <= 3 ? 'bg-white/[0.015]' : ''}">
        <td class="py-3.5 px-3 font-bold">
          <span class="inline-flex w-7 h-7 rounded-lg items-center justify-center ${
            s.rank === 1
              ? 'bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40'
              : s.rank === 2
                ? 'bg-slate-300/20 text-slate-200 ring-1 ring-slate-300/30'
                : s.rank === 3
                  ? 'bg-orange-400/20 text-orange-300 ring-1 ring-orange-400/30'
                  : 'bg-white/5 text-slate-400'
          }">${s.rank}</span>
        </td>
        <td class="py-3.5 px-3 font-semibold text-white">${escapeHtml(s.kontingen)}</td>
        <td class="py-3.5 px-3 text-center font-bold text-amber-300">${s.gold}</td>
        <td class="py-3.5 px-3 text-center font-semibold text-slate-300">${s.silver}</td>
        <td class="py-3.5 px-3 text-center font-semibold text-orange-300">${s.bronze}</td>
        <td class="py-3.5 px-3 text-center font-extrabold text-white">${s.gold + s.silver + s.bronze}</td>
      </tr>
    `
    )
    .join('');
};

export const renderPublicHomepage = (state) => {
  const activeT = getFeaturedTournament(state);
  if (!activeT) {
    return `<div class="min-h-screen flex items-center justify-center text-slate-400 text-sm">Belum ada pertandingan yang ditampilkan.</div>`;
  }

  const cd = computeCountdownParts(activeT.startDate);
  const nowWita = `${formatMakassarDateTime(new Date())} WITA`;
  const waHref = buildWaLink(activeT.wa, activeT.name);
  const showStandings = shouldShowStandings(activeT);

  const filteredClasses =
    PUBLIC_UI.classFilter === 'Semua'
      ? state.classes
      : state.classes.filter((c) => c.type === PUBLIC_UI.classFilter);

  return `
    <div class="min-h-screen flex flex-col scroll-smooth">
      <!-- Navbar -->
      <header class="sticky top-0 z-40 glass-panel border-b border-white/5">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-karate-500 to-karate-700 flex items-center justify-center shadow-lg shadow-karate-600/30 font-extrabold text-white text-sm">PK</div>
            <div>
              <div class="font-extrabold tracking-tight text-white leading-none">PAKARATE<span class="text-karate-500">.</span></div>
              <div class="text-[10px] text-slate-400 tracking-widest uppercase">Tournament System</div>
            </div>
          </div>

          <nav class="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            <a href="#biaya" class="hover:text-white transition">Biaya & Info</a>
            <a href="#kelas" class="hover:text-white transition">Kelas</a>
            <a href="#alur" class="hover:text-white transition">Alur Daftar</a>
            ${showStandings ? `<a href="#klasemen-public" class="hover:text-white transition">Klasemen</a>` : ''}
          </nav>

          <div class="flex items-center gap-2 sm:gap-3">
            <button data-action="switch-role" data-role="kontingen" class="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition">Masuk</button>
            <button data-action="go-register-athlete" class="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-karate-600 hover:bg-karate-500 text-white shadow-lg shadow-karate-600/25 transition">Daftar</button>
          </div>
        </div>

        <!-- Mobile Quick-Jump Strip -->
        <div class="md:hidden border-t border-white/5 px-4 py-2 flex items-center gap-4 overflow-x-auto text-[11px] font-semibold text-slate-300 whitespace-nowrap">
          <a href="#biaya" class="hover:text-white">Biaya & Info</a>
          <a href="#kelas" class="hover:text-white">Kelas</a>
          <a href="#alur" class="hover:text-white">Alur Daftar</a>
          ${showStandings ? `<a href="#klasemen-public" class="hover:text-white">Klasemen</a>` : ''}
        </div>
      </header>

      <!-- Hero Section (Hanya Turnamen Pilihan Super Admin) -->
      <section class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24 w-full">
        <div class="grid lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-7 space-y-6">
            <div class="flex flex-wrap items-center gap-2">
              <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-karate-600/15 border border-karate-500/30 text-red-300 text-xs font-semibold">
                <span class="w-2 h-2 rounded-full bg-karate-500 animate-pulse"></span>
                ${escapeHtml(activeT.status)}
              </div>
              <div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-mono">
                <i data-lucide="clock" class="w-3.5 h-3.5 text-emerald-400"></i>
                <span id="live-clock-wita">${escapeHtml(nowWita)}</span>
              </div>
            </div>

            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
              ${escapeHtml(activeT.name)}
            </h1>
            <p class="text-slate-400 text-base sm:text-lg max-w-2xl leading-relaxed">
              Platform manajemen turnamen karate terpadu dengan verifikasi dokumen otomatis, penyaringan kelas Open/Festival, bagan digital presisi, dan klasemen medali real-time.
            </p>
            <div class="flex flex-wrap gap-3 text-sm text-slate-300">
              <div class="flex items-center gap-2 glass-panel px-3.5 py-2 rounded-xl">
                <i data-lucide="calendar" class="w-4 h-4 text-karate-500"></i>
                <span>${escapeHtml(formatMakassarDate(activeT.startDate))} – ${escapeHtml(formatMakassarDate(activeT.endDate))}</span>
              </div>
              <div class="flex items-center gap-2 glass-panel px-3.5 py-2 rounded-xl">
                <i data-lucide="map-pin" class="w-4 h-4 text-karate-500"></i>
                <span>${escapeHtml(activeT.location)}</span>
              </div>
            </div>
            <div class="flex flex-wrap gap-3 pt-2">
              <button data-action="go-register-athlete" class="px-7 py-3 rounded-xl bg-gradient-to-r from-karate-600 to-karate-700 hover:from-karate-500 hover:to-karate-600 text-white font-semibold shadow-xl shadow-karate-600/30 flex items-center gap-2 transition">
                <i data-lucide="user-plus" class="w-4 h-4"></i>
                Daftar
              </button>
              <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="px-6 py-3 rounded-xl glass-panel hover:bg-emerald-600/15 border-emerald-500/30 text-emerald-300 font-semibold flex items-center gap-2 transition">
                <i data-lucide="message-circle" class="w-4 h-4"></i>
                Tanya Panitia (WA)
              </a>
            </div>
          </div>

          <!-- Countdown Card -->
          <div class="lg:col-span-5 space-y-4">
            <div class="bento-card rounded-3xl p-6 sm:p-7">
              <div class="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4 flex items-center justify-between">
                <span id="cd-status">${cd.isStarted ? 'Pertandingan Sedang Berlangsung' : 'Menuju Hari Pertandingan'}</span>
                <i data-lucide="timer" class="w-4 h-4 text-karate-500"></i>
              </div>
              <div id="countdown-grid" class="grid grid-cols-4 gap-3 text-center mb-6">
                <div class="bg-charcoal-950/70 rounded-2xl p-3 border border-white/5">
                  <div id="cd-days" class="text-2xl sm:text-3xl font-extrabold text-white">${cd.days}</div>
                  <div class="text-[11px] text-slate-400 mt-0.5">Hari</div>
                </div>
                <div class="bg-charcoal-950/70 rounded-2xl p-3 border border-white/5">
                  <div id="cd-hours" class="text-2xl sm:text-3xl font-extrabold text-white">${cd.hours}</div>
                  <div class="text-[11px] text-slate-400 mt-0.5">Jam</div>
                </div>
                <div class="bg-charcoal-950/70 rounded-2xl p-3 border border-white/5">
                  <div id="cd-mins" class="text-2xl sm:text-3xl font-extrabold text-white">${cd.mins}</div>
                  <div class="text-[11px] text-slate-400 mt-0.5">Menit</div>
                </div>
                <div class="bg-karate-600/10 rounded-2xl p-3 border border-karate-500/40 shadow-inner shadow-karate-600/10">
                  <div id="cd-secs" class="text-2xl sm:text-3xl font-extrabold text-karate-500">${cd.secs}</div>
                  <div class="text-[11px] text-red-300 mt-0.5">Detik</div>
                </div>
              </div>
              <div class="border-t border-white/5 pt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div class="text-slate-400 text-xs">Batas Daftar</div>
                  <div class="font-semibold text-amber-300 mt-0.5">${escapeHtml(formatMakassarDate(activeT.deadline))}</div>
                </div>
                <div>
                  <div class="text-slate-400 text-xs">Kontak Panitia</div>
                  <div class="font-semibold text-white mt-0.5">${escapeHtml(activeT.wa)}</div>
                </div>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="bento-card rounded-2xl p-4">
                <div class="text-2xl font-extrabold text-white">${activeT.kontingenCount}</div>
                <div class="text-xs text-slate-400">Kontingen Terdaftar</div>
              </div>
              <div class="bento-card rounded-2xl p-4">
                <div class="text-2xl font-extrabold text-white">${activeT.athleteCount}</div>
                <div class="text-xs text-slate-400">Atlet Siap Tanding</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Informasi & Rincian Biaya Pertandingan Terpilih -->
      <section id="biaya" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
        <div class="bento-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 class="text-2xl font-bold text-white">Informasi & Rincian Biaya</h2>
              <p class="text-sm text-slate-400">Detail resmi pendaftaran untuk ${escapeHtml(activeT.name)}.</p>
            </div>
            ${renderBadge(activeT.status)}
          </div>

          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="p-4 rounded-2xl bg-charcoal-950/70 border border-white/5">
              <div class="text-xs text-slate-400">Biaya Kontingen</div>
              <div class="text-xl font-extrabold text-white mt-1">${formatRp(activeT.fees.kontingen)}</div>
            </div>
            <div class="p-4 rounded-2xl bg-charcoal-950/70 border border-white/5">
              <div class="text-xs text-slate-400">Kelas Open</div>
              <div class="text-xl font-extrabold text-white mt-1">${formatRp(activeT.fees.open)}</div>
            </div>
            <div class="p-4 rounded-2xl bg-charcoal-950/70 border border-white/5">
              <div class="text-xs text-slate-400">Kelas Festival</div>
              <div class="text-xl font-extrabold text-white mt-1">${formatRp(activeT.fees.festival)}</div>
            </div>
            <div class="p-4 rounded-2xl bg-charcoal-950/70 border border-white/5">
              <div class="text-xs text-slate-400">Kata Beregu</div>
              <div class="text-xl font-extrabold text-white mt-1">${formatRp(activeT.fees.kataTeam)}</div>
            </div>
          </div>

          <div class="p-4 rounded-2xl bg-charcoal-950/70 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="space-y-0.5 text-sm">
              <div class="text-xs text-slate-400">Rekening Pembayaran Resmi</div>
              <div class="font-bold text-white">${escapeHtml(activeT.bank.name)} &bull; <span class="font-mono">${escapeHtml(activeT.bank.acc)}</span></div>
              <div class="text-xs text-slate-400">a.n. ${escapeHtml(activeT.bank.holder)}</div>
            </div>
            <button data-action="copy" data-copy="${escapeHtml(activeT.bank.acc)}" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold shrink-0 transition">
              Salin Nomor Rekening
            </button>
          </div>
        </div>
      </section>

      <!-- Preview Kategori & Kelas Pertandingan -->
      <section id="kelas" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold text-white">Kelas Pertandingan</h2>
            <p class="text-sm text-slate-400">Kategori usia, gender, dan batas berat badan yang tersedia.</p>
          </div>
          <div class="flex items-center gap-1.5 bg-charcoal-950/80 p-1 rounded-xl border border-white/10 self-start">
            ${['Semua', 'Open', 'Festival']
              .map(
                (f) => `
              <button
                data-action="filter-public-class"
                data-filter="${f}"
                class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  PUBLIC_UI.classFilter === f ? 'bg-karate-600 text-white' : 'text-slate-400 hover:text-white'
                }">${f}</button>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          ${filteredClasses
            .slice(0, 8)
            .map(
              (c) => `
            <div class="bento-card rounded-2xl p-4 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                ${renderBadge(c.type)}
                <span class="text-[11px] text-slate-400">${escapeHtml(c.gender)}</span>
              </div>
              <div class="font-semibold text-sm text-white leading-snug">${escapeHtml(c.name)}</div>
              <div class="text-xs text-slate-400">
                ${escapeHtml(c.ageGroup)} (${c.minAge}–${c.maxAge} th)
                ${c.maxWeight !== null ? ` &bull; ${c.minWeight}–${c.maxWeight} kg` : ''}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <!-- Alur Pendaftaran -->
      <section id="alur" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
        <div class="bento-card rounded-3xl p-6 sm:p-8">
          <h2 class="text-xl sm:text-2xl font-bold text-white mb-6">Alur Pendaftaran Kontingen</h2>
          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div class="p-4 rounded-2xl bg-charcoal-950/70 border border-white/5"><div class="text-karate-500 font-extrabold">01</div><div class="font-semibold text-white mt-1">Profil Kontingen</div><div class="text-xs text-slate-400 mt-1">Lengkapi data manajer & kontak aktif.</div></div>
            <div class="p-4 rounded-2xl bg-charcoal-950/70 border border-white/5"><div class="text-karate-500 font-extrabold">02</div><div class="font-semibold text-white mt-1">Input Atlet & Kelas</div><div class="text-xs text-slate-400 mt-1">NIK 16 digit, dokumen (PDF/JPG/PNG maks 5 MB), maks 4 kelas perorangan + Kata Beregu Open.</div></div>
            <div class="p-4 rounded-2xl bg-charcoal-950/70 border border-white/5"><div class="text-karate-500 font-extrabold">03</div><div class="font-semibold text-white mt-1">Pembayaran & Cek</div><div class="text-xs text-slate-400 mt-1">Unggah bukti transfer untuk verifikasi admin.</div></div>
            <div class="p-4 rounded-2xl bg-charcoal-950/70 border border-white/5"><div class="text-karate-500 font-extrabold">04</div><div class="font-semibold text-white mt-1">Siap Bertanding</div><div class="text-xs text-slate-400 mt-1">Masuk bagan otomatis setelah Valid & Lunas.</div></div>
          </div>
        </div>
      </section>

      <!-- Klasemen Medali (Muncul Hanya Saat Status Berlangsung / Selesai) -->
      ${
        showStandings
          ? `
        <section id="klasemen-public" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
          <div class="bento-card rounded-3xl p-6 sm:p-8">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white">Klasemen Medali ${activeT.status === 'Selesai' ? 'Akhir' : 'Sementara'}</h2>
                <p class="text-sm text-slate-400">Urutan berdasarkan Emas terbanyak, Perak, lalu Perunggu.</p>
              </div>
              <div class="relative w-full sm:w-64">
                <i data-lucide="search" class="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
                <input
                  type="search"
                  data-public-standing-search
                  value="${escapeHtml(PUBLIC_UI.standingQuery)}"
                  placeholder="Cari kontingen..."
                  class="w-full neo-input rounded-xl pl-9 pr-3 py-2 text-xs"
                />
              </div>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead>
                  <tr class="border-b border-white/10 text-slate-400 text-xs uppercase tracking-wider">
                    <th class="py-3 px-3">Peringkat</th>
                    <th class="py-3 px-3">Kontingen</th>
                    <th class="py-3 px-3 text-center">Emas</th>
                    <th class="py-3 px-3 text-center">Perak</th>
                    <th class="py-3 px-3 text-center">Perunggu</th>
                    <th class="py-3 px-3 text-center">Total</th>
                  </tr>
                </thead>
                <tbody id="public-standings-body" class="divide-y divide-white/5">
                  ${filterStandingsRowsHtml(state.standings, PUBLIC_UI.standingQuery)}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      `
          : ''
      }

      <!-- Bottom CTA Banner -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 w-full">
        <div class="rounded-3xl bg-gradient-to-r from-karate-800/70 via-karate-700/40 to-charcoal-900 border border-karate-500/30 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div class="space-y-1.5">
            <h3 class="text-xl sm:text-2xl font-extrabold text-white">Siap Mendaftarkan Kontingen Anda?</h3>
            <p class="text-sm text-red-100/80">Pastikan seluruh dokumen atlet valid sebelum batas akhir pendaftaran ${escapeHtml(formatMakassarDate(activeT.deadline))}.</p>
          </div>
          <div class="flex flex-wrap gap-3 shrink-0">
            <button data-action="go-register-athlete" class="px-6 py-3 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-sm font-semibold shadow-lg shadow-karate-600/30 transition">
              Daftar
            </button>
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition">
              Hubungi Panitia
            </a>
          </div>
        </div>
      </section>

      <footer class="mt-auto border-t border-white/5 py-8 px-4 sm:px-6 lg:px-8">
        <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div class="text-center sm:text-left space-y-1">
            <div class="font-bold text-white">PAKARATE<span class="text-karate-500">.</span> Tournament System</div>
            <div>Waktu Resmi: Asia/Makassar (WITA) &bull; Kontak Sekretariat: ${escapeHtml(activeT.wa)}</div>
          </div>
          <div class="flex flex-wrap items-center justify-center gap-4">
            <a href="#biaya" class="hover:text-white transition">Biaya & Info</a>
            <a href="#kelas" class="hover:text-white transition">Kelas</a>
            ${showStandings ? `<a href="#klasemen-public" class="hover:text-white transition">Klasemen</a>` : ''}
          </div>
        </div>
      </footer>
    </div>
  `;
};