import { MENUS } from './store.js';
import { escapeHtml, formatMakassarDateTime } from './utils.js';

const BADGE_MAP = {
  Valid: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Lunas: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Aktif: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  'Pendaftaran Dibuka': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Menunggu: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  'Menunggu Verifikasi': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  Draft: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  'Belum Bayar': 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  Selesai: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  Ditolak: 'bg-karate-500/15 text-karate-500 border-karate-500/30',
  Nonaktif: 'bg-karate-500/15 text-karate-500 border-karate-500/30',
  Open: 'bg-karate-600/20 text-red-300 border-karate-500/30',
  Festival: 'bg-slate-500/20 text-slate-200 border-slate-400/30',
};

const MENU_GROUPS = {
  super_admin: [
    { id: 'utama', label: 'Utama', items: ['ringkasan'] },
    {
      id: 'pendaftaran',
      label: 'Pendaftaran & Verifikasi',
      items: ['tournaments', 'classes', 'kontingen', 'athletes', 'kata-team', 'verify-docs', 'verify-pay'],
    },
    { id: 'tm-bagan', label: 'TM, Bagan & Tatami', items: ['tm-override', 'bracket'] },
    { id: 'hasil-sistem', label: 'Hasil & Sistem', items: ['results', 'standings', 'admins', 'settings'] },
  ],
  admin: [
    { id: 'utama', label: 'Utama', items: ['ringkasan'] },
    { id: 'verifikasi', label: 'Verifikasi', items: ['kontingen', 'verify-docs', 'verify-pay'] },
    { id: 'tm-arsip', label: 'TM & Arsip', items: ['tm-override', 'bracket', 'logs'] },
  ],
};

const openGroupsState = new Set(['utama', 'pendaftaran', 'verifikasi', 'tm-bagan', 'tm-arsip']);

export const toggleSidebarGroup = (groupId) => {
  if (!groupId) return;
  if (openGroupsState.has(groupId)) {
    openGroupsState.delete(groupId);
  } else {
    openGroupsState.add(groupId);
  }
};

export const refreshIcons = () => {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
};

export const renderBadge = (status) => {
  const cls = BADGE_MAP[status] || 'bg-slate-500/15 text-slate-300 border-slate-500/30';
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}">${escapeHtml(status)}</span>`;
};

export const showToast = (msg, type = 'success') => {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const palette =
    type === 'success'
      ? { cls: 'border-emerald-500/40 bg-charcoal-850/95 text-emerald-300', icon: 'check-circle-2' }
      : type === 'error'
        ? { cls: 'border-karate-500/40 bg-charcoal-850/95 text-red-300', icon: 'x-circle' }
        : { cls: 'border-amber-500/40 bg-charcoal-850/95 text-amber-300', icon: 'alert-triangle' };

  const el = document.createElement('div');
  el.className = `pointer-events-auto glass-panel border ${palette.cls} px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-up text-sm font-medium`;
  el.innerHTML = `<i data-lucide="${palette.icon}" class="w-4 h-4 shrink-0"></i><span>${escapeHtml(msg)}</span>`;
  container.appendChild(el);
  refreshIcons();
  setTimeout(() => el.remove(), 3500);
};

export const openModal = (html, maxWidth = 'max-w-2xl') => {
  const root = document.getElementById('modal-root');
  const content = document.getElementById('modal-content');
  if (!root || !content) return;

  content.className = `glass-panel rounded-2xl w-full ${maxWidth} p-6 relative animate-fade-up my-auto max-h-[92vh] overflow-y-auto`;
  content.innerHTML = html;
  root.classList.remove('hidden');
  root.classList.add('flex');
  refreshIcons();
};

export const closeModal = () => {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.classList.add('hidden');
  root.classList.remove('flex');
};

export const renderDataTable = ({ headers = [], rowsHtml = '', emptyText = 'Belum ada data.' }) => `
  <div class="bento-card rounded-2xl overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-charcoal-950/60 border-b border-white/10 text-xs uppercase text-slate-400">
          <tr>${headers.map((h) => `<th class="py-3.5 px-4 ${h.align || ''}">${escapeHtml(h.label)}</th>`).join('')}</tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          ${rowsHtml || `<tr><td colspan="${headers.length}" class="py-8 px-4 text-center text-slate-500">${escapeHtml(emptyText)}</td></tr>`}
        </tbody>
      </table>
    </div>
  </div>
`;

export const renderUploadDropzone = ({ title, hint, buttonLabel = 'Pilih File', inputName = 'file', accept = '.pdf,.jpg,.jpeg,.png' }) => `
  <div class="p-4 rounded-xl bg-charcoal-950/70 border border-dashed border-white/15 space-y-2">
    <div class="flex items-center justify-between gap-2">
      <div class="text-sm font-semibold text-white">${escapeHtml(title)}</div>
      <span class="text-[11px] text-slate-400">${escapeHtml(hint)}</span>
    </div>
    <div class="flex items-center gap-3 pt-1">
      <label class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer transition">
        ${escapeHtml(buttonLabel)}
        <input type="file" name="${escapeHtml(inputName)}" accept="${escapeHtml(accept)}" class="hidden" data-upload-input />
      </label>
      <span class="text-xs text-slate-400" data-upload-label>Belum ada file baru dipilih.</span>
    </div>
  </div>
`;

