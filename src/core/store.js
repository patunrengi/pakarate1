import { formatMakassarDateTime } from './utils.js';

export const MENUS = {
  super_admin: [
    { id: 'ringkasan', label: 'Ringkasan', icon: 'layout-grid' },
    { id: 'tournaments', label: 'Manajemen Pertandingan', icon: 'trophy' },
    { id: 'classes', label: 'Kelas Pertandingan', icon: 'layers' },
    { id: 'kontingen', label: 'Data Kontingen', icon: 'shield' },
    { id: 'athletes', label: 'Data Atlet', icon: 'users' },
    { id: 'kata-team', label: 'Tim Kata Beregu', icon: 'users-round' },
    { id: 'verify-docs', label: 'Verifikasi Dokumen', icon: 'file-check' },
    { id: 'verify-pay', label: 'Verifikasi Pembayaran', icon: 'wallet' },
    { id: 'tm-override', label: 'Perubahan TM & Susulan', icon: 'clipboard-edit' },
    { id: 'bracket', label: 'Bagan Pertandingan', icon: 'git-fork' },
    { id: 'results', label: 'Hasil Pertandingan', icon: 'award' },
    { id: 'standings', label: 'Klasemen Medali', icon: 'medal' },
    { id: 'admins', label: 'Manajemen Admin', icon: 'user-cog' },
    { id: 'settings', label: 'Pengaturan Sistem', icon: 'settings' },
  ],
  admin: [
    { id: 'ringkasan', label: 'Ringkasan', icon: 'layout-grid' },
    { id: 'kontingen', label: 'Data Kontingen', icon: 'shield' },
    { id: 'verify-docs', label: 'Verifikasi Dokumen Atlet', icon: 'file-check' },
    { id: 'verify-pay', label: 'Verifikasi Pembayaran', icon: 'wallet' },
    { id: 'tm-override', label: 'Perubahan TM & Susulan', icon: 'clipboard-edit' },
    { id: 'bracket', label: 'Bagan Pertandingan', icon: 'git-fork' },
    { id: 'logs', label: 'Riwayat Verifikasi', icon: 'history' },
  ],
  kontingen: [
    { id: 'ringkasan', label: 'Ringkasan', icon: 'layout-grid' },
    { id: 'profile', label: 'Profil Kontingen', icon: 'building-2' },
    { id: 'register-athlete', label: 'Pendaftaran Atlet', icon: 'user-plus' },
    { id: 'athletes', label: 'Data Atlet', icon: 'users' },
    { id: 'kata-team', label: 'Tim Kata Beregu', icon: 'users-round' },
    { id: 'bracket', label: 'Bagan Pertandingan', icon: 'git-fork' },
    { id: 'payment', label: 'Pembayaran', icon: 'credit-card' },
  ],
};

