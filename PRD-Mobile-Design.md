# Product Requirements Document (PRD)
# Mobile UI/UX Refactoring — Philo House Badminton

## 1. Project Overview

### 1.1 Objective

Melakukan refactoring tampilan mobile pada website Philo House Badminton agar lebih modern, intuitif, rapi, dan nyaman digunakan melalui perangkat mobile.

Fokus utama adalah memperbaiki:
- Posisi dan hierarki tombol.
- Struktur layout setiap halaman.
- Navigasi mobile.
- Penyajian data dalam layar kecil.
- Spacing, typography, dan konsistensi komponen.
- Interaksi form, dialog, dan menu.

### 1.2 Reference Website

https://www.philohouse.id/badminton

### 1.3 Scope

PRD ini hanya mencakup **UI/UX dan frontend presentation layer**.

Tidak termasuk:
- Perubahan database atau struktur tabel.
- Perubahan backend dan business logic.
- Perubahan API endpoint atau API contract.
- Perubahan autentikasi dan otorisasi.
- Perubahan perhitungan tagihan, pendapatan, atau pengeluaran.
- Perubahan alur bisnis yang sudah berjalan.
- Penghapusan fitur yang sudah tersedia.

Semua fungsi dan integrasi yang ada harus tetap berjalan seperti sebelumnya.

---

## 2. Design Direction

### 2.1 Visual Concept

Menggunakan konsep:

**Modern Premium Sports Management Dashboard**

Karakteristik desain:
- Modern dan minimalis.
- Bersih, profesional, dan tidak terlalu ramai.
- Memiliki identitas visual olahraga/badminton.
- Menggunakan whitespace secara optimal.
- Memprioritaskan keterbacaan dan kemudahan interaksi.
- Konsisten antara tampilan mobile, tablet, dan desktop.

### 2.2 Color Direction

Pertahankan identitas warna hijau sebagai warna utama Philo House.

Rekomendasi penggunaan:
- Primary: Deep Green.
- Secondary: Soft Green.
- Background: Light Neutral.
- Surface: White.
- Text Primary: Dark Charcoal.
- Text Secondary: Muted Gray.
- Success: Green.
- Warning: Amber.
- Danger: Red.

Warna harus memiliki kontras yang baik agar teks dan tombol mudah dibaca.

### 2.3 Typography

Gunakan font modern seperti Inter atau Plus Jakarta Sans.

Hierarki typography:
- Page title: 22–26px pada mobile.
- Section title: 16–18px.
- Body text: 14px.
- Supporting text: 12–13px.
- Button label: 14px dengan weight medium atau semibold.

---

## 3. Responsive Layout

### 3.1 Breakpoints

| Device | Width | Layout |
|---|---:|---|
| Mobile | 360–639px | Single column |
| Tablet | 640–1023px | Flexible 2 columns |
| Desktop | ≥1024px | Desktop dashboard |

### 3.2 Mobile Layout Principles

- Gunakan padding horizontal 16px.
- Hindari horizontal scrolling pada halaman utama.
- Hindari tabel desktop yang dipaksakan masuk ke layar mobile.
- Gunakan card layout untuk data yang kompleks.
- Tombol harus memiliki ukuran interaksi minimal 44x44px.
- Jarak antar elemen interaktif minimal 8px.
- Gunakan full-width button jika merupakan primary action.
- Hindari terlalu banyak tombol dalam satu baris.
- Pastikan konten tidak tertutup keyboard atau bottom navigation.

---

## 4. Mobile Navigation

### 4.1 Current Navigation

Menu yang harus tetap tersedia:

1. Master Member
2. Permainan
3. Tagihan
4. Laporan Keuangan
5. Catat Pendapatan
6. Catat Pengeluaran
7. Konfigurasi

### 4.2 Required UI

Implementasi navigasi mobile menggunakan hamburger menu dan slide-in drawer.

Ketentuan:
- Header memiliki logo dan hamburger button.
- Drawer muncul dari sisi kiri atau kanan.
- Menu memiliki icon yang relevan.
- Menu aktif memiliki highlight yang jelas.
- Drawer dapat ditutup melalui tombol close, overlay, atau pemilihan menu.
- Tampilkan identitas aplikasi pada bagian atas drawer.
- Jangan menampilkan seluruh menu dalam sidebar desktop yang diperkecil.

