import { useEffect, useRef, useState, useMemo } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import StarButton from './StarButton'

gsap.registerPlugin(ScrollTrigger)

/* ════════════════════════════════════════════════════════════
   FINAL CTA — Section 10: "Start Building a Safer Workforce"

   Code Reference techniques applied:
   1. scroll-morph-hero (Framer → GSAP):
      Images scatter → line → arc morphing phases
   2. gsap-101complex-timeline:
      CTA buttons + headline complex stagger timeline
   3. smooth-text-fill reference:
      Headline chars dimmed → lit on scroll
════════════════════════════════════════════════════════════ */

const IMAGES = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
  'https://images.unsplash.com/photo-1551434678-e076c223a692?w=200&q=80',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=200&q=80',
  'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&q=80',
  'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=200&q=80',
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=200&q=80',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200&q=80',
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=200&q=80',
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=200&q=80',
  'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&q=80',
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=200&q=80',
  'https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=200&q=80',
]

const IMG_W = 72
const IMG_H = 100

const STATS = [
  { id: 'st1', val: 94, suffix: '%', label: 'Readiness Accuracy' },
  { id: 'st2', val: 30, suffix: '+', label: 'Countries Deployed' },
  { id: 'st3', val: 3,  suffix: 'x', label: 'Faster Decisions' },
]

