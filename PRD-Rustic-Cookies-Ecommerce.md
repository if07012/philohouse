# PRD --- Rustic Cookies E-Commerce Website

**Product:** Premium Artisan Cookies E-Commerce\
**Platform:** Responsive website\
**Technology:** Next.js, TypeScript, Tailwind CSS, Motion (Framer
Motion)\
**Design Direction:** Premium Rustic Editorial E-Commerce\
**Document Version:** 1.1

------------------------------------------------------------------------

## 1. Project Overview

### 1.1 Product Description

Website e-commerce untuk bisnis penjualan cookies homemade atau artisan
cookies. Website menggabungkan nuansa rustic yang natural, hangat, dan
handmade dengan desain modern, elegan, serta pengalaman belanja online
yang intuitif.

Website bukan sekadar company profile. Fokus utamanya adalah pengalaman
visual produk dan proses pembelian yang menarik, dengan homepage bergaya
premium editorial commerce.

### 1.2 Goals

1.  Meningkatkan penjualan cookies secara online.
2.  Memperkenalkan brand, cerita, dan koleksi produk.
3.  Membangun kepercayaan melalui testimoni pelanggan.
4.  Memudahkan pelanggan menemukan produk dan melakukan pemesanan.
5.  Menyediakan informasi yang mudah diakses melalui FAQ dan Contact Us.
6.  Menghadirkan pengalaman premium di desktop maupun mobile.

### 1.3 Target Users

-   Pelanggan yang ingin membeli cookies untuk konsumsi pribadi.
-   Pelanggan yang mencari hadiah atau hampers.
-   Pelanggan yang ingin melakukan pemesanan dalam jumlah banyak.
-   Pengunjung yang ingin mengetahui produk, bahan, cara pemesanan, dan
    informasi brand.

------------------------------------------------------------------------

## 2. Design Direction

### 2.1 Design Concept

**Premium Rustic Editorial E-Commerce**

Karakter visual:

-   **Rustic:** natural, handmade, warm, organic.
-   **Modern:** clean layout, whitespace, responsive composition.
-   **Elegant:** premium typography, fotografi editorial, animasi halus.
-   **Minimalist:** dekorasi terukur dan tidak berlebihan.
-   **Commerce-first:** produk dan jalur pembelian selalu mudah
    ditemukan.

Homepage wajib terasa seperti website brand artisan bakery premium,
bukan template company profile standar.

### 2.2 Color Palette

  Color            Hex         Usage
  ---------------- ----------- ------------------------------
  Cream            `#F5EFE5`   Background utama
  Rustic Brown     `#8B6246`   Accent dan elemen interaktif
  Dark Chocolate   `#4B3528`   Heading dan teks utama
  Natural Beige    `#D8C3A5`   Surface dan dekorasi
  Sage Green       `#A7A18A`   Accent sekunder
  White            `#FFFFFF`   Card dan ruang visual

### 2.3 Typography

  Usage                 Font
  --------------------- --------------------
  Heading               Playfair Display
  Body                  Inter
  Accent / Decorative   Cormorant Garamond

Gunakan heading serif yang ekspresif dengan body sans-serif yang mudah
dibaca.

### 2.4 Photography & Visual Assets

-   Gunakan fotografi cookies berkualitas tinggi dengan natural
    lighting.
-   Prioritaskan foto produk asli untuk katalog dan detail produk.
-   Gunakan tekstur kayu, linen, kertas kraft, tepung, dan bahan natural
    sebagai aksen visual.
-   Hindari stock photo generik yang tidak sesuai dengan produk
    sebenarnya.
-   Pastikan gambar memiliki komposisi yang konsisten dengan identitas
    brand.

------------------------------------------------------------------------

## 3. Website Structure

### 3.1 Sitemap

``` text
Home
├── Our Cookies
│   ├── Product Listing
│   └── Product Detail
├── Order
│   ├── Shopping Cart
│   ├── Checkout
│   └── Order Confirmation
├── Testimonials
├── FAQ
└── Contact Us

Admin
├── Dashboard
├── Products
├── Categories
├── Orders
├── Testimonials
├── FAQ
└── Contact Messages
```

