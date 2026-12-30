import { store } from '../core/store.js';
import { renderBadge, renderDataTable, showToast } from '../core/ui.js';
import { escapeHtml, formatMakassarDateTime } from '../core/utils.js';

export const renderTmOverride = (state) => {
  const tmLogs = state.tmChanges || [];
  const athleteOptions = state.athletes
    .map(
      (a) =>
        `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)} — ${escapeHtml(a.kontingen)}</option>`
    )
    .join('');
  const classOptions = state.classes
    .map(
      (c) =>
        `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)} (${escapeHtml(c.type)} • ${escapeHtml(c.ageGroup)})</option>`
    )
    .join('');
  const kontingenOptions = state.kontingens
    .map((k) => `<option value="${escapeHtml(k.name)}">${escapeHtml(k.name)}</option>`)
    .join('');

  const rowsHtml = tmLogs
    .map(
      (item) => `
      <tr class="hover:bg-white/[0.03] transition">
        <td class="py-3 px-4 font-mono text-xs text-slate-400">${escapeHtml(item.time)} WITA</td>
        <td class="py-3 px-4">
          <div class="font-semibold text-white text-sm">${escapeHtml(item.athleteName)}</div>
          <div class="text-xs text-slate-400">${escapeHtml(item.kontingen)}</div>
        </td>
        <td class="py-3 px-4">${renderBadge(item.type)}</td>
        <td class="py-3 px-4 text-xs text-slate-300">
          ${item.oldClass ? `<span class="line-through text-slate-500">${escapeHtml(item.oldClass)}</span> → ` : ''}
          <span class="font-semibold text-white">${escapeHtml(item.newClass)}</span>
          ${item.reason ? `<div class="text-[11px] text-slate-400 mt-0.5">Alasan: ${escapeHtml(item.reason)}</div>` : ''}
        </td>
        <td class="py-3 px-4 text-center">
          ${renderBadge(item.verifyFlag)}
        </td>
        <td class="py-3 px-4 text-right">
          ${
            item.verifyFlag !== 'Valid'
              ? `<button data-action="tm-approve-flag" data-id="${escapeHtml(item.id)}" class="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition">Sahkan</button>`
              : `<span class="text-xs text-emerald-400 font-medium">Siap Drawing</span>`
          }
        </td>
      </tr>
    `
    )
    .join('');

  return `
    <div class="space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-white tracking-tight">Perubahan TM & Susulan</h1>
          <p class="text-sm text-slate-400">Catat atlet susulan H-1 atau perpindahan kelas saat Technical Meeting dengan flag verifikasi ulang.</p>
        </div>
        <button data-action="navigate" data-page="drawing-export" class="px-4 py-2 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-xs font-semibold flex items-center gap-2 transition self-start">
          <i data-lucide="git-fork" class="w-4 h-4"></i> Lanjut ke Drawing & Tatami
        </button>
      </div>

      <div class="grid lg:grid-cols-2 gap-6">
        <!-- Form Pindah Kelas TM -->
        <form data-form="tm-change-class" class="bento-card rounded-2xl p-5 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="font-bold text-white text-sm">Pindah Kelas saat TM</h2>
            <span class="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full">Auto Flag Verifikasi</span>
          </div>
          <div class="space-y-3 text-sm">
            <div>
              <label class="block text-xs text-slate-400 mb-1">Pilih Atlet</label>
              <select name="athleteId" required class="w-full neo-input rounded-xl px-3 py-2 text-xs">
                <option value="">— Pilih Atlet —</option>
                ${athleteOptions}
              </select>
            </div>
            <div>
              <label class="block text-xs text-slate-400 mb-1">Kelas Baru</label>
              <select name="newClass" required class="w-full neo-input rounded-xl px-3 py-2 text-xs">
                <option value="">— Pilih Kelas Baru —</option>
                ${classOptions}
              </select>
            </div>
            <div>
              <label class="block text-xs text-slate-400 mb-1">Alasan Perubahan (Wajib untuk Audit Log)</label>
              <input type="text" name="reason" required placeholder="Contoh: Hasil weigh-in melebihi batas berat" class="w-full neo-input rounded-xl px-3 py-2 text-xs" />
            </div>
            <label class="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input type="checkbox" name="requireWeighIn" checked class="rounded border-white/20 bg-charcoal-950 text-karate-600" />
              <span>Tandai wajib cek ulang dokumen / weigh-in</span>
            </label>
          </div>
          <button type="submit" class="w-full py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs font-semibold transition">
            Simpan Perubahan Kelas TM
          </button>
        </form>

        <!-- Form Atlet Susulan H-1 / TM -->
        <form data-form="tm-late-entry" class="bento-card rounded-2xl p-5 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="font-bold text-white text-sm">Pendaftaran Atlet Susulan (H-1 / TM)</h2>
            <span class="text-[11px] text-red-300 bg-karate-600/15 border border-karate-500/30 px-2 py-0.5 rounded-full">Late Entry</span>
          </div>
          <div class="grid sm:grid-cols-2 gap-3 text-sm">
            <div>
              <label class="block text-xs text-slate-400 mb-1">Nama Lengkap Atlet</label>
              <input type="text" name="name" required placeholder="Nama atlet" class="w-full neo-input rounded-xl px-3 py-2 text-xs" />
            </div>
            <div>
              <label class="block text-xs text-slate-400 mb-1">Kontingen</label>
              <select name="kontingen" required class="w-full neo-input rounded-xl px-3 py-2 text-xs">
                ${kontingenOptions}
              </select>
            </div>
            <div>
              <label class="block text-xs text-slate-400 mb-1">Gender</label>
              <select name="gender" required class="w-full neo-input rounded-xl px-3 py-2 text-xs">
                <option value="Putra">Putra</option>
                <option value="Putri">Putri</option>
              </select>
            </div>
            <div>
              <label class="block text-xs text-slate-400 mb-1">Berat Badan (kg)</label>
              <input type="number" name="weight" step="0.1" min="15" max="150" placeholder="Mis. 50" class="w-full neo-input rounded-xl px-3 py-2 text-xs" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs text-slate-400 mb-1">Kelas Pertandingan</label>
              <select name="className" required class="w-full neo-input rounded-xl px-3 py-2 text-xs">
                <option value="">— Pilih Kelas —</option>
                ${classOptions}
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs text-slate-400 mb-1">Catatan Meja Panitia / TM</label>
              <input type="text" name="reason" placeholder="Mis. Disetujui saat TM malam, dokumen menyusul/cek fisik" class="w-full neo-input rounded-xl px-3 py-2 text-xs" />
            </div>
          </div>
          <button type="submit" class="w-full py-2.5 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-xs font-semibold transition">
            Tambahkan Atlet Susulan
          </button>
        </form>
      </div>

      <!-- Tabel Log Perubahan TM & Susulan -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-white text-sm">Log Perubahan TM & Antrean Flag Verifikasi</h2>
          <span class="text-xs text-slate-400">${tmLogs.length} catatan</span>
        </div>
        ${renderDataTable({
          headers: [
            { label: 'Waktu (WITA)' },
            { label: 'Atlet & Kontingen' },
            { label: 'Jenis' },
            { label: 'Perubahan Kelas & Alasan' },
            { label: 'Flag Verifikasi', align: 'text-center' },
            { label: 'Aksi', align: 'text-right' },
          ],
          rowsHtml,
          emptyText: 'Belum ada perubahan TM atau atlet susulan.',
        })}
      </div>
    </div>
  `;
};

