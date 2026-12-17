'use client'
// app/grooming/groomingView.jsx
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { Poppins, Young_Serif } from 'next/font/google'
import { WHATSAPP, HERO_PHOTO, HERO_SMALL, SEASONS } from './packageData'
import { SERVICES, PACKAGE_GROUPS } from './packageList'

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600'] }) // body
const display = Young_Serif({ subsets: ['latin'], weight: '400' }) // headings

const PARALLAX = 1 // strength of the parallax: 0 = off, 1 = normal, 1.5 = stronger

/* Colours, taken from the logo
   navy   #0f3159   deep navy #0a2342   blue #1d5c9c
   orange #ff6f00   light orange #ffa257   pale blue #eef4fb */

const NAVY = 'text-[#0f3159]'
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0f3159]'
const BTN = `inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold transition-colors ${FOCUS}`
const BTN_ORANGE = `${BTN} bg-[#ff6f00] text-[#0a2342] hover:bg-[#ff8a2e]`
const BTN_NAVY = `${BTN} bg-[#0f3159] text-white hover:bg-[#1d5c9c]`

const ALL_PACKAGES = PACKAGE_GROUPS.flatMap((g) => g.packages)
const ALL_SERVICES = Object.values(SERVICES).flat()

const money = (n) => `Rs. ${n.toLocaleString('en-PK')}`
const MIN_PRICE = Math.min(...ALL_PACKAGES.map((p) => p.price).filter(Boolean))

