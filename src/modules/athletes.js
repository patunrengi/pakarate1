import { store } from '../core/store.js';
import { closeModal, openModal, renderBadge, renderDataTable, renderUploadDropzone, showToast } from '../core/ui.js';
import { escapeHtml, formatRp, getInitials, maskNIK } from '../core/utils.js';

export const isValidNIK = (nik) => /^\d{16}$/.test(String(nik || '').trim());

export const calculateAgeOnYear = (dobStr, year = 2026) => {
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;
  return year - dob.getFullYear();
};

export const getEligibleIndividualClasses = (classes, { dob, gender, weight }) => {
  const age = calculateAgeOnYear(dob, 2026);
  const numericWeight = weight === '' || weight === null || weight === undefined ? null : Number(weight);

  return classes.filter((c) => {
    if (c.category === 'Kata Beregu') return false;
    if (c.gender !== gender) return false;
    if (age !== null && (age < c.minAge || age > c.maxAge)) return false;
    if (c.category.startsWith('Kumite') && c.maxWeight !== null && numericWeight !== null) {
      return numericWeight >= (c.minWeight ?? 0) && numericWeight <= c.maxWeight;
    }
    return true;
  });
};

export const renderRegisterAthlete = (state) => {
  const eligible = getEligibleIndividualClasses(state.classes, {
    dob: '2009-05-10',
    gender: 'Putra',
    weight: 49,
  });

  return `
    <div class="space-y-6 animate-fade-up max-w-4xl">
      <div>
        <h1 class="text-2xl font-bold text-white">Pendaftaran Atlet</h1>
        <p class="text-sm text-slate-400">Validasi NIK 16 digit & penyaringan kelas otomatis berdasarkan usia, gender, dan berat badan.</p>
      </div>

      <form data-form="register-athlete" class="bento-card rounded-2xl p-6 space-y-6">
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="sm:col-span-2">
            <label class="block text-xs text-slate-400 mb-1.5">Nama Lengkap Atlet</label>
            <input name="name" required type="text" placeholder="Sesuai Akte Kelahiran / KTP" class="w-full neo-input rounded-xl px-4 py-2.5 text-sm" />
          </div>
          <div>
            <label class="block text-xs text-slate-400 mb-1.5">NIK (Tepat 16 Digit Angka)</label>
            <input name="nik" required type="text" maxlength="16" pattern="\\d{16}" placeholder="731301XXXXXXXXXX" data-digits-only class="w-full neo-input rounded-xl px-4 py-2.5 text-sm font-mono" />
            <div class="text-[11px] text-slate-500 mt-1">Unique per kombinasi pertandingan + NIK.</div>
          </div>
          <div>
            <label class="block text-xs text-slate-400 mb-1.5">Tanggal Lahir</label>
            <input name="dob" required type="date" value="2009-05-10" class="w-full neo-input rounded-xl px-4 py-2.5 text-sm" />
          </div>
          <div>
            <label class="block text-xs text-slate-400 mb-1.5">Gender</label>
            <select name="gender" class="w-full neo-input rounded-xl px-4 py-2.5 text-sm">
              <option>Putra</option>
              <option>Putri</option>
            </select>
          </div>
          <div>
            <label class="block text-xs text-slate-400 mb-1.5">Berat Badan (kg) — Wajib untuk Kumite</label>
            <input name="weight" type="number" step="0.1" value="49" class="w-full neo-input rounded-xl px-4 py-2.5 text-sm" />
          </div>
        </div>

        ${renderUploadDropzone({
          title: 'Upload Dokumen (Akte / KTP / KK)',
          hint: 'PDF / JPG / PNG • Maks 5 MB',
          inputName: 'doc',
        })}

        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="text-sm font-bold text-white">Kelas yang Memenuhi Syarat</div>
            <span class="text-[11px] text-amber-400">Maks: 1 Open Kata, 1 Open Kumite, 1 Fest Kata, 1 Fest Kumite</span>
          </div>
          <div class="grid sm:grid-cols-2 gap-3">
            ${eligible.map((c) => `
              <label class="flex items-start gap-3 p-3.5 rounded-xl bg-charcoal-950/70 border border-white/10 hover:border-karate-500/50 cursor-pointer transition">
                <input type="checkbox" name="classes" value="${escapeHtml(c.name)}" class="mt-1 accent-karate-600" />
                <div class="text-xs">
                  <div class="font-semibold text-white">${escapeHtml(c.name)}</div>
                  <div class="text-slate-400 mt-0.5">${escapeHtml(c.type)} &bull; ${escapeHtml(c.category)} &bull; ${c.minAge}-${c.maxAge} th</div>
                </div>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-2 border-t border-white/5">
          <button type="button" data-action="navigate" data-page="athletes" class="px-4 py-2.5 rounded-xl bg-white/5 text-slate-300 text-sm font-semibold">Batal</button>
          <button type="submit" class="px-6 py-2.5 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-sm font-semibold shadow-lg shadow-karate-600/25">Simpan Pendaftaran</button>
        </div>
      </form>
    </div>
  `;
};

export const renderAthletes = (state) => {
  const rowsHtml = state.athletes.map((a) => `
    <tr class="hover:bg-white/[0.02]">
      <td class="py-3.5 px-4">
        <div class="font-semibold text-white">${escapeHtml(a.name)}</div>
        <div class="text-xs text-slate-500">${escapeHtml(a.gender)} &bull; ${a.weight} kg</div>
      </td>
      <td class="py-3.5 px-4 font-mono text-xs text-slate-300">${maskNIK(a.nik)}</td>
      <td class="py-3.5 px-4 text-xs text-slate-300">${escapeHtml(a.kontingen)}</td>
      <td class="py-3.5 px-4 text-xs text-slate-300">${escapeHtml(a.classes.join(', '))}</td>
      <td class="py-3.5 px-4">${renderBadge(a.status)}</td>
      <td class="py-3.5 px-4 text-right">
        <button data-action="open-edit-athlete-warning" data-id="${escapeHtml(a.id)}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 font-medium">Edit</button>
      </td>
    </tr>
  `).join('');

  return `
    <div class="space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-white">Data Atlet</h1>
          <p class="text-sm text-slate-400">Setiap perubahan data atau dokumen otomatis mengembalikan status verifikasi menjadi Menunggu.</p>
        </div>
        <button data-action="navigate" data-page="register-athlete" class="px-4 py-2.5 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-sm font-semibold flex items-center gap-2 self-start"><i data-lucide="user-plus" class="w-4 h-4"></i> Tambah Atlet</button>
      </div>
      ${renderDataTable({
        headers: [
          { label: 'Nama Atlet' },
          { label: 'NIK (Masked)' },
          { label: 'Kontingen' },
          { label: 'Kelas' },
          { label: 'Status' },
          { label: 'Aksi', align: 'text-right' },
        ],
        rowsHtml,
      })}
    </div>
  `;
};

export const renderKataTeam = (state) => `
  <div class="space-y-6 animate-fade-up">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-white">Tim Kata Beregu</h1>
        <p class="text-sm text-slate-400">Khusus kelas Open. Tepat 3 atlet dengan gender & kontingen yang sama (di luar kuota 4 kelas perorangan).</p>
      </div>
      <button data-action="toast-info" data-msg="Form tambah Tim Kata Beregu terbuka!" class="px-4 py-2.5 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-sm font-semibold flex items-center gap-2 self-start"><i data-lucide="plus" class="w-4 h-4"></i> Bentuk Tim</button>
    </div>
    <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
      ${state.kataTeams.map((t) => `
        <div class="bento-card rounded-2xl p-5 space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-xs font-mono text-slate-400">${escapeHtml(t.id)}</span>
            ${renderBadge(t.status)}
          </div>
          <div>
            <h3 class="font-bold text-lg text-white">${escapeHtml(t.name)}</h3>
            <div class="text-xs text-slate-400 mt-0.5">${escapeHtml(t.className)} &bull; ${escapeHtml(t.gender)}</div>
            <div class="text-xs text-karate-500 font-medium mt-1">${escapeHtml(t.kontingen)}</div>
          </div>
          <div class="space-y-2 pt-2 border-t border-white/5">
            ${t.members.map((m) => `
              <div class="flex items-center gap-2.5 text-xs text-slate-200">
                <div class="w-6 h-6 rounded-full bg-karate-600/20 text-red-300 border border-karate-500/30 flex items-center justify-center font-bold text-[10px]">${escapeHtml(getInitials(m))}</div>
                <span>${escapeHtml(m)}</span>
              </div>
            `).join('')}
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
            <span class="text-slate-400">Tarif Tim</span>
            <span class="font-bold text-white">${formatRp(t.fee)}</span>
          </div>
        </div>
      `).join('')}
    </div>
  </div>
`;

export const renderVerifyDocs = (state) => {
  const rowsHtml = state.athletes.map((a) => `
    <tr class="hover:bg-white/[0.02]">
      <td class="py-3.5 px-4">
        <div class="font-semibold text-white">${escapeHtml(a.name)}</div>
        <div class="text-xs text-slate-500">Lahir: ${escapeHtml(a.dob)}</div>
      </td>
      <td class="py-3.5 px-4 font-mono text-xs text-slate-300">${maskNIK(a.nik)}</td>
      <td class="py-3.5 px-4 text-xs text-slate-300">${escapeHtml(a.kontingen)}</td>
      <td class="py-3.5 px-4">
        <button data-action="open-doc-preview" data-id="${escapeHtml(a.id)}" class="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:underline font-medium">
          <i data-lucide="file-text" class="w-3.5 h-3.5"></i> ${escapeHtml(a.docName)}
        </button>
      </td>
      <td class="py-3.5 px-4">${renderBadge(a.status)}</td>
      <td class="py-3.5 px-4 text-right">
        <button data-action="open-doc-preview" data-id="${escapeHtml(a.id)}" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-white">Tinjau</button>
      </td>
    </tr>
  `).join('');

  return `
    <div class="space-y-6 animate-fade-up">
      <div>
        <h1 class="text-2xl font-bold text-white">Verifikasi Dokumen Atlet</h1>
        <p class="text-sm text-slate-400">Periksa keabsahan Akte Kelahiran, KTP, atau KK atlet sebelum masuk bagan pertandingan.</p>
      </div>
      ${renderDataTable({
        headers: [
          { label: 'Atlet' },
          { label: 'NIK (Masked)' },
          { label: 'Kontingen' },
          { label: 'Dokumen' },
          { label: 'Status' },
          { label: 'Aksi', align: 'text-right' },
        ],
        rowsHtml,
      })}
    </div>
  `;
};

const openEditAthleteWarning = (athleteId) => {
  const a = store.getState().athletes.find((x) => x.id === athleteId);
  if (!a) return;

  openModal(`
    <div class="space-y-4">
      <div class="flex items-center gap-3 text-amber-400">
        <i data-lucide="alert-triangle" class="w-6 h-6"></i>
        <h3 class="text-lg font-bold text-white">Konfirmasi Edit Data Atlet</h3>
      </div>
      <p class="text-sm text-slate-300 leading-relaxed">
        Anda akan mengubah data <strong class="text-white">${escapeHtml(a.name)}</strong>. Perhatikan aturan berikut:
      </p>
      <ul class="text-xs text-slate-400 space-y-1.5 list-disc list-inside bg-charcoal-950/70 p-4 rounded-xl border border-white/5">
        <li>Status verifikasi otomatis berubah kembali menjadi <strong class="text-amber-300">Menunggu</strong>.</li>
        <li>Sistem menyaring ulang kelas secara otomatis sesuai usia/gender/berat.</li>
        <li>Jika atlet tergabung dalam tim Kata Beregu dan tidak memenuhi syarat, penyimpanan akan ditolak.</li>
        <li>Jika kelas bertambah/berganti, pembayaran wajib diverifikasi ulang.</li>
      </ul>
      <div class="flex justify-end gap-2 pt-2">
        <button data-action="close-modal" class="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-sm font-semibold">Batal</button>
        <button data-action="confirm-reset-athlete-status" data-id="${escapeHtml(a.id)}" class="px-4 py-2 rounded-xl bg-karate-600 hover:bg-karate-500 text-white text-sm font-semibold">Lanjutkan Edit</button>
      </div>
    </div>
  `, 'max-w-lg');
};

const openDocPreview = (athleteId) => {
  const a = store.getState().athletes.find((x) => x.id === athleteId);
  if (!a) return;

  openModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-bold text-white">Preview Dokumen: ${escapeHtml(a.name)}</h3>
          <p class="text-xs text-slate-400">${escapeHtml(a.kontingen)} &bull; ${escapeHtml(a.docName)}</p>
        </div>
        <button data-action="close-modal" class="p-1.5 rounded-lg hover:bg-white/10 text-slate-400"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <div class="h-56 rounded-xl bg-charcoal-950 border border-white/10 flex flex-col items-center justify-center text-slate-500 gap-2">
        <i data-lucide="file-image" class="w-12 h-12 text-slate-600"></i>
        <div class="text-sm font-medium text-slate-400">Simulasi Preview ${escapeHtml(a.docType)} — ${escapeHtml(a.docName)}</div>
        <div class="text-xs text-slate-600">NIK: ${maskNIK(a.nik)} &bull; Tanggal Lahir: ${escapeHtml(a.dob)}</div>
      </div>
      <div>
        <label class="block text-xs text-slate-400 mb-1">Catatan Verifikator</label>
        <textarea id="verif-note" rows="2" placeholder="Tambahkan catatan jika ditolak atau perlu perbaikan..." class="w-full neo-input rounded-xl px-3.5 py-2 text-sm">${escapeHtml(a.note)}</textarea>
      </div>
      <div class="flex justify-end gap-2 pt-2 border-t border-white/10">
        <button data-action="set-doc-status" data-id="${escapeHtml(a.id)}" data-status="Ditolak" class="px-4 py-2 rounded-xl bg-karate-600/20 border border-karate-500/40 text-red-300 hover:bg-karate-600 hover:text-white text-sm font-semibold transition">Tolak</button>
        <button data-action="set-doc-status" data-id="${escapeHtml(a.id)}" data-status="Valid" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition">Tandai Valid</button>
      </div>
    </div>
  `, 'max-w-lg');
};

