"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import cages from "../data/cageprod.json";

const CAGES_PAGE = "/shop/cage"; // address of your cages page

// which cages to show (id from cages.json), in order
const SLIDES = [
  { id: 1, title: "Room to play for your cockatiel", color: "#F2B705", word: "Cockatiel" },
  { id: 4, title: "Strong cages for big parakeets", color: "#F97316", word: "Parakeet" },
  { id: 6, title: "A safe home for your hens", color: "#B4532A", word: "Hens" },
];

export default function CagesSection() {
  return (
    <section aria-labelledby="cage-sale" className="relative isolate overflow-hidden bg-[linear-gradient(165deg,#06203F_0%,#0D3A6B_50%,#071D38_100%)] py-16 text-[#0B2747] sm:py-24">
      {/* background: soft glows and a fine dot pattern */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.14)_1.5px,transparent_1.5px)] bg-[size:26px_26px]" />
        <div className="absolute -left-40 -top-32 h-[520px] w-[520px] rounded-full bg-[#FF7A1A]/40 blur-[110px]" />
        <div className="absolute -right-40 top-[38%] h-[480px] w-[480px] rounded-full bg-[#14B8A6]/30 blur-[120px]" />
        <div className="absolute -bottom-40 left-1/4 h-[460px] w-[460px] rounded-full bg-[#FFB020]/30 blur-[120px]" />
      </div>
      <div className="mx-auto max-w-3xl px-4 text-center">
        <span className="rounded-full bg-[#FF8A2A] px-5 py-2 text-sm font-bold text-[#06203F] shadow-[0_0_30px_rgba(255,138,42,.6)]">
          Now selling cages
        </span>
        <h2 id="cage-sale" className="mt-5 text-balance text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Bird and hen cages are here
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-white/80 sm:text-lg">
          Cages for cockatiels, lovebirds, budgies, parakeets, finches and hens. Order on WhatsApp.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-6xl space-y-16 px-4 sm:mt-20 sm:space-y-28 sm:px-6">
        {SLIDES.map((s, i) => {
          const cage = cages.find((c) => c.id === s.id);
          return cage ? <Slide key={s.id} {...s} cage={cage} flip={i % 2 === 1} /> : null;
        })}
      </div>
    </section>
  );
}

function Slide({ cage, title, color, word, flip }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // three layers that move at different speeds = parallax
  const back = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [-50, 50]);
  const front = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [70, -70]);
  const wordX = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : flip ? [-80, 80] : [80, -80]);

  return (
    <div ref={ref} className="relative grid items-center md:grid-cols-12">
      <motion.span
        aria-hidden="true"
        style={{ x: wordX, color }}
        className="pointer-events-none absolute inset-x-0 -top-8 text-center text-6xl font-black opacity-30 sm:-top-14 sm:text-9xl"
      >
        {word}
      </motion.span>

      {/* picture */}
      <div className={`relative md:col-span-7 md:row-start-1 ${flip ? "md:col-start-6" : "md:col-start-1"}`}>
        <div className="relative aspect-square overflow-hidden rounded-[36px] shadow-[0_30px_70px_rgba(0,0,0,.45)] ring-4 ring-white/20 sm:aspect-[5/4]">
          <motion.div
            style={{ y: back, background: `radial-gradient(circle at 50% 45%, #fff 25%, ${color}66 100%)` }}
            className="absolute -inset-y-16 inset-x-0"
          />
          <motion.div style={{ y: front }} className="absolute inset-[12%] mix-blend-multiply">
            <Image src={`/${cage.image}`} alt={cage.name} fill sizes="(max-width:767px) 100vw, 650px" className="object-contain" />
          </motion.div>
        </div>
      </div>

      {/* text box, overlaps the picture */}
      <motion.div
        initial={still ? false : { opacity: 0, x: flip ? -60 : 60 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`relative z-10 mx-3 -mt-12 rounded-[28px] border-t-4 bg-white p-6 shadow-[0_24px_60px_rgba(16,53,92,.16)] sm:p-9 md:col-span-6 md:row-start-1 md:mx-0 md:mt-0 ${flip ? "md:col-start-1" : "md:col-start-7"}`}
        style={{ borderColor: color }}
      >
        <h3 className="text-balance text-2xl font-extrabold leading-tight text-[#003A70] sm:text-3xl">{title}</h3>
        <p className="mt-3 leading-relaxed text-[#52637A]">{cage.description}</p>
        <p className="mt-3 text-sm font-semibold">Size: {cage.dimensions}</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-2xl font-extrabold">Rs. {cage.price.toLocaleString("en-PK")}</p>
          <Link
            href={CAGES_PAGE}
            className="rounded-full bg-[#E38222] px-7 py-3 font-bold text-white shadow-lg outline-none transition hover:-translate-y-0.5 hover:bg-[#003A70] focus-visible:ring-2 focus-visible:ring-[#003A70] focus-visible:ring-offset-2"
          >
            View cages
          </Link>
        </div>
      </motion.div>
    </div>
  );
}