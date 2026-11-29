# PRD — Philo House Badminton
## UI/UX Redesign & Frontend Refactoring

**Project:** Philo House Badminton  
**Scope:** UI/UX Modernization Only  
**Platform:** Responsive Web Application  
**Technology:** Next.js, TypeScript, Tailwind CSS, Framer Motion  
**Status:** Ready for Development

---

# 1. Project Overview

## 1.1 Background

Philo House Badminton membutuhkan pembaruan tampilan website agar lebih modern, menarik, rapi, dan nyaman digunakan.

Redesign ini berfokus pada peningkatan kualitas visual dan user experience tanpa mengubah fungsionalitas sistem yang sudah berjalan.

Seluruh fitur existing harus tetap tersedia dan berfungsi sebagaimana sebelumnya.

## 1.2 Main Objectives

1. Memodernisasi seluruh tampilan website.
2. Membuat layout lebih clean, spacious, dan terorganisasi.
3. Meningkatkan konsistensi desain antarhalaman.
4. Mempermudah navigasi pengguna.
5. Meningkatkan keterbacaan data dan informasi keuangan.
6. Membuat tabel dan form lebih intuitif.
7. Memberikan pengalaman responsif di desktop, tablet, dan mobile.
8. Menambahkan micro-interactions dan animasi yang halus.

## 1.3 Scope Restrictions

**Project ini hanya mencakup UI/UX dan frontend presentation layer.**

Tidak diperbolehkan melakukan perubahan terhadap:

- Database schema.
- Database records.
- Backend business logic.
- API endpoints.
- Authentication mechanism.
- Authorization rules.
- Financial calculations.
- Billing calculations.
- Game management logic.
- Existing data relationships.
- Existing business workflows.

Jika terdapat kebutuhan penyesuaian data untuk mendukung tampilan, gunakan data dan API yang sudah tersedia.

---

# 2. Design Direction

## 2.1 Design Concept

**Modern Premium SaaS Dashboard with Sporty Identity**

Desain harus memiliki karakter:

- Clean and minimal.
- Modern and elegant.
- Premium appearance.
- Spacious layout.
- Clear visual hierarchy.
- Consistent spacing.
- Subtle animations.
- Professional dashboard experience.

Hindari:
- Tampilan admin template yang generik.
- Terlalu banyak card dengan ukuran sama.
- Warna yang terlalu ramai.
- Border berlebihan.
- Shadow terlalu tebal.
- Tabel yang terlalu padat.
- Informasi yang tidak memiliki hierarchy.

## 2.2 Visual References

Gunakan inspirasi desain dari:

| Reference | Design Inspiration |
|---|---|
| Linear | Sidebar, navigation, minimal interface |
| Stripe | Financial dashboard and data visualization |
| Vercel | Typography and whitespace |
| Notion | Clean information organization |
| Modern Sports Apps | Sporty visual identity |

Jangan menyalin desain secara langsung. Gunakan sebagai referensi visual.

---

# 3. Design System

Buat design system yang konsisten dan reusable.

## 3.1 Color Palette

Gunakan warna utama yang memberikan kesan sporty tetapi tetap elegan.

| Token | Color | Usage |
|---|---|---|
| Primary | #166534 | Main actions |
| Primary Hover | #14532D | Hover state |
| Primary Light | #DCFCE7 | Selected states |
| Background | #F8FAFC | Application background |
| Surface | #FFFFFF | Cards and panels |
| Foreground | #0F172A | Main text |
| Secondary | #64748B | Secondary text |
| Border | #E2E8F0 | Borders |
| Success | #16A34A | Success |
| Warning | #F59E0B | Warning |
| Danger | #DC2626 | Error / danger |

Gunakan CSS variables atau Tailwind theme tokens.

## 3.2 Typography

Font:
- Plus Jakarta Sans: Heading.
- Inter: Body and data.

Typography hierarchy:

| Element | Style |
|---|---|
| Page Title | 24–30px / Semibold |
| Section Title | 16–20px / Semibold |
| Card Title | 14–16px / Medium |
| Body | 14px / Regular |
| Secondary | 12–13px |
| Financial Numbers | 24–30px / Semibold |

