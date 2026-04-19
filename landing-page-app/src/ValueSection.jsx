import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ─────────────────────────────────────────
   madewithgsap.com clone patterns used:
   • l-detail numbered rows (left index, right paragraph)
   • l-learn spinning circles bg
   • mwg_landing4 pinned statement "So, ready to animate?" 
   • global-sent horizontal repeating marquee rows
   • l-circles (13 radial divs at random sizes/positions)
   • letter > span + absolute duplicate for hover swap
   • stag (st1/st2/st3) button reveal
───────────────────────────────────────── */

/* ─── Value points data ─── */
const VALUE_DETAILS = [
  {
    index: '01',
    tag  : 'Cost',
    title: 'Reduce Operational Cost',
    body : 'Eliminate the overhead of scheduling, running, and manually grading human assessments. SYRA automates the full evaluation pipeline — saving thousands of hours annually while delivering more consistent, bias-free results.',
    extra: [
      { label: 'Cost saved per assessment', value: '—78%' },
      { label: 'Hours recovered / year',    value: '4,200+' },
    ],
  },
  {
    index: '02',
    tag  : 'Process',
    title: 'Eliminate Manual Assessments',
    body : 'Traditional pen-and-paper or interview-based evaluations suffer from subjectivity and inconsistency. SYRA replaces them with standardized simulation environments — objective, repeatable, and fully auditable from start to finish.',
    extra: [
      { label: 'Consistency rate', value: '99.6%' },
      { label: 'Audit trail',      value: 'Full' },
    ],
  },
  {
    index: '03',
    tag  : 'Safety',
    title: 'Improve Workforce Safety',
    body : "Identify cognitive fatigue, attention lapses, and decision-making gaps before they become on-site incidents. SYRA's Ghost Simulation layer acts as an early-warning system that keeps your workforce fit-for-duty.",
    extra: [
      { label: 'Incident reduction', value: '—42%' },
      { label: 'Fatigue detection',  value: 'Real-time' },
    ],
  },
  {
    index: '04',
    tag  : 'Standards',
    title: 'Standardize Evaluation Globally',
    body : 'Whether your teams operate in Dubai, London, or Jakarta — every worker is evaluated against the same scientifically validated benchmarks. No more regional inconsistency or trainer variability. One standard. Everywhere.',
    extra: [
      { label: 'Countries deployed', value: '30+' },
      { label: 'Languages supported', value: '18' },
    ],
  },
  {
    index: '05',
    tag  : 'Reach',
    title: 'Deploy Across Any Industry',
    body : 'SYRA is built modular — configure simulation types, scoring thresholds, and evaluation intervals per industry vertical. Whether construction, aviation, or logistics, the platform adapts to your operational requirements without custom development.',
    extra: [
      { label: 'Industry verticals', value: '7+' },
      { label: 'Setup time',         value: '<48h' },
    ],
  },
]

/* ─── Repeating sentence rows (madewithgsap global-sent) ─── */
const SENTENCE_ROWS = [
  'Built for Impact at Scale ✦ Built for Impact at Scale ✦ Built for Impact at Scale ✦ Built for Impact at Scale ✦ Built for Impact at Scale ✦ ',
  'Reduce Cost · Eliminate Manual · Improve Safety · Standardize · Deploy Anywhere · Reduce Cost · Eliminate Manual · Improve Safety · ',
]

