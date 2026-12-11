import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { profile } from '../../data/profile.js'
import GlowButton from './GlowButton.jsx'
import { CheckIcon } from './icons.jsx'

const EASE = [0.16, 1, 0.3, 1]
const DISMISSED_KEY = 'availability-card-dismissed' // timestamp of the last close
const CONTACTED_KEY = 'availability-card-contacted' // set by the contact form after a send
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000
const SHOW_AFTER_MS = 5000
export const PREFILL_EVENT = 'contact:prefill'

// Call after the contact form sends: whoever wrote in never sees the card again.
export function markContacted() {
  try {
    localStorage.setItem(CONTACTED_KEY, '1')
  } catch {}
}

function shouldShow() {
  try {
    if (localStorage.getItem(CONTACTED_KEY)) return false
    const at = Number(localStorage.getItem(DISMISSED_KEY))
    return !at || Date.now() - at > SNOOZE_MS
  } catch {
    return true
  }
}

function snooze() {
  try {
    localStorage.setItem(DISMISSED_KEY, String(Date.now()))
  } catch {}
}

// "Open for consulting & freelance" card. It doesn't block the page: it slides up from the
// bottom-right after a few seconds or once the visitor scrolls past the hero. On phones it's a
// full-width bottom sheet that can be swiped down to close. It steps aside while Contact is in view.
export default function AvailabilityCard() {
  const [open, setOpen] = useState(false)
  const [contactInView, setContactInView] = useState(false)
  const [isPhone, setIsPhone] = useState(false)
  const c = profile.consulting

  // Appear after a delay or past the hero, whichever comes first
  useEffect(() => {
    if (!shouldShow()) return
    let done = false
    const show = () => {
      if (done) return
      done = true
      setOpen(true)
      cleanup()
    }
    const onScroll = () => window.scrollY > window.innerHeight * 0.6 && show()
    const timer = setTimeout(show, SHOW_AFTER_MS)
    window.addEventListener('scroll', onScroll, { passive: true })
    const cleanup = () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
    return cleanup
  }, [])

  // Hide (without snoozing) while the contact section is on screen: it says the same thing
  useEffect(() => {
    const el = document.getElementById('contact')
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setContactInView(entry.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Phone layout: bottom sheet with swipe-to-close
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const update = () => setIsPhone(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const visible = open && !contactInView

  useEffect(() => {
    if (!visible) return
    const onKey = (e) => e.key === 'Escape' && !e.defaultPrevented && dismiss()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible])

  function dismiss() {
    snooze()
    setOpen(false)
  }

  const startConversation = () => {
    window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: { message: c.prefill } }))
    dismiss()
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          key="availability"
          aria-label="Availability for consulting and freelance work"
          initial={{ y: '120%', opacity: 0 }}
          animate={{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: 260, damping: 30 } }}
          exit={{ y: '120%', opacity: 0, transition: { duration: 0.35, ease: [0.5, 0, 0.75, 0] } }}
          drag={isPhone ? 'y' : false}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.05, bottom: 0.9 }}
          onDragEnd={(_, info) => (info.offset.y > 70 || info.velocity.y > 500) && dismiss()}
          className="fixed right-[max(0.75rem,env(safe-area-inset-right))] bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] z-40 touch-pan-x overflow-hidden rounded-2xl border border-line bg-surface/90 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8),0_0_40px_-18px_rgb(198_255_61/0.35)] backdrop-blur-xl sm:right-6 sm:bottom-6 sm:left-auto sm:w-[23rem] sm:touch-auto"
        >
          {/* Lime hairline along the top edge */}
          <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-lime/60 to-transparent" />

          {/* Grab handle on phones */}
          <span aria-hidden="true" className="mx-auto mt-2.5 block h-1 w-10 rounded-full bg-line sm:hidden" />

          <div className="p-5 pt-3 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <p className="kicker mt-2 inline-flex items-center gap-2.5 text-ink sm:mt-1">
                <span className="size-2 animate-[pulse-dot_2.2s_ease-out_infinite] rounded-full bg-lime" />
                {c.kicker}
              </p>
              <button
                type="button"
                onClick={dismiss}
                aria-label="Close"
                className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-line/60 hover:text-ink sm:-mt-2 sm:size-9"
              >
                <svg viewBox="0 0 16 16" fill="none" className="size-4" aria-hidden="true">
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <h2 className="mt-2 font-display text-[1.6rem] leading-[1.08] font-semibold tracking-[-0.02em] sm:mt-3 sm:text-[1.75rem]">
              {c.title} <span className="font-serif font-normal tracking-normal text-lime italic">{c.accent}</span> {c.titleEnd}
            </h2>

            {/* Phones: compact chips. Larger screens: a ticked list. */}
            <ul className="mt-4 flex flex-wrap gap-2 sm:hidden">
              {c.offers.map((o) => (
                <li key={o} className="rounded-full border border-line bg-page/60 px-3 py-1.5 text-[12px] text-ink">
                  {o}
                </li>
              ))}
            </ul>
            <ul className="mt-5 hidden space-y-2.5 sm:block">
              {c.offers.map((o) => (
                <li key={o} className="flex items-start gap-3 text-sm text-ink">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-lime" />
                  {o}
                </li>
              ))}
            </ul>

            <p className="mt-4 font-mono text-[11px] leading-relaxed tracking-wide text-muted">{c.engagements}</p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <GlowButton href="#contact" onClick={startConversation}>
                {c.cta}
              </GlowButton>
              <a
                href={`mailto:${profile.links.email}`}
                onClick={dismiss}
                className="inline-flex min-h-11 items-center text-sm text-muted underline-offset-4 transition-colors hover:text-lime hover:underline"
              >
                Email me
              </a>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
