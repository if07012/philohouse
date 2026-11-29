import Image from "next/image";
import Link from "next/link";
import { COOKIE_PRODUCTS } from "./order/data/cookies";
import { FadeImage, Reveal, StaggerText } from "./components/home/Reveal";
import TestimonialCarousel from "./components/home/TestimonialCarousel";

const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

const byId = (id: string) => {
  const p = COOKIE_PRODUCTS.find((item) => item.id === id);
  if (!p) throw new Error(`Missing product ${id}`);
  return p;
};

const bestSellers = [
  byId("nastar-klasik"),
  byId("kastengel"),
  byId("chocolate-pistachio"),
];

const signature = [byId("nastar-keju"), byId("putri-salju-mede"), byId("cheese-garlic")];

const gallery = [
  { src: "/cookies/cookies-hero.png", alt: "Freshly baked cookies on a board", span: "md:col-span-2 md:row-span-2" },
  { src: "/cookies/hampers1.jpeg", alt: "Cookie hamper gift box", span: "" },
  { src: "/cookies/almond1.jpg", alt: "Almond cookies close up", span: "" },
  { src: "/cookies/nastar.jpeg", alt: "Pineapple tarts", span: "md:row-span-2" },
  { src: "/cookies/putri-salju.jpeg", alt: "Snowball cookies dusted in sugar", span: "" },
  { src: "/cookies/choco_nutball.jpeg", alt: "Chocolate nutball cookies", span: "" },
  { src: "/cookies/hampers3.jpeg", alt: "Hampers arrangement", span: "md:col-span-2" },
];

const navLinks = [
  { href: "#best-sellers", label: "Our Cookies" },
  { href: "#story", label: "Our Story" },
  { href: "#testimonials", label: "Testimonials" },
  { href: "/order", label: "Order" },
];