## 3.3 Spacing

Gunakan sistem spacing konsisten berdasarkan kelipatan 4px.

Rekomendasi:
- Page padding: 24–32px.
- Card padding: 20–24px.
- Section gap: 24–32px.
- Form field gap: 16–20px.
- Table row height: 56–64px.

## 3.4 Border Radius

- Small components: 8px.
- Input: 10px.
- Cards: 12–16px.
- Dialog: 16px.
- Buttons: 8–10px.

---

# 4. Global Application Layout

Seluruh halaman harus menggunakan layout dan navigation system yang konsisten.

## 4.1 Desktop Layout

### Sidebar

Buat sidebar modern yang berada di sisi kiri.

Elemen:
- Philo House logo.
- Application name.
- Navigation menu.
- Active navigation indicator.
- Collapsible sidebar.
- User profile di bagian bawah.

Menu existing harus dipertahankan.

Desain sidebar:
- Background putih atau surface.
- Icon Lucide.
- Active state menggunakan primary light.
- Hover state subtle.
- Spacing yang nyaman.

### Topbar

Elemen:
- Breadcrumb.
- Page context.
- Notification icon jika tersedia.
- User avatar.
- Profile dropdown.

Gunakan tinggi topbar sekitar 64–72px.

### Main Content

- Background menggunakan off-white.
- Konsisten dengan page padding.
- Hindari content terlalu lebar.
- Gunakan hierarchy antara page header, content dan section.

## 4.2 Mobile Layout

Pada mobile:
- Sidebar berubah menjadi navigation drawer.
- Topbar tetap tersedia.
- Konten menggunakan satu kolom.
- Card menyesuaikan lebar layar.
- Tabel memiliki responsive treatment.
- Form menggunakan full width.
- Action buttons mudah dijangkau.

---

# 5. Page Redesign Requirements

Seluruh halaman existing harus di-redesign tanpa mengubah fungsi yang tersedia.

## 5.1 Dashboard

**Goal:** Membuat dashboard lebih informatif, modern, dan mudah dipindai.

### Page Header

- Greeting atau dashboard title.
- Deskripsi singkat.
- Date range jika sudah tersedia.

### Summary Cards

Redesign seluruh statistik yang sudah tersedia.

Design requirements:
- Angka menjadi elemen visual utama.
- Label menggunakan secondary text.
- Gunakan icon yang relevan.
- Gunakan warna accent secara selektif.
- Hindari terlalu banyak dekorasi.
- Konsisten dalam tinggi dan spacing.

### Charts

Redesign grafik existing:
- Gunakan visual yang clean.
- Grid line tipis.
- Tooltip modern.
- Legend minimalis.
- Axis label mudah dibaca.
- Responsive sizing.

Jangan mengubah sumber data atau perhitungan grafik.

### Recent Activities

- Gunakan timeline atau activity list.
- Icon sesuai jenis aktivitas.
- Timestamp menggunakan secondary text.
- Informasi penting dibuat lebih menonjol.

### General Requirements

- Visual hierarchy yang jelas.
- Jangan memenuhi halaman dengan card berlebihan.
- Utamakan informasi paling penting di bagian atas.

## 5.2 Master Member

**Goal:** Membuat pengelolaan anggota lebih rapi dan mudah digunakan.

### Page Header

- Title: Members.
- Description.
- Primary action: Add Member.

### Toolbar

- Search input.
- Status filter.
- Sorting jika sudah didukung.
- Export action jika tersedia.

### Member Table

Redesign tabel dengan:
- Avatar atau initials.
- Nama anggota.
- Informasi kontak.
- Data finansial.
- Status badge.
- Action dropdown.

### Table Design

- Header menggunakan muted background.
- Row hover state.
- Konsisten dengan alignment.
- Angka rata kanan.
- Nominal Rupiah mudah dibaca.
- Badge status menggunakan warna konsisten.
- Tidak menggunakan terlalu banyak vertical borders.

### Member Actions

Gunakan dropdown untuk:
- View Details.
- Edit.
- Deactivate.

Pertahankan seluruh action dan handler yang sudah tersedia.

## 5.3 Member Detail