### 3.2 Main Navigation

-   Home
-   Our Cookies
-   Testimonials
-   FAQ
-   Contact Us
-   Cart / Order

Navigation harus ringkas dan mudah digunakan. Pada mobile, gunakan
hamburger menu dengan cart indicator yang tetap mudah ditemukan.

------------------------------------------------------------------------

## 4. Homepage --- Premium Visual Commerce Experience

### 4.1 Homepage Design Principle

Homepage adalah bagian paling penting dari website. Pengalaman yang
diinginkan adalah premium visual commerce, bukan company profile yang
hanya berisi banner, deskripsi perusahaan, dan daftar produk biasa.

Prinsip wajib:

-   Full-width visual sections.
-   Large editorial typography.
-   Asymmetric product layouts.
-   Oversized cookie photography.
-   Layered image compositions.
-   Subtle decorative elements.
-   Smooth scroll animations.
-   Interactive product cards.
-   Clear shopping calls-to-action.
-   Setiap section memiliki komposisi visual yang bervariasi.

### 4.2 Section 1 --- Immersive Hero

Hero harus langsung menarik perhatian saat website dibuka.

**Elemen:**

-   Full viewport atau hampir full viewport.
-   Foto cookies berkualitas tinggi sebagai visual utama.
-   Brand name dan tagline.
-   Heading besar dengan typography serif.
-   Deskripsi singkat.
-   CTA utama: `Shop Cookies`.
-   CTA sekunder: `Discover Our Collection`.
-   Floating product label atau decorative details.

**Contoh copywriting:**

> A Little Bite of Happiness.

> Discover the art of handcrafted cookies. Made with love, baked to
> perfection.

**Animation:**

-   Heading menggunakan staggered text reveal.
-   Hero image menggunakan fade dan scale.
-   Decorative elements bergerak secara subtle.
-   Parallax ringan jika tidak mengganggu performa.

### 4.3 Section 2 --- Brand Marquee

Scrolling horizontal text yang berjalan perlahan dan seamless.

Contoh teks:

`FRESHLY BAKED ✳ HANDCRAFTED ✳ MADE WITH LOVE ✳ PREMIUM INGREDIENTS ✳`

Gunakan animasi infinite horizontal movement. Pastikan gerakan tidak
mengganggu aksesibilitas dan menghormati `prefers-reduced-motion`.

### 4.4 Section 3 --- Best Sellers

**Contoh heading:** `Our Little Obsessions.`

Tampilkan produk terlaris atau produk unggulan dengan komposisi
editorial.

**Elemen product card:**

-   Foto produk.
-   Nama produk.
-   Kategori.
-   Deskripsi singkat.
-   Harga.
-   Badge jika relevan, misalnya Best Seller atau New.
-   Tombol Add to Cart atau View Product.

**Layout:**

-   Desktop: 3 kolom dengan variasi ukuran dan komposisi card.
-   Mobile: horizontal swipe carousel atau grid 2 kolom sesuai lebar
    layar.
-   Hindari semua product card terlihat identik dan monoton.

**Interactions:**

-   Hover image zoom yang halus.
-   CTA muncul atau berubah secara subtle.
-   Add to Cart memberikan feedback visual.
-   Produk tetap dapat digunakan dengan keyboard dan touch.

### 4.5 Section 4 --- Editorial Brand Story

**Contoh heading:** `Not Just Cookies. A Little Piece of Joy.`

Gunakan layout editorial split-screen:

-   Satu sisi berisi foto proses pembuatan cookies atau bahan.
-   Sisi lainnya berisi heading besar, cerita singkat, dan CTA.
-   Tambahkan decorative number atau label kecil bila sesuai.
-   Hindari paragraf panjang.

CTA: `Discover Our Story`.

### 4.6 Section 5 --- Signature Collection