export const handleAthleteAction = (action, el) => {
  if (action === 'open-edit-athlete-warning') {
    openEditAthleteWarning(el.dataset.id);
    return true;
  }
  if (action === 'confirm-reset-athlete-status') {
    const id = el.dataset.id;
    store.update((state) => {
      const a = state.athletes.find((x) => x.id === id);
      if (!a) return;
      a.status = 'Menunggu';
      store.appendLog('Revisi Data Atlet', `${a.name} (${a.kontingen})`, 'Menunggu');
    });
    closeModal();
    showToast('Perubahan disimpan. Status diubah ke Menunggu.', 'info');
    return true;
  }
  if (action === 'open-doc-preview') {
    openDocPreview(el.dataset.id);
    return true;
  }
  if (action === 'set-doc-status') {
    const id = el.dataset.id;
    const status = el.dataset.status;
    const noteEl = document.getElementById('verif-note');
    let athleteName = '';

    store.update((state) => {
      const a = state.athletes.find((x) => x.id === id);
      if (!a) return;
      a.status = status;
      a.note = noteEl ? noteEl.value : a.note;
      athleteName = a.name;
      store.appendLog(status === 'Valid' ? 'Validasi Dokumen' : 'Tolak Dokumen', `${a.name} (${a.kontingen})`, status);
    });

    closeModal();
    showToast(`Dokumen ${athleteName} diperbarui menjadi: ${status}`, status === 'Valid' ? 'success' : 'error');
    return true;
  }
  return false;
};