Redesign halaman detail anggota jika tersedia.

Layout:
- Profile header.
- Member information.
- Financial summary.
- Activity history.
- Payment history.

Gunakan tabs atau section grouping sesuai struktur data existing.

## 5.4 Permainan / Games

**Goal:** Membuat jadwal dan aktivitas permainan lebih mudah dipahami.

### Games List

Gunakan tampilan yang lebih modern.

Pertahankan seluruh informasi dan action existing.

Jika sistem sudah mendukung beberapa mode tampilan, redesign:
- Table View.
- Card View.
- Calendar View.

Jika belum tersedia, jangan menambahkan fitur baru.

### Game Card

Tampilkan:
- Game name.
- Date and time.
- Location.
- Participants.
- Cost.
- Status.

Gunakan visual hierarchy yang jelas.

### Game Details

Kelompokkan informasi menjadi:
- Game Information.
- Participants.
- Attendance.
- Financial Information.

Gunakan tabs atau section cards apabila sesuai dengan struktur halaman existing.

## 5.5 Tagihan / Billing

**Goal:** Mempermudah pengguna membaca dan memahami status tagihan.

### Billing Summary

Redesign statistik yang sudah tersedia:
- Total Billing.
- Paid.
- Outstanding.
- Unpaid.

### Billing Table

Tampilkan:
- Invoice number.
- Member.
- Description.
- Date.
- Amount.
- Payment status.
- Actions.

### Status Badges

Gunakan warna:
- Paid: Green.
- Unpaid: Amber.
- Partially Paid: Blue.
- Cancelled: Gray.

### Billing Detail

Gunakan layout seperti invoice modern.

Elemen:
- Invoice information.
- Member information.
- Billing amount.
- Payment summary.
- Payment history.

Seluruh nominal dan status harus menggunakan data existing.

## 5.6 Catat Pendapatan / Income

**Goal:** Membuat proses pencatatan pendapatan lebih nyaman secara visual.

Redesign:
- Page header.
- Summary cards.
- Income table.
- Search and filter.
- Add income dialog/form.
- Edit form.
- Detail view.

### Form Design

Gunakan:
- Clear labels.
- Proper spacing.
- Input grouping.
- Consistent input height.
- Inline validation.
- Helpful placeholder.

## 5.7 Catat Pengeluaran / Expenses

Gunakan design language yang sama dengan halaman Income.

Redesign:
- Expense overview.
- Expense table.
- Category display.
- Transaction date.
- Amount.
- Action dropdown.
- Create/edit form.
- Confirmation dialog.

Jangan membuat tampilan Income dan Expenses berbeda secara tidak konsisten.

## 5.8 Laporan Keuangan

**Goal:** Meningkatkan keterbacaan informasi finansial.

Redesign:
- Financial summary.
- Chart section.
- Report table.
- Date filter.
- Category filter.
- Export controls jika sudah tersedia.

### Chart Design

Gunakan:
- Clean bar charts.
- Line charts.
- Consistent axis.
- Minimal grid lines.
- Responsive dimensions.
- Tooltip yang informatif.

### Report Table

- Proper column alignment.
- Right-aligned monetary values.
- Clear totals.
- Readable date format.
- Consistent currency formatting.

## 5.9 Konfigurasi / Settings

Redesign halaman konfigurasi dengan pengelompokan yang lebih rapi.

Gunakan:
- Settings navigation.
- Section cards.
- Descriptive labels.
- Consistent form controls.
- Save button.
- Clear success/error feedback.

Pertahankan semua pengaturan yang tersedia di sistem lama.

---

# 6. Reusable UI Components

Seluruh halaman harus menggunakan komponen reusable.

## Layout Components

- AppSidebar.
- MobileSidebar.
- AppTopbar.
- Breadcrumb.
- PageHeader.
- PageContainer.

## Data Components

- DataTable.
- TableToolbar.
- SearchInput.
- FilterDropdown.
- Pagination.
- StatusBadge.
- UserAvatar.
- EmptyState.

## Financial Components

- StatCard.
- CurrencyDisplay.
- FinancialSummary.
- FinancialChart.
- TransactionTable.