Tampilkan koleksi signature dengan visual produk berukuran besar.

**Informasi:**

-   Nama collection.
-   Foto utama.
-   Deskripsi singkat.
-   Harga atau rentang harga jika relevan.
-   CTA: `Explore Collection`.

Gunakan komposisi visual yang berbeda dari section Best Sellers.

### 4.7 Section 6 --- Testimonials Preview

Desain testimonial seperti editorial magazine.

**Elemen:**

-   Kutipan review dengan typography besar.
-   Rating bintang.
-   Nama pelanggan.
-   Produk yang dibeli.
-   Tanggal review jika tersedia.
-   Carousel controls.

Hanya tampilkan testimoni yang sudah disetujui admin.

CTA: `Read More Reviews`.

### 4.8 Section 7 --- Instagram / Social Gallery

**Contoh heading:** `A Little More Sweetness on Your Feed.`

-   Tampilkan foto produk, packaging, dan suasana brand.
-   Gunakan grid dinamis atau masonry-style layout.
-   Setiap item dapat mengarah ke post Instagram terkait jika integrasi
    tersedia.
-   CTA: `Follow Our Instagram`.

Jika belum tersedia integrasi Instagram, konten dapat dikelola melalui
admin.

### 4.9 Section 8 --- Final CTA

**Contoh heading:** `Your Next Favorite Cookie Is Waiting.`

-   Foto cookies yang kuat secara visual.
-   CTA utama: `Order Now`.
-   Arahkan CTA ke halaman produk atau pemesanan.

### 4.10 Footer

Berisi:

-   Logo dan deskripsi singkat.
-   Navigation links.
-   Contact Us.
-   FAQ.
-   Social media links.
-   Informasi bisnis.
-   Newsletter (opsional).
-   Copyright.

### 4.11 Homepage Design Rules

**DO:**

-   Buat desain seperti premium artisan e-commerce.
-   Gunakan foto cookies berkualitas tinggi.
-   Variasikan komposisi setiap section.
-   Gunakan typography besar dan ekspresif.
-   Gunakan whitespace secara strategis.
-   Pertahankan visual hierarchy yang kuat.
-   Pastikan CTA pembelian mudah ditemukan.

**DON'T:**

-   Jangan menggunakan template company profile standar.
-   Jangan membuat semua section memiliki layout yang sama.
-   Jangan menggunakan terlalu banyak card kotak.
-   Jangan menggunakan stock photo generik.
-   Jangan menggunakan animasi berlebihan.
-   Jangan membuat homepage terlalu penuh teks.
-   Jangan menyembunyikan akses ke produk atau cart.

**Acceptance requirement:** Dalam beberapa detik pertama, pengunjung
harus dapat mengenali identitas brand, melihat produk cookies yang
menggugah selera, dan menemukan cara untuk mulai berbelanja.

------------------------------------------------------------------------

## 5. Product Catalog

### 5.1 Product Listing

Fitur:

-   Grid produk.
-   Filter kategori.
-   Sorting harga.
-   Search produk (opsional).
-   Product detail.
-   Add to Cart.
-   Informasi stok dan ketersediaan.

**Product fields:**

  Field          Description
  -------------- ---------------------------
  Product Name   Nama cookies
  Slug           URL produk
  Description    Deskripsi produk
  Price          Harga
  Images         Foto produk
  Category       Kategori cookies
  Stock          Jumlah stok
  Weight         Berat atau ukuran kemasan
  Availability   Status ketersediaan
  Featured       Status produk unggulan

### 5.2 Product Detail

-   Gallery foto produk.
-   Nama dan deskripsi.
-   Harga.
-   Berat atau ukuran kemasan.
-   Quantity selector.
-   Add to Cart.
-   Informasi bahan dan alergen jika disediakan bisnis.
-   Informasi penyimpanan.
-   Related Products.

------------------------------------------------------------------------

## 6. Order & Checkout

### 6.1 Shopping Cart