// Opens WhatsApp with the chosen package already written in
const bookLink = (p) => {
  const msg = [
    `Hi PetsFriendly, I want to book the ${p.name}${p.title ? ` (${p.title})` : ''}.`,
    p.price ? `Price: ${money(p.price)}` : 'Please tell me the price.',
    'Pet (cat or dog): ',
    'Preferred day: ',
  ].join('\n')
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`
}

/* ---------- parallax helpers ---------- */
function useMedia(query) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

// 0 when the visitor prefers reduced motion, gentler on phones, full on desktop
function useDepth() {
  const reduce = useMedia('(prefers-reduced-motion: reduce)')
  const small = useMedia('(max-width: 1023px)')
  return { reduce, small, depth: reduce ? 0 : (small ? 0.55 : 1) * PARALLAX }
}

// Progress of an element through the screen: -1 entering at the bottom, 0 centred, 1 leaving at the top
function usePass(ref) {
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return useTransform(scrollYProgress, (v) => v * 2 - 1)
}

// Centre a point of the photo in its frame, but never so far that the photo's edge shows
const hold = (n, unit) => `max(50${unit} - 100%, min(${-n}%, -50${unit}))`

// A close-up of one pet from a wider photo, drifting slightly inside its frame
function CloseUp({ crop, alt, eager = false, className = '' }) {
  const ref = useRef(null)
  const pass = usePass(ref)
  const { depth } = useDepth()
  const y = useTransform(pass, (v) => hold(crop.y - v * 2 * Math.min(depth, 1), 'cqh'))
  return (
    <div ref={ref} className={`relative overflow-hidden bg-[#dfe8f2] ${className}`} style={{ containerType: 'size' }}>
      <motion.img
        src={crop.src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        style={{ x: hold(crop.x, 'cqw'), y, height: `${crop.zoom * 100}%`, objectPosition: `${crop.x}% ${crop.y}%` }}
        className="absolute left-1/2 top-1/2 w-auto min-w-full max-w-none object-cover"
      />
    </div>
  )
}

/* ---------- drawings ---------- */
// The tapering ring from the logo, drawn around a round photo
function Swoosh({ color = '#ff6f00', turn = 0, className = '' }) {
  return (
    <svg viewBox="0 0 200 200" className={`pointer-events-none absolute ${className}`} style={{ transform: `rotate(${turn}deg)` }} aria-hidden="true">
      <path fillRule="evenodd" fill={color} d="M0 100a100 100 0 1 0 200 0 100 100 0 1 0-200 0ZM10 96a94 94 0 1 0 188 0 94 94 0 1 0-188 0Z" />
    </svg>
  )
}

function RoundPhoto({ crop, alt, ring, turn, eager, className = '' }) {
  return (
    <div className={`relative aspect-square ${className}`}>
      <Swoosh color={ring} turn={turn} className="-inset-[6%] h-[112%] w-[112%]" />
      <CloseUp crop={crop} alt={alt} eager={eager} className="h-full w-full rounded-full" />
    </div>
  )
}

function Check({ className = '' }) {
  return (
    <svg viewBox="0 0 20 20" className={`flex-none ${className}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 10.5l4 4L16.5 6" />
    </svg>
  )
}

function Cross({ className = '' }) {
  return (
    <svg viewBox="0 0 20 20" className={`flex-none ${className}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
    </svg>
  )
}

function Arrow({ className = '' }) {
  return (
    <svg viewBox="0 0 20 20" className={`flex-none ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  )
}

function WhatsAppIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`flex-none ${className}`} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.96L2 22l5.2-1.5A9.9 9.9 0 1 0 12.04 2zm5.8 14.1c-.25.7-1.45 1.33-2 1.4-.52.08-1.17.1-1.9-.12a14.5 14.5 0 0 1-1.72-.64c-3.03-1.3-5-4.35-5.15-4.55-.15-.2-1.23-1.63-1.23-3.1s.78-2.2 1.05-2.5c.28-.3.6-.37.8-.37h.58c.18 0 .43-.07.67.52.25.6.85 2.08.92 2.23.08.15.12.33.02.52-.1.2-.15.32-.3.5-.15.17-.32.38-.45.51-.15.15-.3.3-.13.6.18.3.78 1.28 1.67 2.07 1.15 1.02 2.1 1.33 2.4 1.48.3.15.47.12.65-.07.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.28.1 1.75.83 2.05.98.3.15.5.22.57.35.08.12.08.72-.17 1.42z" />
    </svg>
  )
}

// Soap bubbles that rise at different speeds as you scroll
const BUBBLES = [
  { x: 46, y: 18, s: 54, k: 0.5 }, { x: 52, y: 74, s: 88, k: 0.9 }, { x: 57, y: 6, s: 26, k: 0.3 },
  { x: 94, y: 16, s: 70, k: 0.7 }, { x: 90, y: 88, s: 40, k: 1.2 }, { x: 49, y: 47, s: 22, k: 0.35 },
  { x: 97, y: 58, s: 30, k: 1.1 }, { x: 43, y: 92, s: 36, k: 1.3 }, { x: 3, y: 90, s: 46, k: 0.8 },
]

function Bubble({ b, scrollY, depth }) {
  const y = useTransform(scrollY, (v) => -Math.min(v, 1200) * b.k * 0.45 * depth)
  return (
    <motion.svg viewBox="0 0 60 60" style={{ y, left: `${b.x}%`, top: `${b.y}%`, width: b.s, height: b.s }} className={`absolute ${b.x < 60 && b.y < 80 ? 'hidden lg:block' : ''}`}>
      <circle cx="30" cy="30" r="28" fill="#1d5c9c" fillOpacity=".07" stroke="#1d5c9c" strokeOpacity=".35" strokeWidth="1.5" />
      <path d="M14 24a18 18 0 0 1 11-11" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </motion.svg>
  )
}

function Heading({ children, sub, className = '', light = false }) {
  return (
    <div className={`max-w-2xl ${className}`}>
      <h2 className={`${display.className} text-balance text-[2.1rem] leading-[1.12] sm:text-5xl sm:leading-[1.1] ${light ? 'text-white' : NAVY}`}>{children}</h2>
      {sub && <p className={`mt-5 max-w-xl text-base leading-relaxed sm:text-lg ${light ? 'text-white/85' : 'text-slate-600'}`}>{sub}</p>}
    </div>
  )
}

/* ---------- hero ---------- */
function Hero() {
  const { depth } = useDepth()
  const { scrollY } = useScroll()
  const bigY = useTransform(scrollY, (v) => Math.min(v, 1200) * 0.12 * depth)
  const smallY = useTransform(scrollY, (v) => Math.min(v, 1200) * -0.1 * depth)
  const turn = useTransform(scrollY, (v) => Math.min(v, 1200) * 0.05 * depth)

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-white to-[#eef4fb]">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {BUBBLES.map((b) => <Bubble key={`${b.x}-${b.y}`} b={b} scrollY={scrollY} depth={depth} />)}
      </div>
      <div className="mx-auto grid max-w-[84rem] items-center gap-x-12 gap-y-16 px-5 pb-28 pt-16 sm:px-8 lg:min-h-[min(88svh,820px)] lg:grid-cols-[1.08fr_1fr] lg:py-16">
        <div>
          <h1 className={`${display.className} max-w-2xl text-balance text-[2.6rem] leading-[1.06] sm:text-6xl lg:text-[4.2rem] ${NAVY}`}>
            Cat and dog grooming packages in Lahore
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
            From a medicated bath to a full shave, with a package for every season. Choose one and book it on WhatsApp.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#packages" className={BTN_ORANGE}>See packages</a>
            <a href="#seasons" className={BTN_NAVY}>Summer and winter packages</a>
          </div>
        </div>

        <div className="relative mx-auto w-[84%] max-w-[500px] lg:w-full">
          <motion.div style={{ y: bigY }}>
            <div className="relative aspect-square">
              <motion.div style={{ rotate: turn }} className="absolute -inset-[6%]"><Swoosh className="inset-0 h-full w-full" /></motion.div>
              <CloseUp crop={HERO_PHOTO} alt="Dog sitting on a grooming table beside a groomer" eager className="h-full w-full rounded-full" />
            </div>
          </motion.div>
          <motion.div style={{ y: smallY }} className="absolute -bottom-[7%] -left-[9%] w-[37%]">
            <RoundPhoto crop={HERO_SMALL} alt="Ginger cat" ring="#0f3159" turn={150} eager className="rounded-full ring-[10px] ring-white" />
          </motion.div>
          <div className="absolute -right-[9%] -top-[2%] flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[#ff6f00] text-center text-[#0a2342] sm:-right-[4%] sm:top-[3%] sm:h-36 sm:w-36">
            <span className="text-sm font-medium">From</span>
            <span className={`${display.className} text-[1.05rem] leading-tight sm:text-[1.55rem]`}>{money(MIN_PRICE)}</span>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- packages: pick a round photo, see that package in full below ---------- */
function Picker({ p, index, selected, onPick, enter }) {
  const { depth } = useDepth()
  const y = useTransform(enter, (v) => (1 - v) * (30 + index * 22) * depth)
  return (
    <motion.li style={{ y }} className="w-[104px] flex-none lg:w-auto lg:flex-1">
      <button
        type="button"
        data-package={p.id}
        aria-pressed={selected}
        aria-controls="package-panel"
        onClick={() => onPick(p.id)}
        className="group flex w-full flex-col items-center rounded-2xl text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white"
      >
        <span className={`relative block aspect-square w-[84px] transition-transform duration-300 motion-reduce:transition-none lg:w-[104px] ${selected ? 'scale-110' : 'group-hover:scale-105'}`}>
          <span className={`absolute -inset-[7%] transition duration-500 motion-reduce:transition-none ${selected ? 'rotate-0 opacity-100' : '-rotate-90 opacity-0'}`}>
            <Swoosh className="inset-0 h-full w-full" />
          </span>
          <CloseUp crop={p.photo} alt="" className={`h-full w-full rounded-full transition-opacity duration-300 ${selected ? '' : 'opacity-80 group-hover:opacity-100'}`} />
        </span>
        <span className={`mt-5 text-balance text-sm font-medium leading-snug transition-colors lg:text-[0.95rem] ${selected ? 'text-white' : 'text-white/75 group-hover:text-white'}`}>{p.title}</span>
        {p.price && <span className="mt-1 text-sm font-semibold text-[#ffa257]">{money(p.price)}</span>}
      </button>
    </motion.li>
  )
}

function ServiceList({ title, items, on, strong = 0, className = '' }) {
  return (
    <div className={className}>
      <h4 className={`font-semibold ${on ? NAVY : 'text-slate-500'}`}>{title}</h4>
      <ul className={`mt-4 gap-x-8 space-y-3 ${on ? 'text-slate-700' : 'text-slate-500'}`}>
        {items.map((name, i) => (
          <li key={name} className={`flex break-inside-avoid items-center gap-3 leading-snug ${i < strong ? `font-semibold ${NAVY}` : ''}`}>
            {on ? <Check className="h-5 w-5 text-[#ff6f00]" /> : <Cross className="h-5 w-5 text-[#c62828]/70" />}
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}

function PackagePanel({ p, step }) {
  const { reduce } = useDepth()
  const onTop = p.main.map((m) => m.service)
  const has = (name) => onTop.includes(name) || p.includes.includes(name)
  const labelOf = (name) => p.main.find((m) => m.service === name)?.label || name
  // what makes this package special comes first
  const included = ALL_SERVICES.filter(has).sort((a, b) => onTop.includes(b) - onTop.includes(a)).map(labelOf)
  const missing = ALL_SERVICES.filter((name) => !has(name))
  const nav = 'flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0f3159] transition-colors hover:bg-[#ff6f00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'

  return (
    <div id="package-panel" className="relative grid overflow-hidden rounded-[2rem] bg-white lg:min-h-[690px] lg:grid-cols-[0.82fr_1fr]">
      <div className="relative h-[330px] overflow-hidden sm:h-[420px] lg:h-auto">
        <AnimatePresence initial={false}>
          <motion.div
            key={p.id}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: reduce ? 1 : 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.6, ease: 'easeOut' }}
          >
            <CloseUp crop={p.big || { ...p.photo, zoom: Math.max(1.1, p.photo.zoom * 0.76) }} alt="" className="h-full w-full" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute bottom-5 left-5 flex gap-2.5 sm:bottom-7 sm:left-7">
          <button type="button" aria-label="Previous package" onClick={() => step(-1)} className={nav}><Arrow className="h-5 w-5 rotate-180" /></button>
          <button type="button" aria-label="Next package" onClick={() => step(1)} className={nav}><Arrow className="h-5 w-5" /></button>
        </div>
      </div>

      <motion.div
        key={p.id}
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.4, ease: 'easeOut' }}
        className="flex flex-col p-7 sm:p-11 lg:px-14 lg:py-12"
      >
        <p className="text-slate-600">{p.name}</p>
        <h3 className={`${display.className} mt-2 text-balance text-[2.2rem] leading-[1.08] sm:text-5xl ${NAVY}`}>{p.title}</h3>
        {p.text && <p className="mt-4 max-w-md leading-relaxed text-slate-600 sm:text-lg">{p.text}</p>}

        <div className={`mt-9 grid flex-1 content-start gap-x-10 gap-y-8 ${missing.length ? 'sm:grid-cols-[1.15fr_1fr]' : ''}`}>
          <ServiceList title={missing.length ? 'Included' : `All ${included.length} services included`} items={included} on strong={onTop.filter(Boolean).length} className={missing.length ? '' : 'sm:[&>ul]:columns-2'} />
          {missing.length > 0 && <ServiceList title="Not included" items={missing} />}
        </div>

        {p.note && <p className="mt-8 max-w-lg text-sm leading-relaxed text-slate-600">{p.note}</p>}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 border-t border-[#0f3159]/15 pt-8">
          <p className={`${display.className} leading-none ${p.price ? 'text-4xl sm:text-[2.8rem]' : 'text-2xl'} ${NAVY}`}>{p.price ? money(p.price) : 'Ask for the price'}</p>
          <a href={bookLink(p)} target="_blank" rel="noopener noreferrer" className={BTN_ORANGE}>
            <WhatsAppIcon className="h-5 w-5" /> {p.price ? 'Book on WhatsApp' : 'Ask on WhatsApp'}
          </a>
        </div>
      </motion.div>
    </div>
  )
}

function Packages() {
  const ref = useRef(null)
  const row = useRef(null)
  const { reduce } = useDepth()
  const [picked, setPicked] = useState(ALL_PACKAGES[0].id)
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] })
  const index = ALL_PACKAGES.findIndex((p) => p.id === picked)

  const pick = (id) => {
    setPicked(id)
    // on phones, keep the chosen photo in the middle of the row
    const el = row.current
    const chip = el?.querySelector(`[data-package="${id}"]`)
    if (!chip) return
    const gap = chip.getBoundingClientRect().left - el.getBoundingClientRect().left
    el.scrollBy({ left: gap - (el.clientWidth - chip.clientWidth) / 2, behavior: reduce ? 'auto' : 'smooth' })
  }
  const step = (n) => pick(ALL_PACKAGES[(index + n + ALL_PACKAGES.length) % ALL_PACKAGES.length].id)

  return (
    <section id="packages" className="relative scroll-mt-10 bg-[#0a2342]">
      {/* the curve and the orange line come from the logo */}
      <svg viewBox="0 0 1440 110" preserveAspectRatio="none" className="block h-14 w-full bg-[#eef4fb] lg:h-28" aria-hidden="true">
        <path d="M0 96C360 4 1080-14 1440 62V110H0Z" fill="#ff6f00" />
        <path d="M0 98C360 22 1080 0 1440 64V111H0Z" fill="#0a2342" />
      </svg>

      <div className="px-5 pb-24 pt-14 sm:px-8 lg:pb-32 lg:pt-16">
        <div className="mx-auto max-w-7xl">
          <Heading light sub="Tap a pet to see what is in each package.">Choose a grooming package</Heading>

          <div ref={ref}>
            <div ref={row} className="-mx-5 mt-10 flex gap-8 overflow-x-auto px-5 pb-12 pt-3 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-11 lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-12 [&::-webkit-scrollbar]:hidden">
              {PACKAGE_GROUPS.map((g, gi) => (
                <div key={g.id} className={`flex-none lg:flex-1 ${gi ? 'border-l border-white/20 pl-8 lg:pl-6' : 'lg:pr-6'}`}>
                  <h3 className="mb-7 whitespace-nowrap text-white/90 lg:text-lg">{g.title}</h3>
                  <ul className="flex gap-3">
                    {g.packages.map((p) => (
                      <Picker key={p.id} p={p} index={ALL_PACKAGES.indexOf(p)} selected={p.id === picked} onPick={pick} enter={enter} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <PackagePanel p={ALL_PACKAGES[index]} step={step} />
        </div>
      </div>
    </section>
  )
}

/* ---------- seasons: the weather falls over each photo as you scroll ---------- */
const LOOK = {
  summer: { bg: '#ff6f00', tint: 'linear-gradient(200deg, rgba(255,111,0,.62), rgba(255,111,0,.08) 62%)', text: 'text-[#0a2342]', soft: 'text-[#0a2342]', chip: 'bg-[#0a2342] text-white', check: 'text-[#0a2342]', btn: 'bg-[#0a2342] text-white hover:bg-[#1d5c9c]' },
  winter: { bg: '#0f3159', tint: 'linear-gradient(180deg, rgba(10,35,66,.82), rgba(10,35,66,.22) 75%)', text: 'text-white', soft: 'text-white/85', chip: 'bg-[#ff6f00] text-[#0a2342]', check: 'text-[#ffa257]', btn: 'bg-[#ff6f00] text-[#0a2342] hover:bg-[#ff8a2e]' },
  monsoon: { bg: '#1d5c9c', tint: 'linear-gradient(180deg, rgba(22,72,124,.82), rgba(22,72,124,.28) 75%)', text: 'text-white', soft: 'text-white/90', chip: 'bg-[#ff6f00] text-[#0a2342]', check: 'text-[#ffc999]', btn: 'bg-white text-[#0f3159] hover:bg-[#dfe8f2]' },
  spring: { bg: '#ffe3cb', tint: 'linear-gradient(180deg, rgba(255,227,203,.75), rgba(255,227,203,.05) 70%)', text: 'text-[#0f3159]', soft: 'text-[#23405f]', chip: 'bg-[#0f3159] text-white', check: 'text-[#b84d00]', btn: 'bg-[#0f3159] text-white hover:bg-[#1d5c9c]' },
}

// Positions are fixed (not random) so the server and the browser draw the same thing
const SPOTS = Array.from({ length: 36 }, (_, i) => ({
  x: Math.round(((i * 75.488) % 100) * 10) / 10,
  y: Math.round(((i * 56.984) % 100) * 10) / 10,
  s: 0.6 + ((i * 7) % 10) / 12,
  layer: i % 3,
}))

const DRAW = {
  winter: <path d="M0-9V9M-7.8-4.5 7.8 4.5M-7.8 4.5 7.8-4.5M-2.5-7 0-4.5 2.5-7M-2.5 7 0 4.5 2.5 7" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />,
  monsoon: <path d="M5-16-3 12" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />,
  spring: <path d="M0-8C7-5 7 4 0 9-7 4-7-5 0-8Z" fill="#ff6f00" />,
}

function WeatherLayer({ kind, layer, pass, depth }) {
  const y = useTransform(pass, (v) => `${v * (8 + layer * 9) * depth}%`)
  return (
    <motion.div style={{ y }} className="absolute inset-x-0 -top-1/4 h-[150%]">
      {SPOTS.filter((s) => s.layer === layer).map((s, i) => (
        <svg key={s.x} viewBox="-18 -18 36 36" className="absolute overflow-visible" style={{ left: `${s.x}%`, top: `${s.y}%`, width: 26 * s.s, opacity: 0.4 + layer * 0.2, transform: kind === 'spring' ? `rotate(${i * 47}deg)` : undefined }}>
          {DRAW[kind]}
        </svg>
      ))}
    </motion.div>
  )
}

// The summer sun comes up behind the corner of the photo
function Sun({ pass, depth }) {
  const y = useTransform(pass, (v) => v * 70 * depth)
  return (
    <motion.svg viewBox="-100 -100 200 200" style={{ y }} className="absolute -right-24 -top-24 h-72 w-72">
      <circle r="98" fill="#ffd9ad" opacity=".35" /><circle r="76" fill="#ffd9ad" opacity=".5" /><circle r="54" fill="#fff1df" />
    </motion.svg>
  )
}

function SeasonCard({ s, current }) {
  const ref = useRef(null)
  const pass = usePass(ref)
  const { depth } = useDepth()
  const look = LOOK[s.id]
  return (
    <li ref={ref} id={s.id} className={`grid scroll-mt-24 overflow-hidden rounded-[2rem] sm:grid-cols-[0.78fr_1fr] ${look.text}`} style={{ backgroundColor: look.bg }}>
      <div className="relative h-64 overflow-hidden sm:h-auto" aria-hidden="true">
        <CloseUp crop={{ ...s.photo, zoom: Math.max(1.1, s.photo.zoom * 0.84) }} alt="" className="!absolute inset-0" />
        <div className="absolute inset-0" style={{ background: look.tint }} />
        {s.id === 'summer' ? <Sun pass={pass} depth={depth} /> : [0, 1, 2].map((l) => <WeatherLayer key={l} kind={s.id} layer={l} pass={pass} depth={depth} />)}
      </div>

      <div className="flex flex-col p-7 sm:p-9">
        {current && <p className={`mb-5 w-fit rounded-full px-4 py-1.5 text-sm font-semibold ${look.chip}`}>In season now</p>}
        <h3 className={`${display.className} text-balance text-[2rem] leading-[1.1]`}>{s.name}</h3>
        <p className={`mt-2 font-medium ${look.soft}`}>{s.when}</p>
        <p className={`mt-4 leading-relaxed ${look.soft}`}>{s.text}</p>
        <ul className="mb-9 mt-6 flex-1 space-y-2.5">
          {s.includes.map((m) => (
            <li key={m} className="flex items-center gap-3 leading-snug">
              <Check className={`h-5 w-5 ${look.check}`} />
              {m}
            </li>
          ))}
        </ul>
        {s.price && <p className={`${display.className} mb-5 text-[2.2rem] leading-none`}>{money(s.price)}</p>}
        <a href={bookLink(s)} target="_blank" rel="noopener noreferrer" className={`inline-flex w-fit items-center gap-2 rounded-full px-6 py-3.5 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${look.btn}`}>
          <WhatsAppIcon className="h-5 w-5" /> {s.price ? 'Book on WhatsApp' : 'Ask for the price'}
        </a>
      </div>
    </li>
  )
}

function Seasons() {
  // read after mount, so the server never has to know today's date
  const [month, setMonth] = useState(0)
  useEffect(() => setMonth(new Date().getMonth() + 1), [])
  return (
    <section id="seasons" className="scroll-mt-16 bg-white px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <Heading sub="Lahore’s weather is hard on a coat. These packages put together what your pet needs at each time of year.">Grooming for every season</Heading>
        <ul className="mt-14 grid gap-6 lg:grid-cols-2">
          {SEASONS.map((s) => <SeasonCard key={s.id} s={s} current={s.months.includes(month)} />)}
        </ul>
      </div>
    </section>
  )
}

/* ---------- closing ---------- */
function Closing() {
  const ref = useRef(null)
  const { depth } = useDepth()
  const pass = usePass(ref)
  const photoY = useTransform(pass, (v) => `${v * 8 * Math.min(depth, 1)}%`)
  return (
    <section ref={ref} className="relative isolate min-h-[96svh] overflow-hidden bg-[#cdd8e4]">
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[60%] [mask-image:linear-gradient(to_bottom,transparent,#000_30%)] lg:h-full lg:[mask-image:none]">
        <motion.img src="/imgs/banner01.avif" alt="Cats, dogs, a rabbit and a parrot sitting together" loading="lazy" style={{ y: photoY }} className="absolute inset-x-0 top-[-9%] h-[112%] w-full max-w-none object-cover object-[50%_100%]" />
      </div>
      <div className="mx-auto w-full max-w-[84rem] px-5 pt-20 sm:px-8 lg:pt-24">
        <Heading sub="Tell us about your pet and we will suggest one." className="lg:max-w-md [&_p]:text-[#23405f]">Not sure which package to pick?</Heading>
        <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className={`${BTN_ORANGE} mt-8`}>
          <WhatsAppIcon className="h-5 w-5" /> Ask on WhatsApp
        </a>
      </div>
    </section>
  )
}

/* ---------- main ---------- */
export default function GroomingView() {
  return (
    <main className={`${poppins.className} overflow-x-clip bg-white text-slate-700`}>
      <Hero />
      <Packages />
      <Seasons />
      <Closing />
      <footer className="bg-[#0f3159] px-5 py-7 text-sm text-white/80 sm:px-8">
        <p className="mx-auto max-w-7xl"><strong className="font-semibold text-white">PetsFriendly</strong> dog and cat grooming, near Bahria Town, Lahore, Pakistan</p>
      </footer>
    </main>
  )
}