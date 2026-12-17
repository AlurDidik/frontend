# UI & Anti-Slop Review — AlurDidik Frontend

- **Tanggal:** 17 Desember 2026
- **Metode:** Inspeksi kode statis + `anti-ui-slop/scripts/count-finish.mjs` pada 17 file halaman dan komponen utama
- **Cakupan:** Read-only code audit (belum mencakup rendering browser langsung pada viewport desktop/mobile)

---

## Ringkasan `count-finish.mjs`

- **Files diperiksa:** 17
- **Errors:** 0 | **Warnings:** 2 (`generic-dashboard-cues`)
- **Accent hues terdeteksi:** 3 (`hue-7`, `hue-8`, `emerald`)
- **Radii terdeteksi:** `6, 8, 12, 16, 9999`

---

## Temuan Prioritas Tinggi (High)

### 1. Aksi destruktif tanpa dialog konfirmasi di Admin IAM
- **Lokasi:** `app/admin/roles/page.tsx` (baris 500 & 588)
- **Bukti:** Tombol `Hapus` pada tabel Pengguna (`onDeleteUser(u)`) dan daftar Menu (`onDeleteMenu(m)`) langsung memanggil API hapus dalam satu klik tanpa konfirmasi.
- **Rekomendasi:** Tambahkan `Dialog` konfirmasi yang menyebutkan target (`@username` atau `menu.code`) sebelum mengeksekusi penghapusan, dan jaga tombol destruktif tetap tenang hingga dibutuhkan.

### 2. Tabel tanpa *empty state*, *loading state*, dan *overflow* responsif eksplisit
- **Lokasi:** `app/admin/roles/page.tsx` (baris 452, 461–508, 614–639)
- **Bukti:**
  - Tabel Pengguna dan Audit Log tidak menampilkan *empty state* ketika data/hasil pencarian kosong, serta belum menampilkan *skeleton* saat `loadingUsers` atau `loadingAudit` aktif.
  - Input pencarian (`w-56`) dan tabel belum memiliki penanganan responsif yang eksplisit untuk layar sempit.
- **Rekomendasi:** Tambahkan baris *empty state* (bedakan "belum ada data" vs "tidak ada hasil pencarian"), tampilkan *skeleton* saat memuat, bungkus tabel dengan `overflow-x-auto`, dan gunakan `tabular-nums` pada kolom ID & timestamp.

### 3. Elemen interaktif bersarang (`<a>` di dalam `<button>`) pada Halaman Utama
- **Lokasi:** `app/page.tsx` (baris 39–46)
- **Bukti:** `<TooltipTrigger>` tanpa `asChild` merender `<button>` yang membungkus `<Button asChild><Link href="/dashboard">...</Link></Button>`.
- **Rekomendasi:** Gunakan `<TooltipTrigger asChild>` agar markup HTML valid dan navigasi keyboard/*screen reader* berfungsi benar.

---

## Temuan Menengah (Medium)

### 4. Kebocoran detail teknis endpoint API di UI Admin
- **Lokasi:** `app/admin/roles/page.tsx` (baris 444, 517, 549, 605)
- **Bukti:** `CardDescription` menampilkan path endpoint mentah (`GET /api/v1/auth/users`, `POST /api/v1/auth/menus`, dll.).
- **Rekomendasi:** Ganti dengan deskripsi tugas yang dipahami pengguna (mis. *"Kelola status aktif, kunci akun, dan pencarian pengguna."*).

### 5. Komponen template bawaan dengan data dummy masih tersisa
- **Lokasi:** `components/section-cards.tsx` (baris 15–99) & `app/dashboard/data.json`
- **Bukti:** `count-finish.mjs` memicu peringatan `generic-dashboard-cues`. File berisi data dummy berbahasa Inggris (`Total Revenue $1,250.00`, `New Customers 1,234`) yang tidak relevan dengan domain AlurDidik.
- **Rekomendasi:** Hapus file template/fixture yang tidak terpakai agar tidak terseret kembali ke halaman produksi.

### 6. Warna *hardcoded* (`raw-color-values`) di luar token semantik
- **Lokasi:**
  - `components/auth/auth-feedback.tsx` (baris 13: `border-emerald-200 bg-emerald-50 text-emerald-900`)
  - `app/daftar/page.tsx` (baris 39–42: `border-amber-200 bg-amber-50 text-amber-950`)
  - `components/account/sessions-card.tsx` (baris 137: `border-emerald-200 bg-emerald-50 text-emerald-700`)
  - `components/dashboard/dashboard-content.tsx` (baris 197: `bg-emerald-500`)
- **Bukti:** `app/globals.css` sudah mendefinisikan token `.dark`, tetapi warna sukses/peringatan masih *hardcoded* untuk mode terang sehingga kontrasnya bermasalah di mode gelap.
- **Rekomendasi:** Definisikan token semantik (`--success`, `--warning` beserta foreground-nya) di `app/globals.css` untuk `:root` dan `.dark`.

---

## Temuan Rendah (Low)

### 7. Gradien & *backdrop-blur* dekoratif berulang
- **Lokasi:** `app/page.tsx` (baris 11, 55, 64) & `components/auth/auth-shell.tsx` (baris 17, 38, 54)
- **Bukti:** Kartu fitur memakai `bg-card/70 backdrop-blur-sm` di atas gradien radial, dan kartu di halaman utama hanya menampilkan titik dekoratif alih-alih pratinjau alur produk nyata.
- **Rekomendasi:** Gunakan permukaan solid `bg-card` (sisakan `backdrop-blur` untuk *sticky header* seperti `components/site-header.tsx`), dan tampilkan ringkasan alur PPDB/akademik yang lebih konkret.

### 8. Konsistensi paket ikon & `tabular-nums`
- **Lokasi:** `app/[...slug]/page.tsx` (baris 6–7 mencampur `@tabler/icons-react` dan `lucide-react`) & `components/dashboard/dashboard-content.tsx` (baris 48).
- **Rekomendasi:** Standarkan pada satu paket ikon (`@tabler/icons-react`) dan tambahkan `tabular-nums` pada angka metrik di `StatItem` serta kolom numerik tabel.

---

## Hal yang Sudah Baik
- **Dashboard (`components/dashboard/dashboard-content.tsx`):** Hierarki tugas jelas, sudah memiliki *skeleton loading*, *error state* dengan tombol coba lagi (`AuthFeedback`), *empty state* bermakna, dan tidak memaksakan grafik/KPI palsu.
- **Token dasar (`app/globals.css`):** Warna utama (`oklch`), skala radius terpusat, dan *focus ring* sudah tertata rapi.
