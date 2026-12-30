export const TIMEZONE_MAKASSAR = 'Asia/Makassar';

const MONTHS_ID_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const parseDateInput = (input) => {
  if (input instanceof Date) return input;
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    return new Date(`${input.trim()}T08:00:00+08:00`);
  }
  return new Date(input);
};

export const formatMakassarDateTime = (input = new Date()) => {
  const date = parseDateInput(input);
  if (Number.isNaN(date.getTime())) return '-';

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE_MAKASSAR,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date).reduce((acc, p) => {
    acc[p.type] = p.value;
    return acc;
  }, {});

  const monthIdx = date.toLocaleString('en-US', {
    timeZone: TIMEZONE_MAKASSAR,
    month: 'numeric',
  });
  const monthLabel = MONTHS_ID_SHORT[Number(monthIdx) - 1] || parts.month;

  return `${parts.day} ${monthLabel} ${parts.year} ${parts.hour}:${parts.minute}:${parts.second}`;
};

export const formatMakassarDate = (input) => {
  const full = formatMakassarDateTime(input);
  if (full === '-') return '-';
  return full.split(' ').slice(0, 3).join(' ');
};

export const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

export const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const maskNIK = (nik) => {
  const str = String(nik || '');
  if (str.length < 16) return escapeHtml(str);
  return escapeHtml(str.slice(0, 6) + '******' + str.slice(12));
};

export const getInitials = (name) =>
  String(name || '')
    .trim()
    .split(/\s+/)
    .map((part) => part[0] || '')
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const generateSecurePassword = (length = 6) => {
  const safeLength = Math.max(4, Number(length) || 6);
  const lowers = 'abcdefghjkmnpqrstuvwxyz';
  const uppers = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  const digits = '23456789';
  const symbols = '!@#$%&*?';
  const all = lowers + uppers + digits + symbols;

  const chars = [
    lowers[Math.floor(Math.random() * lowers.length)],
    uppers[Math.floor(Math.random() * uppers.length)],
    digits[Math.floor(Math.random() * digits.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
  ];

  for (let i = chars.length; i < safeLength; i++) {
    chars.push(all[Math.floor(Math.random() * all.length)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
};

export const copyToClipboard = async (text) => {
  const value = String(text ?? '');
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fallback ke execCommand
  }

  const ta = document.createElement('textarea');
  ta.value = value;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(ta);
  }
};