-   Daftar produk yang dipilih.
-   Update quantity.
-   Remove item.
-   Subtotal.
-   Shipping fee jika tersedia.
-   Grand total.
-   Continue Shopping.
-   Proceed to Checkout.

Cart harus mempertahankan data secara konsisten ketika pelanggan
berpindah halaman atau melakukan refresh.

### 6.2 Checkout Form

**Customer information:**

-   Full Name.
-   Email.
-   Phone Number / WhatsApp.
-   Shipping Address.
-   City.
-   Postal Code.
-   Delivery Notes.

**Order summary:**

-   Produk yang dibeli.
-   Quantity.
-   Subtotal.
-   Shipping Fee.
-   Discount jika ada.
-   Grand Total.

### 6.3 Payment

Payment gateway dapat diintegrasikan melalui Midtrans atau Xendit.

Persyaratan:

-   Status pembayaran harus diverifikasi di server.
-   Jangan mempercayai status pembayaran dari browser.
-   Verifikasi signature callback dari payment provider.
-   Simpan transaction reference dan status pembayaran.

### 6.4 Order Confirmation

Setelah order berhasil dibuat, tampilkan:

-   Order Number.
-   Detail pesanan.
-   Informasi pelanggan.
-   Total pembayaran.
-   Status pesanan.
-   Informasi pembayaran.
-   Tombol Contact via WhatsApp.

**Order status:**

``` text
Pending
   ↓
Confirmed
   ↓
Processing
   ↓
Shipped
   ↓
Completed
```

Status dapat disesuaikan dengan alur operasional bisnis.

------------------------------------------------------------------------

## 7. Testimonials

Menampilkan pengalaman pelanggan setelah membeli cookies.

**Testimonial fields:**

-   Customer Name.
-   Customer Photo (optional).
-   Rating.
-   Review.
-   Product Purchased.
-   Review Date.
-   Approval Status.

**Features:**

-   Testimonial carousel.
-   Star rating.
-   Responsive testimonial cards.
-   Admin dapat menambah, mengubah, dan menghapus testimoni.
-   Testimoni hanya tampil setelah disetujui admin.

------------------------------------------------------------------------

## 8. FAQ

Gunakan accordion untuk menampilkan pertanyaan dan jawaban.

Contoh FAQ:

  -----------------------------------------------------------------------
  Question                            Answer
  ----------------------------------- -----------------------------------
  Are your cookies freshly baked?     Jelaskan kebijakan kesegaran dan
                                      proses baking.

  How long do cookies last?           Jelaskan masa simpan berdasarkan
                                      jenis produk dan kemasan.

  Do you accept custom orders?        Jelaskan kebijakan pesanan khusus.

  How can I place an order?           Pelanggan dapat melakukan pemesanan
                                      melalui website.

  Do you offer delivery?              Jelaskan area dan opsi pengiriman.

  Can I order cookies as a gift?      Jelaskan opsi gift packaging jika
                                      tersedia.
  -----------------------------------------------------------------------

**Features:**

-   Accordion expand/collapse.
-   FAQ categories (opsional).
-   Search FAQ (opsional).
-   Admin CRUD FAQ.
-   Pengaturan urutan pertanyaan.

------------------------------------------------------------------------

## 9. Contact Us

Menampilkan informasi kontak bisnis.

**Contact information:**

-   Business Name.
-   WhatsApp Number.
-   Email.
-   Business Address.
-   Instagram.
-   Operating Hours.

**Contact form:**

-   Name.
-   Email.
-   Subject.
-   Message.

**Features:**

-   Form validation.
-   Success dan error notification.
-   Contact via WhatsApp.
-   Google Maps integration (opsional).
-   Pesan tersimpan di database.
-   Admin dapat melihat dan mengubah status pesan.

------------------------------------------------------------------------

## 10. Motion & Interaction Design

