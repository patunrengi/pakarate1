import { store } from '../core/store.js';
import { renderBadge, renderDataTable, renderUploadDropzone, showToast } from '../core/ui.js';
import { escapeHtml, formatRp } from '../core/utils.js';

export const renderKontingen = (state) => {
  const rowsHtml = state.kontingens.map((k) => `
    <tr class="hover:bg-white/[0.02]">
      <td class="py-3.5 px-4">
        <div class="font-semibold text-white">${escapeHtml(k.name)}</div>
        <div class="text-xs text-slate-500">${escapeHtml(k.city)}</div>
      </td>
      <td class="py-3.5 px-4">
        <div class="text-slate-200">${escapeHtml(k.manager)}</div>
        <div class="text-xs text-slate-500">${escapeHtml(k.phone)}</div>
      </td>
      <td class="py-3.5 px-4 text-center font-bold text-white">${k.athletes}</td>
      <td class="py-3.5 px-4 font-semibold text-slate-200">${formatRp(k.totalFee)}</td>
      <td class="py-3.5 px-4">${renderBadge(k.paymentStatus)}</td>
    </tr>
  `).join('');

  return `
    <div class="space-y-6 animate-fade-up">
      <div>
        <h1 class="text-2xl font-bold text-white">Data Kontingen</h1>
        <p class="text-sm text-slate-400">Daftar kontingen, jumlah atlet, status dokumen, dan tagihan pembayaran.</p>
      </div>
      ${renderDataTable({
        headers: [
          { label: 'Kontingen' },
          { label: 'Manager / WA' },
          { label: 'Atlet', align: 'text-center' },
          { label: 'Tagihan' },
          { label: 'Pembayaran' },
        ],
        rowsHtml,
      })}
    </div>
  `;
};

export const renderPayment = (state) => {
  if (state.role === 'kontingen') {
    const activeK = state.kontingens[0];
    const bank = state.tournaments[0]?.bank || { name: 'Bank Mandiri', acc: '170-00-0987654-3', holder: 'Panitia' };

    return `
      <div class="space-y-6 animate-fade-up max-w-3xl">
        <div>
          <h1 class="text-2xl font-bold text-white">Pembayaran Kontingen</h1>
          <p class="text-sm text-slate-400">Rincian tagihan resmi dan unggah bukti transfer.</p>
        </div>
        <div class="bento-card rounded-2xl p-6 space-y-5">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-xs text-slate-400">Nama Kontingen</div>
              <div class="text-lg font-bold text-white">${escapeHtml(activeK.name)}</div>
            </div>
            ${renderBadge(activeK.paymentStatus)}
          </div>
          <div class="divide-y divide-white/5 text-sm border-y border-white/5 py-1">
            <div class="py-2.5 flex justify-between"><span class="text-slate-400">Biaya Pendaftaran Kontingen</span><span class="text-white font-medium">${formatRp(250000)}</span></div>
            <div class="py-2.5 flex justify-between"><span class="text-slate-400">Kelas Open (10 x Rp 200.000)</span><span class="text-white font-medium">${formatRp(2000000)}</span></div>
            <div class="py-2.5 flex justify-between"><span class="text-slate-400">Kelas Festival (5 x Rp 150.000)</span><span class="text-white font-medium">${formatRp(750000)}</span></div>
            <div class="py-2.5 flex justify-between"><span class="text-slate-400">Tim Kata Beregu (1 x Rp 450.000)</span><span class="text-white font-medium">${formatRp(450000)}</span></div>
            <div class="py-3 flex justify-between font-bold text-base"><span class="text-white">Total Tagihan</span><span class="text-karate-500">${formatRp(activeK.totalFee)}</span></div>
          </div>
          <div class="p-4 rounded-xl bg-charcoal-950/70 border border-white/10 text-sm flex items-center justify-between gap-3">
            <div>
              <div class="text-xs text-slate-400">Rekening Tujuan</div>
              <div class="font-bold text-white">${escapeHtml(bank.name)} &bull; ${escapeHtml(bank.acc)}</div>
              <div class="text-xs text-slate-400">a.n. ${escapeHtml(bank.holder)}</div>
            </div>
            <button data-action="copy" data-copy="${escapeHtml(bank.acc)}" class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white">Salin</button>
          </div>
          ${renderUploadDropzone({
            title: 'Unggah Bukti Transfer',
            hint: 'PDF / JPG / PNG • Maks 5 MB',
            buttonLabel: 'Unggah Bukti Transfer',
            inputName: 'proof',
          })}
        </div>
      </div>
    `;
  }

  const rowsHtml = state.kontingens.map((k) => `
    <tr class="hover:bg-white/[0.02]">
      <td class="py-3.5 px-4 font-semibold text-white">${escapeHtml(k.name)}</td>
      <td class="py-3.5 px-4 font-semibold text-slate-200">${formatRp(k.totalFee)}</td>
      <td class="py-3.5 px-4">${renderBadge(k.paymentStatus)}</td>
      <td class="py-3.5 px-4 text-right space-x-1">
        <button data-action="set-payment-status" data-id="${escapeHtml(k.id)}" data-status="Lunas" class="px-3 py-1 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition">Lunas</button>
        <button data-action="set-payment-status" data-id="${escapeHtml(k.id)}" data-status="Ditolak" class="px-3 py-1 rounded-lg bg-karate-600/20 text-red-400 hover:bg-karate-600 hover:text-white text-xs font-semibold transition">Tolak</button>
      </td>
    </tr>
  `).join('');

  return `
    <div class="space-y-6 animate-fade-up">
      <div>
        <h1 class="text-2xl font-bold text-white">Verifikasi Pembayaran</h1>
        <p class="text-sm text-slate-400">Hanya kontingen berstatus Lunas & atlet Valid yang dapat masuk bagan pertandingan.</p>
      </div>
      ${renderDataTable({
        headers: [
          { label: 'Kontingen' },
          { label: 'Total Tagihan' },
          { label: 'Status' },
          { label: 'Aksi', align: 'text-right' },
        ],
        rowsHtml,
      })}
    </div>
  `;
};