/* ─── Industry grid ─── */
const INDUSTRIES = [
  { id: 'i1', name: 'Construction',     color: '#f97316',
    svg: <svg viewBox="0 0 64 64" fill="none"><rect x="8" y="36" width="48" height="20" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M20 36V20h24v16" stroke="currentColor" strokeWidth="2"/><path d="M28 36V28h8v8" stroke="currentColor" strokeWidth="2"/><path d="M8 20h8l4-12h24l4 12h8" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg> },
  { id: 'i2', name: 'Oil & Gas',        color: '#eab308',
    svg: <svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="14" stroke="currentColor" strokeWidth="2"/><path d="M32 8v8M32 48v8M8 32h8M48 32h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="32" cy="32" r="5" fill="currentColor" opacity=".4"/></svg> },
  { id: 'i3', name: 'Manufacturing',    color: '#a855f7',
    svg: <svg viewBox="0 0 64 64" fill="none"><rect x="6" y="28" width="52" height="28" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M6 28l12-20h28l12 20" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><rect x="20" y="36" width="10" height="12" rx="1" stroke="currentColor" strokeWidth="2"/><rect x="34" y="36" width="10" height="12" rx="1" stroke="currentColor" strokeWidth="2"/></svg> },
  { id: 'i4', name: 'Logistics',        color: '#22d3ee',
    svg: <svg viewBox="0 0 64 64" fill="none"><rect x="4" y="24" width="40" height="24" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M44 36h8l8 8v4H44V36z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><circle cx="16" cy="50" r="5" stroke="currentColor" strokeWidth="2"/><circle cx="52" cy="50" r="5" stroke="currentColor" strokeWidth="2"/></svg> },
  { id: 'i5', name: 'Aviation',         color: '#4ade80',
    svg: <svg viewBox="0 0 64 64" fill="none"><path d="M32 8L8 40h8l4-8h24l4 8h8L32 8z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M16 48h32" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M20 56h24" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg> },
  { id: 'i6', name: 'Energy',           color: '#fb923c',
    svg: <svg viewBox="0 0 64 64" fill="none"><path d="M36 6L14 36h18l-4 22 22-30H32L36 6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg> },
  { id: 'i7', name: 'Infrastructure',   color: '#818cf8',
    svg: <svg viewBox="0 0 64 64" fill="none"><rect x="4" y="44" width="56" height="12" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M12 44V20M32 44V12M52 44V20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M4 20h56" stroke="currentColor" strokeWidth="2"/><path d="M12 20L32 12 52 20" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg> },
]

export default function ValueSection() {
  const sectionRef   = useRef(null)
  const row1Ref      = useRef(null)
  const row2Ref      = useRef(null)
  const pinnedRef    = useRef(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {

      /* ══════════════════════════════════════════
         1. SPINNING CIRCLES BACKGROUND
            (madewithgsap l-circles pattern)
            13 circles, each independently orbiting
      ══════════════════════════════════════════ */
      gsap.utils.toArray('.vs-circle').forEach((c, i) => {
        const dur = 4 + i * 0.7
        gsap.to(c, {
          rotation     : 360,
          transformOrigin: '50% 200%',
          duration     : dur,
          ease         : 'none',
          repeat       : -1,
        })
        // Also drift the circle itself
        gsap.to(c, {
          scale  : gsap.utils.random(0.85, 1.15),
          opacity: gsap.utils.random(0.06, 0.22),
          duration: gsap.utils.random(2, 5),
          ease   : 'sine.inOut',
          repeat : -1,
          yoyo   : true,
          delay  : i * 0.3,
        })
      })

      /* ══════════════════════════════════════════
         2. l-detail ROWS
            Each row: left index clips up,
            right title + body reveal on scrub
      ══════════════════════════════════════════ */
      gsap.utils.toArray('.vs-detail').forEach((row, i) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start  : 'top 82%',
            end    : 'bottom 30%',
            scrub  : 0.7,
          },
        })

        // Left — index number clips from bottom (madewithgsap sm-title animation)
        tl.from(row.querySelector('.vs-detail-index'), {
          y: 60, autoAlpha: 0, duration: 0.8, ease: 'expo.out',
        }, 0)

        // Right — tag badge pops in
        tl.from(row.querySelector('.vs-detail-tag'), {
          scale: 0.6, autoAlpha: 0, duration: 0.5, ease: 'back.out(2)',
        }, 0.1)

        // Right — title words reveal (overflow clip pattern)
        const titleWords = row.querySelectorAll('.vs-title-word')
        tl.from(titleWords, {
          y: '110%', rotate: 3,
          stagger: { each: 0.12 },
          duration: 0.8, ease: 'expo.out',
        }, 0.1)

        // Right — body fades and moves up in lines
        const bodyLines = row.querySelectorAll('.vs-body-line')
        tl.from(bodyLines, {
          y: 22, autoAlpha: 0,
          stagger: { each: 0.08 },
          duration: 0.7, ease: 'power3.out',
        }, 0.35)

        // Right — extra stats slide from left
        const extras = row.querySelectorAll('.vs-extra-item')
        tl.from(extras, {
          x: -30, autoAlpha: 0,
          stagger: { each: 0.15 },
          duration: 0.6, ease: 'expo.out',
        }, 0.5)

        // Horizontal rule draws in
        tl.from(row.querySelector('.vs-detail-rule'), {
          scaleX: 0, transformOrigin: 'left center',
          duration: 1.2, ease: 'expo.out',
        }, 0)
      })

      /* ══════════════════════════════════════════
         3. PINNED STATEMENT
            (madewithgsap mwg_landing4 pattern)
            "Built for Impact / at Scale."
            Pinned, text reveals on scroll
      ══════════════════════════════════════════ */
      const pinEl = pinnedRef.current
      if (pinEl) {
        gsap.set('.vs-pin-line .vs-pin-char', { y: '110%', rotate: 5 })
        gsap.set('.vs-pin-sub span', { y: 30, autoAlpha: 0 })

        const pinTl = gsap.timeline({
          scrollTrigger: {
            trigger: pinEl,
            start  : 'top top',
            end    : '+=2800',
            pin    : true,
            scrub  : 1,
            anticipatePin: 1,
          },
        })

        pinTl
          .to('.vs-pin-line .vs-pin-char', {
            y: 0, rotate: 0,
            stagger: { each: 0.06, from: 'random' },
            ease   : 'expo.out',
            duration: 1.8,
          }, 0)
          .to('.vs-pin-sub span', {
            y: 0, autoAlpha: 1,
            stagger: { each: 0.14 },
            ease   : 'power3.out',
            duration: 0.8,
          }, 0.6)
      }

      /* ══════════════════════════════════════════
         4. GLOBAL SENTENCE rows
            (madewithgsap global-sent horizontal)
            Row 1 → left, Row 2 → right
      ══════════════════════════════════════════ */
      if (row1Ref.current) {
        gsap.to(row1Ref.current, {
          x      : '-50%',
          ease   : 'none',
          duration: 30,
          repeat : -1,
        })
      }
      if (row2Ref.current) {
        gsap.set(row2Ref.current, { x: '-50%' })
        gsap.to(row2Ref.current, {
          x      : '0%',
          ease   : 'none',
          duration: 28,
          repeat : -1,
        })
      }

      /* ══════════════════════════════════════════
         5. HEADLINE — letter by letter clip
            (madewithgsap p-title / mwg_landing1)
      ══════════════════════════════════════════ */
      gsap.set('.vs-headline-char', { y: '110%', rotate: 6 })
      gsap.to('.vs-headline-char', {
        y: 0, rotate: 0,
        stagger: { each: 0.04, from: 'start' },
        ease   : 'expo.out',
        duration: 1,
        scrollTrigger: {
          trigger: '#value-headline',
          start  : 'top 80%',
          end    : 'bottom 40%',
          scrub  : 0.8,
        },
      })

      /* ══════════════════════════════════════════
         6. INDUSTRIES SECTION
            Big heading letter reveal (l-learn style)
            + grid cards stagger in
      ══════════════════════════════════════════ */
      gsap.set('.ind-heading-char', { y: '110%', rotate: 8 })
      gsap.to('.ind-heading-char', {
        y: 0, rotate: 0,
        stagger: { each: 0.03, from: 'start' },
        ease   : 'expo.out',
        duration: 1.1,
        scrollTrigger: {
          trigger: '#industries-section',
          start  : 'top 78%',
          scrub  : 0.9,
        },
      })

      // Copy text
      gsap.from('.ind-copy', {
        y: 30, autoAlpha: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: {
          trigger: '.ind-copy',
          start  : 'top 80%',
        },
      })

      // Industry cards — madewithgsap card flip-up stagger
      gsap.from('.ind-card', {
        y      : 80,
        autoAlpha: 0,
        scale  : 0.88,
        stagger: { each: 0.1, from: 'start', grid: 'auto' },
        ease   : 'expo.out',
        duration: 1.1,
        scrollTrigger: {
          trigger: '.ind-grid',
          start  : 'top 80%',
          end    : 'bottom 40%',
          scrub  : 0.8,
        },
      })

      // Hover tilt on industry cards (quickTo)
      document.querySelectorAll('.ind-card').forEach((card) => {
        const qx = gsap.quickTo(card, 'rotationY', { duration: 0.4, ease: 'power2.out' })
        const qy = gsap.quickTo(card, 'rotationX', { duration: 0.4, ease: 'power2.out' })

        card.addEventListener('mousemove', (e) => {
          const r   = card.getBoundingClientRect()
          const cx  = r.left + r.width  / 2
          const cy  = r.top  + r.height / 2
          const dx  = (e.clientX - cx) / (r.width  / 2)
          const dy  = (e.clientY - cy) / (r.height / 2)
          qx(dx * 10)
          qy(-dy * 10)
        })
        card.addEventListener('mouseleave', () => { qx(0); qy(0) })
      })

      /* ══════════════════════════════════════════
         7. AMBIENT ORBS — independent float loops
      ══════════════════════════════════════════ */
      gsap.to('.vs-orb-1', { y: -55, x: 25, scale: 1.1, duration: 8,   ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.vs-orb-2', { y: 40,  x: -30, scale: 0.9, duration: 10, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2 })
      gsap.to('.vs-orb-3', { y: -30, x: 40, scale: 1.05, duration: 6.5, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1 })

    }, sectionRef)

    return () => ctx.revert()
  }, [])

  /* ─── Title char splitter ─── */
  const splitChars = (text, cls) =>
    text.split('').map((ch, i) => (
      <span key={i} className={`vs-char-wrap ${cls}`}>
        <span className={`${cls === 'vs-headline-char-wrap' ? 'vs-headline-char' : 'ind-heading-char'}`}
          style={{ display: 'inline-block', willChange: 'transform' }}>
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      </span>
    ))

  /* ─── Pin text letters ─── */
  const pinChars = (text) =>
    text.split('').map((ch, i) => (
      <span key={i} className="vs-pin-char"
        style={{ display: 'inline-block', willChange: 'transform' }}>
        {ch === ' ' ? '\u00A0' : ch}
      </span>
    ))

  /* ─── Word splitter for detail titles ─── */
  const titleWords = (text) =>
    text.split(' ').map((w, i) => (
      <span key={i} className="vs-title-word-wrap">
        <span className="vs-title-word"
          style={{ display:'inline-block', willChange:'transform' }}>
          {w}
        </span>
        {i < text.split(' ').length - 1 && <span>&nbsp;</span>}
      </span>
    ))

  return (
    <div ref={sectionRef} className="vs-root" id="value-root">

      {/* ══════════════════════════════════════════
          SECTION 7 — VALUE FOR ORGANIZATIONS
      ══════════════════════════════════════════ */}
      <section className="vs-section" id="value-section">

        {/* Ambient orbs */}
        <div className="vs-bg" aria-hidden="true">
          <div className="vs-orb vs-orb-1" />
          <div className="vs-orb vs-orb-2" />
          <div className="vs-orb vs-orb-3" />
          {/* 13 spinning circles — madewithgsap l-circles */}
          <div className="vs-circles-wrap">
            {Array.from({ length: 13 }).map((_, i) => (
              <div key={i} className="vs-circle"
                style={{
                  '--ci': i,
                  width : `${60 + i * 14}px`,
                  height: `${60 + i * 14}px`,
                }} />
            ))}
          </div>
        </div>

        <div className="vs-container">

          {/* ── Eyebrow ── */}
          <p className="vs-eyebrow-row">
            <span className="vs-eyebrow-dot" />
            <span>VALUE FOR ORGANIZATIONS</span>
            <span className="vs-eyebrow-sep"> · </span>
            <span>07</span>
          </p>

          {/* ── BIG HEADLINE — letter by letter ── */}
          <h2 className="vs-headline" id="value-headline" aria-label="Built for Impact at Scale">
            <div className="vs-headline-line">
              {splitChars('Built for', 'vs-headline-char-wrap')}
            </div>
            <div className="vs-headline-line vs-headline-line-accent">
              {splitChars('Impact at Scale', 'vs-headline-char-wrap')}
            </div>
          </h2>

          {/* ── l-details rows ── */}
          <div className="vs-details-wrap">
            {VALUE_DETAILS.map((d) => (
              <article key={d.index} className="vs-detail">
                <div className="vs-detail-rule" />
                <div className="vs-detail-inner">
                  {/* Left — index (madewithgsap sm-title left col) */}
                  <div className="vs-detail-left">
                    <p className="vs-detail-index">
                      <span className="vs-detail-index-num">{d.index}</span>
                      <span className="vs-detail-index-tag">{d.tag}</span>
                    </p>
                  </div>

                  {/* Right — content */}
                  <div className="vs-detail-right">
                    <span className="vs-detail-tag">{d.tag}</span>
                    <h3 className="vs-detail-title">{titleWords(d.title)}</h3>
                    <div className="vs-detail-body">
                      {d.body.split('. ').filter(Boolean).map((line, i) => (
                        <p key={i} className="vs-body-line">{line}{i < d.body.split('. ').filter(Boolean).length - 1 ? '.' : ''}</p>
                      ))}
                    </div>
                    <div className="vs-extra-row">
                      {d.extra.map((ex) => (
                        <div key={ex.label} className="vs-extra-item">
                          <span className="vs-extra-val">{ex.value}</span>
                          <span className="vs-extra-label">{ex.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

        </div>

        {/* ── PINNED STATEMENT — madewithgsap mwg_landing4 ── */}
        <div className="vs-pinned-wrap" ref={pinnedRef}>
          <div className="vs-pinned-inner">
            <p className="vs-pin-meta">
              <span className="vs-pin-meta-item">(001) Reduce operational friction</span>
              <span className="vs-pin-meta-item">(002) Scale without limits</span>
            </p>
            <div className="vs-pin-statement">
              <div className="vs-pin-line">
                {pinChars('Built')}
              </div>
              <div className="vs-pin-line vs-pin-line-indent">
                {pinChars('for Impact.')}
              </div>
            </div>
            <div className="vs-pin-sub">
              {['Reduce Cost', '·', 'Eliminate Manual', '·', 'Improve Safety', '·', 'Standardize', '·', 'Deploy Anywhere'].map((w, i) => (
                <span key={i}>{w}</span>
              ))}
            </div>
          </div>
        </div>

        {/* ── GLOBAL SENTENCE rows — madewithgsap global-sent ── */}
        <div className="vs-sent-wrap" aria-hidden="true">
          <div className="vs-sent-row">
            <div className="vs-sent-track" ref={row1Ref}>
              <span>{SENTENCE_ROWS[0]}</span>
              <span>{SENTENCE_ROWS[0]}</span>
            </div>
          </div>
          <div className="vs-sent-row vs-sent-row-rev">
            <div className="vs-sent-track" ref={row2Ref}>
              <span>{SENTENCE_ROWS[1]}</span>
              <span>{SENTENCE_ROWS[1]}</span>
            </div>
          </div>
        </div>

      </section>


      {/* ══════════════════════════════════════════
          SECTION 8 — INDUSTRIES
      ══════════════════════════════════════════ */}
      <section className="ind-section" id="industries-section">

        {/* Dark section circles bg */}
        <div className="ind-bg" aria-hidden="true">
          <div className="vs-circles-wrap ind-circles">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="vs-circle ind-circle"
                style={{ '--ci': i, width:`${80+i*18}px`, height:`${80+i*18}px` }} />
            ))}
          </div>
        </div>

        <div className="ind-container">

          {/* ── Eyebrow ── */}
          <p className="vs-eyebrow-row">
            <span className="vs-eyebrow-dot ind-dot" />
            <span>INDUSTRIES</span>
            <span className="vs-eyebrow-sep"> · </span>
            <span>08</span>
          </p>

          {/* ── BIG headline — letter by letter (l-learn mwg_landing1 pattern) ── */}
          <h2 className="ind-heading" aria-label="One System. Every Industry.">
            <div className="ind-heading-line">
              {splitChars('One System.', 'ind-heading-char-wrap')}
            </div>
            <div className="ind-heading-line ind-heading-line2">
              {splitChars('Every Industry.', 'ind-heading-char-wrap')}
            </div>
          </h2>

          {/* ── Sub copy ── */}
          <p className="ind-copy">
            Designed to adapt across all workforce environments —<br />
            from high-risk operations to large-scale enterprises.
          </p>

          {/* ── Industry grid ── */}
          <div className="ind-grid" role="list">
            {INDUSTRIES.map((ind) => (
              <article
                key={ind.id}
                className="ind-card"
                role="listitem"
                style={{ '--ic': ind.color, perspective: '800px' }}
              >
                <div className="ind-card-inner">
                  {/* Icon */}
                  <div className="ind-icon" style={{ color: ind.color }}>
                    {ind.svg}
                  </div>

                  {/* Name — madewithgsap letter pr + pa duplicate hover */}
                  <h3 className="ind-name">
                    {ind.name.split('').map((ch, i) => (
                      <span key={i} className="ind-letter" style={{ position:'relative', display:'inline-block', overflow:'hidden' }}>
                        <span className="ind-letter-front">{ch === ' ' ? '\u00A0' : ch}</span>
                        <span className="ind-letter-back" aria-hidden="true">{ch === ' ' ? '\u00A0' : ch}</span>
                      </span>
                    ))}
                  </h3>

                  {/* Color bar */}
                  <div className="ind-bar" style={{ background: ind.color }} />

                  {/* Badge */}
                  <span className="ind-badge" style={{ borderColor:`${ind.color}44`, color: ind.color }}>
                    SYRA Ready
                  </span>
                </div>
              </article>
            ))}
          </div>

        </div>

      </section>

    </div>
  )
}
