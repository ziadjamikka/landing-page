import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ─── Split text into animated char spans ─── */
function Chars({ text, className = '' }) {
  return (
    <span className={`ss-chars-wrap ${className}`} aria-hidden="true">
      {text.split('').map((ch, i) => (
        <span key={i} className="ss-c" style={{ display: 'inline-block', willChange: 'transform, opacity' }}>
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  )
}

const CARDS = [
  {
    num: '01',
    color: '#a855f7',
    glow: 'rgba(168,85,247,0.25)',
    label: 'COGNITIVE',
    title: 'Cognitive',
    sub: 'Simulations',
    desc: 'Measure focus, memory, speed, and decision-making through interactive challenges.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="1.5" />
        <path d="M16 24c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="24" cy="24" r="3" fill="currentColor" />
        <path d="M24 8v4M24 36v4M8 24h4M36 24h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    metrics: [
      { label: 'Focus Accuracy', pct: 88 },
      { label: 'Reaction Speed', pct: 94 },
      { label: 'Memory Recall',  pct: 76 },
      { label: 'Decision Score', pct: 91 },
    ],
  },
  {
    num: '02',
    color: '#22d3ee',
    glow: 'rgba(34,211,238,0.25)',
    label: 'SITUATIONAL',
    title: 'Situational',
    sub: 'Simulations',
    desc: 'Evaluate real-world judgment using dynamic scenario-based video environments.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="6" y="10" width="36" height="24" rx="3" stroke="currentColor" strokeWidth="1.5" />
        <path d="M20 38h8M24 34v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M20 19l10 5-10 5V19z" fill="currentColor" />
      </svg>
    ),
    metrics: [
      { label: 'Judgment Quality', pct: 85 },
      { label: 'Risk Assessment',  pct: 79 },
      { label: 'Response Time',    pct: 93 },
      { label: 'Scenario Score',   pct: 88 },
    ],
  },
  {
    num: '03',
    color: '#4ade80',
    glow: 'rgba(74,222,128,0.25)',
    label: 'GHOST',
    title: 'Ghost',
    sub: 'Simulations',
    desc: 'Monitor attention, fatigue, and physical indicators using computer vision.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <ellipse cx="24" cy="20" rx="14" ry="12" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="20" cy="20" r="3" fill="currentColor" />
        <circle cx="28" cy="20" r="3" fill="currentColor" />
        <path d="M10 32c0-2 4-2 4 0s4 2 4 0 4-2 4 0 4 2 4 0 4-2 4 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    metrics: [
      { label: 'Attention Score',   pct: 82 },
      { label: 'Fatigue Index',     pct: 71 },
      { label: 'Eye Tracking',      pct: 96 },
      { label: 'Posture Analysis',  pct: 78 },
    ],
  },
]