export const renderProfile = (state) => {
  const k = state.kontingens[0];
  return `
    <div class="space-y-6 animate-fade-up max-w-2xl">
      <h1 class="text-2xl font-bold text-white">Profil Kontingen</h1>
      <form data-form="update-profile" class="bento-card rounded-2xl p-6 space-y-4 text-sm">
        <div><label class="block text-xs text-slate-400 mb-1">Nama Kontingen</label><input name="name" value="${escapeHtml(k.name)}" class="w-full neo-input rounded-xl px-4 py-2.5" /></div>
        <div><label class="block text-xs text-slate-400 mb-1">Kota / Kabupaten</label><input name="city" value="${escapeHtml(k.city)}" class="w-full neo-input rounded-xl px-4 py-2.5" /></div>
        <div><label class="block text-xs text-slate-400 mb-1">Nama Manager</label><input name="manager" value="${escapeHtml(k.manager)}" class="w-full neo-input rounded-xl px-4 py-2.5" /></div>
        <div><label class="block text-xs text-slate-400 mb-1">Nomor WhatsApp</label><input name="phone" value="${escapeHtml(k.phone)}" class="w-full neo-input rounded-xl px-4 py-2.5" /></div>
        <div class="flex justify-end"><button type="submit" class="px-5 py-2.5 rounded-xl bg-karate-600 text-white font-semibold">Simpan Profil</button></div>
      </form>
    </div>
  `;
};

export const handleKontingenAction = (action, el) => {
  if (action !== 'set-payment-status') return false;
  const id = el.dataset.id;
  const status = el.dataset.status;
  let targetName = '';

  store.update((state) => {
    const k = state.kontingens.find((x) => x.id === id);
    if (!k) return;
    k.paymentStatus = status;
    targetName = `${k.name} (${formatRp(k.totalFee)})`;
    store.appendLog('Verifikasi Pembayaran', targetName, status);
  });

  if (targetName) {
    showToast(`Pembayaran ${targetName} diubah menjadi: ${status}`, status === 'Lunas' ? 'success' : 'error');
  }
  return true;
};

export const handleKontingenSubmit = (formName, form) => {
  if (formName !== 'update-profile') return false;
  const fd = new FormData(form);
  store.update((state) => {
    const k = state.kontingens[0];
    k.name = String(fd.get('name') || k.name).trim();
    k.city = String(fd.get('city') || k.city).trim();
    k.manager = String(fd.get('manager') || k.manager).trim();
    k.phone = String(fd.get('phone') || k.phone).trim();
    store.appendLog('Update Profil Kontingen', k.name, 'Aktif', k.manager);
  });
  showToast('Profil kontingen berhasil diperbarui!');
  return true;
};