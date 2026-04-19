import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  {
    num: '01',
    tag: 'STEP 1 — INITIAL READINESS',
    title: 'Establish the Baseline.',
    body: 'Intelligent simulations measure cognitive, behavioral, and physical performance to build a precise readiness profile for every individual.',
    color: '#a855f7',
    glow: 'rgba(168,85,247,0.55)',
  },
  {
    num: '02',
    tag: 'STEP 2 — CONTINUOUS MONITORING',
    title: 'Track Over Time.',
    body: 'Scheduled simulation sessions and adaptive evaluations track workforce readiness as it evolves — not just at hire.',
    color: '#22d3ee',
    glow: 'rgba(34,211,238,0.55)',
  },
  {
    num: '03',
    tag: 'STEP 3 — INTELLIGENT DECISION ENGINE',
    title: 'Act on Clarity.',
    body: 'AI-driven analysis converts raw simulation data into clear, actionable readiness outcomes — instantly, at scale.',
    color: '#6366f1',
    glow: 'rgba(99,102,241,0.55)',
  },
]

export default function HowItWorks() {
  const containerRef = useRef(null)
  const lightRef = useRef(null)

  /* ── GSAP scroll timeline ── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set('.hiw-card', {
        y: window.innerHeight * 0.58,
        clipPath: 'inset(0px round 40px)',
      })
      gsap.set('.hiw-headline-block', { autoAlpha: 0.9 })
      gsap.set('.hiw-step-item', { autoAlpha: 0, y: 50 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=5000',
          pin: true,
          scrub: 1.1,
          anticipatePin: 1,
          onUpdate(self) {
            if (!lightRef.current) return
            const p = self.progress
            const x = 15 + p * 65
            const y = 80 - p * 65
            const colors = [
              'rgba(168,85,247,0.25)',
              'rgba(34,211,238,0.25)',
              'rgba(99,102,241,0.25)',
            ]
            const c = colors[Math.min(Math.floor(p * 3), 2)]
            lightRef.current.style.background =
              `radial-gradient(900px circle at ${x}% ${y}%, ${c} 0%, transparent 70%)`
          },
        },
      })

      tl
        .to('.hiw-card', { y: 0, duration: 2, ease: 'power3.out' }, 0)
        .to('.hiw-headline-block', { autoAlpha: 1, duration: 1, ease: 'power2.out' }, 0.4)
        /* card expands to full screen — flat clip-path */
        .to('.hiw-card', { width: '100%', height: '100%', clipPath: 'inset(0px round 0px)', duration: 1.8, ease: 'power3.inOut' }, 1.3)
        .to('.hiw-step-item[data-i="0"]', { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out' }, 2.6)
        .to('.hiw-step-item[data-i="0"]', { autoAlpha: 0, y: -25, duration: 0.65 }, 4.4)
        .to('.hiw-step-item[data-i="1"]', { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out' }, 4.7)
        .to('.hiw-step-item[data-i="1"]', { autoAlpha: 0, y: -25, duration: 0.65 }, 6.3)
        .to('.hiw-step-item[data-i="2"]', { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out' }, 6.6)
        .to({}, { duration: 1.8 })
        /* card pulls back — restore rounded clip */
        .to('.hiw-card', { width: '88vw', height: '88vh', clipPath: 'inset(0px round 40px)', duration: 1.6, ease: 'expo.inOut' })
        .to('.hiw-card', { y: -(window.innerHeight + 320), duration: 1.5, ease: 'power3.in' })

    }, containerRef)

    return () => ctx.revert()
  }, [])

  /* ── Block wheel events from reaching Spline's camera zoom ── */
  useEffect(() => {
    const section = containerRef.current
    if (!section) return
    // Capture-phase listener: stops wheel going into spline-viewer shadow DOM
    // but does NOT call preventDefault so page scroll still works
    const blockWheelZoom = (e) => e.stopPropagation()
    section.addEventListener('wheel', blockWheelZoom, { capture: true, passive: true })
    return () => section.removeEventListener('wheel', blockWheelZoom, { capture: true })
  }, [])

  return (
    <section ref={containerRef} className="hiw-section" id="how-it-works" aria-label="How It Works">

      <div className="hiw-bg" aria-hidden="true">
        <div className="hiw-nebula" />
        <div className="hiw-stars hiw-s1" />
        <div className="hiw-stars hiw-s2" />
        <div className="hiw-noise" />
      </div>

      <div className="hiw-card-outer">
        <div className="hiw-card">

          {/* scroll-driven ambient light */}
          <div ref={lightRef} className="hiw-scroll-light" aria-hidden="true" />

          {/* Spline 3D — inside card, no conflicting canvas above */}
          <div className="hiw-spline-bg">
            {/* @ts-ignore */}
            <spline-viewer
              url="https://prod.spline.design/xuXlsQ93Ec1STL2P/scene.splinecode"
              style={{ width: '100%', height: '100%', background: 'transparent' }}
            />
          </div>

          {/* text overlay */}
          <div className="hiw-overlay">

            <div className="hiw-headline-block">
              <p className="hiw-eyebrow">
                <span className="hiw-eyebrow-star">✦</span>
                CORE FLOW
                <span className="hiw-eyebrow-star">✦</span>
              </p>
              <h2 className="hiw-title">
                Built for Accuracy.
                <span className="hiw-title-break">
                  Designed for{' '}
                  <span className="hiw-accent">Scale.</span>
                </span>
              </h2>
            </div>

            <div className="hiw-steps-stack">
              {STEPS.map((s, i) => (
                <div
                  key={i}
                  className="hiw-step-item"
                  data-i={i}
                  style={{ '--step-color': s.color, '--step-glow': s.glow }}
                >
                  <div className="hiw-step-glow-border" aria-hidden="true" />
                  <div className="hiw-step-sheen" aria-hidden="true" />
                  <div className="hiw-step-content">
                    <div className="hiw-step-header">
                      <span className="hiw-step-num">{s.num}</span>
                      <span className="hiw-step-tag">{s.tag}</span>
                    </div>
                    <h3 className="hiw-step-title">{s.title}</h3>
                    <p className="hiw-step-desc">{s.body}</p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>

    </section>
  )
}