Gunakan Motion for React (sebelumnya dikenal sebagai Framer Motion)
untuk animasi modern, smooth, dan elegan.

  Element           Animation
  ----------------- ------------------------------
  Hero heading      Staggered text reveal
  Hero image        Fade + scale
  Background        Subtle parallax
  Marquee           Infinite horizontal movement
  Product cards     Fade up on scroll
  Product images    Subtle hover scale
  Buttons           Hover and tap feedback
  Story section     Image reveal
  Testimonials      Smooth carousel transition
  FAQ               Accordion expand/collapse
  Cart              Slide-in drawer
  Page navigation   Subtle page transition

### 10.1 Motion Guidelines

-   Durasi umum sekitar 0.3--0.8 detik sesuai konteks.
-   Gunakan easing yang smooth.
-   Hindari animasi yang terlalu ramai.
-   Gunakan scroll reveal secara terukur.
-   Jangan menjalankan animasi berat secara terus-menerus.
-   Hormati `prefers-reduced-motion`.
-   Pastikan interaksi tetap jelas tanpa animasi.
-   Optimalkan animasi untuk perangkat mobile.

------------------------------------------------------------------------

## 11. Admin Dashboard

Admin dashboard memungkinkan pemilik bisnis mengelola konten dan pesanan
tanpa mengubah kode.

### 11.1 Dashboard Overview

-   Total Orders.
-   Total Revenue.
-   Total Products.
-   Total Customers.
-   Recent Orders.
-   Best Selling Products.

### 11.2 Product Management

-   Create Product.
-   Edit Product.
-   Delete Product.
-   Upload Product Images.
-   Manage Stock.
-   Set Price.
-   Manage Categories.
-   Set Featured Products.

### 11.3 Order Management

-   Melihat seluruh pesanan.
-   Melihat detail pesanan.
-   Mengubah status pesanan.
-   Melihat status pembayaran.
-   Melihat informasi pelanggan.
-   Mencari pesanan berdasarkan order number.

### 11.4 Testimonial Management

-   Create testimonial.
-   Edit testimonial.
-   Delete testimonial.
-   Approve / Reject testimonial.

### 11.5 FAQ Management

-   Create FAQ.
-   Edit FAQ.
-   Delete FAQ.
-   Mengatur kategori dan urutan FAQ.

### 11.6 Contact Management

-   Melihat pesan pelanggan.
-   Mengubah status pesan.
-   Menyimpan riwayat pesan.

### 11.7 Homepage Content Management

Admin dapat mengelola konten utama homepage tanpa mengubah source code,
setidaknya untuk:

-   Hero title dan description.
-   Hero image.
-   CTA labels dan destinations.
-   Featured products.
-   Brand story content.
-   Signature collection.
-   Testimonials yang ditampilkan.
-   Social gallery images.
-   Final CTA content.

------------------------------------------------------------------------

## 12. Technical Requirements

### 12.1 Technology Stack

  Technology           Purpose
  -------------------- -------------------------------
  Next.js App Router   React framework
  TypeScript           Type safety
  Tailwind CSS         Styling dan responsive layout
  Motion for React     Animations
  PostgreSQL           Database
  Prisma ORM           Database ORM
  Zod                  Schema validation
  React Hook Form      Form handling
  Zustand              Cart state management
  Auth.js              Admin authentication
  shadcn/ui            Reusable UI components
  Lucide React         Icons
  Cloudinary           Product image storage
  Resend               Email notifications

Versi dependency harus disesuaikan dengan versi stabil dan
kompatibilitas Next.js saat implementasi.

### 12.2 Suggested Folder Structure

