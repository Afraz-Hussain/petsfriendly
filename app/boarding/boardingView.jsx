'use client'
// app/boarding/boardingView.jsx
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { motion, AnimatePresence, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { Poppins, Young_Serif } from 'next/font/google'
import { PACKAGES } from './Packages'
import { FAQS, AREAS } from './boardingData'

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600'] }) // body
const display = Young_Serif({ subsets: ['latin'], weight: '400' }) // headings

// ---- Edit these ----
const WHATSAPP = '923014288772' // country code + number, no + or spaces
const PHONE_LABEL = '0301-4288772'
const MIN_NOTICE_DAYS = 2 // bookings need 48 hours notice
const MAX_PETS = 5
const PARALLAX = 1 // strength of the parallax: 0 = off, 1 = normal, 1.5 = stronger

// Your own photos, from the public/imgs folder
const BANNER_PETS = '/imgs/banner01.avif' // all the pets together
const BANNER_SOFA = '/imgs/banner02.avif' // dog on the sofa
const BANNER_GROOM = '/imgs/banner03.jpg' // dog on the grooming table

// Where each banner photo is anchored when it is cropped (CSS object-position).
// If a pet is cut off on your screen, nudge these. "50% 100%" = centred, bottom edge kept.
const POS_HERO = '50% 100%'
const POS_AREAS = '50% 40%'

// Close-ups cut out of the group photo.
// x / y = the point of the photo to put in the middle of the house (0 to 100), zoom = how close.
const CROP = {
  gingerCat: { src: BANNER_PETS, x: 33.5, y: 57, zoom: 1.9 },
  whiteCat: { src: BANNER_PETS, x: 17, y: 69, zoom: 1.75 },
  dog: { src: BANNER_PETS, x: 48.5, y: 44, zoom: 1.5 },
  // service cards
  sofaDog: { src: BANNER_SOFA, x: 50, y: 56, zoom: 1.7 },
  corgi: { src: BANNER_PETS, x: 48.5, y: 47, zoom: 1.6 },
  gingerCard: { src: BANNER_PETS, x: 32, y: 65, zoom: 1.75 },
  tabbyCat: { src: BANNER_PETS, x: 80, y: 65, zoom: 1.8 },
  groomDog: { src: BANNER_GROOM, x: 52, y: 47, zoom: 1.15 },
  whiteCard: { src: BANNER_PETS, x: 19.5, y: 69, zoom: 1.8 },
  // packages: the big photo and the small round one on each Cats / Dogs button
  packageCat: { src: BANNER_PETS, x: 24, y: 69, zoom: 1.7 },
  packageDog: { src: BANNER_SOFA, x: 46, y: 56, zoom: 1.75 },
  faceCat: { src: BANNER_PETS, x: 33, y: 63, zoom: 3.2 },
  faceDog: { src: BANNER_PETS, x: 48.5, y: 45, zoom: 2.7 },
}

/* Colours (from the logo)
   night  #07274d   navy  #0d3f7a   blue  #1a5fa8
   orange #f08a24   sky   #eaf4f8   mist  #c3dceb */

const WHY = [
  { icon: 'home', title: 'Clean and cosy', text: 'Separate, sanitised spaces for dogs and for cats.' },
  { icon: 'vet', title: 'Vet-led care', text: 'Run by the PetsFriendly veterinary team, so health comes first.' },
  { icon: 'camera', title: 'Photo updates', text: 'Photos on WhatsApp so you always know your pet is happy.' },
]

// photo = which close-up from CROP (above) sits behind the card
const SERVICES = [
  { icon: 'sun', photo: CROP.sofaDog, title: 'Day Boarding', text: 'Need someone to watch your pet while you are at work or running errands? Drop them off in the morning and pick them up in the evening. They will be fed, walked, and looked after.' },
  { icon: 'ball', photo: CROP.corgi, title: 'Exercise & Play Time', text: 'Sitting in a kennel all day is no fun. We take your pet out for walks and play sessions so they get the exercise and stimulation they need to stay happy during their stay.' },
  { icon: 'bowl', photo: CROP.gingerCard, title: 'Special Diet Accommodation', text: 'If your pet is on a special diet or has food allergies, just let us know. We follow your feeding instructions exactly and can use the food you bring from home.' },
  { icon: 'moon', photo: CROP.tabbyCat, title: 'Overnight Stays', text: 'Your pet sleeps in a clean, secure space with fresh bedding and water available at all times. We check on them regularly through the night to make sure they are comfortable.' },
  { icon: 'vet', badge: 'Vet checked', photo: CROP.groomDog, title: 'Medical Boarding', text: 'If your pet is recovering from surgery or needs daily medication, our medical boarding is perfect. A vet checks on them regularly and all medications are given on time.' },
  { icon: 'calendar', badge: 'Reduced rates', photo: CROP.whiteCard, title: 'Long-Term Boarding', text: 'Travelling for a week or longer? No problem. We offer extended stays at reduced rates. Your pet gets a routine of meals, exercise, and companionship while you are gone.' },
]

const STEPS = [
  { title: 'Pick a package', text: 'Choose dog or cat, then the tier that suits your pet.' },
  { title: 'Choose your dates', text: 'See your total instantly. Book at least 48 hours ahead.' },
  { title: 'Send on WhatsApp', text: 'Your booking opens ready to send. We confirm the same day.' },
]

const BRING = [
  { icon: 'bowl', text: 'Their food (if your package does not include it)' },
  { icon: 'pill', text: 'Any medicines, with instructions' },
  { icon: 'heart', text: 'A familiar blanket or toy' },
  { icon: 'file', text: 'Vaccination records' },
]

const NAVY = 'text-[#0d3f7a]'
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0d3f7a]'
const BTN = `inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold transition-colors ${FOCUS}`
const BTN_ORANGE = `${BTN} bg-[#f08a24] text-[#07274d] hover:bg-[#f7a24b]`
const BTN_NAVY = `${BTN} bg-[#0d3f7a] text-white hover:bg-[#07274d]`
const BTN_WA = `${BTN} bg-[#25d366] text-[#07274d] hover:bg-[#4be083]`
const BTN_GHOST = `${BTN} border border-white/70 text-white hover:bg-white hover:text-[#07274d] focus-visible:outline-white`

