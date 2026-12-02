# Stepy — Panduan Desain, Animasi & Pengembangan

Dokumen ini menjadi acuan standar agar setiap fitur baru yang ditambahkan ke **Stepy** tetap konsisten secara visual, animasi, struktur kode, dan kualitas teknis.

---

## 1. Identitas Visual & Sistem Warna

Seluruh token warna dan tipografi didefinisikan menggunakan Tailwind CSS v4 `@theme` di `src/index.css` dan dipetakan ulang di `src/utils/theme.js` (`PASTEL_THEMES`).

### Palet Utama
| Token | Hex | Peran |
| :--- | :--- | :--- |
| `--color-canvas` | `#FAF8F2` | Latar belakang utama aplikasi (krem hangat) |
| `--color-canvas-soft` | `#F3EFE6` | Input, area isi lembut, tombol sekunder |
| `--color-surface` | `#FFFFFF` | Kartu putih dan panel editor |
| `--color-ink` | `#111111` | Teks utama, tombol CTA pill hitam, sidebar & dock mengambang |
| `--color-ink-muted` | `#5C5B57` | Teks sekunder & label metadata |

### Palet Pastel Bento (`PASTEL_THEMES`)
Gunakan **hanya** warna pastel terkurasi berikut untuk folder, sampul set, dan kartu bento agar keseluruhan halaman tetap harmonis:
- `butter` (`#F6D96B`), `amber` (`#FFC55C`), `lavender` (`#B5ACF8`), `blossom` (`#F6BBE0`), `sky` (`#A9CEFA`), `sage` (`#9FB472`), `lime` (`#B9F37E`), `peach` (`#F6D3B8`), `mint` (`#BCEBE4`).

### Tipografi
- **UI & Display**: `Plus Jakarta Sans` (`--font-sans`)
- **Aksen Editorial Miring**: `Instrument Serif` (`.font-editorial`) untuk penekanan judul hero
- **Kode & Rumus Sumber**: `JetBrains Mono` (`--font-mono`)

---

## 2. Aturan Layout, Alignment & Proporsi UI

### Shell Responsif (`src/components/layout/AppShell.jsx`)
1. **Desktop Sidebar & Header Sejajar**:
   - Sidebar mengambang di kiri (`md:w-24 xl:w-64`, `md:p-4`, kartu dalam `p-4 xl:p-5`) menempatkan baris logo `"Stepy"` pada jarak `36px` dari atas.
   - Header di kolom kanan **wajib** mempertahankan `md:pt-9 md:pb-4` dan baris `min-h-[44px]` agar avatar dan teks `"Halo, Pembelajar!"` selalu sejajar horizontal dengan teks `"Stepy"` di sidebar.
   - Jangan menambahkan blok status atau tombol tambahan di bagian bawah sidebar — sidebar kiri hanya berisi brand, tombol `+ Buat`, dan item navigasi utama.
2. **Lebar Konten & Padding Samping Normal**:
   - Gunakan `w-full` dengan padding horizontal normal (`px-4 sm:px-6 lg:px-8`) pada `<header>` dan `<main>`. Hindari pembatas `max-w-5xl mx-auto` pada shell utama agar layar desktop lebar tidak menyisakan ruang kosong berlebihan di sisi kiri-kanan.
3. **Skala Komponen yang Nyaman**:
   - Pertahankan proporsi lega pada kartu bento (`rounded-[28px]`–`rounded-[32px]`, `p-5 sm:p-6`), gambar di dalam konten kartu (`max-height: 240px`), `ProgressRing` (`78px`–`84px`), dan kartu belajar 3D (`min-h-[340px] sm:min-h-[390px]`).
4. **Card Halaman Awal Ber-Tinggi Konstan**:
   - Kartu CTA di halaman Beranda (`DashboardView.jsx`) tidak boleh berisi konten dinamis yang mengubah tingginya setiap soal/data berganti. Gunakan tinggi konstan (`items-stretch`, `min-h-[300px]`) dan arahkan pengguna ke halaman belajar/fitur terkait.
5. **Scrollbar Minimalis** (`src/index.css`):
   - Pertahankan styling scrollbar tipis (`4px`, track transparan, thumb `rgba(17, 17, 17, 0.14)`, tanpa tombol panah) secara global.

---

## 3. Aturan Kebersihan Visual (Tanpa Dot & Tanpa Emoji)

1. **Dilarang Menggunakan Emoji Sistem**:
   - Jangan pernah menaruh emoji Unicode (`📚`, `📐`, `🇮🇩`, `😄`, dll.) di UI, dropdown `<select>`, maupun kalender.
   - Selalu gunakan ikon vektor `lucide-react` (atau ilustrasi SVG khusus seperti `StudyMoodSticker` / `ScallopBadge`).
   - Untuk ikon folder, gunakan `FOLDER_ICON_IDS` di `src/utils/theme.js` dan render melalui komponen `FolderIcon` (`src/components/ui/FolderIcon.jsx`).
