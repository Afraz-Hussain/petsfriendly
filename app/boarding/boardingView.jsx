'use client'
// app/boarding/boardingView.jsx
import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Poppins, Fraunces } from 'next/font/google'
import { PACKAGES } from './Packages'  // ✅ sahi
import { FAQS, AREAS } from './boardingData'

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] })
const display = Fraunces({ subsets: ['latin'], weight: ['600', '700', '800'] }) // headings

// ---- Edit these ----
const WHATSAPP = '923014288772' // country code + number, no + or spaces
const PHONE_LABEL = '0301-4288772'
const MIN_NOTICE_DAYS = 2 // bookings need 48 hours notice
const MAX_PETS = 5
const HERO_IMG =
  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1800&q=80'
const SERVICES_IMG =
  'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1800&q=80'
const CTA_IMG =
  'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1600&q=80'

const HERO_CAT = HERO_IMG
const HERO_DOG = PACKAGES.dog?.image || SERVICES_IMG // dog photo from your packages data
const AVATARS = [HERO_CAT, HERO_DOG, PACKAGES.cat?.image, SERVICES_IMG].filter(Boolean)

const WHY = [
  { icon: '🏠', title: 'Clean & cosy', text: 'Separate, sanitised spaces for dogs and for cats.' },
  { icon: '🩺', title: 'Vet-led care', text: 'Run by the PetsFriendly veterinary team, so health comes first.' },
  { icon: '📸', title: 'Photo updates', text: 'Photos on WhatsApp so you always know your pet is happy.' },
]

const SERVICES = [
  { icon: '☀️', tone: 'bg-amber-100', title: 'Day Boarding', text: 'Need someone to watch your pet while you are at work or running errands? Drop them off in the morning and pick them up in the evening. They will be fed, walked, and looked after.' },
  { icon: '🌙', tone: 'bg-sky-100', title: 'Overnight Stays', text: 'Your pet sleeps in a clean, secure space with fresh bedding and water available at all times. We check on them regularly through the night to make sure they are comfortable.' },
  { icon: '🗓️', tone: 'bg-emerald-100', badge: 'Reduced rates', title: 'Long-Term Boarding', text: 'Travelling for a week or longer? No problem. We offer extended stays at reduced rates. Your pet gets a routine of meals, exercise, and companionship while you are gone.' },
  { icon: '🎾', tone: 'bg-orange-100', title: 'Exercise & Play Time', text: 'Sitting in a kennel all day is no fun. We take your pet out for walks and play sessions so they get the exercise and stimulation they need to stay happy during their stay.' },
  { icon: '🩺', tone: 'bg-rose-100', badge: 'Vet checked', title: 'Medical Boarding', text: 'If your pet is recovering from surgery or needs daily medication, our medical boarding is perfect. A vet checks on them regularly and all medications are given on time.' },
  { icon: '🥣', tone: 'bg-violet-100', title: 'Special Diet Accommodation', text: 'If your pet is on a special diet or has food allergies, just let us know. We follow your feeding instructions exactly and can use the food you bring from home.' },
]

const STEPS = [
  { icon: '🐾', title: 'Pick a package', text: 'Choose dog or cat, then the tier that suits your pet.' },
  { icon: '📅', title: 'Choose your dates', text: 'See your total instantly. Book at least 48 hours ahead.' },
  { icon: '💬', title: 'Send on WhatsApp', text: 'Your booking opens ready to send. We confirm the same day.' },
]

const BRING = [
  { icon: '🍖', text: 'Their food (if your package does not include it)' },
  { icon: '💊', text: 'Any medicines, with instructions' },
  { icon: '🧸', text: 'A familiar blanket or toy' },
  { icon: '📄', text: 'Vaccination records' },
]

const NAVY = 'text-[#0d3f7a]'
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

/* ---------- small pieces ---------- */
function Tick({ on }) {
  return on ? (
    <svg viewBox="0 0 20 20" className="h-5 w-5 flex-none text-emerald-500" aria-label="Included">
      <circle cx="10" cy="10" r="10" fill="currentColor" />
      <path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 20 20" className="h-5 w-5 flex-none text-slate-300" aria-label="Not included">
      <path d="M5 10h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function Paw({ className = '' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" fill="currentColor">
      <ellipse cx="32" cy="42" rx="14" ry="11" />
      <ellipse cx="12" cy="28" rx="6" ry="8" />
      <ellipse cx="25" cy="16" rx="6" ry="8.5" />
      <ellipse cx="39" cy="16" rx="6" ry="8.5" />
      <ellipse cx="52" cy="28" rx="6" ry="8" />
    </svg>
  )
}

function WhatsAppIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.96L2 22l5.2-1.5A9.9 9.9 0 1 0 12.04 2zm5.8 14.1c-.25.7-1.45 1.33-2 1.4-.52.08-1.17.1-1.9-.12a14.5 14.5 0 0 1-1.72-.64c-3.03-1.3-5-4.35-5.15-4.55-.15-.2-1.23-1.63-1.23-3.1s.78-2.2 1.05-2.5c.28-.3.6-.37.8-.37h.58c.18 0 .43-.07.67.52.25.6.85 2.08.92 2.23.08.15.12.33.02.52-.1.2-.15.32-.3.5-.15.17-.32.38-.45.51-.15.15-.3.3-.13.6.18.3.78 1.28 1.67 2.07 1.15 1.02 2.1 1.33 2.4 1.48.3.15.47.12.65-.07.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.28.1 1.75.83 2.05.98.3.15.5.22.57.35.08.12.08.72-.17 1.42z" />
    </svg>
  )
}

function Reveal({ children, delay = 0, className = '' }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay: reduce ? 0 : delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

function SectionTitle({ title, sub, light = false }) {
  return (
    <Reveal className="text-center">
      <h2 className={`${display.className} text-3xl font-bold tracking-tight sm:text-5xl ${light ? 'text-white drop-shadow-md' : NAVY}`}>{title}</h2>
      <span className="mx-auto mt-4 block h-1 w-16 rounded-full bg-[#f08a24]" aria-hidden="true" />
      {sub && <p className={`mx-auto mt-4 max-w-xl ${light ? 'text-white/90 drop-shadow' : 'text-slate-600'}`}>{sub}</p>}
    </Reveal>
  )
}

function FloatingWhatsApp({ reduce }) {
  return (
    <a
      href={`https://wa.me/${WHATSAPP}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-xl shadow-emerald-900/30 transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d3f7a]"
    >
      {!reduce && <span className="absolute inset-0 animate-ping rounded-full bg-[#25d366] opacity-30" />}
      <WhatsAppIcon className="relative h-7 w-7" />
    </a>
  )
}

/* ---------- main ---------- */
export default function BoardingView() {
  const reduce = useReducedMotion()
  const [petType, setPetType] = useState('cat')
  const [tierId, setTierId] = useState('cat-premium')

  const pkg = PACKAGES[petType]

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
    <main id="top" className={`${poppins.className} overflow-x-hidden bg-white text-slate-700`}>
      {/* HERO */}
      <section className="relative isolate flex min-h-[84vh] items-center">
        {/* cat on the left, dog on the right, blended in the middle */}
        <img src={HERO_CAT} alt="Cat at PetsFriendly boarding in Lahore" className="absolute inset-y-0 left-0 -z-20 h-full w-full object-cover md:w-[65%]" fetchPriority="high" />
        <img
          src={HERO_DOG}
          alt="Dog at PetsFriendly boarding in Lahore"
          className="absolute inset-y-0 right-0 -z-20 hidden h-full w-[65%] object-cover md:block"
          style={{ WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 40%)', maskImage: 'linear-gradient(to right, transparent 0%, #000 40%)' }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#07274d]/92 via-[#07274d]/65 to-[#07274d]/10" />

        {[
          'left-[8%] top-[18%] h-10 w-10',
          'left-[44%] top-[10%] h-8 w-8',
          'right-[10%] top-[26%] h-12 w-12',
          'right-[22%] bottom-[14%] h-9 w-9',
        ].map((pos, i) => (
          <motion.span
            key={i}
            className={`absolute -z-10 text-[#f08a24]/40 ${pos}`}
            animate={reduce ? undefined : { y: [0, -16, 0], rotate: [0, 12, 0] }}
            transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 }}
          >
            <Paw className="h-full w-full" />
          </motion.span>
        ))}

        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 py-20 lg:grid-cols-[1.4fr_1fr]">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.12 } } }}
          >
            {[
              <span key="a" className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-xs font-medium text-white backdrop-blur">
                🐾 Pet boarding in Lahore · Near Bahria Town
              </span>,
              <h1 key="b" className={`${display.className} mt-5 max-w-2xl text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl`}>
                Safe <span className="text-[#f08a24]">dog</span> and <span className="text-[#f08a24]">cat</span> boarding in Lahore
              </h1>,
              <p key="c" className="mt-5 max-w-xl text-lg text-white/85">
                Cat boarding and dog boarding for Bahria Town, Jubilee Town, Tricon Village and all of Lahore. Pick a package and book on WhatsApp in about a minute.
              </p>,
              <div key="d" className="mt-8 flex flex-wrap gap-3">
                <a href="#packages" className="rounded-full bg-[#f08a24] px-7 py-3 font-semibold text-white shadow-lg shadow-orange-900/30 transition hover:bg-[#d9771a]">
                  See packages
                </a>
                <a href="#book" className="rounded-full border border-white/60 px-7 py-3 font-semibold text-white transition hover:bg-white/10">
                  Book now
                </a>
              </div>,
              <div key="e0" className="mt-8 flex items-center gap-4">
                <div className="flex">
                  {AVATARS.map((src, i) => (
                    <img key={i} src={src} alt="" loading="lazy" className="-ml-3 h-12 w-12 rounded-full border-2 border-white bg-slate-200 object-cover shadow-md first:ml-0" />
                  ))}
                </div>
                <p className="text-sm font-medium text-white">🐱 Cats and 🐶 dogs<br className="sm:hidden" /> <span className="text-white/75">are both welcome</span></p>
              </div>,
              <ul key="e" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
                {['Vet-led care', 'Dogs & cats kept apart', 'Photo updates on WhatsApp'].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-xs text-white">✓</span>
                    {t}
                  </li>
                ))}
              </ul>,
            ].map((el, i) => (
              <motion.div key={i} variants={{ hidden: { opacity: 0, y: reduce ? 0 : 24 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.6, ease: 'easeOut' }}>
                {el}
              </motion.div>
            ))}
          </motion.div>

          {/* price card */}
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: reduce ? 0 : 0.5, ease: 'easeOut' }}
            className="hidden rounded-3xl bg-white/95 p-7 shadow-2xl backdrop-blur lg:block"
          >
            <p className="text-sm font-medium text-slate-500">Boarding from</p>
            <p className={`mt-1 text-5xl font-extrabold ${NAVY}`}>{money(MIN_PRICE)}</p>
            <p className="text-sm text-slate-500">per pet, per day</p>
            <div className="my-5 h-px bg-slate-100" />
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3"><span className="text-lg">⏱️</span> Book 48 hours ahead</li>
              <li className="flex items-center gap-3"><span className="text-lg">💬</span> Confirmed the same day</li>
              <li className="flex items-center gap-3"><span className="text-lg">🐶🐱</span> Separate areas for each</li>
            </ul>
            <a href="#book" className="mt-6 block rounded-full bg-[#0d3f7a] px-6 py-3 text-center font-semibold text-white transition hover:bg-[#0a3166]">
              Get my total
            </a>
          </motion.div>
        </div>
      </section>

      {/* WHY */}
      <section className="relative isolate overflow-hidden bg-white px-5 py-24">
        <Paw className="absolute -right-10 -top-10 -z-10 h-72 w-72 rotate-12 text-[#0d3f7a]/[0.05]" />
        <Paw className="absolute -bottom-12 -left-8 -z-10 h-56 w-56 -rotate-12 text-[#f08a24]/10" />
        <div className="mx-auto max-w-6xl">
          <SectionTitle title="Care your pet deserves" sub="Your pet is family to us. Here is what every stay includes." />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.1}>
                <motion.div
                  whileHover={reduce ? undefined : { y: -8 }}
                  className="group relative h-full overflow-hidden rounded-[2rem] border border-slate-100 bg-[#f2fbfb] p-8 shadow-sm transition-all hover:border-[#f08a24]/60 hover:bg-white hover:shadow-xl hover:shadow-orange-100"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f08a24] to-[#f5b04c] text-3xl shadow-lg shadow-orange-900/30 transition-transform duration-300 group-hover:rotate-6">
                    {w.icon}
                  </span>
                  <h3 className={`${display.className} mt-6 text-2xl font-semibold ${NAVY}`}>{w.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{w.text}</p>
                  <span className="absolute bottom-0 left-0 h-1 w-0 bg-[#f08a24] transition-all duration-500 group-hover:w-full" />
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section
        id="services"
        className="relative isolate scroll-mt-16 overflow-hidden bg-cover bg-center px-5 py-24 md:bg-fixed"
        style={{ backgroundImage: `url(${SERVICES_IMG})` }}
      >
        {/* light blue to orange layer, keep opacity low so the photo stays visible */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#0d3f7a]/60 via-[#0d3f7a]/35 to-[#f08a24]/45" />
        <div className="mx-auto max-w-6xl">
          <SectionTitle light title="Our Boarding Services" sub="Whether it is a day or a month, your pet stays comfortable, fed, and cared for by our trained staff." />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => (
              <Reveal key={s.title} delay={(i % 3) * 0.1}>
                <motion.article
                  whileHover={reduce ? undefined : { y: -6 }}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white/95 p-7 shadow-lg shadow-black/10 ring-1 ring-white/60 backdrop-blur transition-shadow hover:shadow-2xl hover:ring-[#f08a24]/60"
                >
                  <Paw className="absolute -bottom-6 -right-6 h-28 w-28 rotate-12 text-slate-100 transition-colors group-hover:text-[#f08a24]/15" />
                  <div className="relative flex items-start justify-between gap-3">
                    <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${s.tone}`}>{s.icon}</span>
                    {s.badge && <span className="rounded-full bg-[#0d3f7a] px-3 py-1 text-xs font-semibold text-white">{s.badge}</span>}
                  </div>
                  <h3 className={`${display.className} relative mt-5 text-xl font-semibold ${NAVY}`}>{s.title}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
                </motion.article>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl bg-white/95 p-6 shadow-lg shadow-black/10 backdrop-blur sm:flex-row sm:px-8">
            <p className={`${display.className} text-lg font-semibold ${NAVY}`}>Not sure which service fits your pet? Ask us, it takes a minute.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="#packages" className="rounded-full bg-[#0d3f7a] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0a3166]">See packages</a>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-95">
                <WhatsAppIcon className="h-4 w-4" /> Ask on WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PACKAGES */}
      <section id="packages" className="scroll-mt-16 bg-white px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <SectionTitle title="Cat & dog boarding packages in Lahore" sub="Prices are per pet, per day. Bookings need to be made 48 hours in advance." />

          {/* tabs */}
          <div className="mx-auto mt-8 flex w-fit rounded-full bg-slate-100 p-1.5" role="tablist" aria-label="Pet type">
            {Object.entries(PACKAGES).map(([key, p]) => (
              <button
                key={key}
                role="tab"
                aria-selected={petType === key}
                onClick={() => switchPet(key)}
                className="relative rounded-full px-8 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0d3f7a]"
              >
                {petType === key && (
                  <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-[#0d3f7a]" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                )}
                <span className={`relative ${petType === key ? 'text-white' : 'text-slate-600'}`}>
                  {key === 'cat' ? '🐱' : '🐶'} {p.label}
                </span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={petType}
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -10 }}
              transition={{ duration: 0.3 }}
              className="mt-12"
            >
              <div className="grid items-stretch gap-6 lg:grid-cols-3">
                {pkg.tiers.map((t, ti) => {
                  const selected = tierId === t.id
                  return (
                    <div
                      key={t.id}
                      className={`relative flex flex-col overflow-hidden rounded-3xl bg-white p-7 ring-2 transition duration-300 ${
                        selected ? 'shadow-xl shadow-orange-100 ring-[#f08a24] lg:-translate-y-2' : 'shadow-sm ring-slate-100 hover:-translate-y-1 hover:shadow-lg'
                      }`}
                    >
                      <span className={`absolute inset-x-0 top-0 h-1.5 ${t.popular ? 'bg-[#f08a24]' : 'bg-[#0d3f7a]/80'}`} />
                      <div className="mt-2 flex items-start justify-between gap-2">
                        <h3 className={`text-2xl font-bold ${NAVY}`}>{t.name}</h3>
                        {t.popular && <span className="rounded-full bg-[#f08a24] px-3 py-1 text-xs font-semibold text-white">Most booked</span>}
                      </div>
                      <p className="mt-1 text-sm text-slate-500">{t.blurb}</p>
                      <p className="mt-5">
                        <span className={`text-4xl font-bold ${NAVY}`}>{money(t.price)}</span>
                        <span className="text-sm text-slate-500"> / day</span>
                      </p>

                      <ul className="mt-6 flex-1 space-y-3 text-sm">
                        {pkg.features.map(([label, vals]) => {
                          const v = vals[ti]
                          return (
                            <li key={label} className={`flex items-start gap-3 ${v === false ? 'text-slate-400' : ''}`}>
                              <Tick on={v !== false} />
                              <span>
                                {label}
                                {typeof v === 'string' && <strong className={`ml-1 font-semibold ${NAVY}`}>({v})</strong>}
                              </span>
                            </li>
                          )
                        })}
                      </ul>

                      <button
                        onClick={() => choose(t.id)}
                        aria-pressed={selected}
                        className={`mt-8 rounded-full px-6 py-3 font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d3f7a] ${
                          t.popular ? 'bg-[#f08a24] text-white hover:bg-[#d9771a]' : 'bg-[#0d3f7a] text-white hover:bg-[#0a3166]'
                        }`}
                      >
                        {selected ? `✓ ${t.name} selected · Book it` : `Choose ${t.name}`}
                      </button>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="scroll-mt-16 bg-[#f2fbfb] px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <SectionTitle title="Booking in three steps" sub="No account and no waiting on hold." />
          <div className="relative mt-14 grid gap-8 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-8 hidden border-t-2 border-dashed border-[#f08a24]/40 md:block" aria-hidden="true" />
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.12} className="relative text-center">
                <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-md ring-4 ring-[#f2fbfb]">{s.icon}</span>
                <h3 className={`mt-5 text-lg font-semibold ${NAVY}`}>{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed">{s.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* BOOKING FORM */}
      <section id="book" className="scroll-mt-16 bg-white px-5 py-20">
        <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div className="lg:sticky lg:top-24">
            <h2 className={`${display.className} text-3xl font-bold sm:text-5xl ${NAVY}`}>Book your pet’s stay</h2>
            <p className="mt-4 max-w-md">Fill in the form and we will open WhatsApp with your booking ready to send. We confirm the same day.</p>

            <div className="mt-6">
              <p className={`text-sm font-semibold ${NAVY}`}>Pack for the stay</p>
              <ul className="mt-3 grid max-w-md gap-2.5 text-sm">
                {BRING.map((b) => (
                  <li key={b.text} className="flex items-center gap-3 rounded-xl bg-[#f2fbfb] px-4 py-2.5">
                    <span className="text-lg">{b.icon}</span>
                    {b.text}
                  </li>
                ))}
              </ul>
            </div>

            <AnimatePresence mode="wait">
              <motion.img
                key={petType}
                src={pkg.image}
                alt={petType === 'cat' ? 'Cat enjoying boarding in Lahore' : 'Dog enjoying boarding in Lahore'}
                loading="lazy"
                initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-8 hidden aspect-[16/9] w-full max-w-md rounded-[2rem] bg-slate-200 object-cover shadow-xl xl:block"
              />
            </AnimatePresence>
          </div>
          <BookingForm petType={petType} setPetType={switchPet} tierId={tierId} setTierId={setTierId} reduce={reduce} />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-16 bg-[#f2fbfb] px-5 py-20">
        <div className="mx-auto max-w-3xl">
          <SectionTitle title="Questions pet parents ask" />
          <div className="mt-10 space-y-3">
            {FAQS.map(([q, a]) => (
              <details key={q} className="group rounded-2xl bg-white px-6 py-1 shadow-sm ring-1 ring-slate-100 open:ring-[#f08a24]/50">
                <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold ${NAVY}`}>
                  {q}
                  <span className="text-2xl leading-none text-[#f08a24] transition group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 text-sm leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* AREAS */}
      <section id="areas" className="scroll-mt-16 bg-white px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <SectionTitle title="Pet boarding across Lahore" sub="Cat boarding and dog boarding for Bahria Town, Jubilee Town, Tricon Village and nearby areas." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {AREAS.map((a, i) => (
              <Reveal key={a.name} delay={i * 0.08}>
                <div className="h-full rounded-3xl bg-[#f2fbfb] p-6 ring-1 ring-slate-100 transition hover:bg-white hover:shadow-lg hover:ring-[#f08a24]/40">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f08a24]/15 text-xl">📍</span>
                  <h3 className={`${display.className} mt-4 text-lg font-semibold ${NAVY}`}>{a.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{a.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 text-center">
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-7 py-3 text-sm font-semibold text-white transition hover:brightness-95">
              <WhatsAppIcon className="h-4 w-4" /> Ask for directions on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="bg-cover bg-center px-5 py-24 text-center text-white"
        style={{ backgroundImage: `linear-gradient(rgba(7,39,77,.78), rgba(7,39,77,.78)), url(${CTA_IMG})` }}
      >
        <Reveal>
          <h2 className={`${display.className} text-3xl font-bold sm:text-5xl`}>Going away? Your pet is in good hands.</h2>
          <p className="mx-auto mt-3 max-w-lg text-white/85">Message us to check available dates.</p>
          <a
            href={`https://wa.me/${WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#f08a24] px-8 py-3 font-semibold shadow-lg transition hover:bg-[#d9771a]"
          >
            <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp · {PHONE_LABEL}
          </a>
        </Reveal>
      </section>

      <footer className="bg-[#1a5fa8] px-5 py-6 text-center text-sm text-white/70">
        <strong className="text-white">PetsFriendly</strong> · Dog &amp; cat boarding · Near Bahria Town, Lahore, Pakistan
      </footer>

      <FloatingWhatsApp reduce={reduce} />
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

  const field = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#f08a24] focus:ring-4 focus:ring-orange-100'
  const label = 'block text-sm font-medium text-slate-700'
  const err = (k) => errors[k] && <p className="mt-1 text-xs text-red-600" role="alert">{errors[k]}</p>
  const bad = (k) => (errors[k] ? 'border-red-300' : '')

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, scale: reduce ? 1 : 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-[2rem] bg-white p-10 text-center shadow-xl ring-1 ring-slate-100">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.15 }} className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">✅</motion.div>
        <h3 className={`mt-5 text-2xl font-bold ${NAVY}`}>WhatsApp is open</h3>
        <p className="mt-2 text-sm">Press send in WhatsApp to confirm your request. We will reply to confirm availability.</p>
        <div className="mx-auto mt-6 max-w-xs rounded-2xl bg-[#f2fbfb] p-4 text-left text-sm">
          <p><strong className={NAVY}>{f.petName}</strong> · {tier.name}</p>
          <p className="mt-1 text-slate-500">{fmtDate(f.checkIn)} to {fmtDate(f.checkOut)} · {days} day{days > 1 ? 's' : ''}</p>
          <p className={`mt-2 text-lg font-bold ${NAVY}`}>{money(total)}</p>
        </div>
        <button onClick={() => setSent(false)} className="mt-6 rounded-full border border-[#0d3f7a] px-6 py-2.5 text-sm font-semibold text-[#0d3f7a] hover:bg-[#0d3f7a] hover:text-white">
          Edit booking
        </button>
      </motion.div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-[2rem] bg-white p-6 shadow-xl ring-1 ring-slate-100 sm:p-9">
      {/* pet type */}
      <fieldset>
        <legend className={label}>Pet type</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-3">
          {[['cat', '🐱 Cat'], ['dog', '🐶 Dog']].map(([k, t]) => (
            <label key={k} className={`cursor-pointer rounded-xl border-2 px-4 py-3 text-center text-sm font-semibold transition focus-within:ring-4 focus-within:ring-orange-100 ${petType === k ? 'border-[#f08a24] bg-orange-50 text-[#0d3f7a]' : 'border-slate-200'}`}>
              <input type="radio" name="petType" value={k} checked={petType === k} onChange={() => setPetType(k)} className="sr-only" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_auto]">
        <div>
          <label className={label} htmlFor="tier">Package</label>
          <select id="tier" value={tierId} onChange={(e) => setTierId(e.target.value)} className={field}>
            {pkg.tiers.map((t) => (
              <option key={t.id} value={t.id}>{t.name} · {money(t.price)} per day</option>
            ))}
          </select>
        </div>
        <div>
          <span className={label}>Number of pets</span>
          <div className="mt-1.5 flex items-center overflow-hidden rounded-xl border border-slate-200">
            <button type="button" aria-label="Fewer pets" disabled={pets <= 1} onClick={() => setPets((p) => Math.max(1, p - 1))} className="h-[46px] w-11 text-lg font-semibold text-[#0d3f7a] hover:bg-slate-50 disabled:text-slate-300">−</button>
            <span className="w-10 text-center text-sm font-semibold" aria-live="polite">{pets}</span>
            <button type="button" aria-label="More pets" disabled={pets >= MAX_PETS} onClick={() => setPets((p) => Math.min(MAX_PETS, p + 1))} className="h-[46px] w-11 text-lg font-semibold text-[#0d3f7a] hover:bg-slate-50 disabled:text-slate-300">+</button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="owner">Your name</label>
          <input id="owner" value={f.owner} onChange={set('owner')} className={`${field} ${bad('owner')}`} autoComplete="name" />
          {err('owner')}
        </div>
        <div>
          <label className={label} htmlFor="phone">Phone / WhatsApp</label>
          <input id="phone" value={f.phone} onChange={set('phone')} inputMode="tel" placeholder="0300 1234567" className={`${field} ${bad('phone')}`} autoComplete="tel" />
          {err('phone')}
        </div>
        <div>
          <label className={label} htmlFor="petName">{pets > 1 ? 'Pet names' : 'Pet’s name'}</label>
          <input id="petName" value={f.petName} onChange={set('petName')} className={`${field} ${bad('petName')}`} />
          {err('petName')}
        </div>
        <div>
          <label className={label} htmlFor="breedAge">Breed and age <span className="text-slate-400">(optional)</span></label>
          <input id="breedAge" value={f.breedAge} onChange={set('breedAge')} placeholder="Persian, 2 years" className={field} />
        </div>
        <div>
          <label className={label} htmlFor="checkIn">Check-in</label>
          <input id="checkIn" type="date" min={minDate} value={f.checkIn} onChange={setCheckIn} className={`${field} ${bad('checkIn')}`} />
          {err('checkIn')}
        </div>
        <div>
          <label className={label} htmlFor="checkOut">Check-out</label>
          <input id="checkOut" type="date" min={f.checkIn ? addDays(f.checkIn, 1) : minDate} value={f.checkOut} onChange={set('checkOut')} className={`${field} ${bad('checkOut')}`} />
          {err('checkOut')}
        </div>
      </div>

      {/* quick stay length */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500">Quick pick:</span>
        {[1, 3, 7, 14].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => quickStay(n)}
            className={`rounded-full border px-3.5 py-1.5 font-semibold transition hover:border-[#f08a24] hover:text-[#0d3f7a] ${days === n ? 'border-[#f08a24] bg-orange-50 text-[#0d3f7a]' : 'border-slate-200 text-slate-600'}`}
          >
            {n} day{n > 1 ? 's' : ''}
          </button>
        ))}
      </div>

      <fieldset className="mt-5">
        <legend className={label}>Is your pet vaccinated?</legend>
        <div className="mt-1.5 flex gap-6 text-sm">
          {[['yes', 'Yes'], ['no', 'Not yet']].map(([v, t]) => (
            <label key={v} className="flex cursor-pointer items-center gap-2">
              <input type="radio" name="vacc" value={v} checked={f.vaccinated === v} onChange={set('vaccinated')} className="h-4 w-4 accent-[#f08a24]" />
              {t}
            </label>
          ))}
        </div>
        {f.vaccinated === 'no' && (
          <p className="mt-2 rounded-xl bg-amber-50 px-4 py-2.5 text-xs text-amber-800">Please mention this in the notes below, so our vets can advise you.</p>
        )}
      </fieldset>

      <div className="mt-5">
        <label className={label} htmlFor="notes">Anything we should know? <span className="text-slate-400">(optional)</span></label>
        <textarea id="notes" rows={3} value={f.notes} onChange={set('notes')} placeholder="Food, medicine, habits, fears…" className={field} />
      </div>

      {/* live estimate */}
      <AnimatePresence>
        {days > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-5 rounded-2xl bg-[#0d3f7a] px-5 py-4 text-white">
              <div className="flex items-center justify-between text-sm text-white/80">
                <span>{tier.name} · {fmtDate(f.checkIn)} to {fmtDate(f.checkOut)}</span>
              </div>
              <div className="mt-1 flex items-end justify-between">
                <span className="text-sm">{days} day{days > 1 ? 's' : ''} × {money(tier.price)}{pets > 1 ? ` × ${pets} pets` : ''}</span>
                <span className="text-2xl font-bold">{money(total)}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="submit"
        whileHover={reduce ? undefined : { scale: 1.02 }}
        whileTap={reduce ? undefined : { scale: 0.98 }}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#f08a24] px-6 py-3.5 font-semibold text-white shadow-lg shadow-orange-200 hover:bg-[#d9771a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d3f7a]"
      >
        <WhatsAppIcon className="h-5 w-5" /> Send booking on WhatsApp
      </motion.button>
      <p className="mt-3 text-center text-xs text-slate-400">Your booking is only a request until we confirm it.</p>
    </form>
  )
}