const money = (n) => `Rs. ${n.toLocaleString('en-PK')}`
const MIN_PRICE = Math.min(...Object.values(PACKAGES).flatMap((p) => p.tiers.map((t) => t.price)))

/* ---------- date helpers (local time, so no UTC off-by-one) ---------- */
const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const addDays = (iso, n) => {
  const d = iso ? new Date(`${iso}T00:00:00`) : new Date()
  d.setDate(d.getDate() + n)
  return toISO(d)
}
const fmtDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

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
function CloseUp({ crop, alt, x, eager = false, className = '' }) {
  const ref = useRef(null)
  const pass = usePass(ref)
  const { depth } = useDepth()
  const y = useTransform(pass, (v) => hold(crop.y - v * 1.6 * Math.min(depth, 1), 'cqh'))
  return (
    <div ref={ref} className={`relative overflow-hidden bg-[#cdd8e4] ${className}`} style={{ containerType: 'size' }}>
      <motion.img
        src={crop.src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        style={{ x: x || hold(crop.x, 'cqw'), y, height: `${crop.zoom * 100}%` }}
        className="absolute left-1/2 top-1/2 w-auto max-w-none"
      />
    </div>
  )
}

/* ---------- drawings ---------- */
const ICONS = {
  home: <path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5" />,
  vet: <path d="M5 3.5H3.8V9a4.7 4.7 0 0 0 9.4 0V3.5H12M8.5 13.7V16a4.5 4.5 0 0 0 9 0v-2M17.5 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />,
  camera: <path d="M4 7.5h3.5L9 5h6l1.5 2.5H20V19H4V7.5ZM12 16a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" />,
  sun: <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />,
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />,
  ball: <path d="M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM5.6 6.4c3.6 2.8 3.6 8.4 0 11.2M18.4 6.4c-3.6 2.8-3.6 8.4 0 11.2" />,
  bowl: <path d="M5 11h14l2 7.5H3L5 11ZM7 11c0-2 1.6-3 3-2.4C10.6 6.5 14 6.5 14.2 8.7 15.8 8.2 17 9.3 17 11" />,
  calendar: <path d="M4 6h16v14H4V6ZM4 10.5h16M8 3.5V7M16 3.5V7" />,
  pill: <path d="m10.5 20 9-9A4.6 4.6 0 0 0 13 4.5l-9 9A4.6 4.6 0 0 0 10.5 20ZM8.5 9l6.5 6.5" />,
  heart: <path d="M12 20S4 15.2 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15.2 12 20 12 20Z" />,
  arrow: <path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5" />,
  file: <path d="M6 3.5h8l4 4V20.5H6v-17ZM14 3.5v4h4M9 12h6M9 16h6" />,
}

function Icon({ name, className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 24 24" className={`flex-none ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

function Tick({ on, dark }) {
  return on ? (
    <svg viewBox="0 0 20 20" className={`mt-0.5 h-4 w-4 flex-none ${dark ? 'text-[#f7a24b]' : 'text-[#1a5fa8]'}`} role="img" aria-label="Included">
      <path d="M3 10.5l4.5 4.5L17 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 flex-none opacity-60" role="img" aria-label="Not included">
      <path d="M5 10h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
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

const PAW = (
  <>
    <ellipse cx="32" cy="43" rx="14" ry="11" />
    <ellipse cx="12" cy="28" rx="6" ry="8" />
    <ellipse cx="25" cy="16" rx="6" ry="8.5" />
    <ellipse cx="39" cy="16" rx="6" ry="8.5" />
    <ellipse cx="52" cy="28" rx="6" ry="8" />
  </>
)

// A photo framed as a little house
function House({ crop, alt, roof = '#f08a24', className = '', eager = false }) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-0" style={{ clipPath: 'url(#pf-house)' }}>
        <CloseUp crop={crop} alt={alt} eager={eager} className="h-full w-full" />
      </div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <path d="M-7 36.5 50 -1.5 107 36.5" fill="none" stroke={roof} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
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

/* ---------- hero: a full-width photo of the real pets ---------- */
function Hero() {
  const { reduce, depth } = useDepth()
  const { scrollY } = useScroll()
  // the photo falls behind the page a little slower than the text
  const photoY = useTransform(scrollY, (v) => Math.min(v, 900) * 0.12 * depth)
  const textY = useTransform(scrollY, (v) => Math.min(v, 900) * 0.08 * depth)
  const fade = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay },
  })

  return (
    <section className="relative isolate overflow-hidden bg-[#07274d]">
      <div className="relative flex min-h-[92svh] flex-col lg:min-h-[min(88svh,840px)]">
        <motion.img
          src={BANNER_PETS}
          alt="Cats, dogs, a rabbit and a parrot sitting together at PetsFriendly boarding in Lahore"
          loading="eager"
          style={{ y: photoY, objectPosition: POS_HERO }}
          className="absolute inset-x-0 -top-[18%] -z-20 h-[118%] w-full max-w-none object-cover"
        />
        {/* keeps the text readable and leaves the pets clear */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#07274d]/90 via-[#07274d]/50 to-[#07274d]/0" />
        <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-[#07274d]/55 to-transparent lg:block" />

        <motion.div style={{ y: textY }} className="mx-auto w-full max-w-[84rem] px-5 pt-16 sm:px-8 sm:pt-24 lg:pt-28">
          <motion.h1 {...fade(0)} className={`${display.className} max-w-2xl text-balance text-[2.6rem] leading-[1.06] text-white sm:text-6xl lg:text-[4.4rem]`}>
            Safe dog and cat boarding in Lahore
          </motion.h1>
          <motion.p {...fade(0.12)} className="mt-6 max-w-lg text-base leading-relaxed text-white/90 sm:text-lg">
            Cat boarding and dog boarding for Bahria Town, Jubilee Town, Tricon Village and all of Lahore. Pick a package and book on WhatsApp in about a minute.
          </motion.p>
          <motion.div {...fade(0.24)} className="mt-8 flex flex-wrap gap-3">
            <a href="#book" className={BTN_ORANGE}>Book now</a>
            <a href="#packages" className={BTN_GHOST}>See packages</a>
          </motion.div>
        </motion.div>
      </div>

      <div className="bg-[#0d3f7a] px-5 py-8 text-white sm:px-8">
        <dl className="mx-auto grid max-w-7xl gap-x-10 gap-y-6 sm:grid-cols-3">
          {[
            [`From ${money(MIN_PRICE)}`, 'per pet, per day'],
            ['Confirmed the same day', 'when you book 48 hours ahead'],
            ['Dogs and cats kept apart', 'in separate areas'],
          ].map(([a, b]) => (
            <div key={a}>
              <dt className={`${display.className} text-xl sm:text-2xl`}>{a}</dt>
              <dd className="mt-1 text-sm text-white/80">{b}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ---------- why us: three simple cards ---------- */
function Why() {
  return (
    <section className="bg-white px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <Heading sub="Your pet is family to us. Here is what every stay includes.">Care your pet deserves</Heading>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {WHY.map((w) => (
            <li key={w.title} className="rounded-[1.75rem] bg-[#eaf4f8] p-8 sm:p-9">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white">
                <Icon name={w.icon} className="h-7 w-7 text-[#f08a24]" />
              </span>
              <h3 className={`${display.className} mt-6 text-2xl ${NAVY}`}>{w.title}</h3>
              <p className="mt-3 leading-relaxed text-slate-600">{w.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- services: a row of photo cards you move sideways ---------- */
function ServiceCard({ service: s, index, row, enter, near }) {
  const ref = useRef(null)
  const { depth } = useDepth()
  // the photo slides inside the card as the card crosses the row
  const { scrollXProgress } = useScroll({ container: row, target: ref, axis: 'x', offset: ['start end', 'end start'] })
  const photoX = useTransform(scrollXProgress, (v) => hold(s.photo.x - (v - 0.5) * 7 * Math.min(depth, 1), 'cqw'))
  // the cards fan in from the right, each one a little later than the last
  const cardX = useTransform(enter, (v) => (1 - v) * (60 + index * 70) * depth)

  return (
    <li ref={ref} className="w-[82%] max-w-[340px] flex-none snap-start sm:w-[350px] sm:max-w-none lg:w-[390px]">
      <motion.article
        style={{ x: cardX }}
        className="group relative isolate h-full overflow-hidden rounded-[1.75rem] bg-[#0d3f7a] pt-[250px] lg:pt-[285px]"
      >
        <div className="absolute inset-x-0 top-0 -z-10 h-[375px] overflow-hidden lg:h-[420px]">
          <CloseUp crop={s.photo} x={photoX} eager={near} alt="" className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          <div className="absolute inset-x-0 -bottom-px h-1/2 bg-gradient-to-t from-[#0d3f7a] via-[#0d3f7a]/65 to-transparent" />
        </div>

        {s.badge && <span className="absolute right-5 top-5 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#0d3f7a]">{s.badge}</span>}

        <div className="p-7 pt-0 sm:p-8 sm:pt-0">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f08a24] text-[#07274d]">
            <Icon name={s.icon} className="h-7 w-7" />
          </span>
          <h3 className={`${display.className} mt-5 text-[1.7rem] leading-tight text-white`}>{s.title}</h3>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-white/85">{s.text}</p>
        </div>
      </motion.article>
    </li>
  )
}

function Services() {
  const ref = useRef(null)
  const row = useRef(null)
  const { reduce } = useDepth()
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start 0.25'] })
  const { scrollXProgress } = useScroll({ container: row, axis: 'x' })
  const bar = useTransform(scrollXProgress, (v) => 0.2 + v * 0.8)
  const [edge, setEdge] = useState('start') // which end of the row we are at
  useMotionValueEvent(scrollXProgress, 'change', (v) => setEdge(v < 0.01 ? 'start' : v > 0.99 ? 'end' : ''))

  const [near, setNear] = useState(false) // load all the card photos once the section comes into view
  useMotionValueEvent(enter, 'change', (v) => v > 0 && setNear(true))

  const move = (dir) => {
    const el = row.current
    if (!el) return
    const [a, b] = el.children
    el.scrollBy({ left: dir * (b.offsetLeft - a.offsetLeft), behavior: reduce ? 'auto' : 'smooth' })
  }
  const arrow = 'flex h-14 w-14 items-center justify-center rounded-full border border-white/50 text-white transition-colors hover:border-[#f08a24] hover:bg-[#f08a24] hover:text-[#07274d] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'
  // lines the first card up with the heading, and lets the row run off the right edge
  const gutter = 'px-[max(1.25rem,calc((100%-80rem)/2))] scroll-px-[max(1.25rem,calc((100%-80rem)/2))] sm:px-[max(2rem,calc((100%-80rem)/2))] sm:scroll-px-[max(2rem,calc((100%-80rem)/2))]'

  return (
    <section id="services" ref={ref} className="scroll-mt-16 overflow-x-clip bg-[#07274d] py-24 lg:py-32">
      <div className="px-5 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-end justify-between gap-8">
          <Heading light sub="Whether it is a day or a month, your pet stays comfortable, fed, and cared for by our trained staff.">Our boarding services</Heading>
          <div className="hidden flex-none gap-3 sm:flex">
            <button type="button" aria-label="Previous services" disabled={edge === 'start'} onClick={() => move(-1)} className={arrow}><Icon name="arrow" className="h-6 w-6 rotate-180" /></button>
            <button type="button" aria-label="More services" disabled={edge === 'end'} onClick={() => move(1)} className={arrow}><Icon name="arrow" className="h-6 w-6" /></button>
          </div>
        </div>
      </div>

      <ul ref={row} tabIndex={0} aria-label="Boarding services" className={`relative mt-12 flex snap-x snap-mandatory items-stretch gap-5 overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white lg:mt-14 lg:gap-6 [&::-webkit-scrollbar]:hidden ${gutter}`}>
        {SERVICES.map((s, i) => (
          <ServiceCard key={s.title} service={s} index={i} row={row} enter={enter} near={near} />
        ))}
      </ul>

      <div className="mt-10 px-5 sm:px-8" aria-hidden="true">
        <div className="mx-auto max-w-7xl">
          <div className="h-1 w-full max-w-xs overflow-hidden rounded-full bg-white/20">
            <motion.div style={{ scaleX: bar, originX: 0 }} className="h-full rounded-full bg-[#f08a24]" />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- packages: three cards resting on a photo that follows the Cats / Dogs choice ---------- */
const PACKAGE_PHOTO = { cat: CROP.packageCat, dog: CROP.packageDog }
const PACKAGE_FACE = { cat: CROP.faceCat, dog: CROP.faceDog }

// One paw for the first tier, two for the second, three for the third
function Paws({ count, of, dark }) {
  return (
    <span className="flex gap-1.5" aria-hidden="true">
      {Array.from({ length: of }, (_, i) => (
        <svg key={i} viewBox="0 0 64 60" className={`h-6 w-6 ${i < count ? 'text-[#f08a24]' : dark ? 'text-white/20' : 'text-[#0d3f7a]/15'}`} fill="currentColor">{PAW}</svg>
      ))}
    </span>
  )
}

function PackageCard({ tier: t, index, count, features, selected, choose, y }) {
  const { reduce } = useDepth()
  const dark = t.popular
  return (
    <motion.li style={{ y }} className={`relative ${dark ? 'z-10 lg:-my-6' : ''}`}>
      <motion.article
        initial={reduce ? false : { opacity: 0, y: 36 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : index * 0.08, ease: 'easeOut' }}
        className={`relative flex h-full flex-col rounded-[1.75rem] p-7 shadow-xl transition-shadow duration-300 hover:shadow-2xl sm:p-9 ${
          dark ? 'bg-[#07274d] text-white/90 shadow-[#07274d]/30 hover:shadow-[#07274d]/50 lg:py-14' : 'bg-white text-slate-700 shadow-[#0d3f7a]/10 hover:shadow-[#0d3f7a]/25'
        } ${selected ? 'ring-4 ring-[#f08a24]' : ''}`}
      >
        {t.popular && (
          <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#f08a24] px-5 py-1.5 text-sm font-semibold text-[#07274d]">Most booked</span>
        )}

        <div className="flex items-center justify-between gap-4">
          <h3 className={`${display.className} text-[1.75rem] leading-tight ${dark ? 'text-white' : NAVY}`}>{t.name}</h3>
          <Paws count={index + 1} of={count} dark={dark} />
        </div>
        <p className={`mt-2 leading-relaxed ${dark ? 'text-white/80' : 'text-slate-600'}`}>{t.blurb}</p>

        <p className={`mt-7 flex items-end gap-2 rounded-2xl px-5 py-4 ${dark ? 'bg-white/10' : 'bg-[#eaf4f8]'}`}>
          <span className={`${display.className} text-[2.7rem] leading-none ${dark ? 'text-white' : NAVY}`}>
            <span className="mr-1.5 text-xl">Rs.</span>{t.price.toLocaleString('en-PK')}
          </span>
          <span className="pb-1 text-sm">per day</span>
        </p>

        <ul className="mt-5 flex-1 text-[0.95rem]">
          {features.map(([label, vals]) => {
            const v = vals[index]
            const off = v === false
            return (
              <li key={label} className={`flex items-center gap-3 border-b py-3 last:border-b-0 ${dark ? 'border-white/10' : 'border-[#0d3f7a]/10'} ${off ? (dark ? 'text-white/55' : 'text-slate-500') : ''}`}>
                <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-full ${off ? '' : dark ? 'bg-white/15' : 'bg-[#eaf4f8]'}`}>
                  <Tick on={!off} dark={dark} />
                </span>
                <span className="flex-1 leading-snug">{label}</span>
                {typeof v === 'string' && <strong className={`max-w-[48%] text-right text-sm font-semibold leading-snug ${dark ? 'text-[#f7a24b]' : NAVY}`}>{v}</strong>}
              </li>
            )
          })}
        </ul>

        <button
          type="button"
          onClick={() => choose(t.id)}
          aria-pressed={selected}
          className={`mt-7 w-full ${dark ? `${BTN_ORANGE} focus-visible:outline-white` : BTN_NAVY}`}
        >
          {selected ? `Book ${t.name}` : `Choose ${t.name}`}
        </button>
      </motion.article>
    </motion.li>
  )
}

function Packages({ petType, switchPet, tierId, choose }) {
  const ref = useRef(null)
  const { small, reduce, depth } = useDepth()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.45'] })
  const pkg = PACKAGES[petType]
  // the cards climb over the photo at different speeds and line up by the time you read them
  const a = useTransform(scrollYProgress, (v) => (small ? 0 : (1 - v) * 130 * depth))
  const b = useTransform(scrollYProgress, (v) => (small ? 0 : (1 - v) * 40 * depth))
  const c = useTransform(scrollYProgress, (v) => (small ? 0 : (1 - v) * 220 * depth))
  const ys = [a, b, c]

  return (
    <section id="packages" className="scroll-mt-16 overflow-x-clip bg-[#eaf4f8] px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-[#0d3f7a] pb-[20rem] lg:pb-56">
          <div className="absolute inset-x-0 bottom-0 -z-10 h-[25rem] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[56%]">
            <AnimatePresence initial={false}>
              <motion.div key={petType} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.5 }} className="absolute inset-0">
                <CloseUp crop={PACKAGE_PHOTO[petType] || CROP.packageCat} alt="" className="h-full w-full" />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-x-0 -top-px h-1/3 bg-gradient-to-b from-[#0d3f7a] to-transparent lg:inset-y-0 lg:-left-px lg:right-auto lg:h-auto lg:w-2/5 lg:bg-gradient-to-r" />
          </div>

          <div className="px-6 pt-10 sm:px-10 sm:pt-14 lg:max-w-[46%] lg:px-14 lg:pt-16">
            <Heading light sub="Prices are per pet, per day. Bookings need to be made 48 hours in advance.">Cat and dog boarding packages in Lahore</Heading>
            <div className="mt-8 flex w-fit rounded-full bg-[#07274d]/60 p-1.5" role="group" aria-label="Pet type">
              {Object.entries(PACKAGES).map(([key, p]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={petType === key}
                  onClick={() => switchPet(key)}
                  className={`relative flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-6 font-semibold ${FOCUS} focus-visible:outline-white`}
                >
                  {petType === key && (
                    <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-white" transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 34 }} />
                  )}
                  {PACKAGE_FACE[key] && <CloseUp crop={PACKAGE_FACE[key]} alt="" className="h-11 w-11 rounded-full" />}
                  <span className={`relative transition-colors ${petType === key ? NAVY : 'text-white'}`}>{p.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div ref={ref} className="relative -mt-24 px-3 sm:px-8 lg:-mt-36 lg:px-10">
          <ul key={petType} className="grid items-stretch gap-x-6 gap-y-9 lg:grid-cols-3">
            {pkg.tiers.map((t, ti) => (
              <PackageCard key={t.id} tier={t} index={ti} count={pkg.tiers.length} features={pkg.features} selected={tierId === t.id} choose={choose} y={ys[ti % 3]} />
            ))}
          </ul>
        </div>

        <div className="mt-14 flex flex-col items-center justify-center gap-x-7 gap-y-5 text-center sm:flex-row lg:mt-20">
          <p className={`${display.className} text-xl ${NAVY}`}>Not sure which package fits your pet?</p>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className={BTN_WA}>
            <WhatsAppIcon className="h-5 w-5" /> Ask on WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}

/* ---------- how it works: paw prints walk across as you scroll ---------- */
const PRINTS = Array.from({ length: 18 }, (_, i) => {
  const t = i / 17
  const x = 20 + t * 1130
  const wave = (k) => 62 + Math.sin(k * Math.PI * 3) * 26
  const slope = Math.atan2(wave(t + 0.01) - wave(t), 11.3)
  return { x, y: Math.round((wave(t) + (i % 2 ? 15 : -15)) * 10) / 10, r: Math.round((slope * 180) / Math.PI + 90), t }
})

function Print({ print, progress }) {
  const opacity = useTransform(progress, [print.t * 0.9, print.t * 0.9 + 0.06], [0.14, 1])
  return (
    <motion.g style={{ opacity }}>
      <g transform={`translate(${print.x} ${print.y}) rotate(${print.r}) scale(.48) translate(-32 -32)`}>{PAW}</g>
    </motion.g>
  )
}

function How() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'start 0.3'] })
  return (
    <section id="how" className="scroll-mt-16 bg-white px-5 pb-28 pt-8 sm:px-8 lg:pb-36">
      <div ref={ref} className="mx-auto max-w-7xl">
        <Heading sub="No account and no waiting on hold.">Booking in three steps</Heading>
        <svg viewBox="0 0 1200 130" className="mt-12 hidden w-full text-[#f08a24] md:block" fill="currentColor" aria-hidden="true">
          {PRINTS.map((pr) => <Print key={pr.x} print={pr} progress={scrollYProgress} />)}
        </svg>
        <ol className="mt-12 grid gap-10 md:mt-8 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-5">
              <span className={`${display.className} w-9 flex-none text-5xl leading-none text-[#f08a24]`} aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className={`text-lg font-semibold ${NAVY}`}>{s.title}</h3>
                <p className="mt-1.5 max-w-xs leading-relaxed text-slate-600">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- areas: a real photo behind one card per area ---------- */
function Areas() {
  const ref = useRef(null)
  const pass = usePass(ref)
  const { depth } = useDepth()
  const photoY = useTransform(pass, (v) => `${v * 8 * Math.min(depth, 1)}%`)
  const accents = ['#0d3f7a', '#f08a24', '#1a5fa8', '#f5b04c']
  return (
    <section id="areas" ref={ref} className="relative isolate scroll-mt-16 overflow-hidden py-24 lg:py-32">
      <motion.img
        src={BANNER_GROOM}
        alt=""
        loading="lazy"
        style={{ y: photoY, objectPosition: POS_AREAS }}
        className="absolute inset-x-0 -top-[10%] -z-20 h-[120%] w-full max-w-none object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#07274d]/85 via-[#07274d]/75 to-[#07274d]/90" />
      <div className="mx-auto max-w-[84rem] px-5 sm:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Heading light sub="Cat boarding and dog boarding for Bahria Town, Jubilee Town, Tricon Village and nearby areas.">Pet boarding across Lahore</Heading>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className={`${BTN_WA} w-fit`}>
            <WhatsAppIcon className="h-5 w-5" /> Ask for directions
          </a>
        </div>
        {/* swipe along on phones, a full row on desktop */}
        <ul className="-mx-5 mt-12 flex snap-x scroll-px-5 items-stretch gap-x-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
          {AREAS.map((a, i) => (
            <li key={a.name} className="w-[72%] max-w-[290px] flex-none snap-start lg:w-auto lg:max-w-none">
              <div className="h-full rounded-[1.75rem] border-t-8 bg-white p-6 sm:p-7" style={{ borderColor: accents[i % accents.length] }}>
                <h3 className={`${display.className} text-xl ${NAVY}`}>{a.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{a.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- closing: your pets sit below, the message is on the wall above them ---------- */
function Closing() {
  const ref = useRef(null)
  const { depth } = useDepth()
  const pass = usePass(ref)
  const photoY = useTransform(pass, (v) => `${v * 9 * Math.min(depth, 1)}%`)
  const textY = useTransform(pass, (v) => v * -50 * depth)
  return (
    <section ref={ref} className="relative isolate min-h-[104svh] overflow-hidden bg-[#cdd8e4]">
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[62%] [mask-image:linear-gradient(to_bottom,transparent,#000_30%)] lg:h-full lg:[mask-image:none]">
        <motion.img src={BANNER_PETS} alt="Cats, dogs, a rabbit and a parrot sitting together" loading="lazy" style={{ y: photoY }} className="absolute inset-x-0 top-[-9%] h-[112%] w-full max-w-none object-cover object-[50%_100%]" />
      </div>
      <motion.div style={{ y: textY }} className="mx-auto w-full max-w-[84rem] px-5 pt-20 sm:px-8 lg:pt-24">
        <Heading sub="Message us to check available dates." className="lg:max-w-md [&_p]:text-[#12365f]">Going away? Your pet is in good hands.</Heading>
        <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className={`${BTN_ORANGE} mt-8`}>
          <WhatsAppIcon className="h-5 w-5" /> Chat on {PHONE_LABEL}
        </a>
      </motion.div>
    </section>
  )
}

/* ---------- main ---------- */
export default function BoardingView() {
  const { reduce } = useDepth()
  const [petType, setPetType] = useState('cat')
  const [tierId, setTierId] = useState('cat-premium')

  const switchPet = (type) => {
    setPetType(type)
    // keep the same tier position (e.g. the popular middle one) when switching
    const idx = Math.max(0, PACKAGES[petType].tiers.findIndex((t) => t.id === tierId))
    setTierId(PACKAGES[type].tiers[idx].id)
  }

  const choose = (id) => {
    setTierId(id)
    document.getElementById('book')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    // overflow-x-clip, not overflow-x-hidden: "hidden" would stop the sticky sections from sticking
    <main id="top" className={`${poppins.className} overflow-x-clip bg-white text-slate-700`}>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <clipPath id="pf-house" clipPathUnits="objectBoundingBox">
          <path d="M0 1V.35Q0 .325 .03 .305L.47 .015Q.5 -.003 .53 .015L.97 .305Q1 .325 1 .35V1Z" />
        </clipPath>
      </svg>

      <Hero />
      <Why />
      <Services />
      <Packages petType={petType} switchPet={switchPet} tierId={tierId} choose={choose} />
      <How />

      {/* BOOKING FORM */}
      <section id="book" className="scroll-mt-16 bg-[#eaf4f8] px-5 py-24 sm:px-8 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-start gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div className="lg:sticky lg:top-24">
            <Heading sub="Fill in the form and we will open WhatsApp with your booking ready to send. We confirm the same day.">Book your pet’s stay</Heading>
            <div className="mt-10 flex items-start gap-10">
              <div className="flex-1">
                <h3 className={`text-lg font-semibold ${NAVY}`}>Pack for the stay</h3>
                <ul className="mt-5 space-y-4">
                  {BRING.map((b) => (
                    <li key={b.text} className="flex items-start gap-4 leading-snug">
                      <Icon name={b.icon} className={`h-6 w-6 ${NAVY}`} />
                      {b.text}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="hidden w-52 flex-none pr-3 xl:block">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={petType} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    <House
                      crop={petType === 'cat' ? CROP.whiteCat : CROP.dog}
                      alt={petType === 'cat' ? 'Cat enjoying boarding in Lahore' : 'Dog enjoying boarding in Lahore'}
                      roof={petType === 'cat' ? '#0d3f7a' : '#f08a24'}
                      className="aspect-[10/14]"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
          <BookingForm petType={petType} setPetType={switchPet} tierId={tierId} setTierId={setTierId} reduce={reduce} />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-16 bg-white px-5 py-24 sm:px-8 lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Heading>Questions pet parents ask</Heading>
          </div>
          <div className="border-t border-[#0d3f7a]/15">
            {FAQS.map(([q, a]) => (
              <details key={q} className="group border-b border-[#0d3f7a]/15">
                <summary className={`flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-medium [&::-webkit-details-marker]:hidden ${NAVY} ${FOCUS}`}>
                  {q}
                  <svg viewBox="0 0 20 20" className="h-5 w-5 flex-none text-[#f08a24] transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M10 3v14M3 10h14" />
                  </svg>
                </summary>
                <p className="max-w-2xl pb-7 leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Areas />
      <Closing />

      <footer className="bg-[#07274d] px-5 py-7 text-sm text-white/75 sm:px-8">
        <p className="mx-auto max-w-7xl pr-16"><strong className="font-semibold text-white">PetsFriendly</strong> dog and cat boarding, near Bahria Town, Lahore, Pakistan</p>
      </footer>

      <a
        href={`https://wa.me/${WHATSAPP}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className={`fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg shadow-[#07274d]/30 ring-2 ring-white transition-transform hover:scale-105 ${FOCUS}`}
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </main>
  )
}

/* ---------- booking form ---------- */
function BookingForm({ petType, setPetType, tierId, setTierId, reduce }) {
  const [f, setF] = useState({ owner: '', phone: '', petName: '', breedAge: '', checkIn: '', checkOut: '', vaccinated: 'yes', notes: '' })
  const [pets, setPets] = useState(1)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  const pkg = PACKAGES[petType]
  const tier = pkg.tiers.find((t) => t.id === tierId) || pkg.tiers[0]
  // computed after mount, so prerender never reads the current time
  const [minDate, setMinDate] = useState('')
  useEffect(() => setMinDate(addDays(null, MIN_NOTICE_DAYS)), [])
  const getMin = () => addDays(null, MIN_NOTICE_DAYS) // for event handlers

  const days = useMemo(() => {
    if (!f.checkIn || !f.checkOut) return 0
    const d = Math.round((new Date(`${f.checkOut}T00:00:00`) - new Date(`${f.checkIn}T00:00:00`)) / 86400000)
    return d > 0 ? d : 0
  }, [f.checkIn, f.checkOut])

  const total = days * tier.price * pets

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))
  const setCheckIn = (e) => {
    const v = e.target.value
    setF((s) => ({ ...s, checkIn: v, checkOut: s.checkOut && s.checkOut <= v ? '' : s.checkOut }))
  }
  const quickStay = (n) => {
    const min = getMin()
    const start = f.checkIn && f.checkIn >= min ? f.checkIn : min
    setF((s) => ({ ...s, checkIn: start, checkOut: addDays(start, n) }))
    setErrors((e) => ({ ...e, checkIn: undefined, checkOut: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    const min = getMin()
    if (!f.owner.trim()) er.owner = 'Please enter your name.'
    if (!/^[+\d][\d\s-]{8,}$/.test(f.phone.trim())) er.phone = 'Enter a valid phone number, e.g. 0300 1234567.'
    if (!f.petName.trim()) er.petName = 'Please enter your pet’s name.'
    if (!f.checkIn) er.checkIn = 'Choose a check-in date.'
    else if (f.checkIn < min) er.checkIn = `Bookings need ${MIN_NOTICE_DAYS * 24} hours notice. Earliest: ${fmtDate(min)}.`
    if (!f.checkOut) er.checkOut = 'Choose a check-out date.'
    else if (f.checkIn && days < 1) er.checkOut = 'Check-out must be after check-in.'
    setErrors(er)
    if (Object.keys(er).length) {
      const first = Object.keys(er)[0]
      document.getElementById(first)?.focus()
      return
    }

    const msg = [
      'Hi PetsFriendly, I want to book boarding.',
      '',
      `Owner: ${f.owner}`,
      `Phone: ${f.phone}`,
      `Pet: ${petType === 'cat' ? 'Cat' : 'Dog'} (${f.petName})${pets > 1 ? ` · ${pets} pets` : ''}`,
      f.breedAge && `Breed / age: ${f.breedAge}`,
      `Package: ${tier.name} (${money(tier.price)}/day per pet)`,
      `Check-in: ${f.checkIn}`,
      `Check-out: ${f.checkOut} (${days} day${days > 1 ? 's' : ''})`,
      `Estimated total: ${money(total)}`,
      `Vaccinated: ${f.vaccinated === 'yes' ? 'Yes' : 'No'}`,
      f.notes && `Notes: ${f.notes}`,
    ].filter((x) => x !== false && x !== '' && x != null).join('\n')

    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener')
    setSent(true)
  }

  const field = 'mt-2 w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-800 outline-none transition placeholder:text-slate-500 focus:border-[#0d3f7a] focus:ring-4 focus:ring-[#0d3f7a]/15 sm:text-sm'
  const label = 'block text-sm font-medium text-slate-700'
  const err = (k) => errors[k] && <p id={`${k}-error`} className="mt-1.5 text-sm text-red-700" role="alert">{errors[k]}</p>
  const edge = (k) => (errors[k] ? 'border-red-500' : 'border-slate-300')
  const aria = (k) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-error` : undefined })

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, scale: reduce ? 1 : 0.97 }} animate={{ opacity: 1, scale: 1 }} className="rounded-[1.75rem] bg-white p-8 sm:p-12">
        <h3 className={`${display.className} text-3xl ${NAVY}`}>WhatsApp is open</h3>
        <p className="mt-3 max-w-md leading-relaxed">Press send in WhatsApp to confirm your request. We will reply to confirm availability.</p>
        <div className="mt-8 rounded-2xl bg-[#0d3f7a] p-6 text-white">
          <p className="font-semibold">{f.petName}, {tier.name}</p>
          <p className="mt-1 text-sm text-white/80">{fmtDate(f.checkIn)} to {fmtDate(f.checkOut)}, {days} day{days > 1 ? 's' : ''}</p>
          <p className={`${display.className} mt-4 text-3xl`}>{money(total)}</p>
        </div>
        <button type="button" onClick={() => setSent(false)} className={`${BTN} mt-8 border border-[#0d3f7a] text-[#0d3f7a] hover:bg-[#0d3f7a] hover:text-white`}>
          Edit booking
        </button>
      </motion.div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-[1.75rem] bg-white p-6 sm:p-10">
      {/* pet type */}
      <fieldset>
        <legend className={label}>Pet type</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {[['cat', 'Cat'], ['dog', 'Dog']].map(([k, t]) => (
            <label key={k} className={`cursor-pointer rounded-xl border-2 px-4 py-3 text-center font-semibold transition-colors focus-within:ring-4 focus-within:ring-[#0d3f7a]/15 ${petType === k ? 'border-[#0d3f7a] bg-[#0d3f7a] text-white' : 'border-slate-300 text-slate-700 hover:border-[#0d3f7a]'}`}>
              <input type="radio" name="petType" value={k} checked={petType === k} onChange={() => setPetType(k)} className="sr-only" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_auto]">
        <div>
          <label className={label} htmlFor="tier">Package</label>
          <select id="tier" value={tierId} onChange={(e) => setTierId(e.target.value)} className={`${field} border-slate-300`}>
            {pkg.tiers.map((t) => (
              <option key={t.id} value={t.id}>{t.name}, {money(t.price)} per day</option>
            ))}
          </select>
        </div>
        <div>
          <span className={label}>Number of pets</span>
          <div className="mt-2 flex w-fit items-center overflow-hidden rounded-xl border border-slate-300">
            <button type="button" aria-label="Fewer pets" disabled={pets <= 1} onClick={() => setPets((p) => Math.max(1, p - 1))} className="h-[46px] w-12 text-lg font-semibold text-[#0d3f7a] hover:bg-[#eaf4f8] disabled:text-slate-300 disabled:hover:bg-white">−</button>
            <span className="w-10 text-center font-semibold" aria-live="polite">{pets}</span>
            <button type="button" aria-label="More pets" disabled={pets >= MAX_PETS} onClick={() => setPets((p) => Math.min(MAX_PETS, p + 1))} className="h-[46px] w-12 text-lg font-semibold text-[#0d3f7a] hover:bg-[#eaf4f8] disabled:text-slate-300 disabled:hover:bg-white">+</button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="owner">Your name</label>
          <input id="owner" value={f.owner} onChange={set('owner')} className={`${field} ${edge('owner')}`} autoComplete="name" {...aria('owner')} />
          {err('owner')}
        </div>
        <div>
          <label className={label} htmlFor="phone">Phone / WhatsApp</label>
          <input id="phone" value={f.phone} onChange={set('phone')} inputMode="tel" placeholder="0300 1234567" className={`${field} ${edge('phone')}`} autoComplete="tel" {...aria('phone')} />
          {err('phone')}
        </div>
        <div>
          <label className={label} htmlFor="petName">{pets > 1 ? 'Pet names' : 'Pet’s name'}</label>
          <input id="petName" value={f.petName} onChange={set('petName')} className={`${field} ${edge('petName')}`} {...aria('petName')} />
          {err('petName')}
        </div>
        <div>
          <label className={label} htmlFor="breedAge">Breed and age <span className="font-normal text-slate-500">(optional)</span></label>
          <input id="breedAge" value={f.breedAge} onChange={set('breedAge')} placeholder="Persian, 2 years" className={`${field} border-slate-300`} />
        </div>
        <div>
          <label className={label} htmlFor="checkIn">Check-in</label>
          <input id="checkIn" type="date" min={minDate} value={f.checkIn} onChange={setCheckIn} className={`${field} ${edge('checkIn')}`} {...aria('checkIn')} />
          {err('checkIn')}
        </div>
        <div>
          <label className={label} htmlFor="checkOut">Check-out</label>
          <input id="checkOut" type="date" min={f.checkIn ? addDays(f.checkIn, 1) : minDate} value={f.checkOut} onChange={set('checkOut')} className={`${field} ${edge('checkOut')}`} {...aria('checkOut')} />
          {err('checkOut')}
        </div>
      </div>

      {/* quick stay length */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="mr-1 text-slate-600">Quick pick</span>
        {[1, 3, 7, 14].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => quickStay(n)}
            aria-pressed={days === n}
            className={`rounded-full border px-4 py-2 font-medium transition-colors ${FOCUS} ${days === n ? 'border-[#0d3f7a] bg-[#0d3f7a] text-white' : 'border-slate-300 text-slate-700 hover:border-[#0d3f7a]'}`}
          >
            {n} day{n > 1 ? 's' : ''}
          </button>
        ))}
      </div>

      <fieldset className="mt-7">
        <legend className={label}>Is your pet vaccinated?</legend>
        <div className="mt-2.5 flex gap-8">
          {[['yes', 'Yes'], ['no', 'Not yet']].map(([v, t]) => (
            <label key={v} className="flex cursor-pointer items-center gap-2.5">
              <input type="radio" name="vacc" value={v} checked={f.vaccinated === v} onChange={set('vaccinated')} className="h-4 w-4 accent-[#0d3f7a]" />
              {t}
            </label>
          ))}
        </div>
        {f.vaccinated === 'no' && (
          <p className="mt-3 rounded-xl bg-[#fdf0df] px-4 py-3 text-sm text-[#6b3a06]">Please mention this in the notes below, so our vets can advise you.</p>
        )}
      </fieldset>

      <div className="mt-7">
        <label className={label} htmlFor="notes">Anything we should know? <span className="font-normal text-slate-500">(optional)</span></label>
        <textarea id="notes" rows={3} value={f.notes} onChange={set('notes')} placeholder="Food, medicine, habits, fears…" className={`${field} border-slate-300`} />
      </div>

      {/* live estimate */}
      <AnimatePresence>
        {days > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduce ? 0 : 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 rounded-2xl bg-[#0d3f7a] px-6 py-5 text-white">
              <div className="text-sm leading-relaxed">
                <p className="font-semibold">{tier.name}, {fmtDate(f.checkIn)} to {fmtDate(f.checkOut)}</p>
                <p className="text-white/80">{days} day{days > 1 ? 's' : ''} × {money(tier.price)}{pets > 1 ? ` × ${pets} pets` : ''}</p>
              </div>
              <p className={`${display.className} text-3xl leading-none`}>{money(total)}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button type="submit" className={`${BTN_ORANGE} mt-7 w-full py-4 text-lg`}>
        <WhatsAppIcon className="h-5 w-5" /> Send booking on WhatsApp
      </button>
      <p className="mt-4 text-center text-sm text-slate-600">Your booking is only a request until we confirm it.</p>
    </form>
  )
}