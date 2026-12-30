# PAKARATE SYSTEM (`pakarate1`)

Aplikasi manajemen turnamen karate berbasis **Vanilla JavaScript (ES Modules)**, HTML5, CSS3, dan Tailwind CSS CDN (frontend-only dengan data mock).

## Menjalankan di Codespaces / Lokal

Karena menggunakan ES Modules (`type="module"`), jalankan lewat HTTP server (bukan membuka langsung `file://`):

```bash
npx serve . -l 5173
# atau
python3 -m http.server 5173