## Form Components

- FormField.
- FormInput.
- FormSelect.
- FormDatePicker.
- FormTextarea.
- FormActions.

## Feedback Components

- Toast.
- ConfirmationDialog.
- LoadingSkeleton.
- ErrorState.
- EmptyState.

Pastikan komponen dapat digunakan kembali tanpa membuat setiap halaman memiliki implementasi visual yang berbeda.

---

# 7. Animation & Interaction

Gunakan Framer Motion untuk meningkatkan pengalaman interaksi.

## Page Transitions

- Subtle fade.
- Short slide.
- Smooth entrance.

## Sidebar

- Smooth collapse.
- Animated active indicator.
- Dropdown transition.

## Cards

- Subtle hover.
- Small elevation changes.
- Smooth transitions.

## Dialog

- Fade in.
- Scale transition.
- Smooth exit.

## Table

- Row hover.
- Smooth dropdown.
- Loading skeleton.

## Interaction Principles

- Animasi tidak boleh terlalu lama.
- Hindari animasi yang mengganggu produktivitas.
- Gunakan consistent easing.
- Hormati reduced motion preference.
- Jangan menambahkan animasi dekoratif berlebihan.

---

# 8. Responsive Design Requirements

Semua halaman wajib mendukung:

| Device | Target |
|---|---|
| Desktop | 1440px |
| Laptop | 1280px |
| Tablet | 768px |
| Mobile | 390px |
| Small Mobile | 360px |

### Responsive Rules

Desktop:
- Full sidebar.
- Multi-column cards.
- Full data table.

Tablet:
- Collapsible sidebar.
- Reduced columns.
- Adaptive cards.

Mobile:
- Navigation drawer.
- Single-column layout.
- Compact page header.
- Responsive table.
- Full-width dialogs/forms.

Jangan hanya mengecilkan elemen desktop. Setiap halaman harus dirancang sesuai kebutuhan penggunaan mobile.

---

# 9. Frontend Architecture

Gunakan struktur komponen yang modular.

```text
src/
├── app/
│   ├── dashboard/
│   ├── members/
│   ├── games/
│   ├── billing/
│   ├── income/
│   ├── expenses/
│   ├── reports/
│   └── settings/
│
├── components/
│   ├── layout/
│   ├── navigation/
│   ├── dashboard/
│   ├── members/
│   ├── games/
│   ├── billing/
│   ├── finance/
│   ├── forms/
│   └── ui/
│
├── hooks/
├── lib/
├── styles/
└── types/
```

Jika project sudah memiliki struktur folder, pertahankan struktur existing sejauh memungkinkan. Jangan melakukan restrukturisasi besar yang tidak diperlukan untuk UI refactoring.

---

# 10. Existing System Compatibility

Ini merupakan requirement paling penting.

## 10.1 Preserve Existing Functionality

Seluruh fitur existing harus tetap berjalan.

Contoh:
- Create.
- Read.
- Update.
- Delete.
- Search.
- Filter.
- Pagination.
- Sorting.
- Export.
- Modal.
- Form submission.

## 10.2 Preserve Existing APIs

- Jangan mengganti endpoint.
- Jangan mengganti request payload.
- Jangan mengubah response contract.
- Jangan mengganti API integration.
- Jangan mengubah backend validation.

## 10.3 Preserve Existing State Management

Jika sistem sudah menggunakan state management tertentu, pertahankan mekanisme yang ada kecuali memang ada masalah yang perlu diperbaiki untuk kebutuhan UI.

## 10.4 Visual Refactoring Only

Perubahan yang diperbolehkan:
- JSX structure.
- Component composition.
- CSS.
- Tailwind classes.
- Typography.
- Spacing.
- Colors.
- Icons.
- Responsive behavior.
- Visual interactions.
- Animation.
- UI component abstraction.

Perubahan business logic tidak termasuk scope.

---

# 11. Quality Assurance

## Visual Testing

Pastikan:
- Semua halaman konsisten.
- Typography konsisten.
- Spacing konsisten.
- Tidak ada overflow.
- Tidak ada layout shift yang mengganggu.
- Seluruh status badge terlihat jelas.
- Semua komponen responsif.

