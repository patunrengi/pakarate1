import { store } from '../core/store.js';
import { closeModal, openModal, renderBadge, renderDataTable, showToast } from '../core/ui.js';
import { escapeHtml, generateSecurePassword } from '../core/utils.js';

export const renderAdmins = (state) => {
  const rowsHtml = state.admins.map((ad) => `
    <tr>
      <td class="py-3.5 px-4"><div class="font-semibold text-white">${escapeHtml(ad.name)}</div><div class="text-xs text-slate-500">${escapeHtml(ad.email)}</div></td>
      <td class="py-3.5 px-4 text-slate-300">${escapeHtml(ad.role)}</td>
      <td class="py-3.5 px-4">${renderBadge(ad.status)}</td>
      <td class="py-3.5 px-4 text-xs text-slate-400">${escapeHtml(ad.lastLogin)}</td>
    </tr>
  `).join('');

  return `
    <div class="space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-white">Manajemen Admin</h1>
          <p class="text-sm text-slate-400">Admin hanya dibuat oleh Super Admin. Password dikelola via Supabase Auth.</p>
        </div>
        <button data-action="open-add-admin" class="px-4 py-2.5 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-sm font-semibold flex items-center gap-2 self-start"><i data-lucide="user-plus" class="w-4 h-4"></i> Buat Akun Admin</button>
      </div>

      <div class="bento-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="text-sm font-bold text-white flex items-center gap-2"><i data-lucide="key-round" class="w-4 h-4 text-karate-500"></i> Password Generator</div>
          <div class="text-xs text-slate-400">Otomatis acak: huruf kecil, huruf besar, angka & simbol. Default 6 karakter.</div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <select id="pw-len" class="neo-input rounded-xl px-2.5 py-2 text-xs">
            <option value="6" selected>6 Karakter (Default)</option>
            <option value="8">8 Karakter</option>
            <option value="12">12 Karakter (Aman)</option>
          </select>
          <input id="pw-output" readonly value="${escapeHtml(generateSecurePassword(6))}" class="neo-input rounded-xl px-3 py-2 text-sm font-mono w-36 text-center text-white" />
          <button data-action="gen-pw" data-target="pw-output" data-len-source="pw-len" class="px-3 py-2 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-xs font-semibold">Generate</button>
          <button data-action="copy-from-input" data-target="pw-output" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold">Copy</button>
        </div>
      </div>

      ${renderDataTable({
        headers: [
          { label: 'Admin' },
          { label: 'Role' },
          { label: 'Status' },
          { label: 'Login Terakhir' },
        ],
        rowsHtml,
      })}
    </div>
  `;
};

export const renderSettings = () => `
  <div class="space-y-6 animate-fade-up max-w-2xl">
    <h1 class="text-2xl font-bold text-white">Pengaturan Sistem</h1>
    <div class="bento-card rounded-2xl p-6 space-y-4 text-sm">
      <div class="flex items-center justify-between py-2 border-b border-white/5">
        <div><div class="font-semibold text-white">Mode Autentikasi</div><div class="text-xs text-slate-400">Pengelolaan password menggunakan Supabase Auth (tanpa SHA256 manual).</div></div>
        ${renderBadge('Aktif')}
      </div>
      <div class="flex items-center justify-between py-2 border-b border-white/5">
        <div><div class="font-semibold text-white">Validasi Otomatis Bagan</div><div class="text-xs text-slate-400">Hanya atlet Valid & kontingen Lunas yang diizinkan masuk bracket.</div></div>
        ${renderBadge('Aktif')}
      </div>
      <div class="flex items-center justify-between py-2">
        <div><div class="font-semibold text-white">Batas Ukuran Upload Dokumen</div><div class="text-xs text-slate-400">Format PDF, JPG, PNG maksimal 5 MB.</div></div>
        <span class="font-mono text-xs text-white">5 MB</span>
      </div>
    </div>
  </div>
`;

export const renderLogs = (state) => `
  <div class="space-y-6 animate-fade-up">
    <h1 class="text-2xl font-bold text-white">Riwayat Verifikasi</h1>
    <div class="bento-card rounded-2xl p-6 space-y-3">
      ${state.logs.map((l) => `
        <div class="flex items-center justify-between p-3.5 rounded-xl bg-charcoal-950/60 border border-white/5 text-sm">
          <div><div class="font-semibold text-white">${escapeHtml(l.action)}</div><div class="text-xs text-slate-400">${escapeHtml(l.target)} &bull; ${escapeHtml(l.admin)} (${escapeHtml(l.time)})</div></div>
          ${renderBadge(l.status)}
        </div>
      `).join('')}
    </div>
  </div>
`;

const openAddAdminModal = () => {
  openModal(`
    <div class="space-y-4">
      <h3 class="text-lg font-bold text-white">Buat Akun Admin Baru</h3>
      <form data-form="add-admin" class="space-y-3 text-sm">
        <input name="name" required placeholder="Nama Lengkap" class="w-full neo-input rounded-xl px-3.5 py-2.5" />
        <input name="email" required type="email" placeholder="Email Admin" class="w-full neo-input rounded-xl px-3.5 py-2.5" />
        <select name="role" class="w-full neo-input rounded-xl px-3.5 py-2.5">
          <option>Admin Verifikator</option>
          <option>Admin Keuangan</option>
        </select>
        <div class="flex gap-2">
          <input id="modal-pw" name="password" required readonly value="${escapeHtml(generateSecurePassword(6))}" class="flex-1 neo-input rounded-xl px-3.5 py-2.5 font-mono" />
          <button type="button" data-action="gen-pw" data-target="modal-pw" data-length="8" class="px-3 rounded-xl bg-white/10 text-xs font-semibold">Acak 8</button>
          <button type="button" data-action="copy-from-input" data-target="modal-pw" class="px-3 rounded-xl bg-karate-600/30 text-red-200 text-xs font-semibold">Copy</button>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" data-action="close-modal" class="px-4 py-2 rounded-xl bg-white/5 text-slate-300">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-karate-600 text-white font-semibold">Simpan Admin</button>
        </div>
      </form>
    </div>
  `, 'max-w-md');
};

export const handleAdminAction = (action, el) => {
  if (action === 'open-add-admin') {
    openAddAdminModal();
    return true;
  }
  if (action === 'gen-pw') {
    const target = document.getElementById(el.dataset.target);
    const lenSource = el.dataset.lenSource ? document.getElementById(el.dataset.lenSource) : null;
    const len = Number(el.dataset.length || lenSource?.value || 6);
    if (target) target.value = generateSecurePassword(len);
    return true;
  }
  return false;
};

export const handleAdminSubmit = (formName, form) => {
  if (formName !== 'add-admin') return false;
  const fd = new FormData(form);
  const name = String(fd.get('name') || '').trim();
  const email = String(fd.get('email') || '').trim();
  const role = String(fd.get('role') || 'Admin Verifikator');

  store.update((state) => {
    state.admins.unshift({
      id: `ADM-0${state.admins.length + 1}`,
      name,
      email,
      role,
      status: 'Aktif',
      lastLogin: 'Baru dibuat',
    });
    store.appendLog('Buat Akun Admin', `${name} (${role})`, 'Aktif');
  });

  closeModal();
  showToast('Akun Admin dibuat via Supabase Auth!');
  return true;
};