2. **Dilarang Menggunakan Dot Indikator**:
   - Jangan menambahkan dot bulat kecil (`w-1.5 h-1.5 rounded-full`, `w-2 h-2 rounded-full`, atau pemisah middot `·`) sebagai indikator status/hari. Gunakan perbedaan warna latar pastel atau pill solid untuk menandai status aktif.

---

## 4. Latar Belakang Shape Ambient (`src/components/ui/AmbientBackgroundShapes.jsx`)

- Seluruh tampilan menggunakan `AmbientBackgroundShapes` pada lapisan belakang (`fixed inset-0 pointer-events-none select-none z-0`), sementara sidebar dan konten utama berada di `z-10`.
- Gunakan shape SVG geometris/organik dari palet pastel Stepy dengan:
  - **Opacity rendah** (`0.19`–`0.26`) agar kontras tetap lembut dan fokus membaca terjaga.
  - **Animasi lambat & tenang** (`duration: 21`–`48` detik, pergeseran `10px`–`18px`, rotasi halus atau putaran linear lambat).

---

## 5. Standar Animasi Motion.dev (`motion/react`)

1. **Transisi Rute Konsisten (`src/App.jsx`)**:
   - Bungkus perpindahan antar halaman di `<AnimatePresence mode="wait">` dengan `key` spesifik rute agar setiap perpindahan tab/halaman selalu memiliki animasi masuk dan keluar yang konsisten.
2. **Transisi Filter & Daftar (`src/components/views/LibraryView.jsx`)**:
   - Gunakan `layoutId` (contoh: `layoutId="library-folder-pill"`, `layoutId="desktop-nav-pill"`, `layoutId="mobile-nav-pill"`) untuk indikator aktif yang meluncur mulus.
   - Untuk grid yang berubah berdasarkan filter (seperti ganti folder di Pustaka), **wajib** membungkus grid dengan `<AnimatePresence mode="wait">` dan `key={filterId}` serta animasi `initial` / `animate` / `exit` di tiap kartu. Jangan hanya mengandalkan `layout`, karena pergantian ke filter dengan jumlah item sama/bertambah tidak akan beranimasi konsisten ke dua arah.
3. **Fisika Spring & Interaksi Mikro**:
   - Gunakan spring ringan (`stiffness: 260–380`, `damping: 20–28`) untuk hover kartu (`whileHover={{ y: -3, scale: 1.01 }}`), tekan tombol (`whileTap={{ scale: 0.96 }}`), dan flip 3D kartu flashcard (`rotateY`, `.perspective-1200`).

---

## 6. Arsitektur Data, Editor & Multi-Bahasa

| Area | Lokasi File | Standar |
| :--- | :--- | :--- |
| **Routing & Vercel SPA** | `src/main.jsx`, `src/App.jsx`, `vercel.json` | Menggunakan `react-router-dom` (`/`, `/library`, `/sets/:setId`, `/editor`, `/editor/:cardId`, `/study`, `/study/:setId`, `/stats`) dengan rewrite SPA di `vercel.json`. |
| **Penyimpanan Lokal** | `src/db/storage.js`, `src/db/seedData.js` | Semua folder, set, kartu, media gambar terkompresi, dan aktivitas disimpan di IndexedDB (`stepy-db`); backup via JSON Export/Import. |
| **State Global** | `src/store/stepyContext.js`, `src/store/useStepyStore.jsx` | Context + hook dipisah agar sesuai aturan React Fast Refresh. |
| **Rich Editor & Math** | `src/components/editor/*` | TipTap + `MathNode` (`mathNode.js` + `MathNodeView.jsx`) untuk KaTeX, upload gambar (picker/drag-drop/paste), `{{cloze}}`, dan source HTML `</>`. |
| **Text-to-Speech** | `src/utils/tts.js` | Web Speech API (`speechSynthesis`) membersihkan HTML/KaTeX/cloze sebelum dibacakan. |
| **Lokalisasi EN/ID** | `src/i18n/translations.js` | Seluruh teks UI wajib masuk kamus `en` dan `id` agar switcher bahasa bekerja menyeluruh. |

---

## 7. Checklist Kualitas & Verifikasi Sebelum Merge

Setiap perubahan fitur baru **wajib** memenuhi semua poin ini:
1. **React 19 & ESLint Hooks Hygiene**:
   - Jangan memanggil `setState` secara sinkron di dalam `useEffect`. Gunakan pola *keyed child mount* (seperti `FolderModalForm` / `StudySession`) atau turunkan nilai via `useMemo` / state ter-key.
   - Pisahkan file utilitas/hook non-komponen (`.js`) dari file komponen React (`.jsx`) agar `react-refresh/only-export-components` tetap bersih.
2. **Responsivitas**:
   - Pastikan tampilan rapi di viewport mobile (`390px`) dengan bottom pill dock maupun desktop lebar (`1440px+`) tanpa overflow horizontal.
3. **Perintah Wajib Lolos (0 error, 0 warning)**:
   ```bash
   npm run lint && npm run build
   ```