export default function FinalCTASection() {
  const sectionRef = useRef(null)
  const arcRef     = useRef(null)
  const [phase, setPhase] = useState('scatter')

  const scatter = useMemo(() =>
    IMAGES.map(() => ({
      x: (Math.random() - 0.5) * 900,
      y: (Math.random() - 0.5) * 500,
      r: (Math.random() - 0.5) * 160,
      s: 0.4,
    }))
  , [])

  useEffect(() => {
    ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        setTimeout(() => setPhase('line'), 500)
        setTimeout(() => setPhase('arc'),  2200)
      },
    })
  }, [])

  useEffect(() => {
    const arc = arcRef.current
    if (!arc) return
    const imgs = Array.from(arc.querySelectorAll('.cta-img-card'))

    const total = imgs.length
    const W = arc.offsetWidth  || 900
    const H = arc.offsetHeight || 300

    imgs.forEach((img, i) => {
      let target = {}

      if (phase === 'scatter') {
        target = {
          x: scatter[i].x, y: scatter[i].y,
          rotation: scatter[i].r,
          scale: scatter[i].s,
          autoAlpha: 0,
        }
      } else if (phase === 'line') {
        const spacing   = 80
        const totalW    = total * spacing
        target = {
          x: i * spacing - totalW / 2,
          y: 0, rotation: 0, scale: 1, autoAlpha: 1,
        }
      } else {
        const arcRadius = Math.min(W, H * 2.2) * 1.1
        const apex      = H * 0.2
        const arcCenterY = apex + arcRadius
        const spread    = 130
        const startAngle = -90 - spread / 2
        const step      = spread / (total - 1)
        const angleDeg  = startAngle + i * step
        const angleRad  = (angleDeg * Math.PI) / 180

        target = {
          x: Math.cos(angleRad) * arcRadius,
          y: Math.sin(angleRad) * arcRadius + arcCenterY,
          rotation: angleDeg + 90,
          scale: 1.4,
          autoAlpha: 1,
        }
      }

      gsap.to(img, {
        ...target,
        duration: 1.2,
        ease: phase === 'scatter' ? 'none' : 'back.out(1.4)',
        delay: (phase === 'line' ? i * 0.05 : i * 0.04),
      })
    })
  }, [phase, scatter])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {

      /* ── Smooth text-fill headline ── */
      const chars = gsap.utils.toArray('.cta-char')
      gsap.set(chars, { color: 'rgba(240,232,213,0.1)' })
      gsap.to(chars, {
        color: '#f0e8d5',
        stagger: { each: 0.04, from: 'start' },
        ease: 'none',
        scrollTrigger: {
          trigger: '#cta-headline',
          start: 'top 85%',
          end:   'bottom 30%',
          scrub: 1,
        },
      })
      gsap.to('.cta-char-accent', {
        color: '#f97316',
        ease: 'none',
        scrollTrigger: {
          trigger: '#cta-headline',
          start: 'top 80%',
          end:   'bottom 35%',
          scrub: 0.8,
        },
      })

      /* ── CTA Buttons — gsap-101complex-timeline pattern ── */
      gsap.set('.cta-btn', { autoAlpha: 0, y: 40, scale: 0.85 })
      gsap.set('#btn-request-demo', { autoAlpha: 0, y: 40, scale: 0.85 })
      const btnTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#cta-btns',
          start: 'top 80%',
          once: true,
        },
        defaults: { ease: 'expo.out' },
      })
      btnTl
        .to('#btn-request-demo',   { autoAlpha: 1, y: 0, scale: 1, duration: 0.8 }, 0)
        .to('.cta-btn-secondary', { autoAlpha: 1, y: 0, scale: 1, duration: 0.8 }, 0.15)
        .to('#btn-request-demo', {
          scale: 1.04,
          ease: 'sine.inOut', duration: 0.5,
          repeat: 3, yoyo: true,
        }, '+=0.2')

      /* ── Stats count-up ── */
      gsap.utils.toArray('.cta-stat-num').forEach((el) => {
        const target = Number(el.dataset.target)
        const suffix = el.dataset.suffix
        ScrollTrigger.create({
          trigger: el,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            gsap.fromTo(el,
              { textContent: 0 },
              {
                textContent: target,
                duration: 2, ease: 'power2.out',
                snap: { textContent: 1 },
                onUpdate() { el.textContent = Math.round(+el.textContent) + suffix },
              }
            )
          },
        })
      })

      /* ── Eyebrow + rule ── */
      gsap.set('.cta-eyebrow', { autoAlpha: 0, y: 14 })
      gsap.set('.cta-rule',    { scaleX: 0, transformOrigin: 'left center' })
      ScrollTrigger.create({
        trigger: el,
        start: 'top 82%',
        once: true,
        onEnter: () => {
          gsap.to('.cta-eyebrow', { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' })
          gsap.to('.cta-rule',    { scaleX: 1, duration: 1.4, ease: 'expo.out', delay: 0.15 })
        },
      })

      /* ── Ambient orbs ── */
      gsap.to('.cta-orb-a', { y: -50, scale: 1.15, duration: 8,   ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.cta-orb-b', { y: 40,  scale: 0.85, duration: 10,  ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2 })

    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const toChars = (text, accent = false) =>
    text.split('').map((ch, i) => (
      <span key={i}
        className={`cta-char${accent ? ' cta-char-accent' : ''}`}
        style={{ display: 'inline-block' }}>
        {ch === ' ' ? '\u00A0' : ch}
      </span>
    ))

  return (
    <section
      ref={sectionRef}
      className="cta-section"
      id="final-cta"
      aria-label="Final CTA – Start Building a Safer Workforce"
    >

      <div className="cta-ambient" aria-hidden="true">
        <div className="cta-orb cta-orb-a" />
        <div className="cta-orb cta-orb-b" />
      </div>

      {/* Scroll-Morph Arc */}
      <div className="cta-arc-wrap" aria-hidden="true">
        <div ref={arcRef} className="cta-arc-stage">
          {IMAGES.map((src, i) => (
            <div
              key={i}
              className="cta-img-card"
              style={{
                position: 'absolute',
                width: IMG_W, height: IMG_H,
                left: '50%', top: '50%',
                marginLeft: -IMG_W / 2, marginTop: -IMG_H / 2,
                willChange: 'transform',
              }}
            >
              <img
                src={src} alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}
                loading="lazy"
              />
              <div style={{ position: 'absolute', inset: 0, borderRadius: 12, background: 'linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.5))' }} />
            </div>
          ))}
        </div>
      </div>

      <div className="cta-container">

        <div className="cta-eyebrow">
          <span className="cta-eyebrow-dot" />
          <span>FINAL CTA</span>
          <span className="cta-eyebrow-sep"> · </span>
          <span>YOUR WORKFORCE PLATFORM</span>
        </div>
        <div className="cta-rule" />

        <h2 className="cta-headline" id="cta-headline"
          aria-label="Start Building a Safer, Smarter Workforce">
          <div className="cta-hl-line">
            {toChars('Start ')}
            {toChars('Building', true)}
          </div>
          <div className="cta-hl-line">
            {toChars('a Safer, ')}
            {toChars('Smarter', true)}
          </div>
          <div className="cta-hl-line">
            {toChars('Workforce')}
          </div>
        </h2>

        <div className="cta-stats-row">
          {STATS.map((s) => (
            <div key={s.id} className="cta-stat">
              <div className="cta-stat-num" data-target={s.val} data-suffix={s.suffix}>
                0{s.suffix}
              </div>
              <div className="cta-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="cta-buttons" id="cta-btns">
          <StarButton
            id="btn-request-demo"
            href="#contact"
            lightColor="#FAFAFA"
            duration={3}
            lightWidth={120}
            className="cta-star-btn"
          >
            Request Demo
          </StarButton>
          <a className="cta-btn cta-btn-secondary" href="#contact" role="button" id="btn-talk-team">
            Talk to Our Team
          </a>
        </div>

        <div className="cta-trust">
          <span className="cta-trust-dot" />
          <span>No hardware required</span>
          <span className="cta-trust-sep">·</span>
          <span>Deploy in weeks</span>
          <span className="cta-trust-sep">·</span>
          <span>EU GDPR compliant</span>
          <span className="cta-trust-sep">·</span>
          <span>30+ countries ready</span>
        </div>

      </div>

    </section>
  )
}