---

## 5. Page Requirements

### 5.1 Master Member

Halaman ini menjadi prioritas utama dalam refactoring mobile.

#### Header

Susunan elemen:
1. Page title.
2. Deskripsi singkat.
3. Tombol Tambah Member.
4. Search input.
5. Filter jika tersedia.

Pada mobile, tombol Tambah Member harus tampil full-width di bawah judul dan deskripsi.

Jangan memaksakan title, search, dan button dalam satu baris.

#### Member List

Ubah penyajian data dari tabel padat menjadi card list khusus mobile.

Setiap member card menampilkan:

- Nama member.
- Nomor telepon.
- Status member.
- Tanggal bergabung.
- Jumlah kehadiran.
- Total tagihan.
- Total pembayaran.

Contoh struktur:

```text
┌─────────────────────────────────┐
│ Nama Member             [Aktif] │
│ 08xxxxxxxxxx                   │
│                                 │
│ Bergabung       Kehadiran       │
│ 12 Jan 2026     12 kali         │
│                                 │
│ Total Tagihan   Total Bayar     │
│ Rp500.000       Rp500.000       │
│                                 │
│ [       Detail Member        ]  │
│ [ Edit ]           [•••]        │
└─────────────────────────────────┘
```

Ketentuan:
- Detail menjadi primary action.
- Edit menjadi secondary action.
- Nonaktifkan ditempatkan dalam overflow menu.
- Jangan menampilkan tiga tombol besar dalam satu baris.
- Status menggunakan badge yang mudah dikenali.
- Informasi penting harus terlihat tanpa membuka detail.

#### Search dan Filter

- Search input full-width.
- Gunakan icon search.
- Filter dapat menggunakan bottom sheet atau dropdown.
- Search dan filter tidak boleh membuat header terlalu tinggi.
- Pertahankan fungsi pencarian dan filter yang sudah tersedia.

#### Pagination

- Gunakan pagination yang compact.
- Tampilkan informasi jumlah data jika tersedia.
- Tombol Previous dan Next harus mudah disentuh.
- Jangan membuat pagination melewati lebar layar.

### 5.2 Member Detail

Susun informasi member dalam beberapa section card.

Urutan:
1. Member profile.
2. Status member.
3. Informasi kontak.
4. Informasi keanggotaan.
5. Riwayat kehadiran.
6. Ringkasan tagihan dan pembayaran.
7. Riwayat transaksi jika tersedia.

Ketentuan:
- Informasi disusun secara vertikal.
- Gunakan section heading yang jelas.
- Hindari tabel lebar.
- Aksi Edit ditempatkan di area header atau overflow menu.
- Gunakan sticky action hanya jika memang diperlukan.

### 5.3 Permainan

- Gunakan card untuk setiap permainan.
- Tampilkan informasi utama dengan hierarki visual yang jelas.
- Status dan informasi jadwal mudah ditemukan.
- Aksi utama ditempatkan di area bawah card.
- Hindari tabel yang terlalu padat pada mobile.

Pertahankan seluruh fungsi permainan yang sudah ada.

### 5.4 Tagihan

Gunakan invoice card pada mobile.

Informasi:
- Identitas member.
- Periode tagihan.
- Nominal tagihan.
- Status pembayaran.
- Tanggal pembayaran jika tersedia.

Ketentuan:
- Status tagihan menggunakan badge.
- Nominal tagihan harus mudah ditemukan.
- Aksi Detail dan aksi lain disusun dengan hierarki yang jelas.
- Jangan memaksakan tabel desktop ke layar kecil.

### 5.5 Catat Pendapatan

- Gunakan form satu kolom.
- Label berada di atas input.
- Jarak antar-field konsisten.
- Gunakan input numerik untuk nominal jika sesuai dengan implementasi saat ini.
- Tombol Simpan full-width pada mobile.
- Tombol Simpan dapat menggunakan sticky bottom action apabila form panjang.
- Pastikan sticky action tidak menutupi input terakhir.

### 5.6 Catat Pengeluaran