``` text
src/
├── app/
│   ├── page.tsx
│   ├── products/
│   │   ├── page.tsx
│   │   └── [slug]/
│   │       └── page.tsx
│   ├── order/
│   │   └── page.tsx
│   ├── checkout/
│   │   └── page.tsx
│   ├── testimonials/
│   │   └── page.tsx
│   ├── faq/
│   │   └── page.tsx
│   ├── contact/
│   │   └── page.tsx
│   └── admin/
│       ├── page.tsx
│       ├── products/
│       ├── orders/
│       ├── testimonials/
│       ├── faq/
│       └── homepage/
├── components/
│   ├── layout/
│   ├── navigation/
│   ├── home/
│   ├── products/
│   ├── cart/
│   ├── checkout/
│   ├── testimonials/
│   ├── faq/
│   ├── contact/
│   ├── animations/
│   └── ui/
├── lib/
│   ├── db.ts
│   ├── auth.ts
│   └── utils.ts
├── hooks/
├── store/
├── services/
└── types/
```

------------------------------------------------------------------------

## 13. Database Schema

Rekomendasi tabel utama:

  Table               Purpose
  ------------------- ------------------------------------
  users               Admin accounts
  products            Product information
  categories          Product categories
  product_images      Product images
  orders              Order information
  order_items         Products in each order
  payments            Payment transactions
  testimonials        Customer reviews
  faqs                FAQ content
  contacts            Customer messages
  homepage_sections   Homepage content and configuration

**Relasi utama:**

``` text
Category
   └── Products
         └── Product Images

Order
   ├── Order Items
   │     └── Product
   └── Payment

Users
   └── Admin Management

Testimonials
FAQs
Contacts
Homepage Sections
```

Simpan snapshot nama produk, harga, dan informasi relevan pada order
item agar riwayat pesanan tetap akurat meskipun data produk berubah.

------------------------------------------------------------------------

## 14. Responsive Design

Website wajib mendukung:

  Device    Target Width
  --------- ----------------
  Mobile    320px--767px
  Tablet    768px--1023px
  Desktop   1024px ke atas

### 14.1 Mobile Requirements

-   Mobile navigation menggunakan hamburger menu.
-   Hero image dan heading menyesuaikan viewport.
-   Product grid dapat berubah menjadi 1--2 kolom.
-   Product carousel mendukung swipe.
-   Touch-friendly buttons.
-   Checkout form nyaman digunakan.
-   Tidak ada horizontal overflow.
-   Optimized image loading.
-   Animasi lebih ringan.
-   Cart mudah diakses.

### 14.2 Desktop Requirements

-   Immersive hero.
-   Editorial asymmetric compositions.
-   Large product photography.
-   Hover interactions.
-   Generous whitespace.
-   Navigation yang ringkas.
-   Grid dan carousel yang proporsional.

------------------------------------------------------------------------

## 15. SEO & Performance

-   SEO-friendly URLs.
-   Dynamic metadata.
-   Open Graph metadata.
-   XML Sitemap.
-   Robots.txt.
-   Next.js Image optimization.
-   Lazy loading untuk media yang tidak langsung terlihat.
-   Server-side rendering atau pendekatan rendering Next.js yang sesuai
    untuk halaman produk.
-   Optimized font loading.
-   Core Web Vitals optimization.
-   Semantic HTML.
-   Accessible navigation dan form.
-   Hindari layout shift pada gambar dan konten.

------------------------------------------------------------------------

## 16. Security Requirements

-   Admin authentication.
-   Role-based authorization.
-   Server-side validation.
-   Input sanitization.
-   Rate limiting pada form dan endpoint penting.
-   Proteksi endpoint admin.
-   API key dan secret tidak boleh disimpan di frontend.
-   Validasi harga dan stok di server saat checkout.
-   Verifikasi signature callback payment provider.
-   Jangan mempercayai total harga yang dikirim oleh client.

------------------------------------------------------------------------

## 17. User Flow

### 17.1 Customer Flow

``` mermaid
flowchart TD
    A[Visit Website] --> B[Explore Homepage]
    B --> C[Browse Cookies]
    C --> D[View Product Detail]
    D --> E[Add to Cart]
    E --> F[Shopping Cart]
    F --> G[Checkout]
    G --> H[Enter Customer Details]
    H --> I[Payment]
    I --> J[Order Confirmation]
```

### 17.2 Admin Flow

