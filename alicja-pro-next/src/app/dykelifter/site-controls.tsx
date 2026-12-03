'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { sections } from './content'
import { TrainArrow, TrainLink } from './train-link'
import styles from './page.module.css'

export function SiteControls() {
  const header = useRef<HTMLElement>(null)
  const drawer = useRef<HTMLDialogElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const unlockScroll = useRef<() => void>(null)
  const floating = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [brandVisible, setBrandVisible] = useState(false)
  const [ctaVisible, setCtaVisible] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const bar = header.current
    const hero = document.getElementById('dyke-lifter')
    const heroLink = document.getElementById('hero-train')
    const contactLink = document.getElementById('contact-train')
    if (!bar || !hero || !heroLink || !contactLink) return
    const page = bar.parentElement
    const destinations = sections.map(([id]) => document.getElementById(id)).reverse()
    let frame = 0

    const update = () => {
      const top = bar.getBoundingClientRect().bottom
      const contact = contactLink.getBoundingClientRect()
      const pastHero = heroLink.getBoundingClientRect().bottom <= top
      const visible = pastHero && (contact.top >= window.innerHeight || contact.bottom <= top)
      setBrandVisible(hero.getBoundingClientRect().bottom <= top)
      setCtaVisible(visible)
      const current = destinations.find((section) => section && section.getBoundingClientRect().top <= top + 2)
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      setActiveSection(atEnd ? sections[sections.length - 1][0] : current?.id ?? '')
      if (!visible) setExpanded(false)
    }

    function scheduleUpdate() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    const observer = new IntersectionObserver(scheduleUpdate)
    const resize = new ResizeObserver(() => {
      page?.style.setProperty('--sticky-height', `${bar.offsetHeight}px`)
      scheduleUpdate()
    })
    observer.observe(contactLink)
    resize.observe(bar)
    resize.observe(hero)
    resize.observe(heroLink)
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    update()

    return () => {
      observer.disconnect()
      resize.disconnect()
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      cancelAnimationFrame(frame)
    }
  }, [])

  function closeDrawer() {
    drawer.current?.close()
    unlockScroll.current?.()
    unlockScroll.current = null
    setDrawerOpen(false)
    menuButton.current?.focus({ preventScroll: true })
  }

  function openDrawer() {
    const panel = drawer.current
    if (!panel || panel.open) return
    const root = document.documentElement
    const position = window.scrollY
    const { overflow, scrollbarGutter } = root.style
    root.style.scrollbarGutter = 'stable'
    root.style.overflow = 'hidden'
    unlockScroll.current = () => {
      root.style.overflow = overflow
      root.style.scrollbarGutter = scrollbarGutter
      if (window.scrollY !== position) window.scrollTo({ top: position, behavior: 'instant' })
    }
    panel.showModal()
    setDrawerOpen(true)
  }

  function navigateFromDrawer(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    closeDrawer()
    setActiveSection(id)
    requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>(`#${id} h2`)
      heading?.setAttribute('tabindex', '-1')
      heading?.focus({ preventScroll: true })
    })
  }

  useEffect(() => {
    const compact = window.matchMedia('(max-width: 64em)')
    function closeOnDesktop() {
      if (compact.matches || !drawer.current?.open) return
      closeDrawer()
      const desktopLink = header.current?.querySelector<HTMLAnchorElement>('nav a')
      desktopLink?.focus({ preventScroll: true })
    }

    compact.addEventListener('change', closeOnDesktop)
    return () => {
      compact.removeEventListener('change', closeOnDesktop)
      unlockScroll.current?.()
    }
  }, [])

  useEffect(() => {
    if (!expanded) return

    function collapseOutside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return
      if (menuButton.current?.contains(event.target) || drawer.current?.open) return
      if (!floating.current?.contains(event.target)) setExpanded(false)
    }

    function collapseOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || drawer.current?.open) return
      setExpanded(false)
      if (floating.current?.contains(document.activeElement)) requestAnimationFrame(() => toggle.current?.focus())
    }

    document.addEventListener('pointerdown', collapseOutside)
    document.addEventListener('keydown', collapseOnEscape)
    return () => {
      document.removeEventListener('pointerdown', collapseOutside)
      document.removeEventListener('keydown', collapseOnEscape)
    }
  }, [expanded])

  return (
    <>
      <header ref={header} className={styles.sticky} data-brand-visible={brandVisible}>
        <div className={`${styles.frame} ${styles.header}`}>
          <a className={styles.wordmark} href="#dykelifter-top" inert={!brandVisible} aria-hidden={!brandVisible}>
            Dyke Lifter
          </a>
          <nav className={styles.desktopNav} aria-label="Sekcje strony">
            <ul>
              {sections.map(([id, label]) => (
                <li key={id}><a href={`#${id}`} aria-current={activeSection === id ? 'location' : undefined}>{label}</a></li>
              ))}
            </ul>
          </nav>
          <button
            ref={menuButton}
            className={styles.menuButton}
            type="button"
            aria-label="Otwórz menu"
            aria-expanded={drawerOpen}
            aria-controls="dykelifter-menu"
            aria-haspopup="dialog"
            onClick={openDrawer}
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
        </div>
      </header>
      <dialog
        ref={drawer}
        id="dykelifter-menu"
        className={styles.drawer}
        aria-label="Menu nawigacji"
        onCancel={(event) => {
          event.preventDefault()
          closeDrawer()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer()
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return
          const first = event.currentTarget.querySelector('button')
          const last = event.currentTarget.querySelector<HTMLAnchorElement>('li:last-child a')
          const from = event.shiftKey ? first : last
          const to = event.shiftKey ? last : first
          if (document.activeElement === from && to) {
            event.preventDefault()
            to.focus()
          }
        }}
      >
        <div className={styles.drawerContent}>
          <button type="button" className={styles.closeButton} aria-label="Zamknij menu" onClick={closeDrawer}>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m5 5 14 14M19 5 5 19" />
            </svg>
          </button>
          <nav aria-label="Sekcje strony">
            <ul>
              {sections.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={activeSection === id ? 'location' : undefined} onClick={(event) => navigateFromDrawer(event, id)}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
      <div
        className={styles.floating}
        inert={!ctaVisible || drawerOpen}
        aria-hidden={!ctaVisible || drawerOpen}
        data-visible={ctaVisible && !drawerOpen}
        data-menu-open={drawerOpen}
      >
        <TrainLink className={`${styles.compactCta} ${styles.floatingDesktop}`} />
        <div ref={floating} className={styles.floatingMobile} data-expanded={expanded}>
          <button
            type="button"
            ref={toggle}
            className={styles.floatingToggle}
            aria-label='Pokaż przycisk „trenuj ze mną”'
            inert={expanded}
            aria-expanded={expanded}
            aria-controls="floating-train"
            onClick={() => {
              setExpanded(true)
              requestAnimationFrame(() => document.getElementById('floating-train')?.querySelector('a')?.focus({ preventScroll: true }))
            }}
          >
            <TrainArrow />
          </button>
          <div id="floating-train" className={styles.floatingReveal} inert={!expanded} aria-hidden={!expanded}>
            <TrainLink className={styles.compactCta} />
          </div>
        </div>
      </div>
    </>
  )
}