export const handleAthleteSubmit = (formName, form) => {
  if (formName !== 'register-athlete') return false;
  const fd = new FormData(form);
  const nik = String(fd.get('nik') || '').trim();
  const name = String(fd.get('name') || '').trim();

  if (!isValidNIK(nik)) {
    showToast('NIK harus tepat 16 digit angka.', 'error');
    return true;
  }

  const selectedClasses = fd.getAll('classes').map(String);

  store.update((state) => {
    const kontingenName = state.kontingens[0]?.name || 'INKAI Wajo Raya';
    state.athletes.unshift({
      id: `A-00${state.athletes.length + 1}`,
      name,
      nik,
      dob: String(fd.get('dob') || '2009-05-10'),
      gender: String(fd.get('gender') || 'Putra'),
      weight: Number(fd.get('weight') || 0),
      kontingen: kontingenName,
      classes: selectedClasses.length ? selectedClasses : ['Kata Perorangan Pemula Putra'],
      docType: 'PDF',
      docName: `Dokumen_${name.replace(/\s+/g, '_')}.pdf`,
      status: 'Menunggu',
      note: '',
    });
    store.appendLog('Pendaftaran Atlet Baru', `${name} (${kontingenName})`, 'Menunggu', 'Kontingen');
  });

  showToast('Atlet berhasil didaftarkan! Status verifikasi: Menunggu.');
  return true;
};