## Functional Regression Testing

Bandingkan seluruh action sebelum dan sesudah redesign.

Checklist:
- [ ] Login masih berfungsi.
- [ ] Navigation masih berfungsi.
- [ ] Member CRUD masih berfungsi.
- [ ] Game management masih berfungsi.
- [ ] Billing masih berfungsi.
- [ ] Payment recording masih berfungsi.
- [ ] Income recording masih berfungsi.
- [ ] Expense recording masih berfungsi.
- [ ] Reports masih berfungsi.
- [ ] Settings masih berfungsi.
- [ ] Search dan filter masih berfungsi.
- [ ] Export masih berfungsi.

## Responsive Testing

Test pada:
- Chrome Desktop.
- Chrome Mobile.
- Tablet viewport.
- Firefox.
- Safari jika tersedia.

---

# 12. Implementation Phases

## Phase 1 — Design System & Global Layout

- Audit existing UI.
- Create design tokens.
- Setup typography.
- Create reusable components.
- Redesign sidebar.
- Redesign topbar.
- Implement responsive layout.

## Phase 2 — Dashboard Redesign

- Summary cards.
- Charts.
- Activities.
- Dashboard layout.

## Phase 3 — Data Management Pages

- Master Member.
- Member Detail.
- Games.
- Game Detail.

## Phase 4 — Financial Pages

- Billing.
- Income.
- Expenses.
- Financial Reports.

## Phase 5 — Settings & Responsive Refinement

- Settings.
- Mobile layouts.
- Tablet layouts.
- Dialog and form consistency.

## Phase 6 — Final QA

- Visual regression.
- Functional regression.
- Responsive testing.
- Animation refinement.
- Final UI polish.

---

# 13. Acceptance Criteria

Project dinyatakan selesai apabila:

- [ ] Seluruh halaman existing sudah menggunakan desain baru.
- [ ] Seluruh halaman memiliki visual identity yang konsisten.
- [ ] Layout desktop terlihat modern dan rapi.
- [ ] Layout mobile berfungsi dengan baik.
- [ ] Navigation telah diperbarui.
- [ ] Tables lebih mudah dibaca.
- [ ] Forms lebih terorganisasi.
- [ ] Financial information memiliki visual hierarchy yang jelas.
- [ ] Loading dan empty states tersedia.
- [ ] Animation berjalan dengan smooth.
- [ ] Semua action existing tetap berfungsi.
- [ ] Tidak ada perubahan business logic.
- [ ] Tidak ada perubahan database.
- [ ] Tidak ada perubahan API contract.
- [ ] Seluruh regression tests berhasil.

---

# 14. Final Development Instructions

**IMPORTANT: This project is strictly a UI/UX redesign and frontend refactoring project.**

Developer harus:

1. Inspect seluruh source code sebelum melakukan perubahan.
2. Memahami struktur halaman dan komponen existing.
3. Mengidentifikasi semua fitur dan interaksi existing.
4. Mempertahankan seluruh API integration.
5. Mempertahankan semua business logic.
6. Membuat reusable design system.
7. Mengganti tampilan lama secara bertahap.
8. Memastikan setiap action tetap menggunakan handler existing.
9. Melakukan functional regression testing setelah setiap halaman selesai.
10. Memastikan seluruh halaman mempunyai tampilan yang konsisten.

**Do not rebuild the application from scratch.**

**Do not modify backend, database, API contracts, or business logic.**

**Only improve the existing user interface, visual design, responsive behavior, and user experience.**

---

# 15. Expected Result

Hasil akhir harus terasa seperti aplikasi SaaS modern yang dirancang secara profesional.

Philo House harus memiliki:

- Modern and elegant dashboard.
- Clean navigation.
- Beautiful data tables.
- Consistent forms.
- Premium financial data presentation.
- Smooth micro-interactions.
- Responsive mobile experience.
- Consistent design system.

Tujuan akhirnya adalah membuat website yang bukan hanya terlihat lebih bagus, tetapi juga terasa lebih mudah, nyaman, dan menyenangkan digunakan setiap hari tanpa mengubah cara kerja sistem yang sudah ada.