Gunakan pola visual yang sama dengan halaman Catat Pendapatan.

Ketentuan:
- Konsistensi layout form.
- Input mudah digunakan.
- Validasi ditampilkan secara jelas.
- Tombol utama mudah dijangkau.
- Jangan mengubah aturan validasi atau proses penyimpanan.

### 5.7 Laporan Keuangan

- Summary card ditampilkan dalam satu kolom atau grid dua kolom sesuai lebar layar.
- Grafik harus menyesuaikan lebar viewport.
- Hindari label grafik yang saling bertumpuk.
- Gunakan format angka yang mudah dibaca.
- Tampilkan filter periode dengan layout compact.
- Informasi penting harus terlihat tanpa horizontal scrolling.

### 5.8 Konfigurasi

- Kelompokkan pengaturan berdasarkan kategori.
- Setiap kategori menggunakan section card.
- Label dan deskripsi dibuat jelas.
- Input ditampilkan satu kolom pada mobile.
- Tombol Simpan ditempatkan secara konsisten.
- Gunakan confirmation dialog jika memang sudah menjadi bagian dari workflow.

---

## 6. Button Placement & Interaction

### 6.1 Button Hierarchy

Setiap halaman harus memiliki hierarki tombol yang konsisten.

| Type | Usage | Style |
|---|---|---|
| Primary | Aksi utama | Solid green |
| Secondary | Aksi pendukung | Outline atau neutral |
| Tertiary | Aksi tambahan | Text button |
| Destructive | Nonaktifkan/hapus | Red |
| Icon Button | Edit, close, menu | Compact |

### 6.2 Button Rules

- Primary action harus paling mudah ditemukan.
- Hindari beberapa primary button dalam satu area.
- Tombol dengan label panjang dapat menggunakan full-width.
- Icon-only button harus memiliki tooltip atau accessible label.
- Tombol destructive tidak boleh berdekatan tanpa pemisah dengan primary action.
- Gunakan loading state saat proses berjalan.
- Gunakan disabled state ketika aksi tidak tersedia.
- Pastikan seluruh tombol tetap terhubung ke handler yang sudah ada.

### 6.3 Sticky Bottom Action

Gunakan sticky bottom action hanya pada halaman yang memang membutuhkan aksi utama terus tersedia, seperti form panjang.

Ketentuan:
- Memperhitungkan safe area perangkat.
- Tidak menutupi konten.
- Tidak menghalangi keyboard.
- Memiliki background solid agar tombol tetap terbaca.
- Tidak diterapkan secara berlebihan pada halaman list.

---

## 7. Form & Dialog

### 7.1 Forms

- Gunakan single-column layout pada mobile.
- Label berada di atas input.
- Tinggi input ideal 44–48px.
- Berikan jarak yang cukup antar-field.
- Error message muncul di dekat field terkait.
- Gunakan keyboard input yang sesuai dengan jenis data.
- Pertahankan validasi dan struktur data yang sudah ada.

### 7.2 Dialog

Pada mobile:
- Dialog dapat berubah menjadi bottom sheet.
- Lebar mengikuti viewport dengan margin yang cukup.
- Tombol aksi tidak boleh terpotong.
- Area close mudah dijangkau.
- Konten panjang dapat di-scroll.
- Pastikan overlay dan scroll tidak mengganggu navigasi.

---

## 8. Animation & Micro Interaction

Gunakan animasi ringan untuk meningkatkan kualitas pengalaman.

Contoh:
- Drawer slide-in.
- Card hover pada desktop.
- Button press feedback.
- Dialog fade/scale.
- Bottom sheet slide-up.
- Skeleton loading.
- Smooth transition antar-state.

Gunakan Framer Motion jika sudah tersedia atau sesuai dengan stack frontend.

Ketentuan:
- Animasi tidak boleh memperlambat interaksi.
- Hindari animasi berlebihan.
- Hormati preferensi reduced motion.
- Jangan mengubah timing atau perilaku proses bisnis.

---

## 9. Technical Constraints