const renderNavItem = (m, activePage) => `
  <button data-action="navigate" data-page="${m.id}" class="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition ${
    activePage === m.id
      ? 'bg-karate-600 text-white shadow-lg shadow-karate-600/25'
      : 'text-slate-400 hover:text-white hover:bg-white/5'
  }">
    <i data-lucide="${m.icon}" class="w-4 h-4 shrink-0"></i>
    <span class="truncate">${escapeHtml(m.label)}</span>
  </button>
`;

const renderSidebarNav = (state) => {
  const menuItems = MENUS[state.role] || [];
  const groups = MENU_GROUPS[state.role];

  if (!groups) {
    return menuItems.map((m) => renderNavItem(m, state.page)).join('');
  }

  const menuMap = new Map(menuItems.map((m) => [m.id, m]));

  return groups
    .map((group) => {
      const items = group.items.map((id) => menuMap.get(id)).filter(Boolean);
      if (!items.length) return '';

      const hasActiveItem = items.some((m) => m.id === state.page);
      if (hasActiveItem) openGroupsState.add(group.id);
      const isOpen = openGroupsState.has(group.id);

      return `
        <div class="mb-2">
          <button
            type="button"
            data-action="toggle-nav-group"
            data-group-id="${escapeHtml(group.id)}"
            class="w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-slate-300 transition"
          >
            <span>${escapeHtml(group.label)}</span>
            <i data-lucide="chevron-down" class="w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}"></i>
          </button>
          ${isOpen ? `<div class="space-y-1 mt-1">${items.map((m) => renderNavItem(m, state.page)).join('')}</div>` : ''}
        </div>
      `;
    })
    .join('');
};

export const renderDashboardShell = (state, mainContentHtml) => {
  const roleLabel = state.role === 'super_admin' ? 'Super Admin' : state.role === 'admin' ? 'Admin' : 'Kontingen';
  const activeTournamentName = state.tournaments[0]?.name || 'PAKARATE SYSTEM';
  const nowWita = `${formatMakassarDateTime(new Date())} WITA`;

  return `
    <div class="min-h-screen flex flex-col lg:flex-row">
      ${state.mobileMenuOpen ? `<div data-action="toggle-mobile-menu" class="fixed inset-0 bg-black/60 z-40 lg:hidden"></div>` : ''}

      <aside class="fixed lg:sticky top-0 left-0 z-50 h-screen w-64 glass-panel border-r border-white/5 flex flex-col transition-transform duration-200 ${state.mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}">
        <div class="h-16 px-5 flex items-center justify-between border-b border-white/5 shrink-0">
          <div class="flex items-center gap-2.5 cursor-pointer" data-action="switch-role" data-role="public">
            <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-karate-500 to-karate-700 flex items-center justify-center font-extrabold text-white text-xs shadow-lg shadow-karate-600/30">PK</div>
            <div>
              <div class="font-extrabold text-sm tracking-tight text-white leading-none">PAKARATE<span class="text-karate-500">.</span></div>
              <div class="text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">${escapeHtml(roleLabel)}</div>
            </div>
          </div>
          <button data-action="toggle-mobile-menu" class="lg:hidden text-slate-400 p-1"><i data-lucide="x" class="w-5 h-5"></i></button>
        </div>

        <nav class="flex-1 overflow-y-auto px-3 py-4">
          ${renderSidebarNav(state)}
        </nav>

        <div class="p-3 border-t border-white/5 space-y-2 shrink-0">
          <button data-action="switch-role" data-role="public" class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 transition">
            <i data-lucide="globe" class="w-3.5 h-3.5"></i> Lihat Landing Page
          </button>
        </div>
      </aside>

      <div class="flex-1 flex flex-col min-w-0">
        <header class="sticky top-0 z-30 h-16 glass-panel border-b border-white/5 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div class="flex items-center gap-3 min-w-0">
            <button data-action="toggle-mobile-menu" class="lg:hidden p-2 rounded-lg bg-white/5 text-slate-300"><i data-lucide="menu" class="w-5 h-5"></i></button>
            <div class="hidden sm:flex items-center gap-2 text-xs text-slate-400 truncate">
              <span class="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
              <span class="truncate">${escapeHtml(activeTournamentName)}</span>
              <span class="text-slate-600">&bull;</span>
              <span id="dashboard-clock-wita" class="font-mono text-slate-300 shrink-0">${escapeHtml(nowWita)}</span>
            </div>
          </div>

          <div class="flex items-center gap-1.5 bg-charcoal-950/80 p-1 rounded-xl border border-white/10 shrink-0">
            <button data-action="switch-role" data-role="super_admin" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition ${state.role === 'super_admin' ? 'bg-karate-600 text-white' : 'text-slate-400 hover:text-white'}">Super Admin</button>
            <button data-action="switch-role" data-role="admin" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition ${state.role === 'admin' ? 'bg-karate-600 text-white' : 'text-slate-400 hover:text-white'}">Admin</button>
            <button data-action="switch-role" data-role="kontingen" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition ${state.role === 'kontingen' ? 'bg-karate-600 text-white' : 'text-slate-400 hover:text-white'}">Kontingen</button>
          </div>
        </header>

        <main id="main-content" class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          ${mainContentHtml}
        </main>
      </div>
    </div>
  `;
};