export const handleTmAction = (action, el) => {
  if (action === 'tm-approve-flag') {
    const id = el.dataset.id;
    store.update((state) => {
      const logItem = (state.tmChanges || []).find((x) => x.id === id);
      if (!logItem) return;
      logItem.verifyFlag = 'Valid';
      const athlete = state.athletes.find((a) => a.id === logItem.athleteId);
      if (athlete) {
        athlete.status = 'Valid';
        athlete.note = 'Disahkan dari perubahan TM / Susulan.';
      }
      store.appendLog('Pengesahan Flag TM', `${logItem.athleteName} (${logItem.newClass})`, 'Valid');
    });
    showToast('Flag verifikasi disahkan. Atlet siap masuk drawing.', 'success');
    return true;
  }
  return false;
};

export const handleTmSubmit = (formName, form) => {
  const fd = new FormData(form);

  if (formName === 'tm-change-class') {
    const athleteId = String(fd.get('athleteId') || '');
    const newClass = String(fd.get('newClass') || '');
    const reason = String(fd.get('reason') || '').trim();
    const requireWeighIn = fd.get('requireWeighIn') === 'on';

    store.update((state) => {
      const athlete = state.athletes.find((a) => a.id === athleteId);
      if (!athlete) return;
      const oldClass = athlete.classes.join(', ') || '-';
      athlete.classes = [newClass];
      athlete.status = requireWeighIn ? 'Menunggu' : 'Valid';
      athlete.note = `Perubahan TM: ${reason}`;

      state.tmChanges = state.tmChanges || [];
      state.tmChanges.unshift({
        id: `TM-${Date.now()}`,
        athleteId: athlete.id,
        athleteName: athlete.name,
        kontingen: athlete.kontingen,
        type: 'Perubahan TM',
        oldClass,
        newClass,
        reason,
        verifyFlag: requireWeighIn ? 'Menunggu' : 'Valid',
        time: formatMakassarDateTime(new Date()),
      });
      store.appendLog('Perubahan Kelas TM', `${athlete.name}: ${oldClass} → ${newClass}`, requireWeighIn ? 'Menunggu' : 'Valid');
    });
    form.reset();
    showToast('Perubahan kelas TM dicatat & flag verifikasi diperbarui.', 'success');
    return true;
  }

  if (formName === 'tm-late-entry') {
    const name = String(fd.get('name') || '').trim();
    const kontingen = String(fd.get('kontingen') || '');
    const gender = String(fd.get('gender') || 'Putra');
    const weight = Number(fd.get('weight') || 0);
    const className = String(fd.get('className') || '');
    const reason = String(fd.get('reason') || 'Susulan H-1 / TM').trim();

    const newId = `A-TM-${Date.now().toString().slice(-4)}`;
    store.update((state) => {
      state.athletes.unshift({
        id: newId,
        name,
        nik: '-',
        dob: '-',
        gender,
        weight: weight || null,
        kontingen,
        classes: [className],
        docType: 'TM',
        docName: 'Susulan_TM',
        status: 'Menunggu',
        note: `Susulan TM: ${reason}`,
      });
      state.tmChanges = state.tmChanges || [];
      state.tmChanges.unshift({
        id: `TM-${Date.now()}`,
        athleteId: newId,
        athleteName: name,
        kontingen,
        type: 'Susulan TM',
        oldClass: '',
        newClass: className,
        reason,
        verifyFlag: 'Menunggu',
        time: formatMakassarDateTime(new Date()),
      });
      store.appendLog('Atlet Susulan TM', `${name} (${kontingen}) — ${className}`, 'Menunggu');
    });
    form.reset();
    showToast(`Atlet susulan ${name} ditambahkan dengan flag Menunggu.`, 'info');
    return true;
  }

  return false;
};