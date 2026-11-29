"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface Testimonial {
  name: string;
  product: string;
  rating: number;
  quote: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Rani Pratama",
    product: "Nastar Klasik · 600ml",
    rating: 5,
    quote:
      "The nastar melts before you can chew. I ordered two jars for Lebaran and both were gone the same evening.",
  },
  {
    name: "Dimas Setiawan",
    product: "Kastengel · 800ml",
    rating: 5,
    quote:
      "You can taste the real cheese. Nothing like the supermarket tins — this is what a gift should feel like.",
  },
  {
    name: "Ayuningtyas",
    product: "Hampers 3",
    rating: 5,
    quote:
      "Sent one to my mother-in-law and she called me twice to ask where I bought it. Packaging is beautiful.",
  },
];

export default function TestimonialCarousel({
  items = TESTIMONIALS,
}: {
  items?: Testimonial[];
}) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const active = items[index];

  return (
    <div className="mx-auto max-w-3xl text-center">
      <AnimatePresence mode="wait" initial={false}>
        <motion.blockquote
          key={index}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -12 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <p className="font-accent text-2xl leading-snug text-[#4B3528] sm:text-3xl md:text-4xl">
            &ldquo;{active.quote}&rdquo;
          </p>
          <footer className="mt-6 space-y-1">
            <div
              className="text-[#8B6246]"
              aria-label={`${active.rating} out of 5 stars`}
            >
              {"★".repeat(active.rating)}
              <span className="text-[#D8C3A5]">
                {"★".repeat(5 - active.rating)}
              </span>
            </div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#4B3528]">
              {active.name}
            </p>
            <p className="text-xs uppercase tracking-[0.18em] text-[#A7A18A]">
              {active.product}
            </p>
          </footer>
        </motion.blockquote>
      </AnimatePresence>

      <div className="mt-8 flex items-center justify-center gap-2">
        {items.map((t, i) => (
          <button
            key={t.name}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show testimonial ${i + 1}`}
            aria-current={i === index}
            className={`h-2.5 w-2.5 rounded-full transition-colors ${
              i === index ? "bg-[#8B6246]" : "bg-[#D8C3A5]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
