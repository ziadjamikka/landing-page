import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin)

/* ════════════════════════════════════════════════════════════
   WHY SYRA — Section 9: "Beyond Traditional Systems"

   Code Reference techniques applied:
   1. smooth-text-fill-gsap-scrolltrigger:
      chars color white→accent scrub on scroll
   2. svg-follow-scroll (adapted):
      SVG curved path draws itself as scroll progresses
      using strokeDashoffset simulation
   3. parallax-scrolling-text (adapted):
      Velocity-based skew marquee with GSAP + ScrollVelocity
   4. flip-for-gsap:
      Differentiator cards cycle layouts (grid→columns→highlight)
   5. gsap-101complex-timeline:
      stagger + scale + rotate for edge cards
   6. SVG flairs integrated in section headline
      (same technique as IntelligenceSection)
════════════════════════════════════════════════════════════ */

/* ── Edge cards data ── */
const EDGES = [
  {
    id: 'e1', num: '01',
    title: 'Fully AI-Native',
    sub: 'Not AI-assisted — built from the ground up',
    icon: '◬', color: '#a855f7',
  },
  {
    id: 'e2', num: '02',
    title: 'Computer Vision',
    sub: 'Objective measurement, zero human error',
    icon: '◈', color: '#22d3ee',
  },
  {
    id: 'e3', num: '03',
    title: 'Simulation-Based',
    sub: 'Real scenarios, not surveys or self-reports',
    icon: '⬡', color: '#4ade80',
  },
  {
    id: 'e4', num: '04',
    title: 'Continuous Model',
    sub: 'Live readiness, not periodic snapshots',
    icon: '◉', color: '#f97316',
  },
  {
    id: 'e5', num: '05',
    title: 'Global Ready',
    sub: 'EU GDPR + Africa regulatory compliant',
    icon: '◎', color: '#FAF005',
  },
  {
    id: 'e6', num: '06',
    title: 'Scales Infinitely',
    sub: 'From 10 to 10,000+ personnel — same accuracy',
    icon: '✦', color: '#FEC5FB',
  },
]

/* ── Drift text for skew marquee (from parallax-scrolling-text ref) ── */
const DRIFT_TEXT = 'AI-Native · Computer Vision · Simulation-Based · Continuous Model · Global Deploy · Infinite Scale · Beyond Traditional · '