export default function Home() {
  return (
    <main className="bg-[#F5EFE5] text-[#4B3528]">
      {/* ── Navigation ── */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#4B3528]/10 bg-[#F5EFE5]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/cookies/logo.png"
              alt="Philihouse"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-cover"
            />
            <span className="font-display text-lg tracking-wide">Philihouse</span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-xs uppercase tracking-[0.18em] text-[#4B3528]/70 transition-colors hover:text-[#8B6246]"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/order"
            className="rounded-full bg-[#8B6246] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F5EFE5] transition-colors hover:bg-[#4B3528]"
          >
            Order Now
          </Link>

          {/* native <details> menu: no JS, no state, keyboard-accessible */}
          <details className="group md:hidden">
            <summary
              aria-label="Open menu"
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-[#4B3528]/20 [&::-webkit-details-marker]:hidden"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </summary>
            <nav
              aria-label="Mobile"
              className="absolute inset-x-0 top-16 flex flex-col gap-1 border-b border-[#4B3528]/10 bg-[#F5EFE5] px-4 py-4 shadow-lg"
            >
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="py-2.5 text-xs uppercase tracking-[0.18em] text-[#4B3528]/80"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </header>

      {/* ── 1. Immersive hero ── */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden">
        <FadeImage className="absolute inset-0">
          <Image
            src="/cookies/cookies-hero.png"
            alt="Handcrafted cookies"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </FadeImage>
        <div className="absolute inset-0 bg-gradient-to-t from-[#2b1d14]/90 via-[#2b1d14]/50 to-transparent" />

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 sm:pb-24 lg:px-8">
          <p className="font-accent text-lg italic text-[#D8C3A5] sm:text-xl">
            Handcrafted, small batch, baked this morning
          </p>
          <h1 className="font-display mt-4 max-w-3xl text-5xl leading-[1.05] text-[#F5EFE5] sm:text-6xl lg:text-7xl">
            <StaggerText text="A Little Bite of Happiness." />
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F5EFE5]/80 sm:text-lg">
            Discover the art of handcrafted cookies. Made with love, baked to
            perfection.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/order"
              className="rounded-full bg-[#8B6246] px-8 py-3.5 text-sm font-medium uppercase tracking-[0.18em] text-[#F5EFE5] transition-colors hover:bg-[#4B3528]"
            >
              Shop Cookies
            </Link>
            <Link
              href="#best-sellers"
              className="rounded-full border border-[#F5EFE5]/50 px-8 py-3.5 text-sm font-medium uppercase tracking-[0.18em] text-[#F5EFE5] transition-colors hover:border-[#F5EFE5] hover:bg-[#F5EFE5]/10"
            >
              Discover Our Collection
            </Link>
          </div>
        </div>

        <div className="absolute bottom-8 right-4 hidden rotate-3 rounded-lg bg-[#F5EFE5]/90 px-4 py-3 text-right shadow-lg sm:block sm:right-8">
          <p className="font-accent text-xs uppercase tracking-[0.2em] text-[#8B6246]">
            Best Seller
          </p>
          <p className="font-display text-lg">Nastar Klasik</p>
        </div>
      </section>

      {/* ── 2. Brand marquee ── */}
      <div className="overflow-hidden border-y border-[#4B3528]/10 bg-[#D8C3A5]/40 py-4">
        <div className="animate-marquee flex w-max whitespace-nowrap">
          {[0, 1].map((n) => (
            <span
              key={n}
              aria-hidden={n === 1}
              className="font-display text-sm uppercase tracking-[0.3em] text-[#4B3528]/70 sm:text-base"
            >
              FRESHLY BAKED &nbsp;✳&nbsp; HANDCRAFTED &nbsp;✳&nbsp; MADE WITH LOVE
              &nbsp;✳&nbsp; PREMIUM INGREDIENTS &nbsp;✳&nbsp;&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* ── 3. Best sellers ── */}
      <section id="best-sellers" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal className="max-w-xl">
          <p className="text-xs uppercase tracking-[0.28em] text-[#A7A18A]">
            Our Little Obsessions
          </p>
          <h2 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">
            The three jars that never last the week.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3 md:gap-8">
          {bestSellers.map((p, i) => (
            <Reveal
              key={p.id}
              delay={i * 0.1}
              className={i === 1 ? "md:mt-12" : i === 2 ? "md:mt-6" : ""}
            >
              <article className="group">
                <Link
                  href="/order"
                  className="block overflow-hidden rounded-[2rem] bg-[#FFFFFF] shadow-[0_8px_30px_rgba(75,53,40,0.08)]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-[#F5EFE5]/90 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#8B6246]">
                      {i === 0 ? "Best Seller" : p.orderType === "hampers" ? "Hampers" : "New"}
                    </span>
                  </div>
                  <div className="space-y-2 p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-2xl">{p.name}</h3>
                      <span className="shrink-0 text-sm text-[#8B6246]">
                        {rupiah(p.basePrice)}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#4B3528]/65">
                      {p.orderType === "hampers"
                        ? "A gift-ready selection, packed by hand."
                        : "Baked in small batches, packed the same day."}
                    </p>
                    <span className="inline-block pt-1 text-xs uppercase tracking-[0.2em] text-[#4B3528] underline decoration-[#D8C3A5] decoration-2 underline-offset-4 transition-colors group-hover:text-[#8B6246]">
                      Add to cart
                    </span>
                  </div>
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── 4. Editorial brand story ── */}
      <section id="story" className="bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-2 lg:gap-20 lg:px-8">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
              <Image
                src="/cookies/almond1.jpg"
                alt="Cookies cooling after the bake"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="font-accent text-7xl leading-none text-[#D8C3A5]">01</p>
            <h2 className="font-display mt-2 text-4xl leading-tight sm:text-5xl">
              Not just cookies. A little piece of joy.
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-[#4B3528]/70">
              Every tin starts the same way: butter creamed by hand, real
              pineapple cooked down slowly, and a kitchen that smells like
              someone&apos;s grandmother is visiting.
            </p>
            <p className="mt-4 max-w-md text-base leading-relaxed text-[#4B3528]/70">
              We bake in small batches so nothing sits. What arrives at your
              door was made for you.
            </p>
            <Link
              href="/order"
              className="mt-8 inline-block text-xs uppercase tracking-[0.2em] text-[#8B6246] underline decoration-[#D8C3A5] decoration-2 underline-offset-8"
            >
              Discover Our Story
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ── 5. Signature collection ── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-lg">
            <p className="text-xs uppercase tracking-[0.28em] text-[#A7A18A]">
              Signature Collection
            </p>
            <h2 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">
              Reserved for the ones we&apos;d keep for ourselves.
            </h2>
          </div>
          <Link
            href="/order"
            className="text-xs uppercase tracking-[0.2em] text-[#8B6246] underline decoration-[#D8C3A5] decoration-2 underline-offset-8"
          >
            Explore Collection
          </Link>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {signature.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
              <Link href="/order" className="group block">
                <div
                  className={`relative overflow-hidden rounded-[1.75rem] bg-[#FFFFFF] ${
                    i === 0 ? "aspect-[3/4]" : "aspect-square"
                  }`}
                >
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2b1d14]/80 to-transparent p-5 pt-14">
                    <h3 className="font-display text-xl text-[#F5EFE5]">{p.name}</h3>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#D8C3A5]">
                      from {rupiah(p.basePrice)}
                    </p>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── 6. Testimonials ── */}
      <section id="testimonials" className="border-y border-[#4B3528]/10 bg-[#FFFFFF]">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <Reveal>
            <p className="mb-10 text-center text-xs uppercase tracking-[0.28em] text-[#A7A18A]">
              Kind Words
            </p>
            <TestimonialCarousel />
          </Reveal>
        </div>
      </section>

      {/* ── 7. Social gallery ── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal className="max-w-xl">
          <p className="text-xs uppercase tracking-[0.28em] text-[#A7A18A]">
            A Little More Sweetness
          </p>
          <h2 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">
            On your feed, and on your table.
          </h2>
        </Reveal>

        <div className="mt-12 grid auto-rows-[120px] grid-cols-2 gap-3 sm:auto-rows-[160px] md:grid-cols-4">
          {gallery.map((g) => (
            <div
              key={g.src}
              className={`relative overflow-hidden rounded-2xl bg-[#D8C3A5]/30 ${g.span}`}
            >
              <Image
                src={g.src}
                alt={g.alt}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        <div className="mt-10">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs uppercase tracking-[0.2em] text-[#8B6246] underline decoration-[#D8C3A5] decoration-2 underline-offset-8"
          >
            Follow Our Instagram
          </a>
        </div>
      </section>

      {/* ── 8. Final CTA ── */}
      <section className="relative overflow-hidden">
        <div className="relative min-h-[420px]">
          <Image
            src="/cookies/choco-chip.jpg"
            alt="Chocolate chip cookies"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#2b1d14]/65" />
          <div className="relative mx-auto flex min-h-[420px] max-w-7xl flex-col items-start justify-center px-4 py-20 sm:px-6 lg:px-8">
            <Reveal>
              <h2 className="font-display max-w-2xl text-4xl leading-tight text-[#F5EFE5] sm:text-5xl lg:text-6xl">
                Your next favorite cookie is waiting.
              </h2>
              <Link
                href="/order"
                className="mt-8 inline-block rounded-full bg-[#F5EFE5] px-9 py-3.5 text-sm font-medium uppercase tracking-[0.18em] text-[#4B3528] transition-colors hover:bg-[#D8C3A5]"
              >
                Order Now
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-[#4B3528] text-[#F5EFE5]/75">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-2">
            <p className="font-display text-2xl text-[#F5EFE5]">Philihouse</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">
              Handcrafted cookies made with premium ingredients. Perfect for
              gifts or daily treats — baked in small batches in Jakarta.
            </p>
          </div>

          <nav aria-label="Footer" className="text-sm">
            <p className="mb-4 text-xs uppercase tracking-[0.2em] text-[#D8C3A5]">
              Explore
            </p>
            <ul className="space-y-2">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-[#F5EFE5]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="text-sm">
            <p className="mb-4 text-xs uppercase tracking-[0.2em] text-[#D8C3A5]">
              Contact
            </p>
            <ul className="space-y-2">
              <li>
                <a
                  href={`https://wa.me/${(process.env.NEXT_PUBLIC_SALES_WA ?? "").replace(/\D/g, "")}`}
                  className="hover:text-[#F5EFE5]"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a href="https://instagram.com" className="hover:text-[#F5EFE5]">
                  Instagram
                </a>
              </li>
              <li>Mon–Sat · 09.00–17.00 WIB</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#F5EFE5]/10 py-6 text-center text-xs">
          © {new Date().getFullYear()} Philihouse. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
