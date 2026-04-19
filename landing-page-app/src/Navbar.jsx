import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import StarButton from './StarButton'

const NAV_LINKS = [
  { id: 'nl-platform',    label: 'Platform',     href: '#how-it-works'  },
  { id: 'nl-simulate',    label: 'Simulate',     href: '#simulation'    },
  { id: 'nl-intel',       label: 'Intelligence', href: '#intelligence'  },
  { id: 'nl-why',         label: 'Why SYRA',     href: '#why-syra'      },
]

/* Animated link — text slides up on hover (exact reference pattern) */
function NavLink({ id, label, href, onClick }) {
  return (
    <a id={id} href={href} className="fnl-link" onClick={onClick} aria-label={label}>
      <span className="fnl-inner">
        <span className="fnl-t1">{label}</span>
        <span className="fnl-t2">{label}</span>
      </span>
    </a>
  )
}

/* visible prop — controls when the navbar slides in */
export default function Navbar({ visible = false }) {
  const navRef  = useRef(null)
  const [open, setOpen]   = useState(false)
  const [shape, setShape] = useState('pill')
  const timerRef          = useRef(null)
  const animatedIn        = useRef(false)

  /* shape: pill → rect on mobile open */
  useEffect(() => {
    clearTimeout(timerRef.current)
    if (open) {
      setShape('rect')
    } else {
      timerRef.current = setTimeout(() => setShape('pill'), 320)
    }
    return () => clearTimeout(timerRef.current)
  }, [open])

  /* Slide in from top ONCE when visible becomes true */
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return

    if (visible && !animatedIn.current) {
      animatedIn.current = true
      gsap.fromTo(nav,
        { y: -90, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out' }
      )
    }

    if (!visible) {
      gsap.set(nav, { autoAlpha: 0, y: -90 })
    }
  }, [visible])

  const handleLink = (e, href) => {
    e.preventDefault()
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setOpen(false)
  }

  return (
    <header
      ref={navRef}
      className={`fn-nav ${shape === 'rect' ? 'fn-nav--rect' : ''}`}
      id="main-nav"
      role="banner"
      aria-hidden={!visible}
    >
      {/* ── Main row ── */}
      <div className="fn-row">

        {/* Logo */}
        <a href="#" className="fn-logo" aria-label="SYRA home" id="fn-logo">
          <div className="fn-logo-dots" aria-hidden="true">
            <span /><span /><span /><span />
          </div>
        </a>

        {/* Desktop links */}
        <nav className="fn-links" aria-label="Site navigation">
          {NAV_LINKS.map(link => (
            <NavLink
              key={link.id}
              {...link}
              onClick={(e) => handleLink(e, link.href)}
            />
          ))}
        </nav>

        {/* Desktop buttons */}
        <div className="fn-actions">
          <button
            className="fn-btn-ghost"
            id="fn-btn-login"
            onClick={(e) => handleLink(e, '#how-it-works')}
          >
            Learn More
          </button>
          <StarButton
            id="fn-btn-demo"
            href="#final-cta"
            onClick={(e) => handleLink(e, '#final-cta')}
            lightColor="#FAFAFA"
            duration={3}
          >
            Request Demo
          </StarButton>
        </div>

        {/* Mobile burger */}
        <button
          className={`fn-burger ${open ? 'fn-burger--open' : ''}`}
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="fn-mobile"
          id="fn-burger"
        >
          <span /><span />
        </button>

      </div>

      {/* ── Mobile dropdown ── */}
      <div
        id="fn-mobile"
        className={`fn-mobile ${open ? 'fn-mobile--open' : ''}`}
        aria-hidden={!open}
      >
        <nav className="fn-mobile-links">
          {NAV_LINKS.map(link => (
            <a
              key={link.id}
              href={link.href}
              className="fn-mobile-link"
              onClick={(e) => handleLink(e, link.href)}
              tabIndex={open ? 0 : -1}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="fn-mobile-actions">
          <a
            href="#how-it-works"
            className="fn-btn-ghost fn-btn-ghost--w"
            onClick={(e) => handleLink(e, '#how-it-works')}
            tabIndex={open ? 0 : -1}
          >
            Learn More
          </a>
          <StarButton
            href="#final-cta"
            onClick={(e) => handleLink(e, '#final-cta')}
            tabIndex={open ? 0 : -1}
            className="sb-btn--full"
            lightColor="#FAFAFA"
          >
            Request Demo
          </StarButton>
        </div>
      </div>
    </header>
  )
}