/* ── Char splitter (text-fill effect from code reference) ── */
function CharSplit({ text, className = '' }) {
  return (
    <span className={`ws-char-wrap ${className}`} aria-hidden="true">
      {text.split('').map((ch, i) => (
        <span key={i} className="ws-char"
          style={{ display: 'inline-block' }}>
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  )
}

/* ── Flair SVGs ── */
const FlairStar = () => (
  <div className="ws-flair ws-flair--star" aria-hidden="true">
    <svg viewBox="0 0 40 40" fill="none">
      <polygon
        points="20,2 24,15 37,15 27,23 31,37 20,29 9,37 13,23 3,15 16,15"
        fill="#FF8709" opacity="0.9"
      />
    </svg>
  </div>
)
const FlairBolt = () => (
  <div className="ws-flair ws-flair--bolt" aria-hidden="true">
    <svg viewBox="0 0 24 40" fill="none">
      <path d="M16,2 L8,20 L14,20 L8,38 L22,16 L16,16 Z"
        fill="#0AE448" opacity="0.9" />
    </svg>
  </div>
)
const FlairDiamond = () => (
  <div className="ws-flair ws-flair--diamond" aria-hidden="true">
    <svg viewBox="0 0 40 40" fill="none">
      <rect x="6" y="6" width="28" height="28" rx="4"
        fill="#FAF005" transform="rotate(45 20 20)" opacity="0.9" />
    </svg>
  </div>
)
const FlairPill = ({ color = '#22d3ee', label = 'AI' }) => (
  <div className="ws-flair ws-flair--pill"
    style={{ '--ws-pill': color }} aria-hidden="true">
    <span>{label}</span>
  </div>
)

export default function WhySyraSection() {
  const sectionRef = useRef(null)
  const driftRef = useRef(null)
  const pathSvgRef = useRef(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {

      /* ══════════════════════════════════════════
         1. HEADLINE — char-by-char color fill scrub
            (smooth-text-fill reference pattern:
             chars color: dimmed → bright on scroll)
      ══════════════════════════════════════════ */
      const chars = gsap.utils.toArray('.ws-char')
      gsap.set(chars, { color: 'rgba(240,232,213,0.12)' })

      gsap.to(chars, {
        color: '#f0e8d5',
        stagger: { each: 0.06, from: 'start' },
        ease: 'none',
        scrollTrigger: {
          trigger: '#ws-headline',
          start: 'top 85%',
          end: 'bottom 20%',
          scrub: 1.2,
        },
      })

      /* ── Accent chars (highlighted words) ── */
      gsap.to('.ws-char-accent .ws-char', {
        color: '#f97316',
        stagger: { each: 0.04, from: 'start' },
        ease: 'none',
        scrollTrigger: {
          trigger: '#ws-headline',
          start: 'top 75%',
          end: 'bottom 25%',
          scrub: 1,
        },
      })

      /* ══════════════════════════════════════════
         2. SVG PATH DRAW (svg-follow-scroll ref)
            strokeDashoffset simulation:
            pathLength 0 → 1 tied to scroll progress
      ══════════════════════════════════════════ */
      const drawPath = pathSvgRef.current?.querySelector('#ws-draw-path')
      if (drawPath) {
        const len = drawPath.getTotalLength()
        gsap.set(drawPath, {
          strokeDasharray: len,
          strokeDashoffset: len,
        })
        gsap.to(drawPath, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            end: 'bottom 10%',
            scrub: 1.5,
          },
        })
      }

      /* ══════════════════════════════════════════
         3. FLAIR SYSTEM — same as IntelligenceSection
            GSAP timeline synced with headline chars
      ══════════════════════════════════════════ */
      const flairs = gsap.utils.toArray('.ws-flair')
      gsap.set(flairs, { scale: 0, autoAlpha: 0, rotation: () => gsap.utils.random(-40, 40) })

      ScrollTrigger.create({
        trigger: '#ws-headline',
        start: 'top 78%',
        once: true,
        onEnter: () => {
          gsap.to(flairs, {
            scale: 1, autoAlpha: 1, rotation: 0,
            ease: 'back.out(2.5)',
            duration: 0.9,
            stagger: { each: 0.12, from: 'random' },
            onComplete() {
              flairs.forEach((f, i) => {
                gsap.to(f, {
                  y: `random(-20, 20)`,
                  x: `random(-12, 12)`,
                  rotation: `random(-14, 14)`,
                  duration: gsap.utils.random(2.5, 5),
                  ease: 'sine.inOut',
                  repeat: -1, yoyo: true,
                  delay: i * 0.25,
                })
              })
            },
          })
        },
      })

      /* Mouse parallax on flairs */
      const SPEEDS = [0.05, 0.09, 0.14, 0.07, 0.18]
      const qtx = flairs.map((f, i) =>
        gsap.quickTo(f, 'x', { duration: 0.3 + i * 0.07, ease: 'power2.out' })
      )
      const qty = flairs.map((f, i) =>
        gsap.quickTo(f, 'y', { duration: 0.3 + i * 0.07, ease: 'power2.out' })
      )
      const onMouse = (e) => {
        const dx = e.clientX - window.innerWidth / 2
        const dy = e.clientY - window.innerHeight / 2
        flairs.forEach((_, i) => {
          qtx[i](dx * SPEEDS[i % SPEEDS.length])
          qty[i](dy * SPEEDS[i % SPEEDS.length])
        })
      }
      el.addEventListener('mousemove', onMouse)

      /* ══════════════════════════════════════════
         4. EDGE CARDS — gsap-101 complex timeline
            stagger scale + rotate from reference
      ══════════════════════════════════════════ */
      gsap.set('.ws-edge-card', { autoAlpha: 0, scale: 0.5, y: 60 })

      gsap.to('.ws-edge-card', {
        autoAlpha: 1, scale: 1, y: 0,
        stagger: {
          each: 0.1,
          from: 'start',
          grid: [2, 3],
        },
        ease: 'expo.out',
        duration: 1,
        scrollTrigger: {
          trigger: '#ws-cards',
          start: 'top 78%',
          once: true,
        },
      })

      /* 3D tilt on card hover */
      gsap.utils.toArray('.ws-edge-card').forEach((card) => {
        const qtRX = gsap.quickTo(card, 'rotationX', { duration: 0.4, ease: 'power2.out' })
        const qtRY = gsap.quickTo(card, 'rotationY', { duration: 0.4, ease: 'power2.out' })
        const qtS = gsap.quickTo(card, 'scale', { duration: 0.3, ease: 'power2.out' })

        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect()
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 20
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -20
          qtRX(ny); qtRY(nx); qtS(1.04)
        })
        card.addEventListener('mouseleave', () => {
          qtRX(0); qtRY(0); qtS(1)
        })
        gsap.set(card, { transformPerspective: 800, transformStyle: 'preserve-3d' })
      })

      /* ══════════════════════════════════════════
         5. VELOCITY SKEW DRIFT (parallax-scrolling-text ref)
      ══════════════════════════════════════════ */
      const driftTrack = driftRef.current
      if (driftTrack) {
        gsap.to(driftTrack, {
          x: '-50%',
          duration: 22,
          ease: 'none',
          repeat: -1,
        })

        let lastScrollY = window.scrollY
        const MAX_SKEW = 14

        const updateSkew = () => {
          const currentY = window.scrollY
          const delta = currentY - lastScrollY
          const skewVelocity = gsap.utils.clamp(-MAX_SKEW, MAX_SKEW, delta * 0.6)
          lastScrollY = currentY

          gsap.to(driftTrack, {
            skewX: skewVelocity,
            duration: 0.5,
            ease: 'power2.out',
          })
          gsap.to(driftTrack, {
            skewX: 0,
            duration: 0.8,
            delay: 0.5,
            ease: 'power2.out',
          })
        }
        ScrollTrigger.create({
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: updateSkew,
        })
      }

      /* ══════════════════════════════════════════
         6. SECTION REVEAL — eyebrow + rule
      ══════════════════════════════════════════ */
      gsap.set('.ws-eyebrow-row', { autoAlpha: 0, y: 16 })
      gsap.set('.ws-rule', { scaleX: 0, transformOrigin: 'left center' })
      ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          gsap.to('.ws-eyebrow-row', { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' })
          gsap.to('.ws-rule', { scaleX: 1, duration: 1.4, ease: 'expo.out', delay: 0.15 })
        },
      })

    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="ws-section"
      id="why-syra"
      aria-label="Why SYRA – Beyond Traditional Systems"
    >

      {/* ── SVG curved path draw (svg-follow-scroll clone) ── */}
      <svg
        ref={pathSvgRef}
        className="ws-path-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          id="ws-draw-path"
          d="M-100,450 C100,200 250,700 450,400 C650,100 750,600 900,350 C1050,100 1150,500 1300,300 C1400,180 1440,250 1540,200"
          stroke="#f97316"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.35"
        />
        <path
          id="ws-draw-path-2"
          d="M-100,600 C150,400 300,750 500,500 C700,250 850,650 1050,400 C1200,220 1350,480 1540,350"
          stroke="#a855f7"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.2"
        />
      </svg>

      {/* ── Ambient ── */}
      <div className="ws-ambient" aria-hidden="true">
        <div className="ws-amb ws-amb-1" />
        <div className="ws-amb ws-amb-2" />
      </div>

      <div className="ws-container">

        {/* ── Eyebrow ── */}
        <div className="ws-eyebrow-row">
          <span className="ws-eyebrow-dot" />
          <span className="ws-eyebrow-label">WHY SYRA</span>
          <span className="ws-eyebrow-sep"> · </span>
          <span className="ws-eyebrow-label">YOUR EDGE</span>
        </div>
        <div className="ws-rule" />

        {/* ── HEADLINE WRAP — flairs inside ── */}
        <div className="ws-headline-wrap" id="ws-headline">

          <div className="ws-flair-anchor ws-fa--tl"><FlairStar /></div>
          <div className="ws-flair-anchor ws-fa--tc"><FlairBolt /></div>
          <div className="ws-flair-anchor ws-fa--tr"><FlairDiamond /></div>
          <div className="ws-flair-anchor ws-fa--br"><FlairPill color="#22d3ee" label="AI-Native" /></div>
          <div className="ws-flair-anchor ws-fa--bl"><FlairPill color="#f97316" label="Global" /></div>

          <h2 className="ws-headline" aria-label="Beyond Traditional Systems">
            <div className="ws-hl-line">
              <CharSplit text="Beyond" />
            </div>
            <div className="ws-hl-line">
              <CharSplit text="Traditional " />
              <CharSplit text="Systems" className="ws-char-accent" />
            </div>
          </h2>
        </div>

        {/* ── Sub copy ── */}
        <p className="ws-sub">
          While others iterate on surveys and checkboxes,
          SYRA operates on a fundamentally different paradigm.
        </p>

        {/* ── Edge Cards ── */}
        <div className="ws-cards" id="ws-cards">
          {EDGES.map((e) => (
            <div key={e.id} className="ws-edge-card" tabIndex={0}>
              <div className="ws-card-top">
                <span className="ws-card-num">{e.num}</span>
                <span className="ws-card-icon" style={{ color: e.color }}>{e.icon}</span>
              </div>
              <div className="ws-card-glow" style={{ background: e.color }} />
              <h3 className="ws-card-title" style={{ color: e.color }}>{e.title}</h3>
              <p className="ws-card-sub">{e.sub}</p>
              <div className="ws-card-line" style={{ background: e.color }} />
            </div>
          ))}
        </div>

      </div>

      {/* ── Velocity Skew Drift ── */}
      <div className="ws-drift-wrap" aria-hidden="true">
        <div className="ws-drift-track" ref={driftRef}>
          {[0, 1].map((n) => (
            <span key={n} className="ws-drift-text">{DRIFT_TEXT}</span>
          ))}
        </div>
      </div>

    </section>
  )
}