``` mermaid
flowchart TD
    A[Admin Login] --> B[Dashboard]
    B --> C[Manage Products]
    B --> D[Manage Orders]
    B --> E[Manage Testimonials]
    B --> F[Manage FAQ]
    B --> G[Manage Contact Messages]
    B --> H[Manage Homepage Content]
```

------------------------------------------------------------------------

## 18. MVP Scope & Development Priority

  Phase   Features                           Priority
  ------- ---------------------------------- ----------
  1       Homepage visual experience         High
  1       Navigation and responsive layout   High
  1       Product listing and detail         High
  1       Shopping cart                      High
  1       Checkout and order creation        High
  1       Contact Us                         High
  1       FAQ                                High
  1       Testimonials                       High
  2       Admin dashboard                    High
  2       Product and content CRUD           High
  2       Order management                   High
  2       Email notifications                Medium
  3       Payment gateway                    High
  3       Order tracking                     Medium
  3       Sales analytics                    Medium
  3       Coupon and discount                Low
  3       Newsletter integration             Low

------------------------------------------------------------------------

## 19. Acceptance Criteria

### Homepage & Design

-   [ ] Homepage memiliki visual premium rustic editorial.
-   [ ] Homepage tidak terlihat seperti template company profile.
-   [ ] Hero langsung menampilkan identitas brand dan produk.
-   [ ] Foto produk berkualitas tinggi digunakan secara konsisten.
-   [ ] Setiap section memiliki komposisi visual yang bervariasi.
-   [ ] CTA pembelian mudah ditemukan.
-   [ ] Typography dan warna mengikuti design system.
-   [ ] Animasi smooth dan tidak mengganggu usability.

### E-Commerce

-   [ ] Produk dapat dilihat dan memiliki detail.
-   [ ] Pelanggan dapat menambahkan produk ke cart.
-   [ ] Quantity dan total harga diperbarui dengan benar.
-   [ ] Pelanggan dapat melakukan checkout.
-   [ ] Pesanan tersimpan di database.
-   [ ] Harga dan stok diverifikasi di server.

### Content & Admin

-   [ ] Admin dapat mengelola produk dan pesanan.
-   [ ] Testimoni dapat dikelola dan disetujui admin.
-   [ ] FAQ dapat dikelola admin.
-   [ ] Contact form dapat mengirim dan menyimpan pesan.
-   [ ] Konten utama homepage dapat dikelola admin.

### Responsive & Quality

-   [ ] Website responsif pada mobile, tablet, dan desktop.
-   [ ] Navigation berfungsi pada seluruh ukuran layar.
-   [ ] Tidak ada horizontal overflow.
-   [ ] Animasi menghormati `prefers-reduced-motion`.
-   [ ] SEO metadata tersedia.
-   [ ] Endpoint sensitif terlindungi.
-   [ ] Gambar dan font dioptimalkan.

------------------------------------------------------------------------

## 20. Final Product Vision

Website harus terasa seperti brand artisan bakery premium yang memiliki
identitas visual kuat, bukan toko online generik.

Pengunjung harus merasakan:

-   **First impression:** hangat, menarik, dan premium ketika membuka
    homepage.
-   **Product discovery:** foto dan informasi produk membuat koleksi
    mudah dijelajahi.
-   **Brand trust:** cerita brand, informasi produk, dan testimoni
    membangun kepercayaan.
-   **Easy shopping:** proses order dan checkout mudah dipahami.
-   **Modern experience:** animasi halus dan interaksi responsif di
    semua perangkat.

### Prioritas Utama

1.  Kualitas visual homepage dan fotografi produk.
2.  Pengalaman product discovery.
3.  Kemudahan add to cart dan checkout.
4.  Konsistensi desain di seluruh halaman.
5.  Performa dan usability mobile.

**Catatan implementasi:** Jangan mulai dari template dashboard atau
company profile. Bangun design system dan homepage visual terlebih
dahulu, kemudian lanjutkan ke katalog produk, cart, checkout, dan admin
dashboard.