const initialState = {
  role: 'super_admin',
  page: 'ringkasan',
  mobileMenuOpen: false,
  featuredTournamentId: 'T-001',
  activeKontingenName: 'INKAI Wajo Raya',
  tmChanges: [],

  tournaments: [
    {
      id: 'T-001',
      name: 'Kejuaraan Nasional Karate Open 2026',
      startDate: '2026-12-30',
      endDate: '2027-01-02',
      deadline: '2026-12-20',
      location: 'GOR Sudiang, Makassar',
      kontingenCount: 42,
      athleteCount: 386,
      status: 'Pendaftaran Dibuka',
      fees: { kontingen: 250000, open: 200000, festival: 150000, kataTeam: 450000 },
      bank: { name: 'Bank Mandiri', acc: '170-00-0987654-3', holder: 'Panitia Pakarate Open 2026' },
      wa: '0812-3456-7890',
      thirdPlaceMode: 'Juara 3 Bersama',
    },
    {
      id: 'T-002',
      name: 'Sulsel Karate Championship IV',
      startDate: '2027-02-14',
      endDate: '2027-02-16',
      deadline: '2027-02-01',
      location: 'Sport Center Wajo, Sengkang',
      kontingenCount: 18,
      athleteCount: 142,
      status: 'Draft',
      fees: { kontingen: 150000, open: 175000, festival: 125000, kataTeam: 350000 },
      bank: { name: 'BRI', acc: '0049-01-002345-50-2', holder: 'FORKI Wajo' },
      wa: '0821-9876-5432',
      thirdPlaceMode: 'Perebutan Juara 3',
    },
    {
      id: 'T-003',
      name: 'Piala Walikota Cup 2026',
      startDate: '2026-08-10',
      endDate: '2026-08-12',
      deadline: '2026-07-31',
      location: 'GOR Mattoanging, Makassar',
      kontingenCount: 35,
      athleteCount: 290,
      status: 'Selesai',
      fees: { kontingen: 200000, open: 180000, festival: 130000, kataTeam: 400000 },
      bank: { name: 'BNI', acc: '0897654321', holder: 'Panitia Walikota Cup' },
      wa: '0813-2222-3333',
      thirdPlaceMode: 'Juara 3 Bersama',
    },
  ],

  classes: [
    { id: 'C-01', name: 'Kata Perorangan Pemula Putra', type: 'Open', category: 'Kata Perorangan', ageGroup: 'Pemula', gender: 'Putra', minAge: 12, maxAge: 13, minWeight: null, maxWeight: null, note: 'Wajib menggunakan sabuk coklat ke atas.' },
    { id: 'C-02', name: 'Kumite -50 kg Kadet Putra', type: 'Open', category: 'Kumite Perorangan', ageGroup: 'Kadet', gender: 'Putra', minAge: 14, maxAge: 15, minWeight: 0, maxWeight: 50, note: 'Wajib menggunakan pelindung gigi, hand protector, foot protector.' },
    { id: 'C-03', name: 'Kumite -53 kg Junior Putri', type: 'Open', category: 'Kumite Perorangan', ageGroup: 'Junior', gender: 'Putri', minAge: 16, maxAge: 17, minWeight: 0, maxWeight: 53, note: 'Aturan WKF terbaru.' },
    { id: 'C-04', name: 'Kata Beregu Junior Putra', type: 'Open', category: 'Kata Beregu', ageGroup: 'Junior', gender: 'Putra', minAge: 16, maxAge: 17, minWeight: null, maxWeight: null, note: 'Hanya tersedia pada kelas Open. Tepat 3 atlet.' },
    { id: 'C-05', name: 'Kata Perorangan Usia Dini Putri', type: 'Festival', category: 'Kata Perorangan', ageGroup: 'Usia Dini', gender: 'Putri', minAge: 8, maxAge: 9, minWeight: null, maxWeight: null, note: 'Sistem gugur mini / bagan 4.' },
    { id: 'C-06', name: 'Kumite +55 kg Junior Putra', type: 'Festival', category: 'Kumite Perorangan', ageGroup: 'Junior', gender: 'Putra', minAge: 16, maxAge: 17, minWeight: 55, maxWeight: 120, note: 'Maksimal 1 kelas Festival Kumite per atlet.' },
    { id: 'C-07', name: 'Kata Beregu Senior Putri', type: 'Open', category: 'Kata Beregu', ageGroup: 'Senior', gender: 'Putri', minAge: 18, maxAge: 30, minWeight: null, maxWeight: null, note: 'Minimal 3 atlet dari kontingen sama.' },
    { id: 'C-08', name: 'Kumite -61 kg Senior Putri', type: 'Open', category: 'Kumite Perorangan', ageGroup: 'Senior', gender: 'Putri', minAge: 18, maxAge: 35, minWeight: 55, maxWeight: 61, note: 'Penimbangan resmi H-1.' },
  ],

  kontingens: [
    { id: 'K-01', name: 'INKAI Wajo Raya', city: 'Wajo, Sulsel', manager: 'Andi Muh. Fajar', phone: '0812-4411-9080', athletes: 18, paymentStatus: 'Lunas', totalFee: 3450000, docValid: 16, docPending: 2 },
    { id: 'K-02', name: 'FORKI Makassar Utara', city: 'Makassar, Sulsel', manager: 'Rizky Pratama', phone: '0813-5522-1199', athletes: 24, paymentStatus: 'Lunas', totalFee: 4900000, docValid: 24, docPending: 0 },
    { id: 'K-03', name: 'Lemkari Bone Academy', city: 'Bone, Sulsel', manager: 'Siti Rahmawati', phone: '0852-9900-1234', athletes: 12, paymentStatus: 'Menunggu Verifikasi', totalFee: 2350000, docValid: 9, docPending: 3 },
    { id: 'K-04', name: 'Inkanas Parepare Club', city: 'Parepare, Sulsel', manager: 'Hendra Wijaya', phone: '0821-7788-4455', athletes: 15, paymentStatus: 'Belum Bayar', totalFee: 2800000, docValid: 10, docPending: 5 },
    { id: 'K-05', name: 'BKC Gowa Dojo', city: 'Gowa, Sulsel', manager: 'Dedi Kurniawan', phone: '0811-6677-3322', athletes: 9, paymentStatus: 'Ditolak', totalFee: 1750000, docValid: 6, docPending: 3 },
  ],

  athletes: [
    { id: 'A-001', name: 'Muhammad Alif Hidayat', nik: '7313011504090001', dob: '2009-04-15', gender: 'Putra', weight: 49, kontingen: 'INKAI Wajo Raya', classes: ['Kumite -50 kg Kadet Putra', 'Kata Perorangan Pemula Putra'], docType: 'PDF', docName: 'Akte_Alif.pdf', status: 'Valid', note: 'Sesuai akte & KK.' },
    { id: 'A-002', name: 'Naila Az-Zahra', nik: '7371025208090004', dob: '2009-08-12', gender: 'Putri', weight: 51, kontingen: 'FORKI Makassar Utara', classes: ['Kumite -53 kg Junior Putri'], docType: 'JPG', docName: 'KTP_Naila.jpg', status: 'Valid', note: '' },
    { id: 'A-003', name: 'Ahmad Fauzan', nik: '7308041011090002', dob: '2009-11-10', gender: 'Putra', weight: 62, kontingen: 'Lemkari Bone Academy', classes: ['Kumite +55 kg Junior Putra'], docType: 'PNG', docName: 'Akte_Fauzan.png', status: 'Menunggu', note: '' },
    { id: 'A-004', name: 'Putri Maharani', nik: '7372016503170003', dob: '2017-03-25', gender: 'Putri', weight: 28, kontingen: 'Inkanas Parepare Club', classes: ['Kata Perorangan Usia Dini Putri'], docType: 'PDF', docName: 'KK_Putri.pdf', status: 'Ditolak', note: 'Scan dokumen buram, mohon unggah ulang.' },
    { id: 'A-005', name: 'Bagas Saputra', nik: '7313012202100005', dob: '2010-02-22', gender: 'Putra', weight: 48, kontingen: 'INKAI Wajo Raya', classes: ['Kumite -50 kg Kadet Putra'], docType: 'JPG', docName: 'Akte_Bagas.jpg', status: 'Menunggu', note: '' },
    { id: 'A-006', name: 'Rendra Kusuma', nik: '7371021406090008', dob: '2009-06-14', gender: 'Putra', weight: 59, kontingen: 'FORKI Makassar Utara', classes: ['Kumite +55 kg Junior Putra'], docType: 'PDF', docName: 'Akte_Rendra.pdf', status: 'Valid', note: '' },
  ],

  kataTeams: [
    { id: 'KT-01', name: 'Wajo Alpha Trio', className: 'Kata Beregu Junior Putra', gender: 'Putra', kontingen: 'INKAI Wajo Raya', members: ['Muhammad Alif Hidayat', 'Bagas Saputra', 'Farel Mahendra'], fee: 450000, status: 'Valid' },
    { id: 'KT-02', name: 'Makassar Garnet', className: 'Kata Beregu Senior Putri', gender: 'Putri', kontingen: 'FORKI Makassar Utara', members: ['Naila Az-Zahra', 'Dina Lestari', 'Ayu Puspita'], fee: 450000, status: 'Menunggu' },
    { id: 'KT-03', name: 'Bone Warriors', className: 'Kata Beregu Junior Putra', gender: 'Putra', kontingen: 'Lemkari Bone Academy', members: ['Ahmad Fauzan', 'Ilham Akbar', 'Riko Sanjaya'], fee: 450000, status: 'Valid' },
  ],

  standings: [
    { rank: 1, kontingen: 'FORKI Makassar Utara', gold: 9, silver: 5, bronze: 6 },
    { rank: 2, kontingen: 'INKAI Wajo Raya', gold: 7, silver: 6, bronze: 4 },
    { rank: 3, kontingen: 'Lemkari Bone Academy', gold: 5, silver: 4, bronze: 7 },
    { rank: 4, kontingen: 'Inkanas Parepare Club', gold: 3, silver: 5, bronze: 3 },
    { rank: 5, kontingen: 'BKC Gowa Dojo', gold: 2, silver: 2, bronze: 5 },
  ],

  resultsHistory: [
    { id: 'R-01', className: 'Kata Perorangan Pemula Putra', gold: 'Muhammad Alif Hidayat (INKAI Wajo)', silver: 'Rendra Kusuma (FORKI Makassar)', bronze: 'Ilham Akbar (Lemkari Bone) & Kevin (BKC Gowa)', mode: 'Juara 3 Bersama', time: '29 Des 2026 15:20:00' },
    { id: 'R-02', className: 'Kumite -53 kg Junior Putri', gold: 'Naila Az-Zahra (FORKI Makassar)', silver: 'Dina Lestari (FORKI Makassar)', bronze: 'Salsa (Inkanas Parepare) & Tia (INKAI Wajo)', mode: 'Juara 3 Bersama', time: '29 Des 2026 16:45:00' },
  ],

  admins: [
    { id: 'ADM-01', name: 'Budi Santoso', email: 'budi.verif@pakarate.id', role: 'Admin Verifikator', status: 'Aktif', lastLogin: '29 Des 2026 17:10:00' },
    { id: 'ADM-02', name: 'Nadia Kartika', email: 'nadia.finance@pakarate.id', role: 'Admin Keuangan', status: 'Aktif', lastLogin: '29 Des 2026 16:02:00' },
    { id: 'ADM-03', name: 'Arif Rahman', email: 'arif.docs@pakarate.id', role: 'Admin Verifikator', status: 'Nonaktif', lastLogin: '24 Des 2026 11:30:00' },
  ],

  logs: [
    { id: 'L-01', action: 'Validasi Dokumen', target: 'Muhammad Alif Hidayat (INKAI Wajo Raya)', status: 'Valid', admin: 'Budi Santoso', time: '30 Des 2026 15:11:00' },
    { id: 'L-02', action: 'Verifikasi Pembayaran', target: 'FORKI Makassar Utara (Rp 4.900.000)', status: 'Lunas', admin: 'Nadia Kartika', time: '30 Des 2026 14:35:00' },
    { id: 'L-03', action: 'Tolak Dokumen', target: 'Putri Maharani (Inkanas Parepare)', status: 'Ditolak', admin: 'Budi Santoso', time: '30 Des 2026 13:20:00' },
    { id: 'L-04', action: 'Pendaftaran Atlet Baru', target: 'Bagas Saputra (INKAI Wajo Raya)', status: 'Menunggu', admin: 'Sistem', time: '30 Des 2026 12:10:00' },
  ],
};

const listeners = new Set();

export const store = {
  getState: () => initialState,
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  update(mutator, meta = {}) {
    mutator(initialState);
    listeners.forEach((fn) => fn(initialState, meta));
  },
  appendLog(action, target, status, admin = 'Super Admin') {
    initialState.logs.unshift({
      id: `L-${Date.now()}`,
      action,
      target,
      status,
      admin,
      time: formatMakassarDateTime(new Date()),
    });
  },
};