export default function SimulationSection() {
  const sectionRef  = useRef(null)
  const parallaxRef = useRef(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {

      /* ══════════════════════════════════════════
         INITIAL STATES
      ══════════════════════════════════════════ */
      // Hero chars — hidden below overflow clip
      gsap.set('.ss-w1 .ss-c', { y: '115%', rotationZ: 8 })
      gsap.set('.ss-w2 .ss-c', { y: '115%', rotationZ: -6 })
      gsap.set('.ss-w3 .ss-c', { y: '115%', rotationZ: 4 })
      // Tags
      gsap.set('.ss-ftag', { y: 28, autoAlpha: 0, scale: 0.75, rotationZ: () => gsap.utils.random(-18, 18) })
      // Divider rule
      gsap.set('.ss-rule', { scaleX: 0, transformOrigin: 'left center' })
      // Supporting line
      gsap.set('.ss-hero-caption', { autoAlpha: 0, y: 18 })
      // Cards phase — starts hidden
      gsap.set('.ss-cards-phase', { autoAlpha: 0 })
      gsap.set('.ss-card', { y: 90, autoAlpha: 0 })
      gsap.set('.ss-mrow', { x: -28, autoAlpha: 0 })
      gsap.set('.ss-bar-fill', { scaleX: 0, transformOrigin: 'left center' })
      // Finale — starts hidden
      gsap.set('.ss-finale', { autoAlpha: 0 })
      gsap.set('.ss-fline-inner', { y: '115%' })

      /* ══════════════════════════════════════════
         MAIN SCROLL TIMELINE
      ══════════════════════════════════════════ */
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '+=6500',
          pin: true,
          scrub: 1.2,
          anticipatePin: 1,
        },
        defaults: { ease: 'expo.out' },
      })

      /* ── Phase 0 → Hero reveal ── */
      tl
        .to('.ss-w1 .ss-c', { y: 0, rotationZ: 0, stagger: { each: 0.05, from: 'random' }, duration: 1.5 }, 0)
        .to('.ss-w2 .ss-c', { y: 0, rotationZ: 0, stagger: { each: 0.06, from: 'end'    }, duration: 1.5 }, 0.4)
        .to('.ss-w3 .ss-c', { y: 0, rotationZ: 0, stagger: { each: 0.04, from: 'start'  }, duration: 1.4 }, 0.7)

        // Colored float tags spring in
        .to('.ss-ftag', {
          y: 0, autoAlpha: 1, scale: 1, rotationZ: 0,
          stagger: { each: 0.2, from: 'center' },
          ease: 'back.out(2.2)', duration: 0.9,
        }, 1.0)

        // Rule draws from left
        .to('.ss-rule', { scaleX: 1, duration: 1.6 }, 0.5)

        // Caption fades up
        .to('.ss-hero-caption', { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.8 }, 1.5)

      /* ── Phase 1 → Hero exits ── */
      tl
        .to('.ss-hero-phase', {
          autoAlpha: 0, y: -70,
          ease: 'power3.in', duration: 0.9,
        }, 3.2)

      /* ── Phase 2 → Cards appear ── */
      tl
        .to('.ss-cards-phase', { autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 3.9)
        .to('.ss-card', {
          y: 0, autoAlpha: 1,
          stagger: { each: 0.22, from: 'start' },
          duration: 1.1,
        }, 4.1)
        .to('.ss-mrow', {
          x: 0, autoAlpha: 1,
          stagger: { each: 0.06, from: 'start' },
          ease: 'power3.out', duration: 0.7,
        }, 4.6)
        .to('.ss-bar-fill', {
          scaleX: 1,
          stagger: { each: 0.09, from: 'start' },
          ease: 'expo.inOut', duration: 0.9,
        }, 4.8)

      /* ── Phase 3 → Cards exit ── */
      tl
        .to('.ss-cards-phase', {
          autoAlpha: 0, y: -50,
          ease: 'power3.in', duration: 0.7,
        }, 7.0)

      /* ── Phase 4 → Finale ── */
      tl
        .to('.ss-finale', { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 7.5)
        .to('.ss-fline-inner', {
          y: 0,
          stagger: { each: 0.25, from: 'start' },
          duration: 1.3,
        }, 7.6)

      /* ══════════════════════════════════════════
         AMBIENT LOOPS (independent of scroll)
      ══════════════════════════════════════════ */
      gsap.to('.ss-orb-1', { y: -45, x: 20,  scale: 1.08, duration: 6,   ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.ss-orb-2', { y: 32,  x: -18, scale: 0.94, duration: 8.5, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.8 })
      gsap.to('.ss-orb-3', { y: -22, x: 30,  scale: 1.04, duration: 5.2, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 0.6 })

      // Cross-hatch scan lines pulse
      gsap.to('.ss-scan-bar', {
        autoAlpha: () => gsap.utils.random(0.04, 0.18),
        duration: () => gsap.utils.random(0.6, 2),
        stagger: { each: 0.12, repeat: -1, yoyo: true, from: 'random' },
        ease: 'none',
      })

      /* ══════════════════════════════════════════
         MOUSE PARALLAX — quickTo for performance
      ══════════════════════════════════════════ */
      const qx = gsap.quickTo(parallaxRef.current, 'x', { duration: 0.8, ease: 'power2.out' })
      const qy = gsap.quickTo(parallaxRef.current, 'y', { duration: 0.8, ease: 'power2.out' })

      const onMove = (e) => {
        const rx = (e.clientX / window.innerWidth  - 0.5) * 38
        const ry = (e.clientY / window.innerHeight - 0.5) * 24
        qx(rx)
        qy(ry)
      }
      el.addEventListener('mousemove', onMove)

    }, sectionRef) // scope all selectors to this section

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="ss-section"
      id="simulation-system"
      aria-label="Simulation System – Core Differentiator"
    >

      {/* ══ AMBIENT BG ══ */}
      <div className="ss-bg" aria-hidden="true">
        <div className="ss-orb ss-orb-1" />
        <div className="ss-orb ss-orb-2" />
        <div className="ss-orb ss-orb-3" />
        {/* Scan lines */}
        <div className="ss-scan-grid">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="ss-scan-bar" style={{ left: `${(i / 24) * 100}%` }} />
          ))}
        </div>
        {/* Corner marks */}
        <div className="ss-corner ss-corner-tl" />
        <div className="ss-corner ss-corner-tr" />
        <div className="ss-corner ss-corner-bl" />
        <div className="ss-corner ss-corner-br" />
      </div>

      {/* ══ PHASE 1 — HERO TITLE ══ */}
      <div className="ss-hero-phase">
        <div ref={parallaxRef} className="ss-parallax-wrap">

          <p className="ss-eyebrow">
            <span className="ss-eyebrow-dot" />
            SIMULATION SYSTEM
            <span className="ss-eyebrow-sep"> · </span>
            CORE DIFFERENTIATOR
          </p>

          {/* Screen-reader accessible title */}
          <h2 className="sr-only">Simulation-Driven Intelligence</h2>

          <div className="ss-title-wrap" aria-hidden="true">
            {/* Word 1 */}
            <div className="ss-word-row">
              <div className="ss-word ss-w1">
                <Chars text="SIMULATION" />
              </div>
            </div>

            {/* Word 2 + float tags inline */}
            <div className="ss-word-row ss-row-flex">
              <div className="ss-word ss-w2">
                <Chars text="DRIVEN" />
              </div>
              <div className="ss-float-tags">
                <span className="ss-ftag" style={{ background: '#a855f7', color: '#fff' }}>
                  🧠 Cognitive
                </span>
                <span className="ss-ftag" style={{ background: '#22d3ee', color: '#030d12' }}>
                  🎥 Situational
                </span>
                <span className="ss-ftag" style={{ background: '#4ade80', color: '#030d12' }}>
                  👁 Ghost
                </span>
              </div>
            </div>

            {/* Word 3 */}
            <div className="ss-word-row">
              <div className="ss-word ss-w3">
                <Chars text="INTELLIGENCE" />
              </div>
            </div>
          </div>

          <div className="ss-rule" />
          <p className="ss-hero-caption">Every interaction becomes measurable data.</p>

        </div>
      </div>

      {/* ══ PHASE 2 — THREE SIMULATION CARDS ══ */}
      <div className="ss-cards-phase">
        <div className="ss-cards-header">
          <span className="ss-cards-label">THREE SIMULATION TYPES</span>
        </div>
        <div className="ss-cards-grid">
          {CARDS.map((card) => (
            <article
              key={card.num}
              className="ss-card"
              style={{ '--cc': card.color, '--cg': card.glow }}
            >
              <div className="ss-card-top">
                <span className="ss-card-num">{card.num}</span>
                <span className="ss-card-icon" style={{ color: card.color }}>
                  {card.icon}
                </span>
              </div>

              <div className="ss-card-label-row">
                <span className="ss-card-badge" style={{ color: card.color, borderColor: `${card.color}44` }}>
                  {card.label}
                </span>
              </div>

              <div className="ss-card-heading">
                <h3 className="ss-card-title">{card.title}</h3>
                <span className="ss-card-sub">{card.sub}</span>
              </div>

              <p className="ss-card-desc">{card.desc}</p>

              <div className="ss-metrics">
                {card.metrics.map((m) => (
                  <div key={m.label} className="ss-mrow">
                    <div className="ss-metric-head">
                      <span className="ss-metric-label">{m.label}</span>
                      <span className="ss-metric-val" style={{ color: card.color }}>{m.pct}%</span>
                    </div>
                    <div className="ss-bar">
                      <div
                        className="ss-bar-fill"
                        style={{
                          width: `${m.pct}%`,          /* CSS width for scrub reveal via scaleX */
                          background: `linear-gradient(90deg, ${card.color}88 0%, ${card.color} 100%)`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Decorative glow ring */}
              <div className="ss-card-ring" aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>

      {/* ══ PHASE 3 — FINALE STATEMENT ══ */}
      <div className="ss-finale">
        <div className="ss-finale-inner">
          {['Every interaction', 'becomes measurable', 'data.'].map((line, i) => (
            <div key={i} className="ss-fline-wrap">
              <div
                className={`ss-fline-inner ${i === 2 ? 'ss-fline-accent' : ''}`}
                style={{ transitionDelay: `${i * 0.15}s` }}
              >
                {line}
              </div>
            </div>
          ))}
          <div className="ss-finale-sub">
            <span className="ss-finale-badge">🧠 Cognitive</span>
            <span className="ss-finale-badge ss-fb-cyan">🎥 Situational</span>
            <span className="ss-finale-badge ss-fb-green">👁 Ghost</span>
          </div>
        </div>
      </div>

    </section>
  )
}