- Pertahankan framework dan arsitektur frontend yang sudah ada.
- Jangan melakukan rewrite aplikasi dari awal.
- Jangan mengubah API contract.
- Jangan mengubah database.
- Jangan mengubah business logic.
- Jangan menghapus fungsi yang sudah ada.
- Pertahankan semua event handler dan integrasi backend.
- Refactor komponen UI secara bertahap.
- Gunakan reusable component jika sesuai dengan struktur proyek.

### Suggested Reusable Components

- MobileHeader
- MobileNavigationDrawer
- PageHeader
- PrimaryButton
- SecondaryButton
- StatusBadge
- SearchInput
- FilterSheet
- MemberCard
- InvoiceCard
- SummaryCard
- FormField
- EmptyState
- LoadingState
- ConfirmationDialog
- BottomSheet
- Pagination

Komponen tersebut merupakan rekomendasi struktur UI, bukan kewajiban untuk mengubah arsitektur aplikasi.

---

## 10. Quality Assurance

Pengujian wajib dilakukan pada beberapa ukuran layar:

| Device | Viewport |
|---|---|
| Small Mobile | 360 × 800 |
| Standard Mobile | 375 × 812 |
| Large Mobile | 390 × 844 |
| Large Mobile | 430 × 932 |
| Tablet | 768 × 1024 |
| Desktop | 1440 × 900 |

### UI Checklist

- [ ] Tidak ada horizontal overflow.
- [ ] Tidak ada teks terpotong.
- [ ] Tidak ada tombol bertumpuk.
- [ ] Tombol mudah disentuh.
- [ ] Jarak antar-komponen konsisten.
- [ ] Navigation drawer berfungsi.
- [ ] Card layout mudah dibaca.
- [ ] Form nyaman digunakan.
- [ ] Dialog tidak keluar dari viewport.
- [ ] Sticky action tidak menutupi konten.
- [ ] Layout tetap konsisten di seluruh halaman.

### Functional Regression Checklist

- [ ] Tambah member tetap berfungsi.
- [ ] Edit member tetap berfungsi.
- [ ] Detail member tetap berfungsi.
- [ ] Nonaktifkan member tetap berfungsi.
- [ ] Search tetap berfungsi.
- [ ] Filter tetap berfungsi.
- [ ] Pagination tetap berfungsi.
- [ ] Seluruh fitur permainan tetap berfungsi.
- [ ] Tagihan tetap berfungsi.
- [ ] Catat pendapatan tetap berfungsi.
- [ ] Catat pengeluaran tetap berfungsi.
- [ ] Laporan keuangan tetap menampilkan data yang benar.
- [ ] Konfigurasi tetap dapat disimpan.

---

## 11. Implementation Priority

### Phase 1 — Critical Mobile UX

1. Mobile navigation.
2. Page header dan posisi tombol.
3. Master Member card layout.
4. Button hierarchy.
5. Search dan filter layout.

### Phase 2 — Other Pages

1. Member Detail.
2. Permainan.
3. Tagihan.
4. Catat Pendapatan.
5. Catat Pengeluaran.
6. Laporan Keuangan.
7. Konfigurasi.

### Phase 3 — Visual Polish

1. Typography refinement.
2. Color refinement.
3. Spacing consistency.
4. Animation dan micro interaction.
5. Loading, empty, dan error states.
6. Responsive QA.

---

## 12. Final Acceptance Criteria

Refactoring dinyatakan selesai apabila:

1. Seluruh halaman nyaman digunakan pada layar mobile.
2. Posisi tombol memiliki hierarki yang jelas.
3. Tidak ada layout yang terasa seperti desktop yang diperkecil.
4. Data kompleks disajikan dalam card atau layout yang sesuai.
5. Navigasi mudah dijangkau dan digunakan.
6. Form dan dialog nyaman digunakan di layar kecil.
7. Tampilan mobile, tablet, dan desktop konsisten.
8. Tidak ada horizontal overflow yang tidak diperlukan.
9. Seluruh fitur lama tetap berjalan.
10. Tidak ada perubahan pada backend, database, API contract, atau business logic.

**Final Goal:** Menghasilkan pengalaman mobile Philo House Badminton yang terasa seperti aplikasi SaaS modern, profesional, ringan, dan mudah digunakan, tanpa mengubah sistem dan proses bisnis yang sudah berjalan.