import { renderBadge } from '../core/ui.js';
import { escapeHtml } from '../core/utils.js';

export const computeCountdownParts = (targetIsoDate) => {
  const target = new Date(`${targetIsoDate}T08:00:00+08:00`).getTime();
  const diff = Math.max(0, target - Date.now());
  const totalSec = Math.floor(diff / 1000);

  return {
    days: String(Math.floor(totalSec / 86400)).padStart(2, '0'),
    hours: String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0'),
    mins: String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0'),
    secs: String(totalSec % 60).padStart(2, '0'),
  };
};

export const syncCountdownDom = (state) => {
  const activeT = state.tournaments[0];
  if (!activeT) return;
  const parts = computeCountdownParts(activeT.startDate);

  const map = {
    'cd-days': parts.days,
    'cd-hours': parts.hours,
    'cd-mins': parts.mins,
    'cd-secs': parts.secs,
  };

  Object.entries(map).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
};

export const renderPublicHomepage = (state) => {
  const activeT = state.tournaments[0];
  const cd = computeCountdownParts(activeT.startDate);

  return `
    <div class="min-h-screen flex flex-col">
      <header class="sticky top-0 z-40 glass-panel border-b border-white/5">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-karate-500 to-karate-700 flex items-center justify-center shadow-lg shadow-karate-600/30 font-extrabold text-white text-sm">PK</div>
            <div>
              <div class="font-extrabold tracking-tight text-white leading-none">PAKARATE<span class="text-karate-500">.</span></div>
              <div class="text-[10px] text-slate-400 tracking-widest uppercase">Tournament System</div>
            </div>
          </div>
          <div class="flex items-center gap-2 sm:gap-3">
            <button data-action="switch-role" data-role="kontingen" class="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition">Login Kontingen</button>
            <button data-action="switch-role" data-role="super_admin" class="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-karate-600 hover:bg-karate-500 text-white shadow-lg shadow-karate-600/25 transition">Buka Dashboard</button>
          </div>
        </div>
      </header>

      <section class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24 w-full">
        <div class="grid lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-7 space-y-6">
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-karate-600/15 border border-karate-500/30 text-red-300 text-xs font-semibold">
              <span class="w-2 h-2 rounded-full bg-karate-500 animate-pulse"></span>
              ${escapeHtml(activeT.status)}
            </div>
            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
              ${escapeHtml(activeT.name)}
            </h1>
            <p class="text-slate-400 text-base sm:text-lg max-w-2xl leading-relaxed">
              Platform manajemen turnamen karate terpadu dengan verifikasi dokumen otomatis, bagan digital presisi, dan klasemen medali real-time.
            </p>
            <div class="flex flex-wrap gap-4 text-sm text-slate-300">
              <div class="flex items-center gap-2 glass-panel px-3.5 py-2 rounded-xl">
                <i data-lucide="calendar" class="w-4 h-4 text-karate-500"></i>
                <span>${escapeHtml(activeT.startDate)} s/d ${escapeHtml(activeT.endDate)}</span>
              </div>
              <div class="flex items-center gap-2 glass-panel px-3.5 py-2 rounded-xl">
                <i data-lucide="map-pin" class="w-4 h-4 text-karate-500"></i>
                <span>${escapeHtml(activeT.location)}</span>
              </div>
            </div>
            <div class="flex flex-wrap gap-3 pt-2">
              <button data-action="go-register-athlete" class="px-6 py-3 rounded-xl bg-gradient-to-r from-karate-600 to-karate-700 hover:from-karate-500 hover:to-karate-600 text-white font-semibold shadow-xl shadow-karate-600/30 flex items-center gap-2 transition">
                <i data-lucide="user-plus" class="w-4 h-4"></i>
                Daftar Kontingen Sekarang
              </button>
              <button data-action="scroll-standings" class="px-6 py-3 rounded-xl glass-panel hover:bg-white/10 text-slate-200 font-semibold flex items-center gap-2 transition">
                <i data-lucide="medal" class="w-4 h-4 text-amber-400"></i>
                Lihat Klasemen
              </button>
            </div>
          </div>

          <div class="lg:col-span-5 space-y-4">
            <div class="bento-card rounded-3xl p-6 sm:p-7">
              <div class="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4 flex items-center justify-between">
                <span>Countdown Pertandingan</span>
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
                <div class="bg-charcoal-950/70 rounded-2xl p-3 border border-white/5">
                  <div id="cd-secs" class="text-2xl sm:text-3xl font-extrabold text-karate-500">${cd.secs}</div>
                  <div class="text-[11px] text-slate-400 mt-0.5">Detik</div>
                </div>
              </div>
              <div class="border-t border-white/5 pt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div class="text-slate-400 text-xs">Kontak Panitia</div>
                  <div class="font-semibold text-white mt-0.5">${escapeHtml(activeT.wa)}</div>
                </div>
                <div>
                  <div class="text-slate-400 text-xs">Batas Daftar</div>
                  <div class="font-semibold text-white mt-0.5">${escapeHtml(activeT.deadline)}</div>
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

      <section id="klasemen-public" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full">
        <div class="bento-card rounded-3xl p-6 sm:p-8">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 class="text-xl sm:text-2xl font-bold text-white">Klasemen Medali Sementara</h2>
              <p class="text-sm text-slate-400">Urutan berdasarkan Emas terbanyak, Perak, lalu Perunggu.</p>
            </div>
            <span class="text-xs text-slate-400 flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-emerald-400"></span> Update Real-time</span>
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
              <tbody class="divide-y divide-white/5">
                ${state.standings.map((s) => `
                  <tr class="hover:bg-white/[0.03] transition">
                    <td class="py-3.5 px-3 font-bold">
                      <span class="inline-flex w-7 h-7 rounded-lg items-center justify-center ${s.rank === 1 ? 'bg-amber-400/20 text-amber-300' : s.rank === 2 ? 'bg-slate-300/20 text-slate-200' : s.rank === 3 ? 'bg-orange-400/20 text-orange-300' : 'bg-white/5 text-slate-400'}">${s.rank}</span>
                    </td>
                    <td class="py-3.5 px-3 font-semibold text-white">${escapeHtml(s.kontingen)}</td>
                    <td class="py-3.5 px-3 text-center font-bold text-amber-300">${s.gold}</td>
                    <td class="py-3.5 px-3 text-center font-semibold text-slate-300">${s.silver}</td>
                    <td class="py-3.5 px-3 text-center font-semibold text-orange-300">${s.bronze}</td>
                    <td class="py-3.5 px-3 text-center font-extrabold text-white">${s.gold + s.silver + s.bronze}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <footer class="mt-auto border-t border-white/5 py-6 text-center text-xs text-slate-500">
        &copy; 2026 PAKARATE SYSTEM — Karate Tournament Management Platform. ${renderBadge('Frontend Demo')}
      </footer>
    </div>
  `;
};